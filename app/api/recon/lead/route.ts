import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import path from "path";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type TierId = "free" | "one-time" | "partner";

const TIER_META: Record<
  TierId,
  { title: string; price: string; priority: string; nextStep: string }
> = {
  free: {
    title: "Free Mitigation Report",
    price: "₹0 (FREE)",
    priority: "STANDARD",
    nextStep:
      "Review the attached CSV and Nginx patch file below. Reply to this report if your engineering team needs manual exploit validation.",
  },
  "one-time": {
    title: "One-Time Deep VAPT & Exploit Audit",
    price: "₹29,999 + 18% GST (One-Time)",
    priority: "HIGH — SALES QUALIFIED",
    nextStep:
      "A senior Znxios operator will contact you within 4 business hours to finalize target scope, Rules of Engagement (ROE), and start manual testing.",
  },
  partner: {
    title: "Continuous Monitoring & Security Partner",
    price: "₹24,999/mo + 18% GST (Retainer)",
    priority: "CRITICAL — ENTERPRISE PARTNER",
    nextStep:
      "Our Principal Security Lead will reach out directly via phone/email to schedule your onboarding, 24/7 telemetry setup, and dedicated Slack/Signal bridge.",
  },
};

const HEADER_PATCH_MAP: Record<
  string,
  { name: string; value: string; risk: string }
> = {
  hsts: {
    name: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
    risk: "SSL stripping & protocol downgrade attacks",
  },
  csp: {
    name: "Content-Security-Policy",
    value:
      "default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none';",
    risk: "Cross-Site Scripting (XSS) & unauthorized script injection",
  },
  xFrame: {
    name: "X-Frame-Options",
    value: "DENY",
    risk: "Clickjacking & UI redressing attacks",
  },
  xContentType: {
    name: "X-Content-Type-Options",
    value: "nosniff",
    risk: "MIME-type confusion & drive-by script execution",
  },
  referrerPolicy: {
    name: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
    risk: "Leaking sensitive URL tokens/paths to third-party domains",
  },
  permissionsPolicy: {
    name: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
    risk: "Abuse of browser hardware APIs via embedded frames",
  },
};

const SENSITIVE_SUB_REGEX =
  /(^|\.)(dev|stage|staging|test|uat|beta|admin|portal|vpn|api|internal|corp|db|mail|auth|sso|jenkins|git)\./i;

function generateNginxPatch(missingKeys: string[]): string {
  if (missingKeys.length === 0) {
    return "# All core HTTP security headers are already configured.";
  }
  const lines = missingKeys
    .filter((k) => HEADER_PATCH_MAP[k])
    .map(
      (k) =>
        `add_header ${HEADER_PATCH_MAP[k].name} "${HEADER_PATCH_MAP[k].value}" always;`,
    );
  return `# Drop-in Nginx server {} block patch\nserver_tokens off;\n${lines.join("\n")}`;
}

