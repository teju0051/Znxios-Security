"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { SectionLabel, SegmentedTabs } from "./ui";

const NAV_ITEMS = [
  { index: "01", id: "rapid-containment", label: "< 15m Threat Triage" },
  { index: "02", id: "global-soc", label: "Global Threat Surface" },
  { index: "03", id: "exploit-validation", label: "Proof, Not Noise" },
  { index: "04", id: "telemetry", label: "Continuous Telemetry" },
];

const BENCHMARKS = [
  // Ransomware Containment (Minutes)
  [
    { name: "Znxios Autonomous IR", pct: 12, time: "11m", highlight: true },
    { name: "Znxios Standard Retainer", pct: 28, time: "26m", highlight: true },
    { name: "Traditional MSSP", pct: 72, time: "4.2h", highlight: false },
    { name: "Legacy Audit Firm", pct: 95, time: "14h+", highlight: false },
  ],
  // Critical CVE Verification (Hours)
  [
    { name: "Znxios Red Team", pct: 10, time: "2h", highlight: true },
    { name: "Znxios Continuous VAPT", pct: 24, time: "6h", highlight: true },
    {
      name: "Automated Scanner Only",
      pct: 68,
      time: "High FP",
      highlight: false,
    },
    {
      name: "Annual Compliance Pentest",
      pct: 92,
      time: "30d+",
      highlight: false,
    },
  ],
];

const TERMINAL_LINES = [
  {
    text: "operator@znxios-ops ~ % znxios audit --target api.finbank.io --mode red-team",
    type: "cmd",
  },
  { text: "", type: "plain" },
  {
    text: "✓  Recon complete: 148 subdomains, 19 exposed microservices",
    type: "accent",
  },
  {
    text: "✓  Auth boundary mapped (OAuth2 + gRPC internal mesh)",
    type: "accent",
  },
  {
    text: "✓  Testing IDOR & JWT algorithm confusion vectors...",
    type: "accent",
  },
  { text: "", type: "plain" },
  {
    text: "[CRITICAL] CVSS 9.4   Pre-Auth SSRF -> Cloud Metadata Pivot",
    type: "alert",
  },
  { text: "Target     : /v2/webhooks/preview (us-east-prod)", type: "plain" },
  {
    text: "Exploit    : [████████████████████████████] Verified (0% FP)",
    type: "plain",
  },
  {
    text: "Impact     : IAM temporary credentials extracted in sandbox",
    type: "plain",
  },
  { text: "", type: "plain" },
  {
    text: "✓  Deterministic PoC & hotfix PR #412 pushed to GitHub",
    type: "accent",
  },
  {
    text: "✓  Executive & CISO remediation brief encrypted (PGP)",
    type: "accent",
  },
];

const CHART_SERIES = [
  {
    yLabel: "Exposed Assets",
    paths: [
      {
        d: "M32 60 L90 72 L150 95 L220 120 L290 140 L360 188 L430 215 L519 242",
        color: "#6d28d9",
        label: "Znxios Hardened",
      },
      {
        d: "M32 70 L100 68 L170 82 L240 65 L310 90 L380 78 L450 85 L519 72",
        color: "#a1a1aa",
        label: "Industry Avg",
      },
    ],
  },
  {
    yLabel: "MTTR (Minutes)",
    paths: [
      {
        d: "M32 190 L110 205 L190 218 L270 228 L350 236 L430 242 L519 246",
        color: "#6d28d9",
        label: "Znxios P90",
      },
      {
        d: "M32 110 L110 130 L190 95 L270 120 L350 105 L430 140 L519 115",
        color: "#a1a1aa",
        label: "Baseline",
      },
    ],
  },
  {
    yLabel: "Blocked Exploits",
    paths: [
      {
        d: "M32 220 L110 180 L190 140 L270 155 L350 90 L430 62 L519 35",
        color: "#6d28d9",
        label: "Neutralized",
      },
      {
        d: "M32 252 L519 252",
        color: "#a1a1aa",
        label: "Breaches (0)",
      },
    ],
  },
];

