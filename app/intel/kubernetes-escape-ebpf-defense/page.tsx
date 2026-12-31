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

const TOC_ITEMS = [
  { index: "01", id: "executive-summary", label: "Executive Summary" },
  { index: "02", id: "escape-vectors", label: "2026 Escape Vectors" },
  { index: "03", id: "breakout-mechanics", label: "Host Breakout Chain" },
  { index: "04", id: "ebpf-enforcement", label: "eBPF Kernel Defense" },
  { index: "05", id: "pod-hardening", label: "Admission & MicroVMs" },
  { index: "06", id: "field-checklist", label: "Hardening Checklist" },
];

const METADATA = [
  { label: "Research ID", value: "RES-2026-10" },
  { label: "Published", value: "October 2026" },
  { label: "Focus Area", value: "Kubernetes · Linux eBPF" },
  { label: "Target Stack", value: "containerd · runC · Cilium" },
];

const ESCAPE_VECTORS = [
  {
    cve: "CVE-2025-31133 / 52881",
    layer: "CONTAINER RUNTIME (runC)",
    title: "Masked-Path & procfs Redirect Races",
    desc: "Symlink and mount race conditions during container startup redirect writes onto host /proc/sys/kernel/core_pattern, bypassing AppArmor and SELinux labels.",
  },
  {
    cve: "CVE-2025-23266",
    layer: "GPU / AI HOOKS (NVIDIAScape)",
    title: "LD_PRELOAD Injection in Container Hooks",
    desc: "Malicious container images abuse environment inheritance inside privileged CDI/runtime hooks to execute attacker-controlled shared libraries on the host.",
  },
  {
    cve: "MISCONFIG // CAP_SYS_ADMIN",
    layer: "CLUSTER CONFIGURATION",
    title: "Privileged Pods & Host Namespace Drift",
    desc: "Workloads deployed with hostPID, writable hostPath mounts, or CAP_SYS_ADMIN collapse container isolation immediately without requiring a kernel zero-day.",
  },
];

const BREAKOUT_TRACE = `# Simulated Post-Exploitation Telemetry (Privileged / Runtime Escape)
$ id
uid=0(root) gid=0(root) groups=0(root)

# 1. Inspect inherited Linux capabilities & container cgroup boundary
$ capsh --print | grep Current
Current: = cap_chown,cap_dac_override,cap_sys_admin,cap_sys_ptrace+ep

# 2. Attempt host namespace pivot via nsenter on host PID 1
$ nsenter --target 1 --mount --uts --ipc --net --pid -- /bin/sh

# 3. Kernel eBPF LSM / Kprobe Enforcement Triggered (Tetragon)
[TETRAGON // SIGKILL] policy="block-container-escape"
  pod="inference-worker-7c9f" namespace="prod-ai"
  binary="/usr/bin/nsenter" syscall="sys_setns"
  action="SIGKILL_ENFORCED" latency="0.04ms"`;

const TETRAGON_POLICY = `apiVersion: cilium.io/v1alpha1
kind: TracingPolicy
metadata:
  name: block-k8s-container-escape
spec:
  kprobes:
    # 1. Block namespace switching (setns) from inside unprivileged pods
    - call: "sys_setns"
      syscall: true
      args:
        - index: 0
          type: "int"
        - index: 1
          type: "int"
      selectors:
        - matchNamespaces:
            - namespace: Pid
              operator: NotIn
              values:
                - "host_ns"
          matchActions:
            - action: Sigkill

    # 2. Prevent writes to host core_pattern (classic runC / cgroup escape sink)
    - call: "security_file_open"
      syscall: false
      args:
        - index: 0
          type: "file"
      selectors:
        - matchArgs:
            - index: 0
              operator: "Prefix"
              values:
                - "/proc/sys/kernel/core_pattern"
                - "/proc/sys/kernel/modprobe"
          matchNamespaces:
            - namespace: Mnt
              operator: NotIn
              values:
                - "host_ns"
          matchActions:
            - action: Sigkill`;

const HARDENED_POD_YAML = `apiVersion: v1
kind: Pod
metadata:
  name: hardened-inference-worker
  namespace: prod-ai
spec:
  # Isolate untrusted or multi-tenant code in a dedicated microVM
  runtimeClassName: kata-qemu
  hostUsers: false # Enable Kubernetes User Namespaces
  automountServiceAccountToken: false
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: worker
      image: registry.znxios.internal/ai-worker@sha256:9f84c2...
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop:
            - ALL`;

