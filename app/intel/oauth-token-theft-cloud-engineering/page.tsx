"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  ShieldAlert,
  Terminal,
  Lock,
  AlertTriangle,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ScrambleText } from "@/components/ui";

const TOC_ITEMS = [
  { index: "01", id: "executive-summary", label: "Executive Summary" },
  { index: "02", id: "campaign-vectors", label: "Initial Access Vectors" },
  { index: "03", id: "forensic-kill-chain", label: "Forensic Kill Chain" },
  { index: "04", id: "detection-engineering", label: "Detection Engineering" },
  { index: "05", id: "incident-containment", label: "Rapid Containment" },
  { index: "06", id: "hardening-checklist", label: "Hardening Checklist" },
];

const METADATA = [
  { label: "Report ID", value: "DFIR-2026-09" },
  { label: "Published", value: "September 2026" },
  { label: "Focus Area", value: "DFIR · Cloud Identity" },
  { label: "Target Stack", value: "Entra ID · GitHub · AWS/GCP" },
];

const CAMPAIGN_VECTORS = [
  {
    code: "RFC 8628 ABUSE",
    layer: "DEVICE CODE PHISHING",
    title: "Cross-Device OAuth Token Hijacking",
    desc: "Attackers generate legitimate device authorization codes and lure engineers via targeted Slack/Teams or conference-invite messages, harvesting MFA-satisfied refresh tokens directly from the IdP.",
  },
  {
    code: "ILLICIT CONSENT",
    layer: "SHADOW OAUTH APPS",
    title: "Malicious IDE & CI/CD App Grants",
    desc: "Typosquatted developer utilities and fake GitHub/O365 integrations request broad offline_access, repo, and workflow scopes persisting silently even after user passwords are rotated.",
  },
  {
    code: "CREDENTIAL HARVEST",
    layer: "DEV WORKSTATIONS",
    title: "CLI & Local Token Store Extraction",
    desc: "Trojanized npm/PyPI dev dependencies scrape unencrypted OAuth tokens from ~/.config/gh/hosts.yml, ~/.azure/msal_token_cache, and gcloud SQLite caches to replay from residential proxies.",
  },
];

const FORENSIC_LOG = `# Sanitized DFIR Timeline // Entra ID Sign-In + GitHub Enterprise Audit Log
[2026-09-14T08:12:04Z] IdP_AUTH_INIT
  actor="s.patel@corp-eng.io" protocol="oauth2:device_code"
  client_app="Microsoft Azure CLI (04b07795-8ddb-461a-bbee-02f9e1bf7b46)"
  user_agent="python-requests/2.32.3" src_asn="AS212238 (Datacenter Proxy)"

[2026-09-14T08:13:41Z] IdP_TOKEN_ISSUED
  actor="s.patel@corp-eng.io" mfa_satisfied="true (FIDO2 via victim browser)"
  token_type="access_token + refresh_token (90d)"
  anomaly_flag="SESSION_ORIGIN_MISMATCH (Auth IP != Polling IP)"

[2026-09-14T08:19:12Z] GITHUB_OAUTH_GRANT
  actor="s.patel@corp-eng.io" app="CI-Metrics-Sync-App"
  scopes="repo, admin:org_hook, workflow, read:packages"

[2026-09-14T08:24:55Z] CLOUD_SECRET_ENUM
  principal="arn:aws:sts::884102938411:assumed-role/Eng-Prod-Deployer/gh-oidc"
  action="secretsmanager:GetSecretValue" target="prod/payments/signing-key"
  verdict="CONTAINED   Session Revoked & OIDC Trust Policy Locked (11m TTR)"`;

