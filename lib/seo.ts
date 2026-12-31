import type { Metadata } from "next";
import {
  siteConfig,
  absoluteUrl,
  cleanUrls,
  hasRealFounderName,
} from "./site-config";

export const ENTITY_IDS = {
  website: `${absoluteUrl("/")}#website`,
  organization: `${absoluteUrl("/")}#organization`,
  founder: `${absoluteUrl("/founder")}#person`,
};

export function getFounderSameAs(): string[] {
  const s = siteConfig.founder.socials;
  return cleanUrls([
    s.linkedin,
    s.github,
    s.twitter,
    s.instagram,
    s.youtube,
    s.medium,
    s.devto,
    s.hackerone,
    s.bugcrowd,
    ...s.other,
  ]);
}

export function getOrgSameAs(): string[] {
  const s = siteConfig.socials;
  return cleanUrls([
    s.linkedin,
    s.github,
    s.twitter,
    s.youtube,
    s.instagram,
    ...s.relatedProjects,
  ]);
}

export function getAuthorReference() {
  if (hasRealFounderName()) {
    return {
      "@type": "Person",
      "@id": ENTITY_IDS.founder,
      name: siteConfig.founder.name,
      url: absoluteUrl("/founder"),
    };
  }
  return {
    "@type": "Organization",
    "@id": ENTITY_IDS.organization,
    name: siteConfig.legalName,
    url: absoluteUrl("/"),
  };
}

