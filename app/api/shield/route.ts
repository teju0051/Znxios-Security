import { NextRequest, NextResponse } from "next/server";
import {
  addAuditLog,
  exportAuditCsv,
  getSettings,
  getStats,
  listLogs,
  scanPrompt,
  ShieldSettings,
  updateSettings,
} from "./engine";

const EXTERNAL_BACKEND = (process.env.SHIELD_BACKEND_URL || "").replace(
  /\/+$/,
  "",
);

function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "local";
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const wantCsv = searchParams.get("export") === "csv";
  const decision = searchParams.get("decision") || "";
  const limit = Math.min(
    500,
    Math.max(1, Number(searchParams.get("limit") || 80)),
  );

  if (EXTERNAL_BACKEND) {
    try {
      if (wantCsv) {
        const csvResp = await fetch(`${EXTERNAL_BACKEND}/api/logs/export.csv`, {
          cache: "no-store",
        });
        return new NextResponse(await csvResp.text(), {
          status: csvResp.status,
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition":
              'attachment; filename="znxios-shield-audit.csv"',
          },
        });
      }

      const [h, st, lg] = await Promise.all([
        fetch(`${EXTERNAL_BACKEND}/health`, { cache: "no-store" }).then((r) =>
          r.json(),
        ),
        fetch(`${EXTERNAL_BACKEND}/api/stats`, { cache: "no-store" }).then(
          (r) => r.json(),
        ),
        fetch(
          `${EXTERNAL_BACKEND}/api/logs?limit=${limit}${
            decision ? `&decision=${encodeURIComponent(decision)}` : ""
          }`,
          { cache: "no-store" },
        ).then((r) => r.json()),
      ]);

      return NextResponse.json({
        storage: "sqlite-fastapi",
        upstream_configured: Boolean(h.upstream_configured),
        settings: h.settings,
        stats: st,
        logs: lg.logs,
      });
    } catch (err) {
      return NextResponse.json(
        { error: `FastAPI backend unreachable: ${String(err)}` },
        { status: 502 },
      );
    }
  }

  if (wantCsv) {
    return new NextResponse(exportAuditCsv(), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="znxios-shield-audit.csv"',
      },
    });
  }

  return NextResponse.json({
    storage: "in-memory-demo",
    upstream_configured: Boolean(process.env.UPSTREAM_BASE_URL),
    settings: getSettings(),
    stats: getStats(),
    logs: listLogs(limit, decision),
  });
}

export async function POST(req: NextRequest) {
  let body: { prompt?: string; model?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const prompt = typeof body?.prompt === "string" ? body.prompt : "";
  if (!prompt.trim()) {
    return NextResponse.json({ error: "prompt is required" }, { status: 400 });
  }

  if (EXTERNAL_BACKEND) {
    try {
      const resp = await fetch(`${EXTERNAL_BACKEND}/api/inspect`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, model: body.model || "playground" }),
      });
      return NextResponse.json(await resp.json(), { status: resp.status });
    } catch (err) {
      return NextResponse.json(
        { error: `FastAPI backend unreachable: ${String(err)}` },
        { status: 502 },
      );
    }
  }

  const result = scanPrompt(prompt, getSettings());
  const row = addAuditLog({
    client_ip: clientIp(req),
    endpoint: "/api/shield",
    model: body.model || "playground",
    result,
  });

  return NextResponse.json({
    log_id: row.id,
    decision: result.decision,
    risk_score: result.risk_score,
    sanitized_text: result.sanitized_text,
    matched_rules: result.matched_rules,
    redactions: result.redactions,
    evasion_signals: result.evasion_signals,
    latency_ms: result.latency_ms,
    prompt_sha256: result.prompt_sha256,
  });
}

export async function PUT(req: NextRequest) {
  let body: Partial<ShieldSettings>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (EXTERNAL_BACKEND) {
    try {
      const resp = await fetch(`${EXTERNAL_BACKEND}/api/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return NextResponse.json(await resp.json(), { status: resp.status });
    } catch (err) {
      return NextResponse.json(
        { error: `FastAPI backend unreachable: ${String(err)}` },
        { status: 502 },
      );
    }
  }

  return NextResponse.json(updateSettings(body));
}
