import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, KeyRound, Mail, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { siteConfig } from "@/lib/site-config";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: `Responsible Disclosure Policy | ${siteConfig.legalName}`,
  description: `How security researchers can responsibly report vulnerabilities affecting ${siteConfig.legalName} web properties, APIs, and security tools.`,
  path: "/responsible-disclosure",
  keywords: [
    "Responsible Disclosure",
    "Vulnerability Disclosure Policy",
    "VDP",
    "PGP",
    "Security Reporting",
  ],
});

export default function ResponsibleDisclosurePage() {
  return (
    <div className="min-h-screen w-full bg-[#09080e] text-white">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Responsible Disclosure", path: "/responsible-disclosure" },
        ])}
      />
      <Navbar />

      <section className="relative w-full overflow-hidden bg-[#09080e] pt-28 pb-16 sm:pt-36 sm:pb-24 lg:pt-40 lg:pb-28">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 right-0 h-[520px] w-[520px] rounded-full bg-violet-600/15 blur-[130px]" />
        </div>

        <div className="relative z-10 w-full px-5 sm:px-8 lg:px-14">
          <Link
            href="/"
            className="group mb-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-zinc-300 transition-colors hover:text-violet-300 sm:mb-10"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Home</span>
          </Link>

          <p className="mb-4 font-mono text-[11px] uppercase tracking-widest text-violet-300">
            Security · Safe Harbor
          </p>
          <h1 className="max-w-4xl text-balance text-[clamp(2rem,4.6vw,4.5rem)] font-light leading-[1.06] tracking-[-0.03em] text-white">
            Responsible{" "}
            <span className="bg-gradient-to-r from-white via-violet-200 to-violet-400 bg-clip-text font-normal text-transparent">
              Disclosure
            </span>{" "}
            Policy
          </h1>
          <p className="mt-6 max-w-3xl text-[16px] leading-[1.7] text-zinc-300 sm:text-[18px]">
            {siteConfig.legalName} values independent security research. If you
            discover a vulnerability in our website, APIs, or tools, report it
            privately so we can investigate and remediate quickly.
          </p>
        </div>
      </section>

      <main className="relative z-20 -mt-6 w-full rounded-t-[1.75rem] bg-white py-14 text-[#09080e] sm:rounded-t-[2.25rem] sm:py-20 lg:-mt-8 lg:py-24">
        <div className="w-full max-w-4xl space-y-12 px-5 sm:px-8 lg:px-14">
          <section className="space-y-4">
            <h2 className="text-2xl font-normal tracking-tight">
              How to submit a report
            </h2>
            <p className="text-[16px] leading-[1.75] text-zinc-600">
              Send clear reproduction steps, affected URL/endpoint, potential
              impact, and any proof-of-concept details to our security desk.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
                  <Mail className="h-4 w-4" />
                  <span>Direct Contact</span>
                </div>
                <a
                  href={`mailto:${siteConfig.contactEmail}?subject=Vulnerability%20Report`}
                  className="mt-2 block text-sm font-medium text-[#09080e] underline decoration-violet-300 underline-offset-4 hover:text-[#6d28d9]"
                >
                  {siteConfig.contactEmail}
                </a>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
                  <KeyRound className="h-4 w-4" />
                  <span>PGP Fingerprint</span>
                </div>
                <p className="mt-2 break-all font-mono text-xs text-zinc-700">
                  {siteConfig.pgpFingerprint}
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-4 border-t border-zinc-200 pt-10">
            <h2 className="text-2xl font-normal tracking-tight">
              Safe harbor guidelines
            </h2>
            <ul className="space-y-3 border-l-2 border-violet-200 pl-5 text-[15.5px] leading-relaxed text-zinc-600">
              <li>
                Do not access, modify, or exfiltrate user or client data beyond
                the minimum proof required to verify the issue.
              </li>
              <li>
                Avoid denial-of-service, spam, phishing, social engineering, or
                disruptive automated flooding.
              </li>
              <li>
                Give us a reasonable window to validate and patch before public
                disclosure.
              </li>
            </ul>
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-violet-200 bg-violet-50/60 p-5">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#6d28d9]" />
              <p className="text-sm leading-relaxed text-zinc-700">
                Good-faith research conducted strictly within these boundaries
                is considered authorized and appreciated.
              </p>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
