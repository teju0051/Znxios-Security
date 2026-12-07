"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Lock,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ScrambleText } from "@/components/ui";

const TOC_ITEMS = [
  { index: "01", id: "scope", label: "Scope & Overview" },
  { index: "02", id: "data-collected", label: "Information We Collect" },
  { index: "03", id: "how-we-use", label: "How We Use Data" },
  { index: "04", id: "engagement-data", label: "Client & Audit Data" },
  { index: "05", id: "sharing", label: "Sharing & Subprocessors" },
  { index: "06", id: "security-retention", label: "Security & Retention" },
  { index: "07", id: "your-rights", label: "Your Privacy Rights" },
  { index: "08", id: "contact", label: "DPO & Inquiries" },
];

const METADATA = [
  { label: "Document ID", value: "ZNX-LEG-PP-01" },
  { label: "Effective Date", value: "November 22, 2026" },
  { label: "Compliance Alignment", value: "GDPR · CCPA · DPDP" },
  { label: "Privacy Contact", value: " connect.znxios@gmail.com" },
];

const DATA_CATEGORIES = [
  {
    tag: "DIRECT SUBMISSIONS",
    title: "Engagement & Contact Data",
    desc: "Name, corporate email address, organization, role, and scoping notes you voluntarily submit via our contact forms, audit requests, or direct correspondence.",
  },
  {
    tag: "TECHNICAL TELEMETRY",
    title: "Minimal Operational Logs",
    desc: "Standard HTTP request metadata (IP address, user-agent, timestamp, requested path) strictly used for edge DDoS mitigation, abuse prevention, and site reliability.",
  },
  {
    tag: "DISCLOSURE SUBMISSIONS",
    title: "Security & Advisory Reports",
    desc: "PGP-encrypted submissions, proof-of-concept artifacts, and reporter contact details provided through our Responsible Disclosure program.",
  },
];

const RETENTION_LEDGER = [
  {
    index: "01",
    title: "Client Engagement Artifacts",
    desc: "All packet captures, exploit PoCs, forensic images, and audit findings are stored in isolated, customer-dedicated encrypted vaults and cryptographically purged within 30 days of engagement sign-off unless otherwise mandated by contract.",
  },
  {
    index: "02",
    title: "Commercial & Scoping Inquiries",
    desc: "Business contact records and NDA documentation are retained only for the duration of active commercial correspondence or as required by applicable corporate and tax law.",
  },
  {
    index: "03",
    title: "Edge Security & Access Logs",
    desc: "Automated web server and firewall logs rotate on a strict 30-day rolling cycle and are never sold, merged with advertising profiles, or shared with third-party data brokers.",
  },
  {
    index: "04",
    title: "Zero-Tracking Posture",
    desc: "Znxios does not deploy third-party cross-site advertising pixels, behavioral trackers, or invasive fingerprinting scripts across this website.",
  },
];

const PRIVACY_RIGHTS = [
  {
    index: "01",
    title: "Right of Access & Portability",
    desc: "Request confirmation of whether we process your personal data and receive a structured, machine-readable copy of the records we hold.",
  },
  {
    index: "02",
    title: "Right to Rectification & Erasure",
    desc: "Request immediate correction of inaccurate details or permanent deletion of your personal data where no overriding legal or contractual retention obligation applies.",
  },
  {
    index: "03",
    title: "Right to Restrict or Object",
    desc: "Object to specific processing activities or withdraw consent at any time without affecting the lawfulness of prior processing.",
  },
  {
    index: "04",
    title: "Non-Discrimination",
    desc: "Exercising any statutory privacy right under GDPR, CCPA/CPRA, or the Digital Personal Data Protection (DPDP) Act will never result in degraded service or restricted access.",
  },
];

