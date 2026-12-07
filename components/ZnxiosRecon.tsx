"use client";

import React, { useState } from "react";
import {
  Terminal,
  ShieldCheck,
  ShieldAlert,
  Globe,
  Mail,
  Lock,
  Loader2,
  ArrowUpRight,
  CheckCircle2,
  XCircle,
  Server,
  X,
  Check,
} from "lucide-react";

type TierId = "free" | "one-time" | "partner";

type ReconResponse = {
  domain: string;
  scannedAt: string;
  durationMs: number;
  score: number;
  grade: string;
  http: {
    httpsReachable: boolean;
    statusCode: number | null;
    headers: {
      hsts: string | null;
      csp: string | null;
      xFrame: string | null;
      xContentType: string | null;
      referrerPolicy: string | null;
      permissionsPolicy: string | null;
    };
    techLeak: {
      server: string | null;
      poweredBy: string | null;
    };
  };
  dns: {
    ips: string[];
    spf: string | null;
    dmarc: string | null;
  };
  subdomains: string[];
};

const PRICING_TIERS: Array<{
  id: TierId;
  badge: string;
  name: string;
  price: string;
  sub: string;
  cta: string;
  highlight?: boolean;
  features: string[];
}> = [
  {
    id: "free",
    badge: "01 // INSTANT REPORT",
    name: "Free Mitigation Report",
    price: "₹0",
    sub: "Delivered immediately to your inbox",
    cta: "Send Free Report",
    features: [
      "Complete passive subdomain inventory (CSV)",
      "High-Risk dev, staging & admin host triage",
      "HTTP security header gap analysis (HSTS, CSP)",
      "Drop-in Nginx / Edge Proxy patch config (.conf)",
      "SPF & DMARC email spoofing risk check",
      "Copy-paste DNS hardening TXT records",
      "Exposed tech stack & server leak detection",
      "Executive posture score & grade summary",
    ],
  },
  {
    id: "one-time",
    badge: "02 // DEEP AUDIT",
    name: "One-Time Deep VAPT",
    price: "₹29,999",
    sub: "One-time (+ 18% GST) · Web App & API Pentest",
    cta: "Book One-Time Audit",
    highlight: true,
    features: [
      "Everything in Free Mitigation Report",
      "Manual OWASP Top 10 & API Top 10 testing",
      "Auth bypass, IDOR/BOLA & JWT exploit checks",
      "Business logic & payment flow abuse testing",
      "Reproducible Exploit PoCs (Zero false positives)",
      "Developer-ready remediation & patch guidance",
      "1 full re-test cycle within 30 days included",
      "Executive CISO summary + technical report",
      "Signed VAPT attestation letter for clients",
    ],
  },
  {
    id: "partner",
    badge: "03 // SECURITY PARTNER",
    name: "Continuous Monitoring",
    price: "₹24,999/mo",
    sub: "Monthly retainer (+ 18% GST) · Cancel anytime",
    cta: "Make Znxios Your Partner",
    features: [
      "24/7 external attack surface & asset monitoring",
      "Continuous CVE & zero-day exposure alerts",
      "Quarterly manual Web & API red-team audits",
      "Unlimited re-testing for every new code release",
      "CI/CD & GitHub secret/credential leak checks",
      "Direct encrypted Slack / WhatsApp / Signal bridge",
      "Priority Incident Response & breach triage",
      "Monthly CISO security posture review call",
      "ISO 27001, SOC 2 & DPDP readiness mapping",
    ],
  },
];

const COUNTRY_CODES = [
  { code: "+91", label: "IN +91" },
  { code: "+1", label: "US/CA +1" },
  { code: "+44", label: "UK +44" },
  { code: "+47", label: "NO +47" },
  { code: "+971", label: "UAE +971" },
  { code: "+65", label: "SG +65" },
  { code: "+49", label: "DE +49" },
  { code: "+61", label: "AU +61" },
];

