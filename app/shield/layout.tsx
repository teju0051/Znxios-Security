import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { siteConfig } from "@/lib/site-config";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildSoftwareAppJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: `Znxios Shield — AI Guardrail & Prompt-Injection Firewall`,
  description: `Real-time prompt injection firewall, jailbreak blocker, and PII/secret redaction proxy for LLM applications built by ${siteConfig.legalName}.`,
  path: "/shield",
  keywords: [
    "Znxios Shield",
    "AI Guardrail",
    "Prompt Injection Firewall",
    "LLM Security Proxy",
    "PII Redaction",
  ],
});

export default function ShieldLayout({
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
            { name: "Znxios Shield", path: "/shield" },
          ]),
          buildSoftwareAppJsonLd({
            name: "Znxios Shield",
            description:
              "Real-time prompt injection firewall, jailbreak blocker, and PII redaction proxy for LLMs.",
            path: "/shield",
          }),
        ]}
      />
      {children}
    </>
  );
}
