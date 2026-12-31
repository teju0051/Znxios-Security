import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { siteConfig } from "@/lib/site-config";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildTechArticleJsonLd,
} from "@/lib/seo";

const TITLE =
  "Dissecting Modern OAuth Token Theft Campaigns Targeting Cloud Engineering Teams";
const DESC =
  "Forensic reconstruction of OAuth device-code phishing and illicit app consents bypassing FIDO2 MFA across Entra ID, GitHub, and cloud CI/CD environments.";
const PATH = "/intel/oauth-token-theft-cloud-engineering";

export const metadata: Metadata = buildPageMetadata({
  title: TITLE,
  description: DESC,
  path: PATH,
  image: siteConfig.assets.intel3,
  type: "article",
  publishedTime: "2026-09-01",
  keywords: [
    "OAuth Token Theft",
    "Device Code Phishing",
    "Cloud DFIR",
    "Entra ID Security",
    "MFA Bypass",
  ],
});

export default function OAuthReportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Threat Intel", path: "/#intel" },
            { name: TITLE, path: PATH },
          ]),
          buildTechArticleJsonLd({
            title: TITLE,
            description: DESC,
            path: PATH,
            image: siteConfig.assets.intel3,
            datePublished: "2026-09-01",
            articleSection: "DFIR Report",
            keywords: ["OAuth", "DFIR", "Device Code Phishing", "Cloud IAM"],
          }),
        ]}
      />
      {children}
    </>
  );
}
