"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { ScrambleText, SectionLabel } from "./ui";
import { siteConfig, hasRealFounderName } from "@/lib/site-config";

// Replace with your local team photo in public/images/znxis-team.jpg
const TEAM_IMAGE = "/team.png";

const PILLARS = [
  {
    index: "01",
    label: "Origin",
    value:
      "Founded 13 September 2025 by Tejas Sushil Shinde · Owned by T-Service Group",
  },
  {
    index: "02",
    label: "Mandate",
    value: "Offensive security, red teaming & zero-day defense",
  },
  {
    index: "03",
    label: "Standard",
    value: "Exploit-verified research with direct engineering remediation",
  },
  {
    index: "04",
    label: "Discretion",
    value: "Zero-knowledge operations & encrypted client vaults",
  },
];

export function AboutUs() {
  return (
    <section
      id="company"
      className="relative w-full scroll-mt-20 overflow-hidden bg-[#09080e] py-20 text-white sm:py-28 lg:py-36"
    >
      <div className="w-full px-5 sm:px-8 lg:px-14">
        {/* Header Row */}
        <div className="mb-10 sm:mb-14 lg:mb-20">
          <SectionLabel light>About Znxios</SectionLabel>
        </div>

        {/* Asymmetric Editorial Split */}
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          {/* Left: Editorial Team Photo */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#110f1a] sm:aspect-[16/11] lg:aspect-[4/5]">
              <img
                src={TEAM_IMAGE}
                alt="Znxios Security Team"
                className="h-full w-full object-cover object-center contrast-[1.06] saturate-[0.9] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09080e]/75 via-[#09080e]/10 to-transparent" />
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3 font-mono text-[11px] uppercase tracking-widest text-zinc-500">
              <span>Znxios Security Team</span>
              <span>Est. 13.09.2025</span>
            </div>
          </motion.div>

          {/* Right: Editorial Copy + Minimal Hairline Spec Ledger */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.65,
              delay: 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex flex-col justify-between lg:col-span-7 lg:pl-4 xl:pl-8"
          >
            <h2 className="text-balance text-[clamp(2rem,3.8vw,4.25rem)] font-light leading-[1.08] tracking-[-0.03em] text-white">
              Security built by{" "}
              <span className="bg-gradient-to-r from-white via-violet-200 to-violet-400 bg-clip-text font-normal text-transparent">
                operators
              </span>
              , not compliance checklists.
            </h2>

            <div className="mt-6 space-y-4 text-[15.5px] leading-[1.68] text-zinc-400 sm:mt-8 sm:space-y-5 sm:text-[17px] lg:max-w-3xl">
              <p>
                Founded on{" "}
                <span className="font-medium text-zinc-100">
                  13th September 2025
                </span>{" "}
                by{" "}
                <Link
                  href="/founder"
                  className="font-medium text-violet-200 underline decoration-violet-400/40 underline-offset-4 transition-colors hover:text-white"
                >
                  Mr. Tejas Sushil Shinde
                </Link>{" "}
                (CEO of Zen-Tech India, Director &amp; Board Member at T-Service
                Group Global), owned by{" "}
                <span className="font-medium text-zinc-100">
                  T-Service Group
                </span>{" "}
                and managed by{" "}
                <span className="font-medium text-zinc-100">
                  Zen-Tech India &amp; International
                </span>
                , Znxios is a specialized cybersecurity consultancy
                headquartered in Singapore Central Business District (CBD),
                focused on defending modern infrastructure against real
                adversaries.
              </p>
              <p>
                We pair deep offensive research with hands-on systems
                engineering identifying critical attack paths early and working
                directly with your team until every gap is closed.
              </p>
            </div>

            {/* Minimal Hairline Ledger */}
            <dl className="mt-10 divide-y divide-white/[0.08] border-y border-white/[0.08] sm:mt-12">
              {PILLARS.map((item) => (
                <div
                  key={item.label}
                  className="grid gap-1.5 py-4 transition-colors hover:bg-white/[0.02] sm:grid-cols-12 sm:items-baseline sm:gap-4 sm:py-5"
                >
                  <dt className="flex items-center gap-3 font-mono text-[11.5px] uppercase tracking-widest text-violet-400 sm:col-span-4">
                    <span className="text-zinc-600">{item.index}</span>
                    <span>{item.label}</span>
                  </dt>
                  <dd className="text-[15px] leading-relaxed text-zinc-200 sm:col-span-8 sm:text-[16px]">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            {/* Quiet Action Row */}
            <div className="mt-9 flex flex-col items-start gap-4 sm:mt-10 sm:flex-row sm:items-center sm:gap-7">
              <a
                href="#capabilities"
                className="inline-flex h-11 items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-zinc-400 underline decoration-white/20 underline-offset-4 transition-colors hover:text-violet-300 hover:decoration-violet-400"
              >
                <span>View Capabilities</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <Link
                href="/founder"
                className="inline-flex h-11 items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-zinc-400 underline decoration-white/20 underline-offset-4 transition-colors hover:text-violet-300 hover:decoration-violet-400"
              >
                <span>
                  {hasRealFounderName()
                    ? `Meet ${siteConfig.founder.name}`
                    : "Founder Profile"}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
