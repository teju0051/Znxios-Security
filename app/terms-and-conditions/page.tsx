"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Scale,
  FileCheck2,
  AlertTriangle,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ScrambleText } from "@/components/ui";

const TOC_ITEMS = [
  { index: "01", id: "acceptance", label: "Acceptance of Terms" },
  { index: "02", id: "research-use", label: "Advisories & PoC Code" },
  { index: "03", id: "acceptable-use", label: "Authorized Use" },
  { index: "04", id: "engagements", label: "Client Engagements" },
  { index: "05", id: "intellectual-property", label: "Intellectual Property" },
  { index: "06", id: "disclaimers", label: "Disclaimers & Liability" },
  { index: "07", id: "indemnity-law", label: "Indemnity & Jurisdiction" },
  { index: "08", id: "legal-contact", label: "Updates & Contact" },
];

const METADATA = [
  { label: "Document ID", value: "ZNX-LEG-TC-01" },
  { label: "Effective Date", value: "November 22, 2026" },
  { label: "Applies To", value: "Web Properties & Labs" },
  { label: "Legal Contact", value: " connect.znxios@gmail.com" },
];

const RESEARCH_BOUNDARIES = [
  {
    tag: "DEFENSIVE PURPOSE",
    title: "Educational & Hardening Use",
    desc: "Technical advisories, exploit traces, and remediation snippets published by Znxios Labs are provided strictly to help defenders harden systems they own or are explicitly authorized to test.",
  },
  {
    tag: "NO UNAUTHORIZED TESTING",
    title: "Zero Implicit Permission",
    desc: "Accessing this site or referencing our research never grants authorization to probe, scan, or test third-party infrastructure or Znxios properties outside our Responsible Disclosure policy.",
  },
  {
    tag: "OPERATOR RESPONSIBILITY",
    title: "Sole Assumption of Risk",
    desc: "You are solely responsible for validating any configuration, eBPF policy, firewall rule, or code snippet in a non-production environment before deploying it to live systems.",
  },
];

const LIABILITY_LEDGER = [
  {
    index: "01",
    title: 'Provided "As-Is" Without Warranty',
    desc: 'This website, all Znxios Labs publications, and sample remediation code are provided on an "as-is" and "as-available" basis without express or implied warranties of merchantability, fitness for a particular purpose, or non-infringement.',
  },
  {
    index: "02",
    title: "No Guarantee of Absolute Security",
    desc: "Cybersecurity is continuous risk reduction rather than absolute immunity. Implementing recommendations from public advisories does not guarantee immunity against zero-day threats or novel adversary tactics.",
  },
  {
    index: "03",
    title: "Exclusion of Indirect Damages",
    desc: "To the fullest extent permitted by law, Znxios shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including lost profits, service outages, or data loss arising from site use.",
  },
  {
    index: "04",
    title: "Third-Party Links & References",
    desc: "Advisories may reference external CVEs, vendor patches, or open-source repositories. Znxios does not control and is not responsible for the availability, accuracy, or security of external websites.",
  },
];

const IP_LEDGER = [
  {
    index: "01",
    title: "Znxios Brand & Editorial Content",
    desc: "All trademarks, logos, visual layouts, redacted case study briefs, and written research published on this site remain the exclusive intellectual property of Znxios or its licensors.",
  },
  {
    index: "02",
    title: "Defensive Code Snippets",
    desc: "Unless explicitly marked under a separate open-source license, defensive configuration and code examples in Znxios Labs articles may be adapted for internal organizational hardening with attribution, but may not be repackaged or resold commercially.",
  },
  {
    index: "03",
    title: "Client Deliverables & Ownership",
    desc: "Intellectual property ownership over custom audit reports, proofs-of-concept, and proprietary testing tools used during paid engagements is governed exclusively by the applicable MSA and SOW.",
  },
];