const SOC_NODES = [
  { label: "New York", region: "US-EAST", top: "46%", left: "18%" },
  { label: "London", region: "EU-WEST", top: "36%", left: "44%" },
  { label: "Oslo HQ", region: "NORDICS", top: "20%", left: "54%" },
  { label: "Mumbai", region: "APAC", top: "62%", left: "78%" },
];

export function WhyZnxis() {
  const [activeSection, setActiveSection] = useState("rapid-containment");
  const [benchTab, setBenchTab] = useState(0);
  const [obsTab, setObsTab] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-35% 0px -50% 0px" },
    );

    NAV_ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="why-znxis"
      className="relative z-20 -mt-8 -mb-8 w-full rounded-[1.75rem] bg-white py-20 text-[#09080e] sm:rounded-[2.25rem] sm:py-28 lg:-mt-12 lg:-mb-12 lg:py-36"
    >
      <div className="w-full px-5 sm:px-8 lg:px-14">
        {/* Intro Row (Desktop) */}
        <div className="mb-16 hidden grid-cols-12 items-end gap-8 border-b border-zinc-200 pb-14 lg:mb-24 lg:grid">
          <div className="col-span-5">
            <p className="max-w-md text-xl font-normal leading-snug tracking-tight text-zinc-600 xl:text-2xl">
              Adversarial rigor without the checkbox compliance theater.
            </p>
          </div>
          <div className="col-span-7">
            <h2 className="text-[clamp(2.5rem,4.4vw,5.25rem)] font-light leading-[1.03] tracking-[-0.03em] text-[#09080e]">
              Built for teams,
              <br />
              <span className="bg-gradient-to-r from-[#09080e] via-[#6d28d9] to-[#8b5cf6] bg-clip-text font-normal text-transparent">
                defending at scale
              </span>
            </h2>
          </div>
        </div>

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Nav */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <div className="mb-6 sm:mb-8 lg:mb-12">
                <SectionLabel>Why Znxios</SectionLabel>
              </div>

              {/* Mobile / Tablet Heading */}
              <div className="mb-8 lg:hidden">
                <h2 className="text-[clamp(2.15rem,6vw,3.5rem)] font-light leading-[1.05] tracking-[-0.03em] text-[#09080e]">
                  Built for teams,
                  <br />
                  <span className="bg-gradient-to-r from-[#09080e] via-[#6d28d9] to-[#8b5cf6] bg-clip-text font-normal text-transparent">
                    defending at scale
                  </span>
                </h2>
                <p className="mt-4 max-w-lg text-[15.5px] leading-relaxed text-zinc-500">
                  Adversarial rigor without the checkbox compliance theater.
                </p>
              </div>

              {/* Desktop Sticky Section Index */}
              <ul className="hidden flex-col divide-y divide-zinc-200 border-y border-zinc-200 lg:flex">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className={`group flex items-baseline gap-4 py-5 transition-colors ${
                          isActive
                            ? "text-[#09080e]"
                            : "text-zinc-300 hover:text-zinc-600"
                        }`}
                      >
                        <span
                          className={`font-mono text-xs tracking-wider transition-colors ${
                            isActive
                              ? "text-[#6d28d9]"
                              : "text-zinc-300 group-hover:text-zinc-500"
                          }`}
                        >
                          {item.index}
                        </span>
                        <span className="text-[clamp(1.5rem,2.1vw,2.5rem)] font-light leading-[1.15] tracking-tight">
                          {item.label}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Right Feature Cards */}
          <div className="flex flex-col gap-16 sm:gap-20 lg:col-span-7 lg:gap-28">
            {/* 1. Rapid Triage */}
            <div
              id="rapid-containment"
              className="scroll-mt-28 flex flex-col gap-6"
            >
              <div className="relative flex min-h-[420px] flex-col justify-between gap-8 overflow-hidden rounded-2xl border border-zinc-200 bg-[#09080e] p-5 sm:min-h-[460px] sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">
                    01 // Response Latency
                  </span>
                  <SegmentedTabs
                    tabs={["Ransomware Containment", "Zero-Day Triage"]}
                    activeIndex={benchTab}
                    onChange={setBenchTab}
                    layoutId="znxios-bench-tabs"
                    variant="dark"
                  />
                </div>

                <div className="my-auto w-full rounded-xl border border-white/[0.08] bg-[#110f1a] p-5 sm:p-6">
                  <div className="flex flex-col gap-5">
                    {BENCHMARKS[benchTab].map((row) => (
                      <div key={row.name}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <h4
                            className={`font-mono text-[11.5px] uppercase tracking-wider ${
                              row.highlight ? "text-zinc-100" : "text-zinc-500"
                            }`}
                          >
                            {row.name}
                          </h4>
                          <span
                            className={`font-mono text-sm font-medium tabular-nums ${
                              row.highlight
                                ? "text-violet-400"
                                : "text-zinc-500"
                            }`}
                          >
                            {row.time}
                          </span>
                        </div>
                        <div className="h-[6px] w-full overflow-hidden rounded-full bg-white/[0.06]">
                          <motion.div
                            key={`${benchTab}-${row.name}`}
                            initial={{ width: 0 }}
                            whileInView={{ width: `${row.pct}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.7, ease: "easeOut" }}
                            className={`h-full rounded-full ${
                              row.highlight
                                ? "bg-gradient-to-r from-[#6d28d9] to-violet-400"
                                : "bg-zinc-700"
                            }`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/[0.08] pt-4 font-mono text-[10.5px] uppercase tracking-widest text-zinc-500">
                  <span>Lower is faster</span>
                  <span className="text-violet-400">SLA Verified</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 lg:pr-8">
                <h3 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-[26px]">
                  Contain breaches before lateral movement begins.
                </h3>
                <p className="text-[15.5px] leading-[1.65] text-zinc-500 sm:text-[17px]">
                  Our senior operators deploy directly into your cloud and
                  endpoint telemetry within minutes. Automated isolation
                  playbooks paired with human reverse-engineers eliminate dwell
                  time.
                </p>
              </div>
            </div>

            {/* 2. Global Threat Surface */}
            <div id="global-soc" className="scroll-mt-28 flex flex-col gap-6">
              <div className="relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 p-5 sm:min-h-[440px] sm:p-8">
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5">
                  <span className="inline-flex items-center gap-2 rounded-lg border border-violet-200 bg-white px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#6d28d9]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#6d28d9]" />
                    Active Sensors : 40,000+
                  </span>
                  <span className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-zinc-600">
                    Oslo · London · Mumbai · New York
                  </span>
                </div>

                {/* Minimal Dot-Matrix Coordinate Canvas */}
                <div
                  className="relative my-6 h-56 w-full rounded-xl border border-zinc-200/80 bg-white sm:h-64"
                  style={{
                    backgroundImage:
                      "radial-gradient(#d4d4d8 1px, transparent 1px)",
                    backgroundSize: "18px 18px",
                  }}
                >
                  {SOC_NODES.map((node) => (
                    <div
                      key={node.label}
                      style={{ top: node.top, left: node.left }}
                      className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-2"
                    >
                      <span className="relative flex h-3.5 w-3.5 shrink-0">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-500 opacity-60" />
                        <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-[#6d28d9]" />
                      </span>
                      <span className="whitespace-nowrap rounded-md border border-white/10 bg-[#09080e] px-2 py-0.5 font-mono text-[10.5px] text-white shadow-sm">
                        {node.label}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="relative z-10 flex items-center justify-between border-t border-zinc-200 pt-4 font-mono text-[10.5px] uppercase tracking-widest text-zinc-500">
                  <span>02 // Follow-The-Sun Coverage</span>
                  <span className="text-[#09080e]">24/7/365 Active</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 lg:pr-8">
                <h3 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-[26px]">
                  Follow-the-sun threat hunting across every region.
                </h3>
                <p className="text-[15.5px] leading-[1.65] text-zinc-500 sm:text-[17px]">
                  Distributed security researchers monitor emerging CVEs,
                  dark-web credential leaks, and nation-state TTPs across
                  European, North American, and APAC jurisdictions around the
                  clock.
                </p>
              </div>
            </div>

            {/* 3. Proof, Not Noise (Exploit Terminal) */}
            <div
              id="exploit-validation"
              className="scroll-mt-28 flex flex-col gap-6"
            >
              <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-[#09080e] p-5 sm:p-8">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-violet-400">
                    znxios-cli // red-team
                  </span>
                  <span className="font-mono text-[10.5px] uppercase tracking-widest text-zinc-500">
                    03 // Exploit PoC
                  </span>
                </div>

                <div className="w-full overflow-x-auto rounded-xl border border-white/[0.09] bg-[#110f1a] p-4 font-mono text-[11.5px] leading-relaxed text-zinc-300 sm:p-5 sm:text-[12.5px]">
                  {TERMINAL_LINES.map((line, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 4 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.05, duration: 0.22 }}
                      className={`min-h-[1.3em] break-words ${
                        line.type === "cmd"
                          ? "text-white"
                          : line.type === "accent"
                            ? "text-violet-400"
                            : line.type === "alert"
                              ? "font-medium text-rose-400"
                              : "text-zinc-300"
                      }`}
                    >
                      {line.text}
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2.5 lg:pr-8">
                <h3 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-[26px]">
                  Exploit-verified findings. Zero PDF fluff.
                </h3>
                <p className="text-[15.5px] leading-[1.65] text-zinc-500 sm:text-[17px]">
                  We don&apos;t hand you a 300-page automated scanner dump.
                  Every vulnerability is manually chained, safely verified with
                  a reproducible PoC, and delivered alongside patch-ready pull
                  requests for your engineering team.
                </p>
              </div>
            </div>

            {/* 4. Continuous Telemetry */}
            <div id="telemetry" className="scroll-mt-28 flex flex-col gap-6">
              <div className="relative flex min-h-[400px] flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 p-5 sm:min-h-[450px] sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">
                    04 // {CHART_SERIES[obsTab].yLabel}
                  </span>
                  <SegmentedTabs
                    tabs={["Attack Surface", "MTTR", "Blocked Exploits"]}
                    activeIndex={obsTab}
                    onChange={setObsTab}
                    layoutId="znxios-obs-tabs"
                    variant="slate"
                  />
                </div>

                <div className="flex w-full flex-1 items-center justify-center rounded-xl border border-zinc-200/80 bg-white p-4 sm:p-6">
                  <svg
                    viewBox="0 0 520 276"
                    className="h-auto w-full max-w-[540px]"
                    fill="none"
                  >
                    {[256, 194, 132, 70, 12].map((y) => (
                      <line
                        key={y}
                        x1="16"
                        y1={y}
                        x2="516"
                        y2={y}
                        stroke="#e4e4e7"
                        strokeDasharray="4 4"
                      />
                    ))}
                    {CHART_SERIES[obsTab].paths.map((series, idx) => (
                      <motion.path
                        key={`${obsTab}-${idx}`}
                        d={series.d}
                        stroke={series.color}
                        strokeWidth={idx === 0 ? "2.75" : "2"}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.85, ease: "easeInOut" }}
                      />
                    ))}
                  </svg>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4">
                  <div className="flex flex-wrap items-center gap-4">
                    {CHART_SERIES[obsTab].paths.map((series) => (
                      <span
                        key={series.label}
                        className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-700"
                      >
                        <span
                          style={{ backgroundColor: series.color }}
                          className="h-2 w-2 rounded-full"
                        />
                        {series.label}
                      </span>
                    ))}
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">
                    90-Day Window
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 lg:pr-8">
                <h3 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-[26px]">
                  Real-time posture visibility for your CISO &amp; Board.
                </h3>
                <p className="text-[15.5px] leading-[1.65] text-zinc-500 sm:text-[17px]">
                  Track open attack paths, remediation velocity, and compliance
                  drift through our live client portal. Native webhooks plug
                  directly into Jira, Slack, Splunk, and Datadog.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
