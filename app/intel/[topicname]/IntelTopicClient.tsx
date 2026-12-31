"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  ShieldAlert,
  Terminal,
  Lock,
  AlertTriangle,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ScrambleText } from "@/components/ui";
import { getRelatedTopics, type IntelTopic } from "../intel-data";
import { siteConfig, hasRealFounderName } from "@/lib/site-config";

function resolveTopicImage(img?: string): string {
  if (img === "/intel_2.png") return siteConfig.assets.intel2;
  if (img === "/intel_3.png") return siteConfig.assets.intel3;
  return img || siteConfig.assets.intel1;
}

function CodeBlock({
  label,
  code,
  variant = "dark",
}: {
  label: string;
  code: string;
  variant?: "dark" | "alert";
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-zinc-200 bg-[#09080e] text-zinc-200">
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#110f1a] px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
          <Terminal
            className={`h-3.5 w-3.5 ${
              variant === "alert" ? "text-rose-400" : "text-violet-400"
            }`}
          />
          <span>{label}</span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[10.5px] uppercase tracking-wider text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-violet-400" />
              <span className="text-violet-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12px] leading-[1.65] text-zinc-200 sm:p-5 sm:text-[12.5px]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function IntelTopicView({ topic }: { topic: IntelTopic }) {
  const relatedTopics = getRelatedTopics(topic, 2);
  const coverImage = resolveTopicImage(topic.coverImage);
  const showAuthor = hasRealFounderName();
  const [activeId, setActiveId] = useState(
    topic.toc[0]?.id ?? "executive-summary",
  );

  useEffect(() => {
    setActiveId(topic.toc[0]?.id ?? "executive-summary");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );

    topic.toc.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [topic]);

  return (
    <div className="min-h-screen w-full bg-[#09080e] text-white">
      <Navbar />

      {/* Dark Editorial Advisory Header with Backdrop */}
      <section className="relative w-full overflow-hidden bg-[#09080e] pt-28 pb-16 sm:pt-36 sm:pb-24 lg:pt-40 lg:pb-28">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <Image
            src={coverImage}
            alt={`${topic.fullTitle} Backdrop`}
            fill
            priority
            sizes="100vw"
            className="h-full w-full object-cover object-center opacity-70 contrast-[1.06] saturate-[1.08]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09080e] via-[#09080e]/60 to-[#09080e]/50" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#09080e]/92 via-[#09080e]/65 to-[#09080e]/25" />
        </div>

        <div className="relative z-10 w-full px-5 sm:px-8 lg:px-14">
          <Link
            href={topic.backHref}
            className="group mb-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-zinc-300 transition-colors hover:text-violet-300 sm:mb-10"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span>{topic.backLabel}</span>
          </Link>

          <div className="mb-5 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-widest">
            <span className="inline-flex items-center gap-2 text-violet-300">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
              {topic.dateOrSector}
            </span>
            <span className="text-zinc-500">/</span>
            <span className="text-zinc-200">{topic.tag}</span>
            <span className="text-zinc-500">/</span>
            <span className="text-rose-400">{topic.code}</span>
            {showAuthor && (
              <>
                <span className="text-zinc-500">/</span>
                <Link
                  href="/founder"
                  rel="author"
                  className="text-zinc-200 underline decoration-violet-400/50 underline-offset-4 transition-colors hover:text-violet-300"
                >
                  By {siteConfig.founder.name}
                </Link>
              </>
            )}
          </div>

          <h1 className="max-w-5xl text-balance text-[clamp(2rem,4.6vw,4.75rem)] font-light leading-[1.06] tracking-[-0.03em] text-white drop-shadow-[0_6px_28px_rgba(9,8,14,0.85)]">
            {topic.titlePrefix}
            <span className="bg-gradient-to-r from-white via-violet-200 to-violet-400 bg-clip-text font-normal text-transparent">
              {topic.titleHighlight}
            </span>
            {topic.titleSuffix}
          </h1>

          <p className="mt-6 max-w-3xl text-[16px] leading-[1.65] text-zinc-200/90 drop-shadow-[0_2px_14px_rgba(9,8,14,0.85)] sm:text-[18px]">
            {topic.subtitle}
          </p>

          <dl className="mt-12 grid grid-cols-2 gap-6 border-y border-white/[0.14] py-6 sm:grid-cols-4 lg:mt-16">
            {topic.metadata.map((item) => (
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
            <aside className="lg:col-span-3">
              <div className="lg:sticky lg:top-28">
                <p className="mb-4 font-mono text-[11px] uppercase tracking-widest text-zinc-400">
                  Contents
                </p>

                <nav
                  aria-label="Table of contents"
                  className="divide-y divide-zinc-200 border-y border-zinc-200"
                >
                  {topic.toc.map((item) => {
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

                <div className="mt-8 rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                  <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-widest text-[#6d28d9]">
                    <Lock className="h-3.5 w-3.5" />
                    <span>{topic.sidebar.eyebrow}</span>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-zinc-600">
                    {topic.sidebar.copy}
                  </p>
                  <Link
                    href="#footer"
                    className="group mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#6d28d9] px-4 text-xs font-medium text-white transition-colors hover:bg-[#7c3aed]"
                  >
                    <ScrambleText text={topic.sidebar.ctaLabel} />
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </div>
            </aside>

            <div className="flex flex-col gap-16 lg:col-span-9 lg:pl-4 xl:pr-12">
              <section id="executive-summary" className="scroll-mt-28">
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  {topic.summary.heading}
                </h2>
                <div className="mt-5 space-y-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  {topic.summary.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                <div className="mt-7 flex items-start gap-3.5 rounded-xl border border-violet-200 bg-violet-50/60 p-5">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#6d28d9]" />
                  <p className="text-sm leading-relaxed text-zinc-700">
                    <strong className="font-semibold text-[#09080e]">
                      {topic.summary.calloutTitle}
                    </strong>{" "}
                    {topic.summary.calloutBody}
                  </p>
                </div>
              </section>

              <section
                id="architecture"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  {topic.architecture.heading}
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  {topic.architecture.intro}
                </p>

                <div className="mt-8 rounded-2xl border border-zinc-200 bg-[#09080e] p-5 text-white sm:p-7">
                  <div className="mb-5 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-widest text-zinc-500">
                    <span>{topic.architecture.diagramLabel}</span>
                    <span className="text-rose-400">
                      {topic.architecture.diagramStatus}
                    </span>
                  </div>

                  <div className="grid gap-3 md:grid-cols-4">
                    {topic.architecture.steps.map((node) => (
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

              <section
                id="attack-chain"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  {topic.attackChain.heading}
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  {topic.attackChain.intro}
                </p>

                <CodeBlock
                  label={topic.attackChain.primaryCodeLabel}
                  code={topic.attackChain.primaryCode}
                  variant="alert"
                />

                <p className="text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  {topic.attackChain.midCopy}
                </p>

                <CodeBlock
                  label={topic.attackChain.secondaryCodeLabel}
                  code={topic.attackChain.secondaryCode}
                />
              </section>

              <section
                id="cloud-impact"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  {topic.impact.heading}
                </h2>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {topic.impact.cards.map((card) => (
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

              <section
                id="remediation"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  {topic.remediation.heading}
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  {topic.remediation.intro}
                </p>

                <CodeBlock
                  label={topic.remediation.codeLabel}
                  code={topic.remediation.code}
                />
              </section>

              <section
                id="key-takeaways"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  {topic.checklist.heading}
                </h2>

                <dl className="mt-8 divide-y divide-zinc-200 border-y border-zinc-200">
                  {topic.checklist.items.map((item) => (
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

                <div className="mt-12 flex flex-col justify-between gap-6 rounded-2xl bg-[#09080e] p-6 text-white sm:flex-row sm:items-center sm:p-8">
                  <div className="max-w-xl">
                    <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-violet-400">
                      <ShieldAlert className="h-4 w-4" />
                      <span>{topic.bottomCta.eyebrow}</span>
                    </div>
                    <h3 className="mt-2.5 text-xl font-light tracking-tight text-white sm:text-2xl">
                      {topic.bottomCta.heading}
                    </h3>
                  </div>

                  <Link
                    href="#footer"
                    className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-violet-400/35 bg-[#6d28d9] px-6 text-sm font-medium text-white transition-colors hover:bg-[#7c3aed]"
                  >
                    <ScrambleText text={topic.bottomCta.buttonLabel} />
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>

                <div className="mt-14 border-t border-zinc-200 pt-10">
                  <p className="mb-5 font-mono text-[11px] uppercase tracking-widest text-zinc-400">
                    More from Znxios Labs
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {relatedTopics.map((post) => (
                      <Link
                        key={post.slug}
                        href={`/intel/${post.slug}`}
                        className="group flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 transition-all hover:border-violet-500/50 hover:shadow-[0_12px_32px_rgba(9,8,14,0.06)]"
                      >
                        <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-wider">
                          <span className="text-zinc-500">
                            {post.dateOrSector} ·{" "}
                            <span className="text-[#6d28d9]">{post.tag}</span>
                          </span>
                          <ArrowUpRight className="h-4 w-4 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#6d28d9]" />
                        </div>
                        <h4 className="mt-3 text-[16.5px] font-normal leading-snug text-[#09080e] transition-colors group-hover:text-[#6d28d9]">
                          {post.fullTitle}
                        </h4>
                      </Link>
                    ))}
                  </div>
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
