import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { siteConfig } from "@/lib/site-config";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: `Terms & Conditions of Use`,
  description: `Terms governing access to ${siteConfig.legalName} web properties, Znxios Labs threat advisories, and authorized cybersecurity engagements.`,
  path: "/terms-and-conditions",
  keywords: ["Terms and Conditions", "Rules of Engagement", "Znxios Legal"],
});

export default function TermsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Terms & Conditions", path: "/terms-and-conditions" },
        ])}
      />
      {children}
    </>
  );
}
