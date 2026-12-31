import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight, Mail, MapPin, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import {
  siteConfig,
  absoluteUrl,
  hasRealFounderName,
  cleanUrls,
} from "@/lib/site-config";
import {
  ENTITY_IDS,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  getFounderSameAs,
} from "@/lib/seo";
import { ALL_INTEL_TOPICS } from "@/app/intel/intel-data";

export function generateMetadata(): Metadata {
  const ready = hasRealFounderName();
  const displayName = ready ? siteConfig.founder.name : "Founder";
  const locationLabel = [
    siteConfig.founder.city,
    siteConfig.founder.region,
    siteConfig.founder.country,
  ]
    .filter(Boolean)
    .join(", ");

  return buildPageMetadata({
    title: ready
      ? `${displayName} — ${siteConfig.founder.jobTitle} | ${siteConfig.legalName}`
      : `Founder | ${siteConfig.legalName}`,
    description: ready
      ? `${displayName} (${locationLabel}) is the ${siteConfig.founder.jobTitle} of ${siteConfig.legalName}. ${siteConfig.founder.bio}`
      : `Leadership and founder profile for ${siteConfig.legalName}.`,
    path: "/founder",
    image: siteConfig.founder.image || siteConfig.assets.team,
    type: "profile",
    noIndex: !ready,
    keywords: ready
      ? [
          displayName,
          ...siteConfig.founder.alternateNames,
          `${displayName} cybersecurity`,
          `${displayName} ${siteConfig.name}`,
          siteConfig.founder.jobTitle,
          siteConfig.founder.city,
        ].filter(Boolean)
      : [],
  });
}

