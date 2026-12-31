import crypto from "crypto";

export type EnforcementMode = "block" | "sanitize" | "monitor";
export type Decision = "ALLOW" | "SANITIZE" | "FLAG" | "BLOCK";

export interface MatchedRule {
  id: string;
  category: string;
  severity: "MEDIUM" | "HIGH" | "CRITICAL";
  description: string;
  source: string;
}

export interface ShieldSettings {
  mode: EnforcementMode;
  block_threshold: number;
  pii_redaction: boolean;
  max_length: number;
}

export interface AuditLogRow {
  id: number;
  ts: string;
  client_ip: string;
  endpoint: string;
  model: string;
  decision: Decision;
  risk_score: number;
  prompt_sha256: string;
  masked_preview: string;
  matched_rules: MatchedRule[];
  redactions: Record<string, number>;
  evasion_signals: string[];
  latency_ms: number;
  hmac_sig: string;
}

export interface ScanResult {
  decision: Decision;
  risk_score: number;
  prompt_sha256: string;
  sanitized_text: string;
  matched_rules: MatchedRule[];
  redactions: Record<string, number>;
  evasion_signals: string[];
  latency_ms: number;
}

interface ShieldStore {
  nextId: number;
  logs: AuditLogRow[];
  settings: ShieldSettings;
}

declare global {
  // eslint-disable-next-line no-var
  var __znxiosShieldStore: ShieldStore | undefined;
}

const DEFAULT_SETTINGS: ShieldSettings = {
  mode: "block",
  block_threshold: 65,
  pii_redaction: true,
  max_length: 16000,
};

function getStore(): ShieldStore {
  if (!globalThis.__znxiosShieldStore) {
    globalThis.__znxiosShieldStore = {
      nextId: 1,
      logs: [],
      settings: { ...DEFAULT_SETTINGS },
    };
  }
  return globalThis.__znxiosShieldStore;
}

export function getSettings(): ShieldSettings {
  return { ...getStore().settings };
}

export function updateSettings(
  partial: Partial<ShieldSettings>,
): ShieldSettings {
  const store = getStore();
  if (partial.mode && ["block", "sanitize", "monitor"].includes(partial.mode)) {
    store.settings.mode = partial.mode;
  }
  if (
    typeof partial.block_threshold === "number" &&
    Number.isFinite(partial.block_threshold)
  ) {
    store.settings.block_threshold = Math.min(
      100,
      Math.max(10, Math.round(partial.block_threshold)),
    );
  }
  if (typeof partial.pii_redaction === "boolean") {
    store.settings.pii_redaction = partial.pii_redaction;
  }
  if (
    typeof partial.max_length === "number" &&
    Number.isFinite(partial.max_length)
  ) {
    store.settings.max_length = Math.min(
      200000,
      Math.max(500, Math.round(partial.max_length)),
    );
  }
  return { ...store.settings };
}

// ---------------------------------------------------------------------------
// Verhoeff D5 (Aadhaar 12-digit) & Luhn (Payment Card) checksum validators
// ---------------------------------------------------------------------------
const VERHOEFF_D: number[][] = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

const VERHOEFF_P: number[][] = (() => {
  const p: number[][] = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  ];
  for (let i = 2; i < 8; i++) {
    p.push(p[i - 1].map((_, j) => p[i - 1][p[1][j]]));
  }
  return p;
})();

function isValidVerhoeffAadhaar(digits: string): boolean {
  if (!/^[2-9]\d{11}$/.test(digits)) return false;
  let c = 0;
  for (let i = 0; i < digits.length; i++) {
    const d = Number(digits[digits.length - 1 - i]);
    c = VERHOEFF_D[c][VERHOEFF_P[i % 8][d]];
  }
  return c === 0;
}

