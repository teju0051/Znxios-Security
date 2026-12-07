"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Lock,
  Terminal,
  Clock,
  ExternalLink,
  ArrowUpRight,
  Crosshair,
  Bug,
  Cpu,
  Code2,
  Cloud,
  Server,
  KeyRound,
  Network,
  FileCheck2,
  Users,
  Layers,
} from "lucide-react";
import { InteractiveDots, ScrambleText, SectionLabel } from "./ui";

const ASSURANCE_ITEMS = [
  {
    index: "01",
    icon: ShieldCheck,
    title: "ISO 27001, SOC 2, GDPR, NIS2",
    desc: "Every audit maps directly to international regulatory frameworks, giving your auditors verifiable evidence on day one.",
  },
  {
    index: "02",
    icon: Lock,
    title: "Zero-Knowledge Data Handling",
    desc: "All engagement artifacts, PoCs, and forensic images are PGP-encrypted in single-tenant vaults and purged upon sign-off.",
  },
  {
    index: "03",
    icon: Terminal,
    title: "Air-Gapped Testing Infrastructure",
    desc: "Our researchers operate from hardened, dedicated environments with strict IP allowlisting and full command audit trails.",
  },
  {
    index: "04",
    icon: Clock,
    title: "< 15 Min Emergency IR SLA",
    desc: "Retainer clients get direct encrypted Signal/Slack bridges to principal incident responders 24/7/365.",
  },
];

const TAB_LABELS = ["Offensive", "Cloud & Infra", "Compliance"];

const PLAYBOOKS = [
  // Offensive
  [
    {
      index: "01",
      tag: "APPSEC",
      title: "Web, Mobile & API Penetration Testing",
      desc: "Deep manual testing of auth flows, business logic, GraphQL/REST APIs, and mobile binaries.",
      icon: Crosshair,
    },
    {
      index: "02",
      tag: "ADVERSARY OPS",
      title: "Full-Scope Red Team Simulation",
      desc: "Objective-based adversary emulation modeled on real APTs to test detection and response.",
      icon: Bug,
    },
    {
      index: "03",
      tag: "AI SECURITY",
      title: "AI & LLM Security Auditing",
      desc: "Prompt injection, model extraction, RAG data poisoning, and agentic tool-abuse assessments.",
      icon: Cpu,
    },
    {
      index: "04",
      tag: "SOURCE AUDIT",
      title: "White-Box Source Code Review",
      desc: "Line-by-line cryptographic, memory safety, and concurrency audits for critical codebases.",
      icon: Code2,
    },
  ],
  // Cloud & Infra
  [
    {
      index: "01",
      tag: "MULTI-CLOUD",
      title: "AWS, GCP & Azure Hardening",
      desc: "IAM privilege escalation paths, VPC segmentation, and cloud-native posture remediation.",
      icon: Cloud,
    },
    {
      index: "02",
      tag: "CONTAINERS",
      title: "Kubernetes & Container Escapes",
      desc: "Cluster RBAC audits, runtime isolation testing, and supply chain image signing.",
      icon: Server,
    },
    {
      index: "03",
      tag: "IDENTITY",
      title: "Active Directory & Identity Ops",
      desc: "Kerberoasting, ADCS abuse prevention, and SSO/MFA bypass hardening.",
      icon: KeyRound,
    },
    {
      index: "04",
      tag: "ARCHITECTURE",
      title: "Zero-Trust Network Architecture",
      desc: "Micro-segmentation, mTLS service meshes, and internal perimeter defense design.",
      icon: Network,
    },
  ],
  // Compliance & IR
  [
    {
      index: "01",
      tag: "ATTESTATION",
      title: "SOC 2 & ISO 27001 Readiness",
      desc: "Gap assessments, control engineering, and auditor-ready penetration test letters.",
      icon: FileCheck2,
    },
    {
      index: "02",
      tag: "CRISIS OPS",
      title: "Ransomware Tabletop Exercises",
      desc: "Live crisis simulations for executive, legal, and engineering teams under realistic pressure.",
      icon: Users,
    },
    {
      index: "03",
      tag: "PIPELINE",
      title: "DevSecOps & CI/CD Security",
      desc: "Automated secret scanning, SBOM generation, and signed build pipeline enforcement.",
      icon: Layers,
    },
  ],
];