const KQL_DETECTION = `// Microsoft Sentinel / Entra ID KQL   Detect Cross-IP Device Code Token Theft
let DeviceCodeRequests = SigninLogs
| where TimeGenerated > ago(24h)
| where AuthenticationProtocol == "deviceCode"
| where ResultType == 0
| project
    TimeGenerated,
    UserPrincipalName,
    CorrelationId,
    IPAddress,
    Location = tostring(LocationDetails.countryOrRegion),
    AppDisplayName,
    UserAgent;

DeviceCodeRequests
| join kind=inner (
    AuditLogs
    | where TimeGenerated > ago(24h)
    | where OperationName in ("Consent to application", "Add OAuth2PermissionGrant")
    | extend ActorUPN = tostring(InitiatedBy.user.userPrincipalName)
    | project ConsentTime = TimeGenerated, ActorUPN, OperationName, TargetApp = tostring(TargetResources[0].displayName)
) on $left.UserPrincipalName == $right.ActorUPN
| where ConsentTime between (TimeGenerated .. (TimeGenerated + 30m))
| project
    TimeGenerated,
    ConsentTime,
    UserPrincipalName,
    IPAddress,
    Location,
    AppDisplayName,
    TargetApp,
    UserAgent
| sort by TimeGenerated desc`;

const CONTAINMENT_SCRIPT = `#!/usr/bin/env bash
# Znxios DFIR Rapid Identity Containment   Revoke Active OAuth & Cloud Sessions
set -euo pipefail

VICTIM_UPN="s.patel@corp-eng.io"
COMPROMISED_APP_ID="a1b2c3d4-5678-90ef-ghij-klmnopqrstuv"

echo "[1/3] Revoking all Entra ID refresh tokens & active sessions..."
az rest --method POST \\
  --uri "https://graph.microsoft.com/v1.0/users/\${VICTIM_UPN}/revokeSignInSessions"

echo "[2/3] Purging malicious OAuth2 permission grants..."
GRANT_IDS=$(az rest --method GET \\
  --uri "https://graph.microsoft.com/v1.0/oauth2PermissionGrants?\$filter=clientId eq '\${COMPROMISED_APP_ID}'" \\
  --query "value[].id" -o tsv)

for id in $GRANT_IDS; do
  az rest --method DELETE \\
    --uri "https://graph.microsoft.com/v1.0/oauth2PermissionGrants/\${id}"
done

echo "[3/3] Invalidating active AWS IAM role sessions prior to current timestamp..."
NOW_UTC=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
aws iam put-role-policy \\
  --role-name Eng-Prod-Deployer \\
  --policy-name ZnxiosEmergencyRevokeOldSessions \\
  --policy-document "{
    \\"Version\\": \\"2012-10-17\\",
    \\"Statement\\": [{
      \\"Effect\\": \\"Deny\\",
      \\"Action\\": \\"*\\",
      \\"Resource\\": \\"*\\",
      \\"Condition\\": { \\"DateLessThan\\": { \\"aws:TokenIssueTime\\": \\"\${NOW_UTC}\\" } }
    }]
  }"`;

const HARDENING_CHECKLIST = [
  {
    index: "01",
    title: "Block OAuth Device Code Flow Globally",
    desc: "Enforce Conditional Access policies that block authenticationTransfer / deviceCode flows across all engineering identities, granting time-bound exceptions only for verified headless devices.",
  },
  {
    index: "02",
    title: "Require Admin Consent & Verified Publishers",
    desc: "Disable user self-consent for third-party OAuth apps across Entra ID, Google Workspace, and GitHub Organizations. Audit existing offline_access and repo grants every 30 days.",
  },
  {
    index: "03",
    title: "Eliminate Long-Lived PATs & Local Token Caches",
    desc: "Replace static personal access tokens and CI secrets with short-lived, branch-scoped OIDC workload identity federation and OS-keychain-backed ephemeral credentials.",
  },
  {
    index: "04",
    title: "Enable Token Protection & Continuous Access Evaluation",
    desc: "Bind refresh tokens to managed hardware via Entra Token Protection / mTLS and enable Continuous Access Evaluation (CAE) so revoked sessions die in seconds instead of surviving until JWT expiry.",
  },
];

