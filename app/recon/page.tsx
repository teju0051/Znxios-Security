import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ZnxiosRecon } from "@/components/ZnxiosRecon";
import { JsonLd } from "@/components/JsonLd";
import { siteConfig } from "@/lib/site-config";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildSoftwareAppJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: `Znxios Recon — Free Passive Attack Surface Scanner`,
  description: `Run passive-first reconnaissance on any authorized domain: subdomains, TLS posture, HTTP security headers, DNS records, and exposure checks by ${siteConfig.legalName}.`,
  path: "/recon",
  keywords: [
    "Znxios Recon",
    "Attack Surface Scanner",
    "Passive Reconnaissance Tool",
    "Subdomain Scanner",
    "Security Headers Checker",
  ],
});

export default function ReconPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#09080e] text-white">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Znxios Recon", path: "/recon" },
          ]),
          buildSoftwareAppJsonLd({
            name: "Znxios Recon",
            description:
              "Passive-first attack surface scanner for subdomains, TLS, HTTP security headers, and misconfigurations.",
            path: "/recon",
          }),
        ]}
      />
      <Navbar />
      <main className="flex-1 pt-24">
        <ZnxiosRecon />
      </main>
      <Footer />
    </div>
  );
}
