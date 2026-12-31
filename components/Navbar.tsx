"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  KeyRound,
  ArrowUpRight,
  ExternalLink,
  Search,
  Check,
  Terminal,
  X,
  Command,
  Clock,
} from "lucide-react";
import { ScrambleText } from "./ui";
import { siteConfig } from "@/lib/site-config";

const SERVICES = [
  {
    index: "01",
    label: "Offensive Red Teaming",
    desc: "Adversary emulation, zero-day research & exploit-verified testing.",
    meta: "CREST / MITRE",
    href: "/#capabilities",
  },
  {
    index: "02",
    label: "Cloud & Zero-Trust",
    desc: "AWS, GCP, and Kubernetes hardening with identity boundary audits.",
    meta: "MULTI-CLOUD",
    href: "/#capabilities",
  },
  {
    index: "03",
    label: "AI & LLM Security Auditing",
    desc: "Prompt injection, RAG poisoning, and agentic tool-abuse assessments.",
    meta: "OWASP LLM",
    href: "/#capabilities",
  },
  {
    index: "04",
    label: "24/7 Incident Response",
    desc: "Rapid breach containment, DFIR forensics & executive crisis ops.",
    meta: "< 15M SLA",
    href: "/#capabilities",
  },
];

type ProductItem = {
  label: string;
  desc: string;
  meta: string;
  href: string;
  status: "live" | "soon";
  external?: boolean;
};

const PRODUCTS: ProductItem[] = [
  {
    label: "AI Image Detector",
    desc: "Deepfake & synthetic media forensics for social engineering and KYC defense.",
    meta: "LIVE · 99.997% ACCURACY",
    href: "https://pixvertesa.vercel.app/",
    status: "live",
    external: true,
  },
  {
    label: "Znxios Recon",
    desc: "Passive-first attack surface scanner for subdomains, TLS, headers, and misconfigs.",
    meta: "LIVE · FREE TOOL",
    href: "/recon",
    status: "live",
  },
  {
    label: "Znxios Shield (AI Guard)",
    desc: "Real-time prompt injection firewall, jailbreak blocker, and PII redaction proxy for LLMs.",
    meta: "LIVE · AI GUARDRAIL",
    href: "/shield",
    status: "live",
  },
  {
    label: "Znxios API Probe",
    desc: "JWT algorithm confusion & OpenAPI/Swagger security inspector for dev teams.",
    meta: "COMING SOON · APPSEC",
    href: "#footer",
    status: "soon",
  },
];

const NAV_LINKS = [
  { label: "Methodology", href: "/#why-znxis" },
  { label: "Assurance", href: "/#assurance" },
  { label: "Threat Intel", href: "/#intel" },
  { label: "Pricing", href: "/pricing" },
  { label: "Company", href: "/#company" },
];

const CMD_ACTIONS = [
  {
    label: "Launch Znxios Shield (AI Guardrail & Prompt Proxy)",
    href: "/shield",
    type: "nav",
  },
  {
    label: "Launch Znxios Recon (Attack Surface Scanner)",
    href: "/recon",
    type: "nav",
  },
  {
    label: "Launch AI Image Detector (Deepfake Forensics)",
    href: "https://pixvertesa.vercel.app",
    type: "external",
  },
  { label: "View Pricing & Engagement Tiers", href: "/pricing", type: "nav" },
  {
    label: "Jump to Services & Playbooks",
    href: "/#capabilities",
    type: "nav",
  },
  { label: "Jump to Methodology", href: "/#why-znxis", type: "nav" },
  {
    label: "Jump to Assurance & Compliance",
    href: "/#assurance",
    type: "nav",
  },
  { label: "Jump to Threat Intelligence", href: "/#intel", type: "nav" },
  { label: "Jump to About Znxios", href: "/#company", type: "nav" },
  { label: "Request a Security Audit", href: "#footer", type: "action" },
  {
    label: "Emergency 24/7 Incident Response",
    href: `mailto:${siteConfig.irEmail}`,
    type: "urgent",
  },
];