export default function TermsAndConditionsPage() {
  const [activeId, setActiveId] = useState("acceptance");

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
            <span className="text-zinc-200">Terms & Conditions</span>
            <span className="text-zinc-500">/</span>
            <span className="text-zinc-400">ZNX-LEG-TC-01</span>
          </div>

          <h1 className="max-w-5xl text-balance text-[clamp(2rem,4.6vw,4.75rem)] font-light leading-[1.06] tracking-[-0.03em] text-white">
            Terms{" "}
            <span className="bg-gradient-to-r from-white via-violet-200 to-violet-400 bg-clip-text font-normal text-transparent">
              &amp; Conditions
            </span>{" "}
            of Use
          </h1>

          <p className="mt-6 max-w-3xl text-[16px] leading-[1.65] text-zinc-300/90 sm:text-[18px]">
            These Terms govern your access to Znxios web properties, Znxios Labs
            threat intelligence publications, and technical resources. Paid
            offensive security and advisory engagements remain governed by
            separately executed Rules of Engagement and service contracts.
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

                {/* Quiet Legal & MSA Box */}
                <div className="mt-8 rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                  <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-widest text-[#6d28d9]">
                    <Scale className="h-3.5 w-3.5" />
                    <span>Enterprise Contracts</span>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-zinc-600">
                    Procurement or legal reviewing an upcoming assessment?
                    Request our standard MSA, Mutual NDA, and Rules of
                    Engagement template.
                  </p>
                  <Link
                    href="#footer"
                    className="group mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#6d28d9] px-4 text-xs font-medium text-white transition-colors hover:bg-[#7c3aed]"
                  >
                    <ScrambleText text="Request Legal Pack" />
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </div>
            </aside>

            {/* Right Main Legal Content */}
            <div className="flex flex-col gap-16 lg:col-span-9 lg:pl-4 xl:pr-12">
              {/* 01. Acceptance of Terms */}
              <section id="acceptance" className="scroll-mt-28">
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Acceptance and binding scope
                </h2>
                <div className="mt-5 space-y-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  <p>
                    By accessing or using this website, reading Znxios Labs
                    threat advisories, or submitting inquiries to{" "}
                    <strong className="font-medium text-[#09080e]">
                      Znxios
                    </strong>{" "}
                    (&quot;Znxios,&quot; &quot;we,&quot; &quot;us,&quot; or
                    &quot;our&quot;), you agree to be bound by these Terms and
                    Conditions and our{" "}
                    <Link
                      href="/privacy-policy"
                      className="font-medium text-[#6d28d9] underline decoration-violet-300 underline-offset-4 hover:text-[#7c3aed]"
                    >
                      Privacy Policy
                    </Link>
                    . If you are accessing these materials on behalf of an
                    organization, you represent that you have authority to bind
                    that organization to these Terms.
                  </p>
                  <p>
                    If you do not agree with any provision of these Terms, you
                    must immediately discontinue use of this website and its
                    published resources.
                  </p>
                </div>

                <div className="mt-7 flex items-start gap-3.5 rounded-xl border border-violet-200 bg-violet-50/60 p-5">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#6d28d9]" />
                  <p className="text-sm leading-relaxed text-zinc-700">
                    <strong className="font-semibold text-[#09080e]">
                      Contractual Precedence:
                    </strong>{" "}
                    For active clients, any executed Master Services Agreement
                    (MSA), Statement of Work (SOW), or written Rules of
                    Engagement (RoE) strictly supersedes these general website
                    Terms with respect to contracted security assessments.
                  </p>
                </div>
              </section>

              {/* 02. Advisories & PoC Code */}
              <section
                id="research-use"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Use of Znxios Labs advisories and technical PoCs
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  Znxios Labs publishes vulnerability analyses, exploit chains,
                  and defensive engineering patterns to raise collective
                  security posture. Use of these technical materials is subject
                  to three strict conditions:
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {RESEARCH_BOUNDARIES.map((card) => (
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

              {/* 03. Authorized Use & Prohibited Conduct */}
              <section
                id="acceptable-use"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Authorized use and prohibited conduct
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  You agree to use this website lawfully and refrain from any
                  activity that disrupts our services or infringes on our
                  infrastructure or reputation. Specifically, you may not:
                </p>

                <ul className="mt-6 space-y-3 border-l-2 border-violet-200 pl-5 text-[15.5px] leading-relaxed text-zinc-600">
                  <li>
                    <strong className="font-medium text-[#09080e]">
                      Unauthorized Probing or Disruption:
                    </strong>{" "}
                    Launch denial-of-service attacks, automated vulnerability
                    floods, credential stuffing, or unauthorized access attempts
                    against Znxios servers or third-party infrastructure.
                  </li>
                  <li>
                    <strong className="font-medium text-[#09080e]">
                      Malicious Repurposing:
                    </strong>{" "}
                    Weaponize any sanitized payload, diagram, or research note
                    published on this site against targets without explicit
                    written authorization from the asset owner.
                  </li>
                  <li>
                    <strong className="font-medium text-[#09080e]">
                      Automated Scraping &amp; Impersonation:
                    </strong>{" "}
                    Bulk-harvest content to mirror our platform, forge
                    affiliation with Znxios operators, or falsely claim Znxios
                    certification or audit attestation.
                  </li>
                  <li>
                    <strong className="font-medium text-[#09080e]">
                      Form Abuse:
                    </strong>{" "}
                    Submit fabricated incident alerts, malicious payloads, or
                    unsolicited commercial spam through our scoping or
                    disclosure channels.
                  </li>
                </ul>
              </section>

              {/* 04. Client Engagements & Rules of Engagement */}
              <section
                id="engagements"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Commercial security engagements &amp; authorization
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  No penetration test, red-team simulation, or DFIR deployment
                  begins from a website inquiry alone. Every Znxios engagement
                  requires formal written authorization and four binding gates
                  before a single packet is sent:
                </p>

                <div className="mt-8 rounded-2xl border border-zinc-200 bg-[#09080e] p-5 text-white sm:p-7">
                  <div className="mb-5 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-widest text-zinc-500">
                    <span>Pre-Engagement Authorization Gates</span>
                    <span className="text-violet-400">
                      Written RoE Required
                    </span>
                  </div>

                  <div className="grid gap-3 md:grid-cols-4">
                    {[
                      {
                        step: "GATE 01",
                        title: "Mutual NDA",
                        sub: "Bilateral confidentiality prior to architecture sharing",
                        highlight: false,
                      },
                      {
                        step: "GATE 02",
                        title: "MSA & SOW",
                        sub: "Defined deliverables, pricing, SLAs & liability caps",
                        highlight: false,
                      },
                      {
                        step: "GATE 03",
                        title: "Rules of Engagement",
                        sub: "Explicit IP/domain allowlists, windows & kill-switch contacts",
                        highlight: true,
                      },
                      {
                        step: "GATE 04",
                        title: "Asset Verification",
                        sub: "Proof of legal ownership or third-party cloud consent",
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

              {/* 05. Intellectual Property */}
              <section
                id="intellectual-property"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Intellectual property and licensing
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  All proprietary methodologies, editorial writing, graphics,
                  and tooling showcased on this website are protected by
                  applicable copyright and trademark laws:
                </p>

                <dl className="mt-8 divide-y divide-zinc-200 border-y border-zinc-200">
                  {IP_LEDGER.map((item) => (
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

              {/* 06. Disclaimers & Limitation of Liability */}
              <section
                id="disclaimers"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Disclaimers and limitation of liability
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  While our research undergoes rigorous internal technical
                  verification, public articles cannot account for every custom
                  production topology:
                </p>

                <dl className="mt-8 divide-y divide-zinc-200 border-y border-zinc-200">
                  {LIABILITY_LEDGER.map((item) => (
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

              {/* 07. Indemnification & Governing Law */}
              <section
                id="indemnity-law"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Indemnification, severability, and governing law
                </h2>
                <div className="mt-5 space-y-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  <p>
                    You agree to indemnify, defend, and hold harmless Znxios,
                    its directors, engineers, and affiliates from any claims,
                    liabilities, damages, or legal fees arising from your breach
                    of these Terms, unlawful use of Znxios Labs technical
                    content, or unauthorized testing of third-party systems.
                  </p>
                  <p>
                    These Terms are governed by and construed in accordance with
                    the laws of India, without regard to conflict-of-law
                    principles, and any disputes arising solely under these
                    website Terms shall be subject to the exclusive jurisdiction
                    of competent courts in Maharashtra, India (unless otherwise
                    specified in an enterprise MSA). If any clause is held
                    unenforceable, the remaining provisions remain in full force
                    and effect.
                  </p>
                </div>
              </section>

              {/* 08. Updates & Legal Contact */}
              <section
                id="legal-contact"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Modifications and legal notices
                </h2>
                <div className="mt-5 space-y-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  <p>
                    Znxios reserves the right to update or modify these Terms at
                    any time. Revisions take effect upon posting with an updated
                    effective date and document ID. Continued use of the site
                    after changes are posted constitutes acceptance of the
                    revised Terms.
                  </p>
                  <p>
                    For legal notices, licensing inquiries, or contract review,
                    contact{" "}
                    <a
                      href="mailto: connect.znxios@gmail.com"
                      className="font-medium text-[#6d28d9] underline decoration-violet-300 underline-offset-4 hover:text-[#7c3aed]"
                    >
                      connect.znxios@gmail.com
                    </a>
                    .
                  </p>
                </div>

                {/* Bottom Legal & Governance Strip */}
                <div className="mt-12 flex flex-col justify-between gap-6 rounded-2xl bg-[#09080e] p-6 text-white sm:flex-row sm:items-center sm:p-8">
                  <div className="max-w-xl">
                    <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-violet-400">
                      <FileCheck2 className="h-4 w-4" />
                      <span>Znxios Legal &amp; Governance</span>
                    </div>
                    <h3 className="mt-2.5 text-xl font-light tracking-tight text-white sm:text-2xl">
                      Ready to initiate an NDA or review our Rules of
                      Engagement?
                    </h3>
                  </div>

                  <Link
                    href="#footer"
                    className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-violet-400/35 bg-[#6d28d9] px-6 text-sm font-medium text-white transition-colors hover:bg-[#7c3aed]"
                  >
                    <ScrambleText text="Contact Legal Team" />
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
