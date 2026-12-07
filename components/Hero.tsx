"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ShieldAlert, ArrowUpRight } from "lucide-react";
import { InteractiveDots, ScrambleText } from "./ui";

const STANDARDS_AND_SECTORS = [
  "CREST",
  "OWASP",
  "MITRE ATT&CK",
  "ISO 27001",
  "SOC 2 TYPE II",
  "NIST CSF",
  "FINTECH",
  "DEFENSE",
  "HEALTHCARE",
  "CRITICAL INFRA",
  "AI SECURITY",
  "ZERO TRUST",
];

export function Hero() {
  return (
    <section className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#09080e] text-white">
      {/* Full-Bleed Enhanced Banner Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          initial={{ scale: 1.04, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.85 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-full w-full"
        >
          <Image
            src="/banner.png"
            alt="Znxios Security Operations"
            fill
            priority
            sizes="100vw"
            className="h-full w-full object-cover object-center contrast-[1.08] saturate-[1.12]"
          />
        </motion.div>

        {/* Soft bottom fade & radial edge vignette for text legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#09080e] via-[#09080e]/45 to-[#09080e]/30" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(9,8,14,0.35)_0%,rgba(9,8,14,0.85)_100%)]" />
      </div>

      {/* Centered Hero Focal Point with Generous Top & Bottom Padding */}
      <div className="relative z-10 flex w-full flex-1 flex-col items-center justify-center px-5 pt-36 pb-20 text-center sm:px-8 sm:pt-44 sm:pb-24 lg:px-14 lg:pt-52 lg:pb-28">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="flex w-full max-w-5xl flex-col items-center"
        >
          <h1 className="text-balance text-[clamp(2.35rem,5.8vw,5.75rem)] font-light leading-[1.05] tracking-[-0.03em] text-white drop-shadow-[0_6px_32px_rgba(9,8,14,0.9)]">
            Offensive security that{" "}
            <span className="bg-gradient-to-r from-white via-violet-200 to-violet-400 bg-clip-text font-normal text-transparent">
              outpaces
            </span>{" "}
            the threat
          </h1>

          {/* Centered CTAs */}
          <div className="mt-9 flex w-full max-w-xs flex-col items-center justify-center gap-3.5 sm:mt-11 sm:max-w-none sm:flex-row">
            <Link
              href="#footer"
              className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-violet-400/35 bg-[#6d28d9] px-7 text-sm font-medium text-white shadow-[0_10px_30px_rgba(9,8,14,0.65)] transition-all hover:bg-[#7c3aed] sm:w-auto"
            >
              <ScrambleText text="Book Security Audit" />
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <Link
              href="#footer"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.16] bg-[#09080e]/80 px-6 text-sm font-medium text-zinc-100 backdrop-blur-md transition-colors hover:border-white/30 hover:bg-white/[0.08] hover:text-white sm:w-auto"
            >
              <ShieldAlert className="h-4 w-4 text-violet-400" />
              <ScrambleText text="Emergency IR" />
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Edge-to-Edge Bottom Standards Marquee */}
      <div className="relative z-10 w-full pb-14 sm:pb-16 lg:pb-20">
        <div className="h-px w-full bg-white/[0.1]" />

        <div className="my-8 overflow-hidden sm:my-10">
          <div className="animate-marquee flex items-center gap-12 sm:gap-16 md:gap-24">
            {[...STANDARDS_AND_SECTORS, ...STANDARDS_AND_SECTORS].map(
              (item, idx) => (
                <span
                  key={idx}
                  className="shrink-0 select-none font-mono text-xs font-medium tracking-[0.18em] text-zinc-400 transition-colors hover:text-violet-400 sm:text-sm"
                >
                  {item}
                </span>
              ),
            )}
          </div>
        </div>

        <div className="w-full px-4 sm:px-8 lg:px-14">
          <InteractiveDots />
        </div>
      </div>
    </section>
  );
}
