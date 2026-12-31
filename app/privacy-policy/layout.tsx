import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { siteConfig } from "@/lib/site-config";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: `Privacy Policy & Data Governance`,
  description: `How ${siteConfig.legalName} collects, isolates, retains, and protects personal and client assessment data under GDPR, CCPA, and India's DPDP Act.`,
  path: "/privacy-policy",
  keywords: ["Privacy Policy", "Data Governance", "DPDP", "GDPR", "Znxios"],
});

export default function PrivacyPolicyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy-policy" },
        ])}
      />
      {children}
    </>
  );
}
