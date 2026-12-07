import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { WhyZnxis } from "../components/WhyUs";
import { ComplianceAndCapabilities } from "@/components/ComplianceAndCapabilities";
import { CaseStudiesAndIntel } from "@/components/CaseStudiesAndIntel";
import { AboutUs } from "@/components/AboutUs";
import { Footer } from "@/components/Footer";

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