const RELATED_ADVISORIES = [
  {
    code: "ADV-2026-11",
    date: "November 2026",
    tag: "Advisory",
    title: "Breaking Multi-Agent AI Routers: Indirect Prompt Injection to SSRF",
    href: "/intel/breaking-multi-agent-ai-routers",
  },
  {
    code: "RES-2026-10",
    date: "October 2026",
    tag: "Research",
    title: "2026 Enterprise Kubernetes Escape & eBPF Defense Field Guide",
    href: "/intel/kubernetes-escape-ebpf-defense",
  },
];

function CodeBlock({
  label,
  code,
  variant = "dark",
}: {
  label: string;
  code: string;
  variant?: "dark" | "alert";
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-zinc-200 bg-[#09080e] text-zinc-200">
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#110f1a] px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
          <Terminal
            className={`h-3.5 w-3.5 ${
              variant === "alert" ? "text-rose-400" : "text-violet-400"
            }`}
          />
          <span>{label}</span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[10.5px] uppercase tracking-wider text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-violet-400" />
              <span className="text-violet-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12px] leading-[1.65] text-zinc-200 sm:p-5 sm:text-[12.5px]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export default function OAuthTokenTheftDfirReportPage() {
  const [activeId, setActiveId] = useState("executive-summary");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );

    TOC_ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#09080e] text-white">
      <Navbar />

      {/* Dark Editorial DFIR Header with /intel_3.png Backdrop */}
      <section className="relative w-full overflow-hidden bg-[#09080e] pt-28 pb-16 sm:pt-36 sm:pb-24 lg:pt-40 lg:pb-28">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <Image
            src="/intel_1.png"
            alt="Dissecting Modern OAuth Token Theft Campaigns DFIR Report Backdrop"
            fill
            priority
            sizes="100vw"
            className="h-full w-full object-cover object-center opacity-70 contrast-[1.06] saturate-[1.08]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09080e] via-[#09080e]/60 to-[#09080e]/50" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#09080e]/92 via-[#09080e]/65 to-[#09080e]/25" />
        </div>

        <div className="relative z-10 w-full px-5 sm:px-8 lg:px-14">
          <Link
            href="/#intel"
            className="group mb-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-zinc-300 transition-colors hover:text-violet-300 sm:mb-10"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Znxios Labs</span>
          </Link>

          <div className="mb-5 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-widest">
            <span className="inline-flex items-center gap-2 text-violet-300">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
              September 2026
            </span>
            <span className="text-zinc-500">/</span>
            <span className="text-zinc-200">DFIR Report</span>
            <span className="text-zinc-500">/</span>
            <span className="text-rose-400">DFIR-2026-09</span>
            <span className="text-zinc-500">/</span>
            <Link
              href="/founder"
              rel="author"
              className="text-zinc-200 underline decoration-violet-400/50 underline-offset-4 transition-colors hover:text-violet-300"
            >
              By Tejas Sushil Shinde
            </Link>
          </div>

          <h1 className="max-w-5xl text-balance text-[clamp(2rem,4.6vw,4.75rem)] font-light leading-[1.06] tracking-[-0.03em] text-white drop-shadow-[0_6px_28px_rgba(9,8,14,0.85)]">
            Dissecting Modern{" "}
            <span className="bg-gradient-to-r from-white via-violet-200 to-violet-400 bg-clip-text font-normal text-transparent">
              OAuth Token Theft
            </span>{" "}
            Campaigns Targeting Cloud Engineering Teams
          </h1>

          <p className="mt-6 max-w-3xl text-[16px] leading-[1.65] text-zinc-200/90 drop-shadow-[0_2px_14px_rgba(9,8,14,0.85)] sm:text-[18px]">
            Forensic telemetry and containment playbooks from real-world cloud
            identity intrusions showing how adversaries bypass FIDO2 MFA via
            OAuth device-code phishing and illicit app grants to pivot from
            developer mailboxes into production AWS and GitHub environments.
          </p>

          {/* 4-Column Hairline Metadata Ledger */}
          <dl className="mt-12 grid grid-cols-2 gap-6 border-y border-white/[0.14] py-6 sm:grid-cols-4 lg:mt-16">
            {METADATA.map((item) => (
              <div key={item.label}>
                <dt className="font-mono text-[10.5px] uppercase tracking-widest text-zinc-400">
                  {item.label}
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-white sm:text-[15px]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Pure White Editorial Reading Canvas */}
      <article className="relative z-20 -mt-6 w-full rounded-t-[1.75rem] bg-white py-14 text-[#09080e] sm:rounded-t-[2.25rem] sm:py-20 lg:-mt-8 lg:py-28">
        <div className="w-full px-5 sm:px-8 lg:px-14">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Sidebar: Sticky Table of Contents & IR CTA */}
            <aside className="lg:col-span-3">
              <div className="lg:sticky lg:top-28">
                <p className="mb-4 font-mono text-[11px] uppercase tracking-widest text-zinc-400">
                  DFIR Breakdown
                </p>

                <nav
                  aria-label="Table of contents"
                  className="divide-y divide-zinc-200 border-y border-zinc-200"
                >
                  {TOC_ITEMS.map((item) => {
                    const isActive = activeId === item.id;
                    return (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        className={`flex items-center gap-3 py-3 text-sm transition-colors ${
                          isActive
                            ? "font-medium text-[#6d28d9]"
                            : "text-zinc-500 hover:text-[#09080e]"
                        }`}
                      >
                        <span
                          className={`font-mono text-[11px] ${
                            isActive ? "text-[#6d28d9]" : "text-zinc-400"
                          }`}
                        >
                          {item.index}
                        </span>
                        <span>{item.label}</span>
                      </a>
                    );
                  })}
                </nav>

                <div className="mt-8 rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                  <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-widest text-[#6d28d9]">
                    <Lock className="h-3.5 w-3.5" />
                    <span>Znxios 24/7 DFIR Desk</span>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-zinc-600">
                    Suspect unauthorized OAuth grants or anomalous CI/CD token
                    usage? Our responders initiate containment in under 15
                    minutes.
                  </p>
                  <Link
                    href="#footer"
                    className="group mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#6d28d9] px-4 text-xs font-medium text-white transition-colors hover:bg-[#7c3aed]"
                  >
                    <ScrambleText text="Engage DFIR Team" />
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </div>
            </aside>

            {/* Right Main Technical Content */}
            <div className="flex flex-col gap-16 lg:col-span-9 lg:pl-4 xl:pr-12">
              {/* 01. Executive Summary */}
              <section id="executive-summary" className="scroll-mt-28">
                <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
                  01 // Executive Summary
                </p>
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Why phishing-resistant MFA still fails against token theft
                </h2>
                <div className="mt-5 space-y-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  <p>
                    Hardware security keys (FIDO2/WebAuthn) have largely broken
                    classic adversary-in-the-middle (AiTM) login proxies. In
                    response, financially motivated and state-aligned threat
                    groups investigated by Znxios DFIR in 2026 have pivoted to{" "}
                    <strong className="font-medium text-[#09080e]">
                      native OAuth 2.0 protocol abuse
                    </strong>
                    tricking cloud engineers into authenticating directly on
                    legitimate identity-provider domains while silently handing
                    the resulting bearer and refresh tokens to attacker-held
                    infrastructure.
                  </p>
                  <p>
                    Because software engineers routinely bridge corporate email,
                    source repositories, package registries, and cloud IAM
                    roles, a single hijacked 90-day refresh token frequently
                    escalates into full CI/CD secret exfiltration within fifteen
                    minutes of initial click.
                  </p>
                </div>

                <div className="mt-7 flex items-start gap-3.5 rounded-xl border border-violet-200 bg-violet-50/60 p-5">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#6d28d9]" />
                  <p className="text-sm leading-relaxed text-zinc-700">
                    <strong className="font-semibold text-[#09080e]">
                      Critical DFIR Finding:
                    </strong>{" "}
                    Resetting a compromised engineer&apos;s password does not
                    revoke persistent OAuth application grants or short-lived
                    federated cloud STS tokens already minted prior to
                    containment.
                  </p>
                </div>
              </section>

              {/* 02. Initial Access Vectors */}
              <section
                id="campaign-vectors"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
                  02 // Initial Access Vectors
                </p>
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Three primary token-harvesting techniques observed in 2026
                </h2>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {CAMPAIGN_VECTORS.map((card) => (
                    <div
                      key={card.title}
                      className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-5"
                    >
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-widest text-[#6d28d9]">
                          {card.layer}
                        </span>
                        <h3 className="mt-2.5 text-lg font-medium tracking-tight text-[#09080e]">
                          {card.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                          {card.desc}
                        </p>
                      </div>
                      <span className="mt-5 inline-block border-t border-zinc-200 pt-3 font-mono text-[10.5px] uppercase tracking-wider text-zinc-500">
                        {card.code}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* 03. Forensic Kill Chain */}
              <section
                id="forensic-kill-chain"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
                  03 // Forensic Kill Chain
                </p>
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  From device-code approval to production secret extraction in
                  12 minutes
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  In a representative Q3 2026 intrusion handled by Znxios, an
                  attacker posed as an external SRE partner requesting review of
                  a shared architecture deck via a spoofed SSO device
                  verification prompt. Because the victim completed FIDO2
                  authentication on the real{" "}
                  <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-sm text-[#09080e]">
                    login.microsoftonline.com/devicelogin
                  </code>{" "}
                  endpoint, hardware MFA succeeded while the polling script on
                  the attacker&apos;s server collected the resulting{" "}
                  <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-sm text-[#09080e]">
                    Azure CLI
                  </code>{" "}
                  refresh token:
                </p>

                {/* Kill Chain Flow Diagram */}
                <div className="mt-8 rounded-2xl border border-zinc-200 bg-[#09080e] p-5 text-white sm:p-7">
                  <div className="mb-5 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-widest text-zinc-500">
                    <span>Observed Intrusion Progression</span>
                    <span className="text-rose-400">
                      FIDO2 MFA Bypassed via Protocol
                    </span>
                  </div>

                  <div className="grid gap-3 md:grid-cols-4">
                    {[
                      {
                        step: "T + 00M",
                        title: "Device Code Lure",
                        sub: "Attacker polls IdP token endpoint; sends 8-char code to target",
                        highlight: false,
                      },
                      {
                        step: "T + 01M",
                        title: "Token Minting",
                        sub: "Engineer completes FIDO2 MFA; attacker receives 90d refresh token",
                        highlight: false,
                      },
                      {
                        step: "T + 07M",
                        title: "OAuth Persistence",
                        sub: "Registers shadow GitHub OAuth app with repo + workflow scopes",
                        highlight: true,
                      },
                      {
                        step: "T + 12M",
                        title: "Cloud IAM Pivot",
                        sub: "Triggers OIDC workflow to read Secrets Manager & signing keys",
                        highlight: true,
                      },
                    ].map((node) => (
                      <div
                        key={node.step}
                        className={`flex flex-col justify-between rounded-xl border p-4 ${
                          node.highlight
                            ? "border-violet-400/40 bg-[#151026]"
                            : "border-white/[0.08] bg-[#110f1a]"
                        }`}
                      >
                        <span
                          className={`font-mono text-[10px] uppercase tracking-widest ${
                            node.highlight ? "text-violet-400" : "text-zinc-500"
                          }`}
                        >
                          {node.step}
                        </span>
                        <h3 className="mt-3 text-[15px] font-medium text-white">
                          {node.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                          {node.sub}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <CodeBlock
                  label="Sanitized Cross-Platform DFIR Artifact Log"
                  code={FORENSIC_LOG}
                  variant="alert"
                />
              </section>

              {/* 04. Detection Engineering */}
              <section
                id="detection-engineering"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
                  04 // Detection Engineering
                </p>
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Correlating device-code sign-ins with rapid OAuth consent
                  grants
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  Standalone device-code alerts can generate false positives in
                  developer organizations. High-fidelity detection pairs
                  non-browser{" "}
                  <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-sm text-[#09080e]">
                    deviceCode
                  </code>{" "}
                  authentications against immediate OAuth consent operations or
                  ASN mismatches within a 30-minute sliding window:
                </p>

                <CodeBlock
                  label="KQL // Entra ID Device-Code-to-Consent Correlation Rule"
                  code={KQL_DETECTION}
                />
              </section>

              {/* 05. Rapid Containment */}
              <section
                id="incident-containment"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
                  05 // Rapid Containment
                </p>
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Evicting stolen tokens across IdP, GitHub, and AWS STS
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  Effective containment must sever all three persistence planes
                  simultaneously: revoke IdP refresh tokens, purge illicit
                  OAuth2 permission grants, and attach an inline{" "}
                  <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-sm text-[#09080e]">
                    aws:TokenIssueTime
                  </code>{" "}
                  deny policy so already-issued temporary AWS STS credentials
                  fail immediately:
                </p>

                <CodeBlock
                  label="Bash // Multi-Plane OAuth & Cloud Session Eviction Script"
                  code={CONTAINMENT_SCRIPT}
                />
              </section>

              {/* 06. Hardening Checklist */}
              <section
                id="hardening-checklist"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
                  06 // Hardening Checklist
                </p>
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Four identity controls to neutralize token-theft campaigns
                </h2>

                <dl className="mt-8 divide-y divide-zinc-200 border-y border-zinc-200">
                  {HARDENING_CHECKLIST.map((item) => (
                    <div
                      key={item.index}
                      className="grid gap-2 py-5 sm:grid-cols-12 sm:gap-6"
                    >
                      <dt className="flex items-baseline gap-3 sm:col-span-4">
                        <span className="font-mono text-xs text-[#6d28d9]">
                          {item.index}
                        </span>
                        <span className="text-[15.5px] font-medium text-[#09080e]">
                          {item.title}
                        </span>
                      </dt>
                      <dd className="text-[15px] leading-relaxed text-zinc-600 sm:col-span-8">
                        {item.desc}
                      </dd>
                    </div>
                  ))}
                </dl>

                {/* Bottom Incident / Audit Strip */}
                <div className="mt-12 flex flex-col justify-between gap-6 rounded-2xl bg-[#09080e] p-6 text-white sm:flex-row sm:items-center sm:p-8">
                  <div className="max-w-xl">
                    <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-violet-400">
                      <ShieldAlert className="h-4 w-4" />
                      <span>Znxios Cloud Identity &amp; DFIR Retainer</span>
                    </div>
                    <h3 className="mt-2.5 text-xl font-light tracking-tight text-white sm:text-2xl">
                      Harden your engineering identity perimeter before tokens
                      walk out.
                    </h3>
                  </div>

                  <Link
                    href="#footer"
                    className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-violet-400/35 bg-[#6d28d9] px-6 text-sm font-medium text-white transition-colors hover:bg-[#7c3aed]"
                  >
                    <ScrambleText text="Book Identity Audit" />
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>

                {/* Related Advisories */}
                <div className="mt-14 border-t border-zinc-200 pt-10">
                  <p className="mb-5 font-mono text-[11px] uppercase tracking-widest text-zinc-400">
                    More from Znxios Labs
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {RELATED_ADVISORIES.map((post) => (
                      <Link
                        key={post.code}
                        href={post.href}
                        className="group flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 transition-all hover:border-violet-500/50 hover:shadow-[0_12px_32px_rgba(9,8,14,0.06)]"
                      >
                        <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-wider">
                          <span className="text-zinc-500">
                            {post.date} ·{" "}
                            <span className="text-[#6d28d9]">{post.tag}</span>
                          </span>
                          <ArrowUpRight className="h-4 w-4 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#6d28d9]" />
                        </div>
                        <h4 className="mt-3 text-[16.5px] font-normal leading-snug text-[#09080e] transition-colors group-hover:text-[#6d28d9]">
                          {post.title}
                        </h4>
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
}