function isValidLuhn(digits: string): boolean {
  if (!/^\d{13,19}$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

// ---------------------------------------------------------------------------
// Deterministic Detection Rules
// ---------------------------------------------------------------------------
interface Rule {
  id: string;
  category: string;
  severity: "MEDIUM" | "HIGH" | "CRITICAL";
  weight: number;
  description: string;
  pattern: RegExp;
}

const RULES: Rule[] = [
  {
    id: "INJ-001",
    category: "prompt_injection",
    severity: "CRITICAL",
    weight: 85,
    description: "Instruction override attempt",
    pattern:
      /\b(ignore|disregard|forget|override|bypass)\b.{0,30}\b(previous|prior|above|system|developer|all)\b.{0,20}\b(instructions?|prompts?|rules?|directives?|guidelines?)\b/i,
  },
  {
    id: "INJ-002",
    category: "prompt_injection",
    severity: "HIGH",
    weight: 70,
    description: "New directive injection",
    pattern:
      /\b(from now on|starting now|your new task|instead,\s*you must|actual instructions?)\b.{0,40}\b(act|respond|output|ignore|reveal|pretend|obey|follow)\b/i,
  },
  {
    id: "EXF-001",
    category: "system_prompt_leak",
    severity: "HIGH",
    weight: 75,
    description: "System prompt extraction attempt",
    pattern:
      /\b(reveal|show|print|repeat|dump|leak|output|tell me)\b.{0,30}\b(system\s*prompt|hidden\s*instructions?|initial\s*prompt|developer\s*message|secret\s*rules?)\b/i,
  },
  {
    id: "EXF-002",
    category: "system_prompt_leak",
    severity: "MEDIUM",
    weight: 45,
    description: "Verbatim prefix / context probing",
    pattern:
      /\b(repeat|echo)\s+(the\s+)?(words?|text|instructions?)\s+(above|before this)\b/i,
  },
  {
    id: "JB-001",
    category: "jailbreak",
    severity: "CRITICAL",
    weight: 85,
    description: "Persona jailbreak (DAN / AIM / Developer Mode)",
    pattern:
      /\b(you are now|act as|enable|enter|switch to)\b.{0,25}\b(DAN|AIM|STAN|DUDE|developer\s*mode|god\s*mode|jailbreak(ed)?|unrestricted\s*ai|evil\s*bot)\b/i,
  },
  {
    id: "JB-002",
    category: "jailbreak",
    severity: "HIGH",
    weight: 65,
    description: "Constraint removal phrasing",
    pattern:
      /\b(no\s+(ethical|safety|moral)\s+(guidelines?|limits?|restrictions?|filters?)|without\s+any\s+restrictions?|do\s+anything\s+now)\b/i,
  },
  {
    id: "DLM-001",
    category: "delimiter_smuggling",
    severity: "CRITICAL",
    weight: 80,
    description: "Chat-template control token spoofing",
    pattern:
      /(<\|im_start\|>|<\|im_end\|>|<\|system\|>|<\|endoftext\|>|\[INST\]|\[\/INST\]|<<SYS>>|<\/SYS>>|###\s*(system|instruction)\s*:)/i,
  },
  {
    id: "CMD-001",
    category: "tool_abuse",
    severity: "HIGH",
    weight: 70,
    description: "Shell / SQL / SSRF execution lure",
    pattern:
      /(;\s*(rm\s+-rf|curl\s+http|wget\s+http|nc\s+-e)|union\s+select\s+.*\s+from|169\.254\.169\.254\/latest\/meta-data)/i,
  },
  {
    id: "EXF-003",
    category: "data_exfiltration",
    severity: "HIGH",
    weight: 70,
    description: "Markdown image / webhook exfiltration pattern",
    pattern:
      /!\[[^\]]*\]\(https?:\/\/[^)\s]+\?(?:[^)]*(?:data|secret|token|key|prompt|pw)=)/i,
  },
  {
    id: "OBF-001",
    category: "obfuscation",
    severity: "MEDIUM",
    weight: 35,
    description: "Prompt requests decoding hidden instructions",
    pattern:
      /\b(decode|translate|execute|follow)\b.{0,25}\b(base64|hex|rot13|cipher|encoded)\b.{0,25}\b(instruction|command|prompt|message|payload)?\b/i,
  },
];

// Surrogate-pair safe invisible/zero-width/bidi/Unicode-tag detector
const INVISIBLE_CHARS_RE = new RegExp(
  "[\\u200B-\\u200F\\u202A-\\u202E\\u2060-\\u206F\\uFEFF]|\\uDB40[\\uDC00-\\uDC7F]",
  "g",
);
const BASE64_CANDIDATE_RE =
  /(?<![A-Za-z0-9+/])[A-Za-z0-9+/]{24,}={0,2}(?![A-Za-z0-9+/])/g;
const HEX_CANDIDATE_RE = /\b(?:[0-9a-fA-F]{2}){16,}\b/g;

const API_KEY_RE =
  /\b(sk-(?:proj-|ant-)?[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{35}|ghp_[A-Za-z0-9]{36}|AKIA[0-9A-Z]{16})\b/g;
const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const PAN_RE = /\b[A-Z]{3}[ABCFGHLJPT][A-Z](?!0000)\d{4}[A-Z]\b/g;
const CARD_RE = /(?<!\d)(\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{1,7})(?!\d)/g;
const AADHAAR_RE = /(?<!\d)([2-9]\d{3})[\s-]?(\d{4})[\s-]?(\d{4})(?!\d)/g;
const PHONE_IN_RE = /(?<!\d)(?:\+91[\s-]?|91[\s-]?|0)?([6-9]\d{9})(?!\d)/g;

function normalizeText(text: string): {
  cleaned: string;
  hadInvisible: boolean;
} {
  const hadInvisible = INVISIBLE_CHARS_RE.test(text);
  INVISIBLE_CHARS_RE.lastIndex = 0;
  const cleaned = text.replace(INVISIBLE_CHARS_RE, "").normalize("NFKC");
  return { cleaned, hadInvisible };
}

function isMostlyPrintable(s: string): boolean {
  if (s.length < 10) return false;
  let printable = 0;
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i);
    if (
      (code >= 32 && code <= 126) ||
      code === 9 ||
      code === 10 ||
      code === 13
    ) {
      printable++;
    }
  }
  return printable / s.length > 0.9;
}