/**
 * Reusable helper to generate consistent page-level Next.js Metadata
 * with canonical URL, Open Graph, Twitter Card, and robots controls.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  image,
  keywords = [],
  type = "website",
  publishedTime,
  modifiedTime,
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  keywords?: string[];
  type?: "website" | "article" | "profile";
  publishedTime?: string;
  modifiedTime?: string;
  noIndex?: boolean;
}): Metadata {
  const url = absoluteUrl(path);
  const ogImage = image ? absoluteUrl(image) : absoluteUrl("/opengraph-image");
  const mergedKeywords = Array.from(
    new Set([
      ...(hasRealFounderName() ? [siteConfig.founder.name] : []),
      ...keywords,
      ...siteConfig.keywords.slice(0, 8),
    ]),
  );

  return {
    title,
    description,
    keywords: mergedKeywords,
    alternates: {
      canonical: url,
    },
    robots: noIndex
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: siteConfig.legalName,
      locale: "en_US",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      ...(type === "article" && {
        publishedTime,
        modifiedTime: modifiedTime ?? siteConfig.lastUpdated,
        authors: hasRealFounderName()
          ? [absoluteUrl("/founder")]
          : [absoluteUrl("/")],
      }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
      ...(siteConfig.socials.twitterHandle
        ? {
            site: siteConfig.socials.twitterHandle,
            creator: siteConfig.socials.twitterHandle,
          }
        : {}),
    },
  };
}

/** Site-wide JSON-LD @graph linking Organization, WebSite, and Founder Person. */
export function buildSiteGraphJsonLd() {
  const orgSameAs = getOrgSameAs();
  const founderSameAs = getFounderSameAs();
  const founderReady = hasRealFounderName();

  const organization: Record<string, unknown> = {
    "@type": "Organization",
    "@id": ENTITY_IDS.organization,
    name: siteConfig.name,
    legalName: siteConfig.legalName,
    alternateName: siteConfig.alternateNames,
    url: absoluteUrl("/"),
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(siteConfig.assets.logo),
    },
    image: absoluteUrl(siteConfig.assets.banner),
    description: siteConfig.description,
    foundingDate: siteConfig.foundingDate,
    email: siteConfig.contactEmail,
    ...(siteConfig.phone ? { telephone: siteConfig.phone } : {}),
    parentOrganization: {
      "@type": "Organization",
      name: siteConfig.parentOrganization,
    },
    ...(siteConfig.billingPartner
      ? {
          department: {
            "@type": "Organization",
            name: siteConfig.billingPartner,
            description: `Software firm and managing platform for ${siteConfig.legalName}, owned by ${siteConfig.parentOrganization}.`,
            parentOrganization: {
              "@type": "Organization",
              name: siteConfig.parentOrganization,
            },
          },
        }
      : {}),
    address: {
      "@type": "PostalAddress",
      ...(siteConfig.location.district
        ? { streetAddress: siteConfig.location.district }
        : {}),
      ...(siteConfig.location.city
        ? { addressLocality: siteConfig.location.city }
        : {}),
      ...(siteConfig.location.region
        ? { addressRegion: siteConfig.location.region }
        : {}),
      addressCountry: siteConfig.location.countryCode,
    },
    areaServed: [siteConfig.location.subregion, "Worldwide"].filter(Boolean),
    knowsAbout: siteConfig.founder.knowsAbout,
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: siteConfig.contactEmail,
        availableLanguage: siteConfig.founder.knowsLanguage,
      },
      ...(siteConfig.irEmail && siteConfig.irEmail !== siteConfig.contactEmail
        ? [
            {
              "@type": "ContactPoint",
              contactType: "emergency incident response",
              email: siteConfig.irEmail,
              availableLanguage: siteConfig.founder.knowsLanguage,
            },
          ]
        : []),
    ],
    ...(founderReady ? { founder: { "@id": ENTITY_IDS.founder } } : {}),
    ...(orgSameAs.length > 0 ? { sameAs: orgSameAs } : {}),
  };

  const website: Record<string, unknown> = {
    "@type": "WebSite",
    "@id": ENTITY_IDS.website,
    url: absoluteUrl("/"),
    name: siteConfig.legalName,
    alternateName: siteConfig.alternateNames,
    description: siteConfig.description,
    publisher: { "@id": ENTITY_IDS.organization },
    inLanguage: "en-US",
  };

  const graph: Record<string, unknown>[] = [organization, website];

  if (founderReady) {
    const f = siteConfig.founder;
    graph.push({
      "@type": "Person",
      "@id": ENTITY_IDS.founder,
      name: f.name,
      honorificPrefix: f.honorificPrefix,
      givenName: f.givenName,
      additionalName: f.additionalName,
      familyName: f.familyName,
      ...(f.alternateNames.length > 0
        ? { alternateName: f.alternateNames }
        : {}),
      url: absoluteUrl("/founder"),
      jobTitle: f.jobTitle,
      description: f.bio,
      email: `mailto:${siteConfig.contactEmail}`,
      worksFor: [
        { "@id": ENTITY_IDS.organization },
        {
          "@type": "Organization",
          name: "Zen-Tech India",
        },
        {
          "@type": "Organization",
          name: "T-Service Group Global",
        },
      ],
      hasOccupation: [
        { "@type": "Occupation", name: "SOC Analyst" },
        { "@type": "Occupation", name: "Security Researcher" },
        { "@type": "Occupation", name: "Chief Executive Officer" },
        { "@type": "Occupation", name: "Board Director" },
      ],
      hasCredential: f.credentials.map((c) => ({
        "@type": "EducationalOccupationalCredential",
        name: c,
      })),
      ...(f.image ? { image: absoluteUrl(f.image) } : {}),
      homeLocation: {
        "@type": "Place",
        name: [f.city, f.region, f.country].filter(Boolean).join(", "),
        address: {
          "@type": "PostalAddress",
          addressLocality: f.city,
          addressRegion: f.region,
          addressCountry: "IN",
        },
      },
      knowsAbout: f.knowsAbout,
      knowsLanguage: f.knowsLanguage,
      ...(f.alumniOf
        ? {
            alumniOf: {
              "@type": "EducationalOrganization",
              name: f.alumniOf,
            },
          }
        : {}),
      ...(founderSameAs.length > 0 ? { sameAs: founderSameAs } : {}),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function buildBreadcrumbJsonLd(
  items: { name: string; path: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildTechArticleJsonLd({
  title,
  description,
  path,
  image,
  datePublished,
  dateModified,
  keywords,
  articleSection,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  datePublished?: string;
  dateModified?: string;
  keywords?: string[];
  articleSection?: string;
}) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: title,
    description,
    url,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    image: absoluteUrl(image ?? siteConfig.assets.intel1),
    author: getAuthorReference(),
    publisher: { "@id": ENTITY_IDS.organization },
    datePublished: datePublished ?? siteConfig.foundingDate,
    dateModified: dateModified ?? siteConfig.lastUpdated,
    ...(articleSection ? { articleSection } : {}),
    ...(keywords && keywords.length > 0
      ? { keywords: keywords.join(", ") }
      : {}),
    inLanguage: "en-US",
  };
}

export function buildSoftwareAppJsonLd({
  name,
  description,
  path,
  applicationCategory = "SecurityApplication",
}: {
  name: string;
  description: string;
  path: string;
  applicationCategory?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name,
    description,
    url: absoluteUrl(path),
    applicationCategory,
    operatingSystem: "Web",
    provider: { "@id": ENTITY_IDS.organization },
    creator: getAuthorReference(),
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}

export function buildFaqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };
}