const PGP_FINGERPRINT = siteConfig.pgpFingerprint;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<
    "services" | "products" | null
  >(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [copiedPgp, setCopiedPgp] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 30);
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(y / docHeight, 1) : 0);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setCmdOpen(false);
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleCopyPgp = () => {
    navigator.clipboard?.writeText(PGP_FINGERPRINT);
    setCopiedPgp(true);
    setTimeout(() => setCopiedPgp(false), 2000);
  };

  const filteredActions = CMD_ACTIONS.filter((a) =>
    a.label.toLowerCase().includes(cmdQuery.toLowerCase()),
  );

  const isFloatingGlass = scrolled && !mobileOpen;

  return (
    <>
      <header
        className={`fixed top-0 left-0 z-50 w-full transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isFloatingGlass ? "pt-3 px-5 sm:px-8 lg:px-14" : "pt-0 px-0"
        }`}
        onMouseLeave={() => {
          setOpenDropdown(null);
          setHoveredLink(null);
        }}
      >
        <div
          className={`relative mx-auto flex w-full items-center justify-between gap-3 transition-[background-color,border-color,padding,box-shadow,border-radius] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isFloatingGlass
              ? "rounded-2xl border border-violet-400/25 bg-[#0d0a1a]/82 px-4 py-2.5 sm:px-6 shadow-[0_20px_50px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-2xl"
              : mobileOpen
                ? "rounded-none border-b border-white/[0.08] bg-[#09080e] px-5 py-3.5 sm:px-8 lg:px-14"
                : "rounded-none border border-transparent bg-transparent px-5 py-4 sm:px-8 lg:px-14"
          }`}
        >
          {/* Left: Brand Logo */}
          <Link
            href="/"
            className="flex shrink-0 items-center text-white transition-opacity hover:opacity-90"
          >
            <Image
              src="/logo.png"
              alt="Znxios Security"
              width={220}
              height={56}
              priority
              className={`w-auto object-contain transition-all duration-500 ${
                isFloatingGlass ? "h-9 sm:h-10 lg:h-11" : "h-10 sm:h-11 lg:h-12"
              }`}
            />
          </Link>

          {/* Center: Clean Unboxed Navigation */}
          <nav className="hidden items-center gap-1 lg:flex">
            {/* Services Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => {
                setOpenDropdown("services");
                setHoveredLink("services");
              }}
            >
              <button
                type="button"
                aria-expanded={openDropdown === "services"}
                onClick={() =>
                  setOpenDropdown((prev) =>
                    prev === "services" ? null : "services",
                  )
                }
                className={`relative z-10 flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm transition-colors hover:text-white ${
                  isFloatingGlass ? "text-violet-100/90" : "text-zinc-200"
                }`}
              >
                {hoveredLink === "services" && (
                  <motion.span
                    layoutId="znxios-nav-pill"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    className={`absolute inset-0 -z-10 rounded-lg ${
                      isFloatingGlass ? "bg-violet-400/15" : "bg-white/[0.08]"
                    }`}
                  />
                )}
                <ScrambleText text="Services" />
                <span
                  className={`h-1 w-1 rounded-full transition-colors ${
                    openDropdown === "services"
                      ? "bg-violet-400"
                      : isFloatingGlass
                        ? "bg-violet-300/60"
                        : "bg-zinc-400"
                  }`}
                />
              </button>

              <AnimatePresence>
                {openDropdown === "services" && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute top-full left-0 w-[400px] pt-3"
                  >
                    <div className="overflow-hidden rounded-xl border border-violet-400/20 bg-[#0b0a12]/95 shadow-[0_24px_60px_rgba(0,0,0,0.85)] backdrop-blur-xl">
                      <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2.5 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                        <span>Capabilities</span>
                        <span>Znxios Security</span>
                      </div>

                      <div className="divide-y divide-white/[0.06]">
                        {SERVICES.map((item) => (
                          <Link
                            key={item.label}
                            href={item.href}
                            onClick={() => setOpenDropdown(null)}
                            className="group flex items-start gap-3.5 px-4 py-3.5 transition-colors hover:bg-violet-500/[0.08]"
                          >
                            <span className="mt-0.5 font-mono text-[11px] text-zinc-500 transition-colors group-hover:text-violet-400">
                              {item.index}
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[14px] font-medium text-zinc-100 transition-colors group-hover:text-white">
                                  {item.label}
                                </span>
                                <span className="font-mono text-[10px] tracking-wider text-zinc-500 transition-colors group-hover:text-violet-400">
                                  {item.meta}
                                </span>
                              </div>
                              <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-400">
                                {item.desc}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>

                      <div className="flex items-center justify-between border-t border-white/[0.07] bg-white/[0.02] px-4 py-2.5">
                        <Link
                          href="#footer"
                          onClick={() => setOpenDropdown(null)}
                          className="group inline-flex items-center gap-1.5 text-xs font-medium text-violet-400 transition-colors hover:text-violet-300"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                          <span>24/7 Emergency Escalation</span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </Link>

                        <button
                          type="button"
                          onClick={handleCopyPgp}
                          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-400 transition-colors hover:text-white"
                        >
                          {copiedPgp ? (
                            <>
                              <Check className="h-3 w-3 text-violet-400" />
                              <span className="text-violet-300">Copied</span>
                            </>
                          ) : (
                            <>
                              <KeyRound className="h-3 w-3" />
                              <span>PGP</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Products Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => {
                setOpenDropdown("products");
                setHoveredLink("products");
              }}
            >
              <button
                type="button"
                aria-expanded={openDropdown === "products"}
                onClick={() =>
                  setOpenDropdown((prev) =>
                    prev === "products" ? null : "products",
                  )
                }
                className={`relative z-10 flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm transition-colors hover:text-white ${
                  isFloatingGlass ? "text-violet-100/90" : "text-zinc-200"
                }`}
              >
                {hoveredLink === "products" && (
                  <motion.span
                    layoutId="znxios-nav-pill"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    className={`absolute inset-0 -z-10 rounded-lg ${
                      isFloatingGlass ? "bg-violet-400/15" : "bg-white/[0.08]"
                    }`}
                  />
                )}
                <ScrambleText text="Products" />
                <span
                  className={`h-1 w-1 rounded-full transition-colors ${
                    openDropdown === "products"
                      ? "bg-violet-400"
                      : isFloatingGlass
                        ? "bg-violet-300/60"
                        : "bg-zinc-400"
                  }`}
                />
              </button>

              <AnimatePresence>
                {openDropdown === "products" && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute top-full left-0 w-[410px] pt-3"
                  >
                    <div className="overflow-hidden rounded-xl border border-violet-400/20 bg-[#0b0a12]/95 shadow-[0_24px_60px_rgba(0,0,0,0.85)] backdrop-blur-xl">
                      <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2.5 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                        <span>Security Suite</span>
                        <span>Znxios Labs</span>
                      </div>

                      <div className="divide-y divide-white/[0.06]">
                        {PRODUCTS.map((product) => {
                          const isLive = product.status === "live";

                          if (product.external) {
                            return (
                              <a
                                key={product.label}
                                href={product.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setOpenDropdown(null)}
                                className="group block px-4 py-3.5 transition-colors hover:bg-violet-500/[0.08]"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[14px] font-medium text-white">
                                    {product.label}
                                  </span>
                                  <ExternalLink className="h-3.5 w-3.5 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-violet-400" />
                                </div>

                                <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-400">
                                  {product.desc}
                                </p>

                                <div className="mt-2.5 flex items-center gap-2 font-mono text-[10px] tracking-wider text-violet-400">
                                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                  <span>{product.meta}</span>
                                </div>
                              </a>
                            );
                          }

                          return (
                            <Link
                              key={product.label}
                              href={product.href}
                              onClick={() => setOpenDropdown(null)}
                              className={`group block px-4 py-3.5 transition-colors ${
                                isLive
                                  ? "hover:bg-violet-500/[0.08]"
                                  : "hover:bg-violet-500/[0.06]"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`text-[14px] font-medium transition-colors ${
                                    isLive
                                      ? "text-white"
                                      : "text-zinc-200 group-hover:text-white"
                                  }`}
                                >
                                  {product.label}
                                </span>
                                {isLive ? (
                                  <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-violet-400" />
                                ) : (
                                  <Clock className="h-3.5 w-3.5 text-zinc-500 group-hover:text-violet-400" />
                                )}
                              </div>

                              <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-400">
                                {product.desc}
                              </p>

                              <div
                                className={`mt-2.5 flex items-center gap-2 font-mono text-[10px] tracking-wider ${
                                  isLive
                                    ? "text-violet-400"
                                    : "text-zinc-500 group-hover:text-violet-300"
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    isLive
                                      ? "bg-emerald-400"
                                      : "bg-zinc-600 group-hover:bg-violet-400"
                                  }`}
                                />
                                <span>{product.meta}</span>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Standard Links */}
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onMouseEnter={() => {
                  setOpenDropdown(null);
                  setHoveredLink(item.label);
                }}
                className={`relative z-10 flex h-9 items-center rounded-lg px-3.5 text-sm transition-colors hover:text-white ${
                  isFloatingGlass ? "text-violet-100/85" : "text-zinc-200"
                }`}
              >
                {hoveredLink === item.label && (
                  <motion.span
                    layoutId="znxios-nav-pill"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    className={`absolute inset-0 -z-10 rounded-lg ${
                      isFloatingGlass ? "bg-violet-400/15" : "bg-white/[0.08]"
                    }`}
                  />
                )}
                <ScrambleText text={item.label} />
              </Link>
            ))}
          </nav>

          {/* Right: Command Palette Trigger + Primary CTA */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Open command menu (Cmd+K)"
              className={`flex h-10 items-center gap-1.5 rounded-xl border px-3 text-zinc-200 transition-colors hover:text-white ${
                isFloatingGlass
                  ? "border-violet-400/25 bg-violet-500/10 hover:border-violet-400/45 hover:bg-violet-500/20"
                  : "border-white/[0.12] bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.08]"
              }`}
            >
              <Command className="h-3.5 w-3.5 text-violet-400" />
              <span className="font-mono text-xs tracking-wider">K</span>
            </button>

            <Link
              href="#footer"
              className={`group inline-flex h-10 items-center gap-2 rounded-xl border px-5 text-sm font-medium text-white transition-all ${
                isFloatingGlass
                  ? "border-violet-300/40 bg-[#7c3aed] shadow-[0_0_24px_rgba(124,58,237,0.45)] hover:bg-[#8b5cf6]"
                  : "border-violet-400/30 bg-[#6d28d9] hover:bg-[#7c3aed]"
              }`}
            >
              <ScrambleText text="Request Audit" />
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          {/* Mobile & Tablet Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Quick search"
              className={`flex h-10 w-10 items-center justify-center rounded-xl border text-zinc-200 transition-colors active:scale-95 ${
                isFloatingGlass
                  ? "border-violet-400/25 bg-violet-500/15"
                  : "border-white/[0.12] bg-[#0e0c15]/80"
              }`}
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              className={`flex h-10 items-center gap-2 rounded-xl border px-3.5 text-sm text-white transition-colors active:scale-95 ${
                isFloatingGlass
                  ? "border-violet-400/25 bg-violet-500/15"
                  : "border-white/[0.12] bg-[#0e0c15]/80"
              }`}
            >
              <ScrambleText text={mobileOpen ? "Close" : "Menu"} />
              <div
                className={`grid grid-cols-2 gap-[2px] transition-transform duration-300 ${
                  mobileOpen ? "rotate-45 text-violet-400" : "text-zinc-400"
                }`}
              >
                <span className="h-1 w-1 rounded-full bg-current" />
                <span className="h-1 w-1 rounded-full bg-current" />
                <span className="h-1 w-1 rounded-full bg-current" />
                <span className="h-1 w-1 rounded-full bg-current" />
              </div>
            </button>
          </div>

          {/* Scroll-Progress Hairline (Only When Scrolled) */}
          {isFloatingGlass && (
            <div className="pointer-events-none absolute inset-x-5 bottom-0 h-[1.5px] overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full bg-gradient-to-r from-violet-500 via-purple-400 to-fuchsia-400 transition-[width] duration-75"
                style={{ width: `${scrollProgress * 100}%` }}
              />
            </div>
          )}
        </div>
      </header>

      {/* Mobile & Tablet Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#09080e]/95 px-5 pt-24 pb-6 text-white backdrop-blur-2xl sm:px-8 lg:hidden"
          >
            <div className="flex flex-col gap-7 overflow-y-auto pr-1">
              {/* Mobile Products */}
              <div>
                <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                  Products
                </p>
                <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                  {PRODUCTS.map((product) => {
                    const isLive = product.status === "live";

                    if (product.external) {
                      return (
                        <a
                          key={product.label}
                          href={product.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setMobileOpen(false)}
                          className="flex items-start justify-between gap-4 py-3.5"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-[15px] font-medium text-white">
                              <span>{product.label}</span>
                              <span className="font-mono text-[10px] text-emerald-400">
                                {product.meta}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                              {product.desc}
                            </p>
                          </div>
                          <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-violet-400" />
                        </a>
                      );
                    }

                    return (
                      <Link
                        key={product.label}
                        href={product.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-start justify-between gap-4 py-3.5"
                      >
                        <div>
                          <div
                            className={`flex flex-wrap items-center gap-2 text-[15px] font-medium ${
                              isLive ? "text-white" : "text-zinc-200"
                            }`}
                          >
                            <span>{product.label}</span>
                            <span
                              className={`font-mono text-[10px] ${
                                isLive ? "text-emerald-400" : "text-zinc-500"
                              }`}
                            >
                              {product.meta}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                            {product.desc}
                          </p>
                        </div>
                        {isLive ? (
                          <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-violet-400" />
                        ) : (
                          <Clock className="mt-1 h-4 w-4 shrink-0 text-zinc-500" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Mobile Services */}
              <div>
                <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                  Services
                </p>
                <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                  {SERVICES.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-start gap-3 py-3.5"
                    >
                      <span className="mt-0.5 font-mono text-[11px] text-violet-400">
                        {item.index}
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[15px] font-medium text-white">
                            {item.label}
                          </span>
                          <span className="font-mono text-[10px] text-zinc-500">
                            {item.meta}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-zinc-400">
                          {item.desc}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Mobile Standard Links */}
              <div>
                <p className="mb-1 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                  Navigation
                </p>
                <ul className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                  {NAV_LINKS.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center justify-between py-3.5 text-base text-zinc-200 active:text-white"
                      >
                        {item.label}
                        <ArrowUpRight className="h-4 w-4 text-zinc-500" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-4">
              <button
                type="button"
                onClick={handleCopyPgp}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] text-sm text-zinc-200"
              >
                <ScrambleText text={copiedPgp ? "Copied" : "Copy PGP"} />
              </button>
              <Link
                href="#footer"
                onClick={() => setMobileOpen(false)}
                className="flex h-11 items-center justify-center rounded-xl border border-violet-400/30 bg-[#6d28d9] text-sm font-medium text-white"
              >
                <ScrambleText text="Request Audit" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ⌘K Command Palette */}
      <AnimatePresence>
        {cmdOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCmdOpen(false)}
            className="fixed inset-0 z-[60] flex items-start justify-center bg-black/75 px-4 pt-20 sm:pt-24 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -6 }}
              transition={{ duration: 0.15 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-xl border border-violet-400/20 bg-[#0b0a12] text-white shadow-[0_24px_80px_rgba(0,0,0,0.9)]"
            >
              <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
                <Terminal className="h-4 w-4 text-violet-400" />
                <input
                  type="text"
                  autoFocus
                  value={cmdQuery}
                  onChange={(e) => setCmdQuery(e.target.value)}
                  placeholder="Type a command or jump to section..."
                  className="w-full bg-transparent font-mono text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setCmdOpen(false)}
                  className="rounded-md p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-72 overflow-y-auto p-1.5">
                {filteredActions.map((action) =>
                  action.type === "external" ||
                  action.href.startsWith("mailto:") ? (
                    <a
                      key={action.label}
                      href={action.href}
                      target={action.type === "external" ? "_blank" : undefined}
                      rel={
                        action.type === "external"
                          ? "noopener noreferrer"
                          : undefined
                      }
                      onClick={() => setCmdOpen(false)}
                      className="group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-zinc-300 transition-colors hover:bg-violet-500/10 hover:text-white"
                    >
                      <span className="flex items-center gap-2.5">
                        {action.type === "urgent" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                        )}
                        {action.label}
                      </span>
                      {action.type === "external" ? (
                        <ExternalLink className="h-3.5 w-3.5 text-violet-400" />
                      ) : (
                        <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 group-hover:text-violet-400" />
                      )}
                    </a>
                  ) : (
                    <Link
                      key={action.label}
                      href={action.href}
                      onClick={() => setCmdOpen(false)}
                      className="group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-zinc-300 transition-colors hover:bg-violet-500/10 hover:text-white"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                        {action.label}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 group-hover:text-violet-400" />
                    </Link>
                  ),
                )}

                <button
                  type="button"
                  onClick={handleCopyPgp}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm text-zinc-300 transition-colors hover:bg-violet-500/10 hover:text-white"
                >
                  <span className="flex items-center gap-2.5">
                    <KeyRound className="h-3.5 w-3.5 text-violet-400" />
                    {copiedPgp
                      ? "PGP Fingerprint Copied"
                      : "Copy Znxios PGP Fingerprint"}
                  </span>
                  <span className="font-mono text-[10px] uppercase text-zinc-500">
                    COPY
                  </span>
                </button>
              </div>

              <div className="flex items-center justify-between border-t border-white/[0.08] bg-white/[0.02] px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                <span>Znxios Console</span>
                <span>ESC to close</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
