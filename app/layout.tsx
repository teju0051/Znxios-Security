import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { JsonLd } from "@/components/JsonLd";
import { siteConfig, absoluteUrl, hasRealFounderName } from "@/lib/site-config";
import { buildSiteGraphJsonLd } from "@/lib/seo";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["300", "400", "500", "600", "700"],
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600"],
});

export const viewport: Viewport = {
  themeColor: "#09080e",
  colorScheme: "dark light",
};

const verification: Metadata["verification"] = {
  ...(siteConfig.verification.google
    ? { google: siteConfig.verification.google }
    : {}),
  ...(siteConfig.verification.bing
    ? { other: { "msvalidate.01": siteConfig.verification.bing } }
    : {}),
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  applicationName: siteConfig.legalName,
  title: {
    default: `${siteConfig.name} | ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    ...(hasRealFounderName() ? [siteConfig.founder.name] : []),
    ...siteConfig.keywords,
  ],
  authors: hasRealFounderName()
    ? [{ name: siteConfig.founder.name, url: absoluteUrl("/founder") }]
    : [{ name: siteConfig.legalName, url: absoluteUrl("/") }],
  creator: hasRealFounderName()
    ? siteConfig.founder.name
    : siteConfig.legalName,
  publisher: siteConfig.legalName,
  category: "Cybersecurity",
  alternates: {
    canonical: absoluteUrl("/"),
  },
  robots: {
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
    type: "website",
    locale: "en_US",
    url: absoluteUrl("/"),
    siteName: siteConfig.legalName,
    title: `${siteConfig.name} | ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: [
      {
        url: absoluteUrl("/opengraph-image"),
        width: 1200,
        height: 630,
        alt: `${siteConfig.legalName} — ${siteConfig.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: [absoluteUrl("/opengraph-image")],
    ...(siteConfig.socials.twitterHandle
      ? {
          site: siteConfig.socials.twitterHandle,
          creator: siteConfig.socials.twitterHandle,
        }
      : {}),
  },
  ...(Object.keys(verification).length > 0 ? { verification } : {}),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable} scroll-smooth`}
    >
      <body className="bg-[#090c14] font-sans text-[#0d152b] antialiased selection:bg-[#00e5a0] selection:text-[#090c14]">
        <JsonLd data={buildSiteGraphJsonLd()} />
        {children}
      </body>
    </html>
  );
}