export function ComplianceAndCapabilities() {
  const [tab, setTab] = useState(0);
  const currentPlaybooks = PLAYBOOKS[tab];

  return (
    <section
      id="assurance"
      className="relative w-full scroll-mt-20 overflow-x-clip bg-[#09080e] py-20 text-white sm:py-28 lg:py-36"
    >
      {/* Assurance Block */}
      <div className="mb-16 w-full px-5 sm:mb-24 sm:px-8 lg:mb-32 lg:px-14">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: Sticky Title & Actions */}
          <div className="flex flex-col gap-8 lg:sticky lg:top-28 lg:col-span-5">
            <div className="flex flex-col gap-6">
              <SectionLabel light>Assurance</SectionLabel>
              <h2 className="text-balance text-[clamp(2.15rem,4vw,4.5rem)] font-light leading-[1.05] tracking-[-0.03em] text-white">
                Battle-tested,{" "}
                <span className="bg-gradient-to-r from-white via-violet-200 to-violet-400 bg-clip-text font-normal text-transparent">
                  verified
                </span>{" "}
                and compliant
              </h2>
              <p className="max-w-lg text-[15.5px] leading-[1.65] text-zinc-400 sm:text-[16.5px]">
                Built for regulated industries and high-stakes engineering teams
                requiring strict operational discretion and verifiable evidence.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href="#footer"
                className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-violet-400/35 bg-[#6d28d9] px-6 text-sm font-medium text-white transition-colors hover:bg-[#7c3aed] sm:w-auto"
              >
                <ScrambleText text="Trust Center" />
                <ExternalLink className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <Link
                href="/responsible-disclosure#security-txt"
                className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-white/[0.12] bg-[#110f1a] px-6 text-sm font-medium text-zinc-200 transition-colors hover:border-white/25 hover:bg-white/[0.06] hover:text-white sm:w-auto"
              >
                <ScrambleText text="Download PGP Key" />
              </Link>
            </div>
          </div>

          {/* Right: Hairline Assurance Ledger */}
          <ul className="divide-y divide-white/[0.08] border-y border-white/[0.08] lg:col-span-7">
            {ASSURANCE_ITEMS.map((item) => (
              <li
                key={item.title}
                className="group grid gap-3 py-6 transition-colors hover:bg-white/[0.02] sm:grid-cols-12 sm:gap-6 sm:py-8"
              >
                <div className="flex items-center gap-3 sm:col-span-2 sm:items-start sm:pt-1">
                  <span className="font-mono text-xs text-zinc-600 transition-colors group-hover:text-violet-400">
                    {item.index}
                  </span>
                  <item.icon className="h-4 w-4 text-violet-400" />
                </div>

                <div className="sm:col-span-10">
                  <h3 className="text-xl font-normal tracking-tight text-zinc-100 transition-colors group-hover:text-white sm:text-2xl">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-[1.65] text-zinc-400 sm:text-[16px]">
                    {item.desc}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Interactive Dots Divider */}
      <div className="w-full px-5 sm:px-8 lg:px-14">
        <InteractiveDots />
      </div>

      {/* Engagement Playbooks */}
      <div
        id="playbooks"
        className="mt-16 w-full scroll-mt-28 px-5 sm:mt-24 sm:px-8 lg:mt-32 lg:px-14"
      >
        {/* Header + Segmented Tabs Row */}
        <div className="mb-10 flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 lg:mb-12 lg:flex-row lg:items-end">
          <div>
            <p className="mb-2.5 font-mono text-[11px] uppercase tracking-widest text-violet-400">
              Operational Scope
            </p>
            <h2 className="text-[clamp(1.9rem,3.4vw,3.5rem)] font-light leading-[1.08] tracking-[-0.03em] text-white">
              Engagement Playbooks
            </h2>
          </div>

          {/* Violet-Matched Editorial Tab Switcher */}
          <div
            role="tablist"
            aria-label="Playbook categories"
            className="inline-flex w-full overflow-x-auto rounded-xl border border-white/[0.09] bg-[#0e0c15] p-1 sm:w-auto"
          >
            {TAB_LABELS.map((label, idx) => {
              const isActive = tab === idx;
              return (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setTab(idx)}
                  className={`relative flex-1 whitespace-nowrap rounded-lg px-4 py-2.5 text-xs font-medium transition-colors sm:flex-none sm:px-5 sm:text-sm ${
                    isActive
                      ? "text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="znxios-playbooks-tab"
                      transition={{
                        type: "spring",
                        stiffness: 450,
                        damping: 35,
                      }}
                      className="absolute inset-0 rounded-lg border border-violet-400/35 bg-[#6d28d9]"
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Architectural Dark Playbook Grid */}
        <div
          className={`grid w-full gap-4 sm:gap-5 ${
            currentPlaybooks.length === 3
              ? "md:grid-cols-2 lg:grid-cols-3"
              : "md:grid-cols-2"
          }`}
        >
          {currentPlaybooks.map((card) => (
            <a
              key={card.title}
              href="#footer"
              className="group relative flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0e0c15] p-6 transition-all duration-300 hover:border-violet-400/45 hover:bg-[#13101d] sm:p-7"
            >
              <div>
                <div className="mb-6 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-widest">
                    <span className="text-zinc-600 transition-colors group-hover:text-violet-400">
                      {card.index}
                    </span>
                    <span className="text-zinc-500">{card.tag}</span>
                  </div>

                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#161322] text-violet-400 transition-colors group-hover:border-violet-400/40 group-hover:bg-[#6d28d9] group-hover:text-white">
                    <card.icon className="h-4 w-4" />
                  </span>
                </div>

                <h3 className="text-xl font-normal leading-snug tracking-tight text-zinc-100 transition-colors group-hover:text-white">
                  {card.title}
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.6] text-zinc-400">
                  {card.desc}
                </p>
              </div>

              <div className="mt-7 flex items-center justify-between border-t border-white/[0.07] pt-4 font-mono text-xs uppercase tracking-wider text-zinc-400 transition-colors group-hover:text-violet-300">
                <ScrambleText text="Scope engagement" />
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
