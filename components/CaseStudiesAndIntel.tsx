"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { SectionLabel } from "./ui";

export function toSlug(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export const CASE_STUDIES = [
  {
    index: "01",
    sector: "NORDIC FINTECH",
    tags: ["Red Team", "API Security"],
    title:
      "Neutralizing 3 Zero-Day Auth Bypasses Before a €400M Core Banking Launch",
  },
  {
    index: "02",
    sector: "ENTERPRISE AI LAB",
    tags: ["LLM Audit", "Cloud"],
    title:
      "Hardening Multi-Tenant GPU Inference Clusters Against Prompt-to-RCE Chains",
  },
  {
    index: "03",
    sector: "HEALTHCARE ERP",
    tags: ["HIPAA", "VAPT"],
    title:
      "Achieving Zero Critical Findings Across 140+ Hospital Network Endpoints",
  },
  {
    index: "04",
    sector: "GLOBAL LOGISTICS",
    tags: ["Incident Response", "DFIR"],
    title:
      "Containing a Supply-Chain Ransomware Intrusion in 11 Minutes with Zero Data Loss",
  },
  {
    index: "05",
    sector: "DEFENSE INFRA",
    tags: ["Zero Trust", "Hardware"],
    title:
      "Designing Air-Gapped Telemetry & Cryptographic Key Isolation for Edge Nodes",
  },
];

export const CAPABILITIES = [
  "OWASP Top 10 & API Security",
  "Adversarial AI & LLM Red Teaming",
  "Zero-Day Vulnerability Research",
  "Malware Reverse Engineering",
  "Digital Forensics (DFIR)",
  "Cloud Posture Hardening (AWS/GCP)",
  "Social Engineering & Phishing Drills",
  "CI/CD & DevSecOps Pipelines",
  "Hardware & IoT Teardowns",
  "Active Directory Hardening",
  "Ransomware Recovery & Containment",
  "Dark Web Threat Intelligence",
  "Virtual CISO (vCISO) Advisory",
  "Managed Bug Bounty Triage",
];

export const INTEL_POSTS = [
  {
    code: "ADV-2026-11",
    date: "November 2026",
    tag: "Advisory",
    title: "Breaking Multi-Agent AI Routers: Indirect Prompt Injection to SSRF",
    href: "/intel/breaking-multi-agent-ai-routers",
    image: "/intel_1.png",
  },
  {
    code: "RES-2026-10",
    date: "October 2026",
    tag: "Research",
    title: "2026 Enterprise Kubernetes Escape & eBPF Defense Field Guide",
    href: "/intel/kubernetes-escape-ebpf-defense",
    image: "/intel_2.png",
  },
  {
    code: "DFIR-2026-09",
    date: "September 2026",
    tag: "DFIR Report",
    title:
      "Dissecting Modern OAuth Token Theft Campaigns Targeting Cloud Engineering Teams",
    href: "/intel/oauth-token-theft-cloud-engineering",
    image: "/intel_3.png",
  },
];

export function CaseStudiesAndIntel() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const slide = (dir: -1 | 1) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 400, behavior: "smooth" });
  };

  return (
    <section className="relative z-20 -mt-8 w-full rounded-t-[1.75rem] bg-white py-20 text-[#09080e] sm:rounded-t-[2.25rem] sm:py-28 lg:-mt-12 lg:py-36">
      <div className="w-full px-5 sm:px-8 lg:px-14">
        {/* Heading + Carousel Controls */}
        <div className="mb-10 flex flex-col justify-between gap-6 sm:mb-14 md:flex-row md:items-end">
          <h2 className="text-balance text-[clamp(2.15rem,4.4vw,5.25rem)] font-light leading-[1.04] tracking-[-0.03em] text-[#09080e]">
            Securing{" "}
            <span className="bg-gradient-to-r from-[#09080e] via-[#6d28d9] to-[#8b5cf6] bg-clip-text font-normal text-transparent">
              mission-critical
            </span>
            <br className="hidden sm:block" /> systems globally
          </h2>

          <div className="flex items-center gap-2 self-start md:self-end">
            <button
              type="button"
              onClick={() => slide(-1)}
              aria-label="Previous case study"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-white text-[#09080e] transition-colors hover:border-[#6d28d9] hover:bg-[#6d28d9] hover:text-white active:scale-95 sm:h-12 sm:w-12"
            >
              <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
            <button
              type="button"
              onClick={() => slide(1)}
              aria-label="Next case study"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-white text-[#09080e] transition-colors hover:border-[#6d28d9] hover:bg-[#6d28d9] hover:text-white active:scale-95 sm:h-12 sm:w-12"
            >
              <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>
        </div>

        {/* Case Studies Carousel */}
        <div
          ref={scrollRef}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 sm:gap-6"
        >
          {CASE_STUDIES.map((cs) => (
            <article
              key={cs.sector}
              className="group relative flex w-[84vw] max-w-[380px] shrink-0 snap-start flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 transition-all duration-300 hover:border-violet-500/50 hover:shadow-[0_18px_45px_rgba(9,8,14,0.07)] sm:w-[370px] sm:max-w-none lg:w-[410px]"
            >
              {/* Minimal Architectural Header Block */}
              <div className="relative flex aspect-[16/10] flex-col justify-between overflow-hidden rounded-lg border border-zinc-100 bg-[#09080e] p-4 text-white">
                <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-widest text-zinc-400">
                  <div className="flex flex-wrap gap-x-3 gap-y-1">
                    {cs.tags.map((t) => (
                      <span key={t} className="text-violet-300/90">
                        {t}
                      </span>
                    ))}
                  </div>
                  <span className="text-zinc-500">{cs.index}</span>
                </div>

                <div className="flex items-end justify-between gap-3">
                  <span className="font-mono text-lg font-medium tracking-[0.14em] text-white sm:text-xl">
                    {cs.sector}
                  </span>
                  <span className="h-2 w-2 shrink-0 rounded-full bg-violet-500" />
                </div>
              </div>

              <div className="mt-5 flex flex-1 flex-col justify-between gap-5">
                <h3 className="text-[18px] font-normal leading-snug tracking-[-0.01em] text-[#09080e] transition-colors group-hover:text-[#6d28d9] sm:text-[19px]">
                  {cs.title}
                </h3>
                <Link
                  href={`/intel/${toSlug(cs.title)}`}
                  className="flex items-center justify-between border-t border-zinc-100 pt-3.5 text-sm font-medium text-zinc-500 transition-colors after:absolute after:inset-0 group-hover:text-[#6d28d9]"
                >
                  <span>Read Redacted Brief</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* 14-Item Security Capabilities Ledger */}
        <div
          id="capabilities"
          className="my-20 grid scroll-mt-28 gap-8 border-t border-zinc-200 pt-14 sm:my-28 sm:pt-20 lg:my-36 lg:grid-cols-12 lg:gap-12"
        >
          <div className="lg:col-span-3">
            <SectionLabel>Capabilities</SectionLabel>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-500">
              Full-spectrum offensive assessments, cloud hardening, and rapid
              breach containment led by senior security operators.
            </p>
          </div>

          <ul className="grid gap-x-8 sm:grid-cols-2 lg:col-span-9">
            {CAPABILITIES.map((cap, idx) => (
              <li key={cap} className="border-b border-zinc-200">
                <Link
                  href={`/intel/${toSlug(cap)}`}
                  className="group flex items-center justify-between gap-4 py-4 transition-colors hover:text-[#6d28d9] sm:py-5"
                >
                  <span className="flex items-baseline gap-3.5">
                    <span className="font-mono text-[11px] text-zinc-400 transition-colors group-hover:text-violet-600">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[16.5px] font-normal tracking-tight text-[#09080e] transition-colors group-hover:text-[#6d28d9] sm:text-[18.5px]">
                      {cap}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-zinc-400 transition-all group-hover:translate-x-1 group-hover:text-[#6d28d9]" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Threat Intelligence / Advisories */}
        <div
          id="intel"
          className="scroll-mt-28 border-t border-zinc-200 pt-14 sm:pt-20"
        >
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:mb-12 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-violet-600">
                Threat Intelligence
              </p>
              <h3 className="text-[clamp(1.75rem,3vw,2.75rem)] font-light tracking-[-0.02em] text-[#09080e]">
                Latest from Znxios Labs
              </h3>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {INTEL_POSTS.map((post) => (
              <Link
                key={post.code}
                href={post.href}
                className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-all duration-300 hover:border-violet-500/50 hover:shadow-[0_18px_45px_rgba(9,8,14,0.07)]"
              >
                {/* Actual Cover Image */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#09080e]">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
                      <div className="flex items-center gap-2.5">
                        <span className="text-zinc-500">{post.date}</span>
                        <span className="text-zinc-300">/</span>
                        <span className="text-violet-600">{post.tag}</span>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#6d28d9]" />
                    </div>

                    <h4 className="mt-3 text-[18px] font-normal leading-snug text-[#09080e] transition-colors group-hover:text-[#6d28d9] sm:text-[19px]">
                      {post.title}
                    </h4>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