const HARDENING_CHECKLIST = [
  {
    index: "01",
    title: "Move from Detect-Only Alerts to Inline eBPF Enforcement",
    desc: "Asynchronous SIEM alerts fire after host credentials are already stolen. Deploy eBPF LSM or kprobe policies in passive mode first, validate workload baselines, then promote critical escape hooks to synchronous SIGKILL.",
  },
  {
    index: "02",
    title: "Enable Kubernetes User Namespaces (hostUsers: false)",
    desc: "Map container UID 0 to an unprivileged UID on the host node so runtime bugs or file-descriptor leaks cannot immediately write to root-owned host files.",
  },
  {
    index: "03",
    title: "Isolate High-Risk & AI Workloads with MicroVMs",
    desc: "Standard namespaces share a single host kernel. Assign runtimeClassName (Kata Containers or gVisor) to multi-tenant code runners, GPU inference pods, and untrusted CI jobs.",
  },
  {
    index: "04",
    title: "Enforce Restricted Pod Security & Image Digest Pinning",
    desc: "Apply Kubernetes Pod Security Admission in restricted mode across production namespaces, drop ALL Linux capabilities, and verify signed image digests via admission controllers.",
  },
];

const RELATED_ADVISORIES = [
  {
    code: "ADV-2026-11",
    date: "November 2026",
    tag: "Advisory",
    title: "Breaking Multi-Agent AI Routers: Indirect Prompt Injection to SSRF",
    href: "/intel/breaking-multi-agent-ai-routers",
  },
  {
    code: "DFIR-2026-09",
    date: "September 2026",
    tag: "DFIR Report",
    title:
      "Dissecting Modern OAuth Token Theft Campaigns Targeting Cloud Engineering Teams",
    href: "/#intel",
  },
];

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

