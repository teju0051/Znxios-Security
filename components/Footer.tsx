"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, ExternalLink, Mail } from "lucide-react";
import { siteConfig, hasRealFounderName } from "@/lib/site-config";

const SERVICE_LINKS = [
  { label: "Offensive Red Teaming", href: "/#capabilities" },
  { label: "Cloud & Zero-Trust", href: "/#capabilities" },
  { label: "24/7 Incident Response", href: "/#capabilities" },
  { label: "AI & LLM Security Auditing", href: "/#capabilities" },
];

const COMPANY_LINKS = [
  { label: "Methodology", href: "/#why-znxis" },
  { label: "Assurance & Compliance", href: "/#assurance" },
  { label: "Threat Intelligence", href: "/#intel" },
  { label: "About Znxios", href: "/#company" },
  {
    label: hasRealFounderName()
      ? `Founder — ${siteConfig.founder.name}`
      : "Founder",
    href: "/founder",
  },
  { label: "Responsible Disclosure", href: "/responsible-disclosure" },
];

const LINKEDIN_URL =
  siteConfig.socials.linkedin || siteConfig.founder.socials.linkedin;

export function Footer() {
  return (
    <footer
      id="footer"
      className="relative w-full border-t border-white/[0.08] bg-[#09080e] pt-16 text-white sm:pt-20 lg:pt-24"
    >
      <div className="w-full px-5 sm:px-8 lg:px-14">
        {/* Top Row: Logo + About (Left) & Links (Right) */}
        <div className="grid gap-12 pb-14 lg:grid-cols-12 lg:gap-16 lg:pb-20">
          {/* Left: Brand Logo & Short About */}
          <div className="lg:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center transition-opacity hover:opacity-90"
            >
              <Image
                src="/logo.png"
                alt="Znxios Security"
                width={220}
                height={56}
                className="h-11 w-auto object-contain sm:h-12"
              />
            </Link>

            <p className="mt-5 max-w-md text-[15px] leading-[1.7] text-zinc-400">
              Znxios Security is a specialized cybersecurity consultancy focused
              on offensive red teaming, cloud and AI infrastructure hardening,
              and rapid breach containment pairing exploit-verified research
              with hands-on engineering remediation.
            </p>
          </div>

          {/* Right: Link Columns */}
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:col-span-7 lg:pl-8">
            {/* Capabilities */}
            <div>
              <h2 className="mb-4 font-mono text-[11px] uppercase tracking-widest text-zinc-500">
                Capabilities
              </h2>
              <ul className="flex flex-col gap-3 text-sm text-zinc-300">
                {SERVICE_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Znxios */}
            <div>
              <h2 className="mb-4 font-mono text-[11px] uppercase tracking-widest text-zinc-500">
                Znxios
              </h2>
              <ul className="flex flex-col gap-3 text-sm text-zinc-300">
                {COMPANY_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a
                    href="https://pixvertesa.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-violet-300 transition-colors hover:text-violet-200"
                  >
                    <span>AI Image Detector</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact & Social */}
            <div className="col-span-2 sm:col-span-1">
              <h2 className="mb-4 font-mono text-[11px] uppercase tracking-widest text-zinc-500">
                Connect
              </h2>
              <ul className="flex flex-col gap-3 text-sm text-zinc-300">
                <li>
                  <a
                    href={`mailto:${siteConfig.contactEmail}`}
                    className="inline-flex items-center gap-2 font-mono text-xs text-zinc-200 transition-colors hover:text-violet-300"
                  >
                    <Mail className="h-3.5 w-3.5 text-violet-400" />
                    <span>{siteConfig.contactEmail}</span>
                  </a>
                </li>
                {LINKEDIN_URL && (
                  <li>
                    <a
                      href={LINKEDIN_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-white"
                    >
                      <span>LinkedIn</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" />
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Hairline Divider */}
        <hr className="w-full border-0 border-t border-white/[0.08]" />

        {/* Bottom Legal Bar */}
        <div className="flex flex-col-reverse items-start justify-between gap-4 py-7 sm:flex-row sm:items-center">
          <p className="font-mono text-xs text-zinc-500">
            &copy; 2026 Znxios Security · Owned by T-Service Group · Managed by
            Zen-Tech India &amp; International · Singapore CBD
          </p>

          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            <li>
              <Link
                href="/privacy-policy"
                className="transition-colors hover:text-zinc-200"
              >
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link
                href="/terms-and-conditions"
                className="transition-colors hover:text-zinc-200"
              >
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
