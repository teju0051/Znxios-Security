"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+#";

export function ScrambleText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const [display, setDisplay] = useState(text);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setDisplay(text);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [text]);

  const triggerScramble = () => {
    let iteration = 0;
    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setDisplay(
        text
          .split("")
          .map((char, idx) => {
            if (char === " ") return " ";
            if (idx < iteration) return text[idx];
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          })
          .join(""),
      );
      iteration += 1 / 2;
      if (iteration >= text.length) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setDisplay(text);
      }
    }, 22);
  };

  return (
    <span
      onMouseEnter={triggerScramble}
      className={`font-mono text-[13px] uppercase tracking-tight leading-none ${className}`}
    >
      {display}
    </span>
  );
}

export function BrandLogo({
  className = "h-10 w-auto sm:h-11 lg:h-12",
}: {
  showText?: boolean;
  className?: string;
}) {
  return (
    <Image
      src="/logo.png"
      alt="Znxios Security"
      width={220}
      height={56}
      priority
      className={`object-contain ${className}`}
    />
  );
}

export { BrandLogo as ZnxisLogo };

export function SectionLabel({
  children,
  light = false,
}: {
  children: React.ReactNode;
  light?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          light ? "bg-violet-400" : "bg-[#6d28d9]"
        }`}
      />
      <span
        className={`font-mono text-[11.5px] uppercase tracking-[0.18em] ${
          light ? "text-zinc-300" : "text-zinc-600"
        }`}
      >
        {children}
      </span>
    </div>
  );
}

export function InteractiveDots({ cols = 20 }: { cols?: number }) {
  const dots = Array.from({ length: cols });
  return (
    <div className="grid w-full grid-cols-10 place-items-center py-5 sm:grid-cols-[repeat(20,minmax(0,1fr))] sm:py-6">
      {dots.map((_, i) => (
        <div
          key={i}
          className="group relative flex aspect-square w-full items-center justify-center"
        >
          <span className="pointer-events-none absolute h-7 w-7 scale-0 rounded-md bg-violet-500/75 mix-blend-screen transition-transform duration-300 ease-out group-hover:scale-100 sm:h-8 sm:w-8" />
          <span className="h-[2px] w-[2px] rounded-full bg-white/45 transition-colors duration-300 group-hover:bg-violet-300" />
        </div>
      ))}
    </div>
  );
}

export function SegmentedTabs({
  tabs,
  activeIndex,
  onChange,
  layoutId,
  variant = "light",
}: {
  tabs: string[];
  activeIndex: number;
  onChange: (i: number) => void;
  layoutId: string;
  variant?: "light" | "slate" | "dark";
}) {
  const isDark = variant === "dark";

  return (
    <div
      className={`inline-flex max-w-full shrink-0 items-center overflow-x-auto rounded-xl border p-1 ${
        isDark
          ? "border-white/[0.09] bg-[#0e0c15]"
          : variant === "slate"
            ? "border-zinc-200 bg-white"
            : "border-zinc-200 bg-zinc-50"
      }`}
      role="tablist"
    >
      {tabs.map((tab, i) => {
        const isActive = i === activeIndex;
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(i)}
            className={`relative z-10 min-h-10 cursor-pointer whitespace-nowrap rounded-lg px-4 py-2 text-xs font-medium transition-colors sm:min-h-11 sm:px-5 sm:text-sm ${
              isActive
                ? "text-white"
                : isDark
                  ? "text-zinc-400 hover:text-zinc-200"
                  : "text-zinc-600 hover:text-[#09080e]"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 450, damping: 35 }}
                className="absolute inset-0 -z-10 rounded-lg border border-violet-400/35 bg-[#6d28d9]"
              />
            )}
            {tab}
          </button>
        );
      })}
    </div>
  );
}