function buildClientReportHtml(params: {
  logoSrc: string;
  reportId: string;
  dateStr: string;
  clientName: string;
  tier: TierId;
  domain: string;
  score: number;
  grade: string;
  httpsReachable: boolean;
  spf: string | null;
  dmarc: string | null;
  poweredBy: string | null;
  subdomains: string[];
  missingKeys: string[];
}) {
  const tierInfo = TIER_META[params.tier];
  const highRiskSubs = params.subdomains.filter((s) =>
    SENSITIVE_SUB_REGEX.test(s),
  );
  const nginxPatch = generateNginxPatch(params.missingKeys);
  const dmarcWeak = params.dmarc && /p=none/i.test(params.dmarc);

  const missingRows =
    params.missingKeys.length > 0
      ? params.missingKeys
          .filter((k) => HEADER_PATCH_MAP[k])
          .map(
            (k) => `
          <tr>
            <td style="padding:10px 12px; border-bottom:1px solid #e4e4e7; font-family:monospace; font-size:12px; color:#b91c1c; font-weight:600;">${HEADER_PATCH_MAP[k].name}</td>
            <td style="padding:10px 12px; border-bottom:1px solid #e4e4e7; font-size:12.5px; color:#27272a;">${HEADER_PATCH_MAP[k].risk}</td>
            <td style="padding:10px 12px; border-bottom:1px solid #e4e4e7; font-family:monospace; font-size:11px; color:#52525b;">MISSING</td>
          </tr>`,
          )
          .join("")
      : `<tr><td colspan="3" style="padding:12px; font-size:12.5px; color:#15803d;">All core HTTP security headers are properly configured.</td></tr>`;

  return `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background:#ffffff; color:#18181b; max-width:720px; margin:0; padding:0; border:1px solid #e4e4e7; text-align:left; overflow:hidden;">
    
    <!-- Black Document Header -->
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#09080e; padding:24px 32px; border-bottom:3px solid #6d28d9;">
      <tr>
        <td align="left" valign="middle">
          <img src="${params.logoSrc}" alt="Znxios Security" width="136" style="display:block; width:136px; max-width:136px; height:auto; border:0; margin-bottom:10px;" />
          <div style="font-size:18px; font-weight:600; color:#ffffff; letter-spacing:-0.01em;">External Attack Surface &amp; Mitigation Dossier</div>
        </td>
        <td align="right" valign="middle" style="font-family:monospace; font-size:11px; color:#a1a1aa; line-height:1.7;">
          REF: <strong style="color:#ffffff;">${params.reportId}</strong><br/>
          DATE: ${params.dateStr}<br/>
          CLASS: <span style="color:#a78bfa;">CONFIDENTIAL</span>
        </td>
      </tr>
    </table>

    <!-- White Report Body -->
    <div style="padding:28px 32px;">
      <!-- Executive Metadata Table -->
      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse; margin-bottom:24px; border:1px solid #e4e4e7; background:#fafafa;">
        <tr>
          <td style="padding:10px 14px; border-bottom:1px solid #e4e4e7; font-family:monospace; font-size:11px; color:#71717a; width:28%;">PREPARED FOR</td>
          <td style="padding:10px 14px; border-bottom:1px solid #e4e4e7; font-size:13px; font-weight:600; color:#09080e;">${params.clientName}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px; border-bottom:1px solid #e4e4e7; font-family:monospace; font-size:11px; color:#71717a;">TARGET DOMAIN</td>
          <td style="padding:10px 14px; border-bottom:1px solid #e4e4e7; font-family:monospace; font-size:13px; font-weight:700; color:#6d28d9;">${params.domain}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px; border-bottom:1px solid #e4e4e7; font-family:monospace; font-size:11px; color:#71717a;">SELECTED ENGAGEMENT</td>
          <td style="padding:10px 14px; border-bottom:1px solid #e4e4e7; font-size:13px; color:#09080e;"><strong>${tierInfo.title}</strong> (${tierInfo.price})</td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-family:monospace; font-size:11px; color:#71717a;">POSTURE SCORE</td>
          <td style="padding:10px 14px; font-family:monospace; font-size:14px; font-weight:700; color:#09080e;">${params.score}/100 &nbsp;|&nbsp; GRADE ${params.grade} &nbsp;|&nbsp; HTTPS: ${params.httpsReachable ? "ONLINE" : "OFFLINE"}</td>
        </tr>
      </table>

      <!-- Section 01 -->
      <h2 style="font-size:13px; font-family:monospace; text-transform:uppercase; letter-spacing:1px; color:#09080e; border-left:3px solid #6d28d9; padding-left:10px; margin:24px 0 12px;">
        01. High-Risk Subdomain Triage (${params.subdomains.length} Total / ${highRiskSubs.length} Flagged)
      </h2>
      <p style="font-size:13px; color:#3f3f46; line-height:1.6; margin:0 0 10px;">
        Exposed staging, dev, VPN, and admin hosts are primary initial-access vectors. Complete asset inventory is attached as <code>znxios-subdomains-${params.domain}.csv</code>.
      </p>
      <div style="background:#f4f4f5; border:1px solid #e4e4e7; padding:12px 14px; font-family:monospace; font-size:12px; color:#18181b; line-height:1.7;">
        ${
          highRiskSubs.length > 0
            ? highRiskSubs.slice(0, 15).join("<br/>")
            : "No obvious dev/staging/admin subdomains flagged in passive CT logs."
        }
      </div>

      <!-- Section 02 -->
      <h2 style="font-size:13px; font-family:monospace; text-transform:uppercase; letter-spacing:1px; color:#09080e; border-left:3px solid #6d28d9; padding-left:10px; margin:26px 0 12px;">
        02. Missing Security Controls &amp; Impact
      </h2>
      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse; border:1px solid #e4e4e7;">
        <thead>
          <tr style="background:#f4f4f5;">
            <th align="left" style="padding:9px 12px; font-family:monospace; font-size:11px; color:#52525b; border-bottom:1px solid #e4e4e7;">CONTROL</th>
            <th align="left" style="padding:9px 12px; font-family:monospace; font-size:11px; color:#52525b; border-bottom:1px solid #e4e4e7;">EXPOSURE / ATTACK VECTOR</th>
            <th align="left" style="padding:9px 12px; font-family:monospace; font-size:11px; color:#52525b; border-bottom:1px solid #e4e4e7;">STATUS</th>
          </tr>
        </thead>
        <tbody>
          ${missingRows}
        </tbody>
      </table>
      ${
        params.poweredBy
          ? `<p style="margin:10px 0 0; font-size:12px; font-family:monospace; color:#b45309;">[!] Stack Fingerprinting Leak: X-Powered-By header exposes "${params.poweredBy}".</p>`
          : ""
      }

      <!-- Section 03 -->
      <h2 style="font-size:13px; font-family:monospace; text-transform:uppercase; letter-spacing:1px; color:#09080e; border-left:3px solid #6d28d9; padding-left:10px; margin:26px 0 12px;">
        03. Remediation Patch (Nginx / Edge Proxy)
      </h2>
      <pre style="background:#09080e; color:#e4e4e7; padding:14px; font-family:monospace; font-size:11.5px; line-height:1.6; overflow-x:auto; white-space:pre-wrap; margin:0;">${nginxPatch}</pre>

      <!-- Section 04 -->
      <h2 style="font-size:13px; font-family:monospace; text-transform:uppercase; letter-spacing:1px; color:#09080e; border-left:3px solid #6d28d9; padding-left:10px; margin:26px 0 12px;">
        04. Email Spoofing &amp; DNS Hardening
      </h2>
      <div style="border:1px solid #e4e4e7; padding:14px; font-size:13px; line-height:1.6; color:#27272a;">
        <strong>SPF Status:</strong> ${params.spf ? "Present" : "MISSING"} &nbsp;|&nbsp; <strong>DMARC Status:</strong> ${!params.dmarc ? "MISSING" : dmarcWeak ? "WEAK (p=none)" : "Enforced"}<br/>
        ${
          !params.dmarc || dmarcWeak
            ? `<div style="margin-top:8px; font-family:monospace; font-size:11.5px; background:#f4f4f5; padding:8px 10px;">_dmarc.${params.domain} TXT "v=DMARC1; p=quarantine; rua=mailto:security@${params.domain}; pct=100; adkim=s; aspf=s;"</div>`
            : ""
        }
      </div>

      <!-- Section 05 -->
      <h2 style="font-size:13px; font-family:monospace; text-transform:uppercase; letter-spacing:1px; color:#09080e; border-left:3px solid #6d28d9; padding-left:10px; margin:26px 0 12px;">
        05. Engagement Next Steps
      </h2>
      <p style="font-size:13px; color:#27272a; line-height:1.6; margin:0;">
        ${tierInfo.nextStep}
      </p>

      <hr style="border:none; border-top:1px solid #e4e4e7; margin:28px 0 14px;" />
      <div style="font-family:monospace; font-size:11px; color:#71717a;">
        Znxios Security &middot; Operated under T-Service Global &middot; support.znxios@gmail.com
      </div>
    </div>
  </div>`;
}