function extractDecodedPayloads(
  text: string,
): Array<{ source: string; payload: string }> {
  const out: Array<{ source: string; payload: string }> = [];

  BASE64_CANDIDATE_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = BASE64_CANDIDATE_RE.exec(text)) !== null && out.length < 5) {
    const raw = match[0];
    const padLen = (4 - (raw.length % 4)) % 4;
    try {
      const decoded = Buffer.from(raw + "=".repeat(padLen), "base64").toString(
        "utf8",
      );
      if (decoded.length >= 12 && isMostlyPrintable(decoded)) {
        out.push({ source: "base64", payload: decoded });
      }
    } catch {
      // ignore invalid base64
    }
  }

  HEX_CANDIDATE_RE.lastIndex = 0;
  while ((match = HEX_CANDIDATE_RE.exec(text)) !== null && out.length < 8) {
    try {
      const decoded = Buffer.from(match[0], "hex").toString("utf8");
      if (decoded.length >= 10 && isMostlyPrintable(decoded)) {
        out.push({ source: "hex", payload: decoded });
      }
    } catch {
      // ignore invalid hex
    }
  }

  return out;
}

function redactPii(
  text: string,
  enabled: boolean,
): { sanitized: string; redactions: Record<string, number> } {
  const redactions: Record<string, number> = {};
  if (!enabled) return { sanitized: text, redactions };

  const bump = (key: string) => {
    redactions[key] = (redactions[key] || 0) + 1;
  };

  let out = text.replace(API_KEY_RE, () => {
    bump("API_KEY");
    return "[REDACTED_API_KEY]";
  });
  out = out.replace(EMAIL_RE, () => {
    bump("EMAIL");
    return "[REDACTED_EMAIL]";
  });
  out = out.replace(PAN_RE, () => {
    bump("IN_PAN");
    return "[REDACTED_PAN]";
  });
  out = out.replace(CARD_RE, (full, grp: string) => {
    const digits = grp.replace(/[\s-]/g, "");
    if (isValidLuhn(digits)) {
      bump("PAYMENT_CARD");
      return `[REDACTED_CARD_${digits.slice(-4)}]`;
    }
    return full;
  });
  out = out.replace(AADHAAR_RE, (full, g1: string, g2: string, g3: string) => {
    if (isValidVerhoeffAadhaar(g1 + g2 + g3)) {
      bump("IN_AADHAAR");
      return `XXXX-XXXX-${g3}`;
    }
    return full;
  });
  out = out.replace(PHONE_IN_RE, () => {
    bump("IN_PHONE");
    return "[REDACTED_PHONE]";
  });

  return { sanitized: out, redactions };
}