export function ZnxiosRecon() {
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ReconResponse | null>(null);

  // Modal & Intake Form state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState<TierId>("free");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("+91");
  const [phone, setPhone] = useState("");
  const [leadLoading, setLeadLoading] = useState(false);
  const [leadError, setLeadError] = useState<string | null>(null);
  const [leadSubmitted, setLeadSubmitted] = useState(false);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain.trim()) return;

    setLoading(true);
    setError(null);
    setLeadSubmitted(false);
    setLeadError(null);

    try {
      const res = await fetch("/api/recon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Scan failed");
      setData(json);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unexpected error");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || !data) return;

    setLeadLoading(true);
    setLeadError(null);

    try {
      const res = await fetch("/api/recon/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: `${countryCode} ${phone.trim()}`,
          tier: selectedTier,
          data,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to send report");
      setLeadSubmitted(true);
    } catch (err: unknown) {
      setLeadError(err instanceof Error ? err.message : "Could not send email");
    } finally {
      setLeadLoading(false);
    }
  };

  const activeTierObj =
    PRICING_TIERS.find((t) => t.id === selectedTier) || PRICING_TIERS[0];

  const headerChecks = data
    ? [
        {
          label: "Strict-Transport-Security (HSTS)",
          value: data.http.headers.hsts,
        },
        {
          label: "Content-Security-Policy (CSP)",
          value: data.http.headers.csp,
        },
        { label: "X-Frame-Options", value: data.http.headers.xFrame },
        {
          label: "X-Content-Type-Options",
          value: data.http.headers.xContentType,
        },
        { label: "Referrer-Policy", value: data.http.headers.referrerPolicy },
        {
          label: "Permissions-Policy",
          value: data.http.headers.permissionsPolicy,
        },
      ]
    : [];

  return (
    <section
      id="recon"
      className="relative w-full border-y border-white/[0.08] bg-[#09080e] px-5 py-20 text-white sm:px-8 lg:px-14"
    >
      {/* Header */}
      <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
         
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Audit your external attack surface in seconds.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
            Zero intrusive probing. Runs passive-first checks on TLS, HTTP
            security headers, SPF/DMARC email auth, exposed tech stacks, and
            Certificate Transparency subdomains.
          </p>
        </div>

        <div className="font-mono text-xs text-zinc-500">
          MODE: <span className="text-violet-400">PASSIVE-ONLY</span> · 0% NOISE
        </div>
      </div>

      {/* CLI Input Bar */}
      <form
        onSubmit={handleScan}
        className="flex flex-col gap-3 rounded-2xl border border-violet-400/25 bg-[#0b0a12] p-3 shadow-[0_20px_50px_rgba(0,0,0,0.6)] sm:flex-row sm:items-center"
      >
        <div className="flex flex-1 items-center gap-3 px-2">
          <Terminal className="h-4 w-4 shrink-0 text-violet-400" />
          <span className="hidden font-mono text-xs text-zinc-500 md:inline">
            znxios recon --target
          </span>
          <input
            type="text"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="api.yourdomain.com"
            className="w-full bg-transparent font-mono text-sm text-white placeholder:text-zinc-600 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-violet-400/40 bg-[#6d28d9] px-6 text-sm font-medium text-white transition-all hover:bg-[#7c3aed] disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Scanning...</span>
            </>
          ) : (
            <>
              <span>Run Passive Scan</span>
              <ArrowUpRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 font-mono text-xs text-red-300">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results Dashboard */}
      {data && (
        <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Left Column: Score + Unlock Trigger */}
          <div className="flex flex-col gap-6 xl:col-span-4">
            <div className="rounded-2xl border border-violet-400/20 bg-[#0b0a12] p-6">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                <span>Posture Score</span>
                <span>{data.durationMs}ms</span>
              </div>

              <div className="mt-5 flex items-baseline gap-4">
                <span className="text-6xl font-bold tracking-tight text-white">
                  {data.score}
                  <span className="text-2xl text-zinc-500">/100</span>
                </span>
                <span
                  className={`rounded-lg border px-3 py-1 font-mono text-lg font-bold ${
                    data.score >= 80
                      ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-400"
                      : data.score >= 60
                        ? "border-amber-400/30 bg-amber-500/10 text-amber-400"
                        : "border-red-400/30 bg-red-500/10 text-red-400"
                  }`}
                >
                  {data.grade}
                </span>
              </div>

              <div className="mt-5 space-y-2 border-t border-white/[0.07] pt-4 font-mono text-xs text-zinc-400">
                <div className="flex justify-between">
                  <span>Target</span>
                  <span className="text-white">{data.domain}</span>
                </div>
                <div className="flex justify-between">
                  <span>HTTPS Status</span>
                  <span className="text-violet-300">
                    {data.http.httpsReachable
                      ? `Reachable (${data.http.statusCode})`
                      : "Unreachable"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Resolved IPs</span>
                  <span className="text-zinc-200">
                    {data.dns.ips.slice(0, 2).join(", ") || "None"}
                  </span>
                </div>
              </div>
            </div>

            {/* Trigger Card for 3-Option Modal */}
            <div className="rounded-2xl border border-violet-400/30 bg-gradient-to-b from-violet-500/15 to-[#0b0a12] p-6">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-violet-300">
                <ShieldCheck className="h-4 w-4" />
                <span>Full Remediation &amp; Audit</span>
              </div>
              <h3 className="mt-2 text-lg font-medium text-white">
                Unlock your mitigation report &amp; deep VAPT options.
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Get the full subdomain CSV, copy-paste Nginx patch configs, or
                upgrade to manual exploit verification and 24/7 monitoring.
              </p>

              <button
                type="button"
                onClick={() => {
                  setLeadSubmitted(false);
                  setLeadError(null);
                  setModalOpen(true);
                }}
                className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#7c3aed] text-xs font-medium text-white transition-colors hover:bg-[#8b5cf6]"
              >
                <span>Get Full Report &amp; Pricing</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Detailed Findings */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:col-span-8">
            {/* Security Headers */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0b0a12] p-6">
              <div className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-zinc-400">
                <Lock className="h-4 w-4 text-violet-400" />
                <span>HTTP Security Headers</span>
              </div>
              <div className="divide-y divide-white/[0.06]">
                {headerChecks.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <span className="text-zinc-300">{item.label}</span>
                    {item.value ? (
                      <span className="inline-flex items-center gap-1 font-mono text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        SET
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-mono text-red-400">
                        <XCircle className="h-3.5 w-3.5" />
                        MISSING
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Email Auth & Tech Stack */}
            <div className="flex flex-col gap-6">
              <div className="rounded-2xl border border-white/[0.08] bg-[#0b0a12] p-6">
                <div className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-zinc-400">
                  <Mail className="h-4 w-4 text-violet-400" />
                  <span>Email Spoofing Defense</span>
                </div>
                <div className="space-y-3 font-mono text-xs">
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <div className="flex justify-between">
                      <span className="text-zinc-400">SPF Record</span>
                      <span
                        className={
                          data.dns.spf ? "text-emerald-400" : "text-red-400"
                        }
                      >
                        {data.dns.spf ? "PRESENT" : "MISSING"}
                      </span>
                    </div>
                    {data.dns.spf && (
                      <p className="mt-1.5 truncate text-[11px] text-zinc-500">
                        {data.dns.spf}
                      </p>
                    )}
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <div className="flex justify-between">
                      <span className="text-zinc-400">DMARC Record</span>
                      <span
                        className={
                          data.dns.dmarc ? "text-emerald-400" : "text-red-400"
                        }
                      >
                        {data.dns.dmarc ? "PRESENT" : "MISSING"}
                      </span>
                    </div>
                    {data.dns.dmarc && (
                      <p className="mt-1.5 truncate text-[11px] text-zinc-500">
                        {data.dns.dmarc}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#0b0a12] p-6">
                <div className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-zinc-400">
                  <Server className="h-4 w-4 text-violet-400" />
                  <span>Exposed Stack Headers</span>
                </div>
                <div className="space-y-2 font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Server</span>
                    <span className="text-zinc-200">
                      {data.http.techLeak.server || "Hidden"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">X-Powered-By</span>
                    <span
                      className={
                        data.http.techLeak.poweredBy
                          ? "text-amber-400"
                          : "text-emerald-400"
                      }
                    >
                      {data.http.techLeak.poweredBy || "Hidden"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Subdomains (Gated Preview) */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0b0a12] p-6 md:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-zinc-400">
                  <Globe className="h-4 w-4 text-violet-400" />
                  <span>Discovered Subdomains (CT Logs)</span>
                </div>
                <span className="font-mono text-xs text-violet-400">
                  {data.subdomains.length} found
                </span>
              </div>

              {data.subdomains.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2">
                  {data.subdomains.slice(0, 6).map((sub) => (
                    <span
                      key={sub}
                      className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-zinc-300"
                    >
                      {sub}
                    </span>
                  ))}
                  {data.subdomains.length > 6 && (
                    <button
                      type="button"
                      onClick={() => setModalOpen(true)}
                      className="rounded-lg border border-violet-400/30 bg-violet-500/10 px-2.5 py-1 font-mono text-[11px] text-violet-300 transition-colors hover:bg-violet-500/20"
                    >
                      +{data.subdomains.length - 6} more + High-Risk Triage in
                      Report →
                    </button>
                  )}
                </div>
              ) : (
                <p className="font-mono text-xs text-zinc-500">
                  No public subdomains returned from Certificate Transparency
                  logs.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3-Column Report & Pricing Modal */}
      {modalOpen && data && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-white/[0.12] bg-[#0b0a12] p-6 text-white shadow-2xl sm:p-8"
          >
            {/* Modal Header */}
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-violet-400">
                  Target: {data.domain} · Score {data.score}/100 ({data.grade})
                </p>
                <h3 className="mt-1 text-2xl font-semibold text-white">
                  Choose Your Security Deliverable
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-white/[0.1] p-2 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 3-Column Tier Grid */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {PRICING_TIERS.map((tier) => {
                const isSelected = selectedTier === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setSelectedTier(tier.id)}
                    className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-all ${
                      isSelected
                        ? "border-violet-400 bg-violet-500/15 ring-1 ring-violet-400"
                        : "border-white/[0.08] bg-[#110f1a] hover:border-white/20"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-violet-300">
                          {tier.badge}
                        </span>
                        {tier.highlight && (
                          <span className="rounded bg-violet-600 px-2 py-0.5 font-mono text-[9px] uppercase text-white">
                            Popular
                          </span>
                        )}
                      </div>
                      <h4 className="mt-2 text-base font-semibold text-white">
                        {tier.name}
                      </h4>
                      <div className="mt-2 text-2xl font-bold text-white">
                        {tier.price}
                      </div>
                      <p className="mt-1 text-xs text-zinc-400">{tier.sub}</p>

                      <ul className="mt-4 space-y-2 border-t border-white/[0.08] pt-4 text-xs text-zinc-300">
                        {tier.features.map((f) => (
                          <li key={f} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-400" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div
                      className={`mt-5 rounded-lg py-2 text-center font-mono text-[11px] uppercase tracking-wider ${
                        isSelected
                          ? "bg-violet-600 text-white"
                          : "border border-white/[0.1] text-zinc-400"
                      }`}
                    >
                      {isSelected ? "Selected" : "Select Plan"}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Client Intake Form */}
            <div className="mt-6 rounded-xl border border-white/[0.08] bg-[#110f1a] p-5">
              {leadSubmitted ? (
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                    <div>
                      <p className="text-sm font-medium text-white">
                        Report dispatched to {email}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        Your {activeTierObj.name} dossier has been emailed and
                        logged with Znxios HQ.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-lg border border-white/[0.12] px-4 py-2 text-xs text-zinc-200 hover:bg-white/[0.06]"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleLeadSubmit} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-xs uppercase tracking-wider text-violet-300">
                      Dispatch Details — {activeTierObj.name} (
                      {activeTierObj.price})
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full Name"
                      className="h-10 rounded-lg border border-white/[0.12] bg-[#09080e] px-3.5 text-xs text-white placeholder:text-zinc-500 focus:border-violet-400 focus:outline-none"
                    />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Work Email (ciso@company.com)"
                      className="h-10 rounded-lg border border-white/[0.12] bg-[#09080e] px-3.5 text-xs text-white placeholder:text-zinc-500 focus:border-violet-400 focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <select
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        className="h-10 rounded-lg border border-white/[0.12] bg-[#09080e] px-2 font-mono text-xs text-white focus:border-violet-400 focus:outline-none"
                      >
                        {COUNTRY_CODES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Phone Number"
                        className="h-10 w-full rounded-lg border border-white/[0.12] bg-[#09080e] px-3 text-xs text-white placeholder:text-zinc-500 focus:border-violet-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  {leadError && (
                    <p className="font-mono text-xs text-red-400">
                      {leadError}
                    </p>
                  )}

                  <div className="flex flex-col items-start justify-between gap-3 pt-1 sm:flex-row sm:items-center">
                    <p className="font-mono text-[11px] text-zinc-500">
                      Includes CSV + Nginx patch attachments. Zero spam.
                    </p>
                    <button
                      type="submit"
                      disabled={leadLoading}
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#7c3aed] px-6 text-xs font-medium text-white transition-colors hover:bg-[#8b5cf6] disabled:opacity-60 sm:w-auto"
                    >
                      {leadLoading ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Dispatching...</span>
                        </>
                      ) : (
                        <>
                          <span>{activeTierObj.cta}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