function buildHqInquiryHtml(params: {
  logoSrc: string;
  reportId: string;
  dateStr: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  tier: TierId;
  domain: string;
  score: number;
  grade: string;
  subdomainCount: number;
  missingKeys: string[];
}) {
  const tierInfo = TIER_META[params.tier];

  return `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background:#ffffff; color:#18181b; max-width:700px; margin:0; padding:0; border:1px solid #e4e4e7; text-align:left; overflow:hidden;">
    
    <!-- Black HQ Header -->
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#09080e; padding:22px 32px; border-bottom:3px solid #6d28d9;">
      <tr>
        <td align="left" valign="middle">
          <img src="${params.logoSrc}" alt="Znxios Security" width="130" style="display:block; width:130px; max-width:130px; height:auto; border:0; margin-bottom:8px;" />
          <div style="font-size:17px; font-weight:600; color:#ffffff;">Inbound Client Inquiry: ${tierInfo.title}</div>
        </td>
        <td align="right" valign="middle" style="font-family:monospace; font-size:11px; color:#a1a1aa; line-height:1.7;">
          REF: <strong style="color:#ffffff;">${params.reportId}</strong><br/>
          PRIORITY: <strong style="color:#f87171;">${tierInfo.priority}</strong>
        </td>
      </tr>
    </table>

    <!-- White Report Body -->
    <div style="padding:28px 32px;">
      <h2 style="font-size:12px; font-family:monospace; text-transform:uppercase; letter-spacing:1px; color:#09080e; border-left:3px solid #6d28d9; padding-left:10px; margin:0 0 12px;">
        01. Client Contact Profile
      </h2>
      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse; border:1px solid #e4e4e7; margin-bottom:24px;">
        <tr>
          <td style="padding:10px 14px; border-bottom:1px solid #e4e4e7; font-family:monospace; font-size:11px; color:#71717a; width:30%;">CLIENT NAME</td>
          <td style="padding:10px 14px; border-bottom:1px solid #e4e4e7; font-size:13.5px; font-weight:700; color:#09080e;">${params.clientName}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px; border-bottom:1px solid #e4e4e7; font-family:monospace; font-size:11px; color:#71717a;">WORK EMAIL</td>
          <td style="padding:10px 14px; border-bottom:1px solid #e4e4e7; font-family:monospace; font-size:13px; color:#6d28d9;">${params.clientEmail}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px; border-bottom:1px solid #e4e4e7; font-family:monospace; font-size:11px; color:#71717a;">PHONE (W/ COUNTRY CODE)</td>
          <td style="padding:10px 14px; border-bottom:1px solid #e4e4e7; font-family:monospace; font-size:13.5px; font-weight:700; color:#09080e;">${params.clientPhone}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-family:monospace; font-size:11px; color:#71717a;">REQUESTED PLAN</td>
          <td style="padding:10px 14px; font-size:13px; font-weight:600; color:#09080e;">${tierInfo.title} — ${tierInfo.price}</td>
        </tr>
      </table>

      <h2 style="font-size:12px; font-family:monospace; text-transform:uppercase; letter-spacing:1px; color:#09080e; border-left:3px solid #6d28d9; padding-left:10px; margin:0 0 12px;">
        02. Scanned Target Intelligence
      </h2>
      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse; border:1px solid #e4e4e7; background:#fafafa;">
        <tr>
          <td style="padding:10px 14px; border-bottom:1px solid #e4e4e7; font-family:monospace; font-size:11px; color:#71717a; width:30%;">TARGET DOMAIN</td>
          <td style="padding:10px 14px; border-bottom:1px solid #e4e4e7; font-family:monospace; font-size:13px; font-weight:700;">${params.domain}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px; border-bottom:1px solid #e4e4e7; font-family:monospace; font-size:11px; color:#71717a;">POSTURE SCORE</td>
          <td style="padding:10px 14px; border-bottom:1px solid #e4e4e7; font-family:monospace; font-size:13px;">${params.score}/100 (Grade ${params.grade})</td>
        </tr>
        <tr>
          <td style="padding:10px 14px; border-bottom:1px solid #e4e4e7; font-family:monospace; font-size:11px; color:#71717a;">SUBDOMAINS FOUND</td>
          <td style="padding:10px 14px; border-bottom:1px solid #e4e4e7; font-family:monospace; font-size:13px;">${params.subdomainCount}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px; font-family:monospace; font-size:11px; color:#71717a;">MISSING HEADERS</td>
          <td style="padding:10px 14px; font-family:monospace; font-size:12px; color:#b91c1c;">${params.missingKeys.length > 0 ? params.missingKeys.join(", ") : "None"}</td>
        </tr>
      </table>

      <hr style="border:none; border-top:1px solid #e4e4e7; margin:24px 0 12px;" />
      <div style="font-family:monospace; font-size:11px; color:#71717a;">
        Dispatched automatically by Znxios Recon Engine (${params.dateStr}) &middot; From: support.znxios@gmail.com
      </div>
    </div>
  </div>`;
}

