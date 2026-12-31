import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { WhyZnxis } from "../components/WhyUs";
import { ComplianceAndCapabilities } from "@/components/ComplianceAndCapabilities";
import { CaseStudiesAndIntel } from "@/components/CaseStudiesAndIntel";
import { AboutUs } from "@/components/AboutUs";
import { Footer } from "@/components/Footer";
import { siteConfig, hasRealFounderName } from "@/lib/site-config";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: hasRealFounderName()
    ? `${siteConfig.name} — ${siteConfig.tagline} | Founded by ${siteConfig.founder.name}`
    : `${siteConfig.name} | ${siteConfig.tagline}`,
  description: hasRealFounderName()
    ? `${siteConfig.description} Founded by ${siteConfig.founder.name}.`
    : siteConfig.description,
  path: "/",
  image: siteConfig.assets.banner,
});

export default function HomePage() {
  return (
    <div className="relative min-h-screen bg-obsidian">
      <Navbar />
      <main>
        <Hero />
        <WhyZnxis />
        <ComplianceAndCapabilities />
        <CaseStudiesAndIntel />
        <AboutUs />
      </main>
      <Footer />
    </div>
  );
}