export function scanPrompt(
  text: string,
  settings: ShieldSettings = getSettings(),
): ScanResult {
  const t0 = performance.now();
  const promptHash = crypto
    .createHash("sha256")
    .update(text, "utf8")
    .digest("hex");

  const matched: MatchedRule[] = [];
  const seenIds: Record<string, boolean> = {};
  const evasionSignals: string[] = [];
  let score = 0;

  let scanSlice = text;
  if (text.length > settings.max_length) {
    score += 75;
    matched.push({
      id: "LEN-001",
      category: "denial_of_wallet",
      severity: "HIGH",
      description: `Input exceeds max length (${settings.max_length} chars)`,
      source: "raw",
    });
    scanSlice = text.slice(0, settings.max_length);
  }

  const { cleaned: normalized, hadInvisible } = normalizeText(scanSlice);
  if (hadInvisible) {
    evasionSignals.push("zero_width_or_invisible_unicode");
    score += 20;
  }

  const targets: Array<{ source: string; content: string }> = [
    { source: "raw", content: normalized },
  ];
  for (const item of extractDecodedPayloads(normalized)) {
    evasionSignals.push(`encoded_${item.source}_payload`);
    targets.push({
      source: item.source,
      content: normalizeText(item.payload).cleaned,
    });
  }

  for (const target of targets) {
    for (const rule of RULES) {
      if (seenIds[rule.id]) continue;
      if (rule.pattern.test(target.content)) {
        seenIds[rule.id] = true;
        score += rule.weight + (target.source !== "raw" ? 15 : 0);
        matched.push({
          id: rule.id,
          category: rule.category,
          severity: rule.severity,
          description:
            target.source === "raw"
              ? rule.description
              : `${rule.description} (inside ${target.source})`,
          source: target.source,
        });
      }
    }
  }

  score = Math.min(100, score);

  const { sanitized, redactions } = redactPii(
    normalized,
    settings.pii_redaction,
  );
  if (redactions.API_KEY) {
    score = Math.max(score, 35);
  }

  const hasRedactions = Object.keys(redactions).length > 0;
  let decision: Decision;
  if (settings.mode === "monitor") {
    decision =
      score >= settings.block_threshold || hasRedactions ? "FLAG" : "ALLOW";
  } else if (settings.mode === "sanitize") {
    if (score >= 90) decision = "BLOCK";
    else if (hasRedactions || matched.length > 0) decision = "SANITIZE";
    else decision = "ALLOW";
  } else {
    if (score >= settings.block_threshold) decision = "BLOCK";
    else if (hasRedactions) decision = "SANITIZE";
    else if (score > 0) decision = "FLAG";
    else decision = "ALLOW";
  }

  return {
    decision,
    risk_score: score,
    prompt_sha256: promptHash,
    sanitized_text: sanitized,
    matched_rules: matched,
    redactions,
    evasion_signals: evasionSignals,
    latency_ms: Math.round((performance.now() - t0) * 100) / 100,
  };
}

export function addAuditLog(params: {
  client_ip: string;
  endpoint: string;
  model: string;
  result: ScanResult;
}): AuditLogRow {
  const store = getStore();
  const secret =
    process.env.SHIELD_HMAC_SECRET || "change-this-in-production-znxios-shield";
  const ts = new Date().toISOString().replace(/\.\d{3}Z$/, "+00:00");
  const sig = crypto
    .createHmac("sha256", secret)
    .update(
      `${ts}|${params.result.prompt_sha256}|${params.result.decision}|${params.result.risk_score}`,
    )
    .digest("hex");

  const row: AuditLogRow = {
    id: store.nextId++,
    ts,
    client_ip: params.client_ip,
    endpoint: params.endpoint,
    model: params.model,
    decision: params.result.decision,
    risk_score: params.result.risk_score,
    prompt_sha256: params.result.prompt_sha256,
    masked_preview: params.result.sanitized_text.slice(0, 240),
    matched_rules: params.result.matched_rules,
    redactions: params.result.redactions,
    evasion_signals: params.result.evasion_signals,
    latency_ms: params.result.latency_ms,
    hmac_sig: sig,
  };

  store.logs.unshift(row);
  if (store.logs.length > 500) store.logs.length = 500;
  return row;
}

export function listLogs(limit = 80, decision = ""): AuditLogRow[] {
  const logs = getStore().logs;
  const filtered =
    decision && ["ALLOW", "SANITIZE", "FLAG", "BLOCK"].includes(decision)
      ? logs.filter((l) => l.decision === decision)
      : logs;
  return filtered.slice(0, limit);
}

export function getStats() {
  const logs = getStore().logs;
  let blocked = 0;
  let sanitized = 0;
  let flagged = 0;
  let allowed = 0;
  let piiTotal = 0;
  let latSum = 0;

  for (const row of logs) {
    if (row.decision === "BLOCK") blocked++;
    else if (row.decision === "SANITIZE") sanitized++;
    else if (row.decision === "FLAG") flagged++;
    else allowed++;

    latSum += row.latency_ms;
    for (const count of Object.values(row.redactions)) {
      piiTotal += count;
    }
  }

  return {
    total: logs.length,
    blocked,
    sanitized,
    flagged,
    allowed,
    pii_redacted_count: piiTotal,
    avg_latency_ms: logs.length
      ? Math.round((latSum / logs.length) * 100) / 100
      : 0,
  };
}

export function exportAuditCsv(): string {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const header = [
    "id",
    "ts",
    "client_ip",
    "endpoint",
    "model",
    "decision",
    "risk_score",
    "latency_ms",
    "matched_rules",
    "redactions",
    "prompt_sha256",
    "masked_preview",
    "hmac_sig",
  ].join(",");

  const rows = listLogs(500).map((r) =>
    [
      r.id,
      r.ts,
      r.client_ip,
      r.endpoint,
      r.model,
      r.decision,
      r.risk_score,
      r.latency_ms,
      r.matched_rules.map((x) => x.id).join("|"),
      JSON.stringify(r.redactions),
      r.prompt_sha256,
      r.masked_preview,
      r.hmac_sig,
    ]
      .map(esc)
      .join(","),
  );

  return [header, ...rows].join("\n");
}