export default function FounderPage() {
  const { founder } = siteConfig;
  const ready = hasRealFounderName();
  const displayName = ready ? founder.name : "Founder Profile";
  const locationText = [founder.city, founder.region, founder.country]
    .filter(Boolean)
    .join(", ");
  const founderSameAs = getFounderSameAs();

  const socialEntries = [
    { label: "LinkedIn", url: founder.socials.linkedin },
    { label: "GitHub", url: founder.socials.github },
    { label: "X / Twitter", url: founder.socials.twitter },
    { label: "Instagram", url: founder.socials.instagram },
    { label: "YouTube", url: founder.socials.youtube },
    { label: "Medium", url: founder.socials.medium },
    { label: "Dev.to", url: founder.socials.devto },
    { label: "HackerOne", url: founder.socials.hackerone },
    { label: "Bugcrowd", url: founder.socials.bugcrowd },
  ].filter((s) => s.url && (s.url.startsWith("http://") || s.url.startsWith("https://")));

  const otherUrls = cleanUrls(founder.socials.other);
  const authoredAdvisories = ALL_INTEL_TOPICS.filter(
    (t) => t.kind === "advisory",
  );

  const profileJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": absoluteUrl("/founder"),
    url: absoluteUrl("/founder"),
    name: `${displayName} — ${founder.jobTitle}`,
    dateModified: siteConfig.lastUpdated,
    mainEntity: {
      "@type": "Person",
      "@id": ENTITY_IDS.founder,
      name: founder.name,
      honorificPrefix: founder.honorificPrefix,
      givenName: founder.givenName,
      additionalName: founder.additionalName,
      familyName: founder.familyName,
      ...(founder.alternateNames.length > 0
        ? { alternateName: founder.alternateNames }
        : {}),
      jobTitle: founder.jobTitle,
      description: founder.bio,
      url: absoluteUrl("/founder"),
      email: `mailto:${siteConfig.contactEmail}`,
      worksFor: [
        { "@id": ENTITY_IDS.organization },
        { "@type": "Organization", name: "Zen-Tech India" },
        { "@type": "Organization", name: "T-Service Group Global" },
      ],
      hasCredential: founder.credentials.map((c) => ({
        "@type": "EducationalOccupationalCredential",
        name: c,
      })),
      ...(founder.image ? { image: absoluteUrl(founder.image) } : {}),
      homeLocation: {
        "@type": "Place",
        name: locationText,
        address: {
          "@type": "PostalAddress",
          addressLocality: founder.city,
          addressRegion: founder.region,
          addressCountry: "IN",
        },
      },
      knowsAbout: founder.knowsAbout,
      knowsLanguage: founder.knowsLanguage,
      ...(founder.alumniOf
        ? {
            alumniOf: {
              "@type": "EducationalOrganization",
              name: founder.alumniOf,
            },
          }
        : {}),
      ...(founderSameAs.length > 0 ? { sameAs: founderSameAs } : {}),
    },
  };

  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="min-h-screen w-full bg-[#09080e] text-white">
      {ready && <JsonLd data={profileJsonLd} />}
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: displayName, path: "/founder" },
        ])}
      />

      <Navbar />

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
            <span>Back to {siteConfig.legalName}</span>
          </Link>

          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              {founder.image ? (
                <div className="relative aspect-[4/5] w-full max-w-sm overflow-hidden rounded-2xl border border-white/[0.1] bg-[#110f1a]">
                  <Image
                    src={founder.image}
                    alt={`${displayName} — ${founder.jobTitle} at ${siteConfig.legalName}`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover object-center"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09080e]/70 via-transparent to-transparent" />
                </div>
              ) : (
                <div className="flex w-full max-w-sm flex-col justify-between rounded-2xl border border-violet-400/25 bg-[radial-gradient(circle_at_top_right,rgba(124,58,237,0.28),rgba(17,15,26,1)_65%)] p-7 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
                  <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-widest text-violet-300">
                    <span>Executive Dossier</span>
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  </div>

                  <div className="my-10 flex flex-col items-start gap-3">
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-violet-400/40 bg-[#6d28d9]/25 font-mono text-2xl font-semibold tracking-wider text-white">
                      {initials}
                    </div>
                    <p className="text-lg font-medium text-white">
                      {founder.honorificPrefix} {displayName}
                    </p>
                    <p className="font-mono text-xs text-zinc-400">
                      {locationText}
                    </p>
                  </div>

                  <ul className="space-y-2 border-t border-white/[0.08] pt-4 font-mono text-[11px] leading-relaxed text-zinc-300">
                    {founder.roles.map((role) => (
                      <li key={role} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-violet-400" />
                        <span>{role}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="lg:col-span-8">
              <div className="mb-4 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-violet-300">
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                  {founder.jobTitle}
                </span>
                <span className="text-zinc-600">/</span>
                <span className="text-zinc-300">{siteConfig.legalName}</span>
              </div>

              <h1 className="text-balance text-[clamp(2.25rem,5vw,4.75rem)] font-light leading-[1.06] tracking-[-0.03em] text-white">
                {founder.honorificPrefix} {displayName}
              </h1>

              <div className="mt-4 flex flex-wrap gap-2">
                {founder.roles.map((role) => (
                  <span
                    key={role}
                    className="rounded-lg border border-violet-400/25 bg-violet-500/10 px-3 py-1 font-mono text-[11px] text-violet-200"
                  >
                    {role}
                  </span>
                ))}
              </div>

              {founder.alternateNames.length > 0 && (
                <p className="mt-2 font-mono text-xs uppercase tracking-widest text-zinc-400">
                  Also known as: {founder.alternateNames.join(" · ")}
                </p>
              )}

              <p className="mt-6 max-w-3xl text-[16px] leading-[1.75] text-zinc-300 sm:text-[18px]">
                {founder.bio}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-6 font-mono text-xs text-zinc-300">
                {locationText && (
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-violet-400" />
                    {locationText}
                  </span>
                )}
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="inline-flex items-center gap-2 transition-colors hover:text-violet-300"
                >
                  <Mail className="h-4 w-4 text-violet-400" />
                  {siteConfig.contactEmail}
                </a>
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-violet-400" />
                  {siteConfig.parentOrganization}
                </span>
              </div>

              {(socialEntries.length > 0 || otherUrls.length > 0) && (
                <div className="mt-9 flex flex-wrap gap-3">
                  {socialEntries.map((item) => (
                    <a
                      key={item.label}
                      href={item.url}
                      target="_blank"
                      rel="me noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-sm text-zinc-100 transition-colors hover:border-violet-400/50 hover:bg-violet-500/10"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-violet-400" />
                    </a>
                  ))}
                  {otherUrls.map((url) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="me noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-sm text-zinc-100 transition-colors hover:border-violet-400/50 hover:bg-violet-500/10"
                    >
                      <span>{url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-violet-400" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <main className="relative z-20 -mt-6 w-full rounded-t-[1.75rem] bg-white py-14 text-[#09080e] sm:rounded-t-[2.25rem] sm:py-20 lg:-mt-8 lg:py-24">
        <div className="w-full px-5 sm:px-8 lg:px-14">
          {/* Expertise */}
          <section className="pb-14">
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
              01 · Areas of Expertise
            </p>
            <h2 className="mt-2 text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
              Research focus &amp; technical specialties
            </h2>
            <div className="mt-6 flex flex-wrap gap-2.5">
              {founder.knowsAbout.map((skill) => (
                <span
                  key={skill}
                  className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm font-medium text-zinc-800"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>

          {/* Credentials & Languages */}
          {(founder.credentials.length > 0 ||
            founder.alumniOf ||
            founder.knowsLanguage.length > 0) && (
            <section className="border-t border-zinc-200 py-14">
              <p className="font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
                02 · Credentials &amp; Languages
              </p>
              <h2 className="mt-2 text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
                Certifications, research platforms &amp; languages
              </h2>
              <div className="mt-6 grid gap-8 md:grid-cols-2">
                <ul className="space-y-2.5 text-[15.5px] text-zinc-700">
                  {founder.alumniOf && (
                    <li>
                      <strong className="font-medium text-[#09080e]">
                        Education:
                      </strong>{" "}
                      {founder.alumniOf}
                    </li>
                  )}
                  {founder.credentials.map((cred) => (
                    <li key={cred} className="flex items-start gap-2.5">
                      <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-[#6d28d9]" />
                      <span>{cred}</span>
                    </li>
                  ))}
                </ul>

                {founder.knowsLanguage.length > 0 && (
                  <div>
                    <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-zinc-500">
                      Languages Spoken
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {founder.knowsLanguage.map((lang) => (
                        <span
                          key={lang}
                          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 text-sm font-medium text-zinc-800"
                        >
                          {lang}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Published Advisories & Research */}
          <section className="border-t border-zinc-200 pt-14">
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
              Published Research · {siteConfig.legalName}
            </p>
            <h2 className="mt-2 text-2xl font-normal tracking-tight text-[#09080e] sm:text-3xl">
              Security advisories &amp; field guides
            </h2>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {authoredAdvisories.map((post) => (
                <Link
                  key={post.slug}
                  href={`/intel/${post.slug}`}
                  className="group flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 transition-all hover:border-violet-500/50 hover:shadow-[0_12px_32px_rgba(9,8,14,0.06)]"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-wider">
                      <span className="text-zinc-500">
                        {post.dateOrSector} ·{" "}
                        <span className="text-[#6d28d9]">{post.tag}</span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#6d28d9]" />
                    </div>
                    <h3 className="mt-3 text-[17px] font-normal leading-snug text-[#09080e] group-hover:text-[#6d28d9]">
                      {post.fullTitle}
                    </h3>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-zinc-500 line-clamp-3">
                    {post.subtitle}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