export default function PrivacyPolicyPage() {
  const [activeId, setActiveId] = useState("scope");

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

      {/* Dark Editorial Legal Header */}
      <section className="relative w-full overflow-hidden bg-[#09080e] pt-28 pb-16 sm:pt-36 sm:pb-24 lg:pt-40 lg:pb-28">
        {/* Subtle Ambient Grid & Violet Radial Accent */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 right-0 h-[520px] w-[520px] rounded-full bg-violet-600/15 blur-[130px]" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#09080e]/40 to-[#09080e]" />
        </div>

        <div className="relative z-10 w-full px-5 sm:px-8 lg:px-14">
          <Link
            href="/"
            className="group mb-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-zinc-300 transition-colors hover:text-violet-300 sm:mb-10"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Home</span>
          </Link>

          <div className="mb-5 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-widest">
            <span className="inline-flex items-center gap-2 text-violet-300">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
              Legal & Trust
            </span>
            <span className="text-zinc-500">/</span>
            <span className="text-zinc-200">Privacy Policy</span>
            <span className="text-zinc-500">/</span>
            <span className="text-zinc-400">ZNX-LEG-PP-01</span>
          </div>

          <h1 className="max-w-5xl text-balance text-[clamp(2rem,4.6vw,4.75rem)] font-light leading-[1.06] tracking-[-0.03em] text-white">
            Privacy{" "}
            <span className="bg-gradient-to-r from-white via-violet-200 to-violet-400 bg-clip-text font-normal text-transparent">
              Policy
            </span>{" "}
            & Data Governance
          </h1>

          <p className="mt-6 max-w-3xl text-[16px] leading-[1.65] text-zinc-300/90 sm:text-[18px]">
            As an offensive cybersecurity and advisory practice, data
            minimization and cryptographic isolation are built into our
            operations by default. This policy explains what limited data Znxios
            collects, how it is protected, and how you retain full control over
            it.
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
            {/* Left Sidebar: Sticky Table of Contents */}
            <aside className="lg:col-span-3">
              <div className="lg:sticky lg:top-28">
                <p className="mb-4 font-mono text-[11px] uppercase tracking-widest text-zinc-400">
                  Contents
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

                {/* Quiet Trust & DPO Card */}
                <div className="mt-8 rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                  <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-widest text-[#6d28d9]">
                    <Lock className="h-3.5 w-3.5" />
                    <span>Data Protection Office</span>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-zinc-600">
                    Need a mutual NDA, Data Processing Agreement (DPA), or
                    security questionnaire before sharing scoping details?
                  </p>
                  <Link
                    href="#footer"
                    className="group mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#6d28d9] px-4 text-xs font-medium text-white transition-colors hover:bg-[#7c3aed]"
                  >
                    <ScrambleText text="Request DPA / NDA" />
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </div>
            </aside>

            {/* Right Main Legal Content */}
            <div className="flex flex-col gap-16 lg:col-span-9 lg:pl-4 xl:pr-12">
              {/* 01. Scope & Overview */}
              <section id="scope" className="scroll-mt-28">
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Scope and data controller commitment
                </h2>
                <div className="mt-5 space-y-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  <p>
                    This Privacy Policy governs how{" "}
                    <strong className="font-medium text-[#09080e]">
                      Znxios
                    </strong>{" "}
                    (&quot;Znxios,&quot; &quot;we,&quot; &quot;us,&quot; or
                    &quot;our&quot;) collects, processes, and safeguards
                    personal information when you visit our website, read Znxios
                    Labs advisories, submit a vulnerability disclosure, or
                    engage us for offensive security, cloud hardening, or DFIR
                    services.
                  </p>
                  <p>
                    We collect only the minimum personal information strictly
                    necessary to deliver requested services, protect our
                    infrastructure, and meet legal obligations. We never sell,
                    rent, or trade personal data.
                  </p>
                </div>

                <div className="mt-7 flex items-start gap-3.5 rounded-xl border border-violet-200 bg-violet-50/60 p-5">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#6d28d9]" />
                  <p className="text-sm leading-relaxed text-zinc-700">
                    <strong className="font-semibold text-[#09080e]">
                      Enterprise Engagement Precedence:
                    </strong>{" "}
                    Where Znxios acts as a data processor under a signed Master
                    Services Agreement (MSA), Statement of Work (SOW), or Data
                    Processing Agreement (DPA), the stricter confidentiality and
                    zero-retention terms of that contract supersede this general
                    website policy.
                  </p>
                </div>
              </section>

              {/* 02. Information We Collect */}
              <section
                id="data-collected"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Information we collect
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  Depending on how you interact with Znxios, we may process the
                  following narrowly scoped categories of information:
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {DATA_CATEGORIES.map((card) => (
                    <div
                      key={card.title}
                      className="rounded-xl border border-zinc-200 bg-zinc-50 p-5"
                    >
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[#6d28d9]">
                        {card.tag}
                      </span>
                      <h3 className="mt-2.5 text-lg font-medium tracking-tight text-[#09080e]">
                        {card.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                        {card.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* 03. How We Use Information */}
              <section
                id="how-we-use"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  How we use collected information
                </h2>
                <div className="mt-5 space-y-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  <p>
                    We process personal information solely on clear lawful bases
                    contract performance, legitimate security interests, legal
                    compliance, or your explicit consent:
                  </p>
                </div>

                <ul className="mt-6 space-y-3 border-l-2 border-violet-200 pl-5 text-[15.5px] leading-relaxed text-zinc-600">
                  <li>
                    <strong className="font-medium text-[#09080e]">
                      Scoping & Service Delivery:
                    </strong>{" "}
                    Responding to audit inquiries, preparing NDAs/SOWs, and
                    coordinating live red-team or incident response channels.
                  </li>
                  <li>
                    <strong className="font-medium text-[#09080e]">
                      Infrastructure Defense:
                    </strong>{" "}
                    Detecting automated scraping, denial-of-service attempts,
                    and unauthorized access against Znxios web properties.
                  </li>
                  <li>
                    <strong className="font-medium text-[#09080e]">
                      Coordinated Vulnerability Disclosure:
                    </strong>{" "}
                    Validating submitted security findings and communicating
                    remediation status with researchers.
                  </li>
                  <li>
                    <strong className="font-medium text-[#09080e]">
                      Legal & Regulatory Obligations:
                    </strong>{" "}
                    Maintaining required corporate, invoicing, and compliance
                    attestation records.
                  </li>
                </ul>
              </section>

              {/* 04. Client & Assessment Data Isolation */}
              <section
                id="engagement-data"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Strict isolation of client assessment & DFIR data
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  During penetration tests, adversarial AI audits, or incident
                  response engagements, Znxios operators may encounter sensitive
                  client telemetry, logs, or credentials. Every engagement is
                  governed by a four-stage isolation lifecycle:
                </p>

                <div className="mt-8 rounded-2xl border border-zinc-200 bg-[#09080e] p-5 text-white sm:p-7">
                  <div className="mb-5 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-widest text-zinc-500">
                    <span>Client Data Handling Lifecycle</span>
                    <span className="text-violet-400">
                      Zero Cross-Tenant Reuse
                    </span>
                  </div>

                  <div className="grid gap-3 md:grid-cols-4">
                    {[
                      {
                        step: "STAGE 01",
                        title: "Encrypted Intake",
                        sub: "PGP / TLS 1.3 transfer into dedicated client vault",
                        highlight: false,
                      },
                      {
                        step: "STAGE 02",
                        title: "Scoped Access",
                        sub: "Hardware-MFA access restricted to named operators",
                        highlight: false,
                      },
                      {
                        step: "STAGE 03",
                        title: "No AI Training",
                        sub: "Client artifacts are never fed to external public LLMs",
                        highlight: true,
                      },
                      {
                        step: "STAGE 04",
                        title: "Verified Purge",
                        sub: "Cryptographic erasure upon engagement closure",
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
              </section>

              {/* 05. Sharing & Subprocessors */}
              <section
                id="sharing"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Data sharing, subprocessors, and international transfers
                </h2>
                <div className="mt-5 space-y-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  <p>
                    We limit third-party access strictly to vetted
                    infrastructure providers necessary to host this website,
                    deliver encrypted email, and maintain edge security. Every
                    subprocessor is bound by written confidentiality and data
                    protection obligations.
                  </p>
                  <p>
                    Where cross-border transfers occur outside your jurisdiction
                    (including the EEA, UK, or India), Znxios relies on Standard
                    Contractual Clauses (SCCs) or equivalent statutory transfer
                    safeguards. We will notify affected clients prior to
                    complying with any legally binding disclosure demand unless
                    prohibited by law.
                  </p>
                </div>
              </section>

              {/* 06. Security & Retention */}
              <section
                id="security-retention"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Security controls, cookies, and retention schedules
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  All data handled by Znxios is encrypted in transit (TLS 1.3)
                  and at rest (AES-256-GCM), protected by hardware-backed
                  authentication and continuous audit logging:
                </p>

                <dl className="mt-8 divide-y divide-zinc-200 border-y border-zinc-200">
                  {RETENTION_LEDGER.map((item) => (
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
              </section>

              {/* 07. Your Privacy Rights */}
              <section
                id="your-rights"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Your statutory privacy rights
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  Regardless of where you operate, we extend consistent privacy
                  controls aligned with GDPR, CCPA/CPRA, and India&apos;s DPDP
                  Act. Verified requests are fulfilled within 30 calendar days:
                </p>

                <dl className="mt-8 divide-y divide-zinc-200 border-y border-zinc-200">
                  {PRIVACY_RIGHTS.map((item) => (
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
              </section>

              {/* 08. Contact & Policy Updates */}
              <section
                id="contact"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Policy updates and privacy inquiries
                </h2>
                <div className="mt-5 space-y-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  <p>
                    We may revise this Privacy Policy to reflect operational,
                    security, or regulatory changes. Material updates are
                    tracked by revising the effective date and document ID at
                    the top of this page.
                  </p>
                  <p>
                    To exercise a data subject request, request our current
                    subprocessor list, or report a privacy concern, email{" "}
                    <a
                      href="mailto: connect.znxios@gmail.com"
                      className="font-medium text-[#6d28d9] underline decoration-violet-300 underline-offset-4 hover:text-[#7c3aed]"
                    >
                      connect.znxios@gmail.com
                    </a>
                    .
                  </p>
                </div>

                {/* Bottom Trust & Disclosure Strip */}
                <div className="mt-12 flex flex-col justify-between gap-6 rounded-2xl bg-[#09080e] p-6 text-white sm:flex-row sm:items-center sm:p-8">
                  <div className="max-w-xl">
                    <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-violet-400">
                      <ShieldCheck className="h-4 w-4" />
                      <span>Znxios Trust & Assurance</span>
                    </div>
                    <h3 className="mt-2.5 text-xl font-light tracking-tight text-white sm:text-2xl">
                      Have a security concern or need our compliance pack?
                    </h3>
                  </div>

                  <Link
                    href="#footer"
                    className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-violet-400/35 bg-[#6d28d9] px-6 text-sm font-medium text-white transition-colors hover:bg-[#7c3aed]"
                  >
                    <ScrambleText text="Contact Trust Team" />
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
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