export default function KubernetesEscapeEbpfFieldGuidePage() {
  const [activeId, setActiveId] = useState("executive-summary");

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

      {/* Dark Editorial Research Header with /intel_2.png Backdrop */}
      <section className="relative w-full overflow-hidden bg-[#09080e] pt-28 pb-16 sm:pt-36 sm:pb-24 lg:pt-40 lg:pb-28">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <Image
            src="/banner.png"
            alt="2026 Enterprise Kubernetes Escape & eBPF Defense Field Guide Backdrop"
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
            href="/#intel"
            className="group mb-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-zinc-300 transition-colors hover:text-violet-300 sm:mb-10"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Znxios Labs</span>
          </Link>

          <div className="mb-5 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-widest">
            <span className="inline-flex items-center gap-2 text-violet-300">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
              October 2026
            </span>
            <span className="text-zinc-500">/</span>
            <span className="text-zinc-200">Research</span>
            <span className="text-zinc-500">/</span>
            <span className="text-violet-300">RES-2026-10</span>
            <span className="text-zinc-500">/</span>
            <Link
              href="/founder"
              rel="author"
              className="text-zinc-200 underline decoration-violet-400/50 underline-offset-4 transition-colors hover:text-violet-300"
            >
              By Tejas Sushil Shinde
            </Link>
          </div>

          <h1 className="max-w-5xl text-balance text-[clamp(2rem,4.6vw,4.75rem)] font-light leading-[1.06] tracking-[-0.03em] text-white drop-shadow-[0_6px_28px_rgba(9,8,14,0.85)]">
            2026 Enterprise Kubernetes Escape &amp;{" "}
            <span className="bg-gradient-to-r from-white via-violet-200 to-violet-400 bg-clip-text font-normal text-transparent">
              eBPF Defense
            </span>{" "}
            Field Guide
          </h1>

          <p className="mt-6 max-w-3xl text-[16px] leading-[1.65] text-zinc-200/90 drop-shadow-[0_2px_14px_rgba(9,8,14,0.85)] sm:text-[18px]">
            A practical field guide to modern container breakout primitives from
            runtime mount races and GPU hook flaws to kernel-level synchronous
            blocking with eBPF tracing policies and microVM isolation.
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
            {/* Left Sidebar: Sticky Table of Contents & Engagement CTA */}
            <aside className="lg:col-span-3">
              <div className="lg:sticky lg:top-28">
                <p className="mb-4 font-mono text-[11px] uppercase tracking-widest text-zinc-400">
                  Field Guide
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

                <div className="mt-8 rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                  <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-widest text-[#6d28d9]">
                    <Lock className="h-3.5 w-3.5" />
                    <span>Znxios Cloud &amp; K8s Ops</span>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-zinc-600">
                    Running multi-tenant Kubernetes or GPU inference clusters?
                    We simulate real node breakouts and deploy hardened eBPF
                    guardrails.
                  </p>
                  <Link
                    href="#footer"
                    className="group mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#6d28d9] px-4 text-xs font-medium text-white transition-colors hover:bg-[#7c3aed]"
                  >
                    <ScrambleText text="Request K8s Audit" />
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </div>
            </aside>

            {/* Right Main Technical Content */}
            <div className="flex flex-col gap-16 lg:col-span-9 lg:pl-4 xl:pr-12">
              {/* 01. Executive Summary */}
              <section id="executive-summary" className="scroll-mt-28">
                <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
                  01 // Executive Summary
                </p>
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Containers are isolated Linux processes not virtual machines
                </h2>
                <div className="mt-5 space-y-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  <p>
                    Across enterprise Kubernetes assessments in 2025–2026,
                    Znxios researchers consistently observed that container
                    breakouts rarely stop at a single compromised pod. Because
                    every workload on a worker node shares the same underlying
                    Linux kernel and container runtime plumbing, a single escape
                    grants access to node-level kubelet certificates, adjacent
                    tenant memory, and cloud instance credentials.
                  </p>
                  <p>
                    Traditional user-space agents and post-hoc SIEM alerts react
                    too slowly once an attacker pivots out of a namespace.
                    Modern cluster defense requires{" "}
                    <strong className="font-medium text-[#09080e]">
                      in-kernel eBPF telemetry and synchronous enforcement
                    </strong>{" "}
                    paired with strict admission controls, User Namespaces, and
                    microVM sandboxing for untrusted code.
                  </p>
                </div>

                <div className="mt-7 flex items-start gap-3.5 rounded-xl border border-violet-200 bg-violet-50/60 p-5">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#6d28d9]" />
                  <p className="text-sm leading-relaxed text-zinc-700">
                    <strong className="font-semibold text-[#09080e]">
                      Field Observation:
                    </strong>{" "}
                    Most high-impact escapes in 2025–2026 targeted the runtime
                    plumbing around the kernel low-level OCI runtimes, GPU
                    container hooks, and misconfigured pods rather than
                    requiring esoteric kernel zero-days.
                  </p>
                </div>
              </section>

              {/* 02. 2026 Escape Vectors */}
              <section
                id="escape-vectors"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
                  02 // 2026 Escape Vectors
                </p>
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Three dominant breakout classes in production clusters
                </h2>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {ESCAPE_VECTORS.map((card) => (
                    <div
                      key={card.title}
                      className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-5"
                    >
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-widest text-[#6d28d9]">
                          {card.layer}
                        </span>
                        <h3 className="mt-2.5 text-lg font-medium tracking-tight text-[#09080e]">
                          {card.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                          {card.desc}
                        </p>
                      </div>
                      <span className="mt-5 inline-block border-t border-zinc-200 pt-3 font-mono text-[10.5px] uppercase tracking-wider text-zinc-500">
                        {card.cve}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* 03. Host Breakout Chain */}
              <section
                id="breakout-mechanics"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
                  03 // Host Breakout Chain
                </p>
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Intercepting namespace pivots before execution completes
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  Whether an adversary exploits a runtime mount flaw or lands in
                  an over-privileged pod, the final stage of a breakout relies
                  on predictable kernel syscalls: switching namespaces via{" "}
                  <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-sm text-[#09080e]">
                    setns
                  </code>
                  , writing helper binaries to{" "}
                  <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-sm text-[#09080e]">
                    /proc/sys/kernel/core_pattern
                  </code>
                  , or mounting host block devices.
                </p>

                {/* Architectural Interception Diagram */}
                <div className="mt-8 rounded-2xl border border-zinc-200 bg-[#09080e] p-5 text-white sm:p-7">
                  <div className="mb-5 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-widest text-zinc-500">
                    <span>Kernel-Level Interception Path</span>
                    <span className="text-violet-400">
                      Synchronous eBPF Block
                    </span>
                  </div>

                  <div className="grid gap-3 md:grid-cols-4">
                    {[
                      {
                        step: "STAGE 01",
                        title: "Pod Foothold",
                        sub: "RCE in app container or poisoned inference workload",
                        highlight: false,
                      },
                      {
                        step: "STAGE 02",
                        title: "Escape Primitive",
                        sub: "Attempts sys_setns or host procfs / core_pattern write",
                        highlight: false,
                      },
                      {
                        step: "STAGE 03",
                        title: "eBPF Kernel Hook",
                        sub: "Evaluates process lineage & PID/Mnt namespace in-kernel",
                        highlight: true,
                      },
                      {
                        step: "STAGE 04",
                        title: "SIGKILL Enforced",
                        sub: "Process terminated synchronously before host access",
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

                <CodeBlock
                  label="Simulated Escape Attempt vs. In-Kernel Enforcement"
                  code={BREAKOUT_TRACE}
                  variant="alert"
                />
              </section>

              {/* 04. eBPF Kernel Defense */}
              <section
                id="ebpf-enforcement"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
                  04 // eBPF Kernel Defense
                </p>
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Deploying synchronous Cilium Tetragon TracingPolicies
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  Unlike user-space log shippers that only observe syscalls
                  after they return, eBPF programs attached via{" "}
                  <strong className="font-medium text-[#09080e]">
                    Tetragon
                  </strong>{" "}
                  track full Kubernetes pod identity and process lineage across
                  namespace boundaries directly inside kernel space. The
                  baseline policy below terminates non-host processes attempting{" "}
                  <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-sm text-[#09080e]">
                    sys_setns
                  </code>{" "}
                  or touching sensitive host{" "}
                  <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-sm text-[#09080e]">
                    /proc/sys/kernel
                  </code>{" "}
                  paths:
                </p>

                <CodeBlock
                  label="YAML // Cilium Tetragon TracingPolicy (Inline SIGKILL)"
                  code={TETRAGON_POLICY}
                />
              </section>

              {/* 05. Admission & MicroVMs */}
              <section
                id="pod-hardening"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
                  05 // Admission &amp; MicroVMs
                </p>
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Layered isolation for multi-tenant &amp; AI workloads
                </h2>
                <p className="mt-4 text-[16px] leading-[1.75] text-zinc-600 sm:text-[17px]">
                  eBPF enforcement works best as the backstop behind hardened
                  pod specs. For workloads executing untrusted user code, AI
                  agent sandboxes, or third-party model containers, combine
                  Kubernetes User Namespaces with hardware-virtualized microVMs
                  (such as{" "}
                  <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-sm text-[#09080e]">
                    kata-qemu
                  </code>
                  ) so any kernel flaw stays trapped inside a disposable guest
                  VM:
                </p>

                <CodeBlock
                  label="YAML // Hardened Production Pod Manifest"
                  code={HARDENED_POD_YAML}
                />
              </section>

              {/* 06. Hardening Checklist */}
              <section
                id="field-checklist"
                className="scroll-mt-28 border-t border-zinc-200 pt-14"
              >
                <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
                  06 // Hardening Checklist
                </p>
                <h2 className="text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                  Four operational controls for resilient clusters
                </h2>

                <dl className="mt-8 divide-y divide-zinc-200 border-y border-zinc-200">
                  {HARDENING_CHECKLIST.map((item) => (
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

                {/* Bottom Incident / Audit Strip */}
                <div className="mt-12 flex flex-col justify-between gap-6 rounded-2xl bg-[#09080e] p-6 text-white sm:flex-row sm:items-center sm:p-8">
                  <div className="max-w-xl">
                    <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-violet-400">
                      <ShieldAlert className="h-4 w-4" />
                      <span>Znxios Cloud &amp; Kubernetes Red Team</span>
                    </div>
                    <h3 className="mt-2.5 text-xl font-light tracking-tight text-white sm:text-2xl">
                      Stress-test your cluster isolation before production
                      scale.
                    </h3>
                  </div>

                  <Link
                    href="#footer"
                    className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-violet-400/35 bg-[#6d28d9] px-6 text-sm font-medium text-white transition-colors hover:bg-[#7c3aed]"
                  >
                    <ScrambleText text="Book K8s Security Audit" />
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>

                {/* Related Advisories */}
                <div className="mt-14 border-t border-zinc-200 pt-10">
                  <p className="mb-5 font-mono text-[11px] uppercase tracking-widest text-zinc-400">
                    More from Znxios Labs
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {RELATED_ADVISORIES.map((post) => (
                      <Link
                        key={post.code}
                        href={post.href}
                        className="group flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 transition-all hover:border-violet-500/50 hover:shadow-[0_12px_32px_rgba(9,8,14,0.06)]"
                      >
                        <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-wider">
                          <span className="text-zinc-500">
                            {post.date} ·{" "}
                            <span className="text-[#6d28d9]">{post.tag}</span>
                          </span>
                          <ArrowUpRight className="h-4 w-4 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#6d28d9]" />
                        </div>
                        <h4 className="mt-3 text-[16.5px] font-normal leading-snug text-[#09080e] transition-colors group-hover:text-[#6d28d9]">
                          {post.title}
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
