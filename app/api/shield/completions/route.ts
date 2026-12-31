import { NextRequest, NextResponse } from "next/server";
import { addAuditLog, getSettings, scanPrompt } from "../engine";

interface ChatMessage {
  role: string;
  content: string;
}

export async function POST(req: NextRequest) {
  let body: {
    model?: string;
    messages?: ChatMessage[];
    temperature?: number;
    max_tokens?: number;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const messages = Array.isArray(body?.messages) ? body.messages : [];
  const model = body?.model || "default";
  const settings = getSettings();
  const combinedUser = messages
    .filter((m) => m.role === "user" && typeof m.content === "string")
    .map((m) => m.content)
    .join("\n");

  const result = scanPrompt(combinedUser, settings);
  const fwd = req.headers.get("x-forwarded-for");
  const clientIp = fwd
    ? fwd.split(",")[0].trim()
    : req.headers.get("x-real-ip") || "local";

  const row = addAuditLog({
    client_ip: clientIp,
    endpoint: "/api/shield/completions",
    model,
    result,
  });

  if (result.decision === "BLOCK") {
    return NextResponse.json(
      {
        error: {
          message: "Request blocked by Znxios Shield security policy.",
          type: "prompt_injection_blocked",
          log_id: row.id,
          risk_score: result.risk_score,
          triggered_rules: result.matched_rules.map((r) => r.id),
        },
      },
      { status: 403 },
    );
  }

  const cleansedMessages = messages.map((m) =>
    m.role === "user" && typeof m.content === "string"
      ? {
          role: m.role,
          content: scanPrompt(m.content, settings).sanitized_text,
        }
      : m,
  );

  const upstreamBase = (process.env.UPSTREAM_BASE_URL || "").replace(
    /\/+$/,
    "",
  );
  const upstreamKey = process.env.UPSTREAM_API_KEY || "";

  if (!upstreamBase) {
    return NextResponse.json({
      id: `shield-sim-${row.id}`,
      object: "chat.completion",
      created: Math.floor(Date.now() / 1000),
      model,
      choices: [
        {
          index: 0,
          message: {
            role: "assistant",
            content: `[OFFLINE SIMULATOR] Passed Znxios Shield (${result.decision}, risk=${result.risk_score}). Set UPSTREAM_BASE_URL to forward live.`,
          },
          finish_reason: "stop",
        },
      ],
      shield: {
        log_id: row.id,
        decision: result.decision,
        risk_score: result.risk_score,
        redactions: result.redactions,
        latency_ms: result.latency_ms,
        sanitized_forwarded:
          cleansedMessages[cleansedMessages.length - 1]?.content || "",
      },
    });
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (upstreamKey) headers.Authorization = `Bearer ${upstreamKey}`;

  try {
    const resp = await fetch(`${upstreamBase}/chat/completions`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        messages: cleansedMessages,
        temperature: body.temperature ?? 0.7,
        ...(body.max_tokens ? { max_tokens: body.max_tokens } : {}),
      }),
    });
    const data = await resp.json();
    if (data && typeof data === "object") {
      data.shield = {
        log_id: row.id,
        decision: result.decision,
        risk_score: result.risk_score,
        redactions: result.redactions,
        latency_ms: result.latency_ms,
      };
    }
    return NextResponse.json(data, { status: resp.status });
  } catch (err) {
    return NextResponse.json(
      { error: `Upstream LLM unreachable: ${String(err)}` },
      { status: 502 },
    );
  }
}