// Preview in browser:
// Client Report: http://localhost:3000/api/recon/lead
// HQ Report:     http://localhost:3000/api/recon/lead?type=hq
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const dateStr = new Date().toISOString().split("T")[0];

  const html =
    type === "hq"
      ? buildHqInquiryHtml({
          logoSrc: "/logo.png",
          reportId: "ZNX-2026-8841",
          dateStr,
          clientName: "Aarav Mehta",
          clientEmail: "aarav@finbank.io",
          clientPhone: "+91 9876543210",
          tier: "partner",
          domain: "finbank.io",
          score: 55,
          grade: "C",
          subdomainCount: 24,
          missingKeys: ["csp", "hsts", "xFrame"],
        })
      : buildClientReportHtml({
          logoSrc: "/logo.png",
          reportId: "ZNX-2026-8841",
          dateStr,
          clientName: "Aarav Mehta",
          tier: "one-time",
          domain: "finbank.io",
          score: 55,
          grade: "C",
          httpsReachable: true,
          spf: "v=spf1 include:_spf.google.com ~all",
          dmarc: "v=DMARC1; p=none",
          poweredBy: "Express",
          subdomains: [
            "api.finbank.io",
            "staging.finbank.io",
            "admin.finbank.io",
            "vpn.finbank.io",
          ],
          missingKeys: ["csp", "hsts", "xFrame"],
        });

  return new Response(
    `<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>Znxios Report Preview</title></head><body style="margin:0;padding:24px;background:#f4f4f5;">${html}</body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

export async function POST(req: Request) {
  try {
    const { name, email, phone, tier, data } = await req.json();
    const validTier: TierId =
      tier === "one-time" || tier === "partner" ? tier : "free";

    if (
      !name?.trim() ||
      !email ||
      !EMAIL_REGEX.test(email) ||
      !phone?.trim() ||
      !data?.domain
    ) {
      return NextResponse.json(
        {
          error:
            "Name, valid email, phone with country code, and scan data are required.",
        },
        { status: 400 },
      );
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT) || 465,
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const missingKeys = Object.entries(data.http?.headers || {})
      .filter(([, val]) => !val)
      .map(([key]) => key);

    const subdomains: string[] = Array.isArray(data.subdomains)
      ? data.subdomains
      : [];

    const reportId = `ZNX-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const dateStr = new Date().toISOString().split("T")[0];
    const logoPath = path.join(process.cwd(), "public", "logo.png");

    const csvContent =
      "Subdomain,RiskFlag\n" +
      (subdomains.length > 0
        ? subdomains
            .map(
              (s) =>
                `${s},${SENSITIVE_SUB_REGEX.test(s) ? "HIGH-RISK" : "STANDARD"}`,
            )
            .join("\n")
        : "None discovered,N/A");

    const nginxPatch = generateNginxPatch(missingKeys);

    const clientHtml = buildClientReportHtml({
      logoSrc: "cid:znxios-logo",
      reportId,
      dateStr,
      clientName: name.trim(),
      tier: validTier,
      domain: data.domain,
      score: data.score,
      grade: data.grade,
      httpsReachable: Boolean(data.http?.httpsReachable),
      spf: data.dns?.spf || null,
      dmarc: data.dns?.dmarc || null,
      poweredBy: data.http?.techLeak?.poweredBy || null,
      subdomains,
      missingKeys,
    });

    const hqHtml = buildHqInquiryHtml({
      logoSrc: "cid:znxios-logo",
      reportId,
      dateStr,
      clientName: name.trim(),
      clientEmail: email.trim(),
      clientPhone: phone.trim(),
      tier: validTier,
      domain: data.domain,
      score: data.score,
      grade: data.grade,
      subdomainCount: subdomains.length,
      missingKeys,
    });

    const sender = process.env.SMTP_USER || "support.znxios@gmail.com";
    const hqEmail = process.env.HQ_EMAIL || "zentechindiaofficial@gmail.com";

    // 1. Send Formal Report to Client
    await transporter.sendMail({
      from: `"Znxios Security" <${sender}>`,
      to: email.trim(),
      subject: `[${reportId}] Znxios Security Report: ${data.domain} (Score: ${data.score}/100)`,
      html: clientHtml,
      attachments: [
        {
          filename: "logo.png",
          path: logoPath,
          cid: "znxios-logo",
        },
        {
          filename: `znxios-subdomains-${data.domain}.csv`,
          content: csvContent,
        },
        {
          filename: `znxios-headers-patch-${data.domain}.conf`,
          content: nginxPatch,
        },
      ],
    });

    // 2. Send Formal Inquiry Dossier to HQ (zentechindiaofficial@gmail.com)
    await transporter.sendMail({
      from: `"Znxios Support Desk" <${sender}>`,
      to: hqEmail,
      subject: `[${TIER_META[validTier].priority}] ${name.trim()} — ${TIER_META[validTier].title} (${data.domain})`,
      html: hqHtml,
      attachments: [
        {
          filename: "logo.png",
          path: logoPath,
          cid: "znxios-logo",
        },
      ],
    });

    return NextResponse.json({ ok: true, reportId });
  } catch (err) {
    console.error("SMTP Error:", err);
    return NextResponse.json(
      { error: "Failed to dispatch report. Check SMTP configuration." },
      { status: 500 },
    );
  }
}
