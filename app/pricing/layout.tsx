import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { siteConfig } from "@/lib/site-config";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

const PRICING_FAQS = [
  {
    q: "Why does 'Zen-Tech India & International' appear on my bill or Razorpay checkout?",
    a: "All payments and invoices are handled by our managing software platform, Zen-Tech India & International (owned by T-Service Group). Seeing their name at checkout or on your bank statement is completely normal.",
  },
  {
    q: "Why is a small payment gateway fee + 18% GST added at checkout?",
    a: "Razorpay charges a standard online payment processing fee (~2.12% for INR / ~3.05% for international USD) plus 18% GST on that gateway fee.",
  },
  {
    q: "How does the 30% yearly discount work?",
    a: "When you choose yearly billing on any size tier or industry plan, we automatically apply a flat 30% discount to your final annual quotation both on screen and inside Razorpay checkout.",
  },
  {
    q: "What payment methods are accepted inside Razorpay?",
    a: "Through Zen-Tech India & International's Razorpay gateway, you can pay via UPI, NetBanking, Debit/Credit Cards, corporate cards, and international cards (USD).",
  },
];

export const metadata: Metadata = buildPageMetadata({
  title: `Security Pricing & Engagement Plans`,
  description: `Transparent cybersecurity pricing for startups, SMBs, and enterprises by ${siteConfig.legalName}. Monthly and yearly VAPT, red teaming, cloud, and industry packages with 30% off yearly.`,
  path: "/pricing",
  keywords: [
    "Cybersecurity Pricing",
    "VAPT Pricing India",
    "Penetration Testing Cost",
    "Red Teaming Packages",
  ],
});

export default function PricingLayout({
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
            { name: "Pricing", path: "/pricing" },
          ]),
          buildFaqJsonLd(PRICING_FAQS),
        ]}
      />
      {children}
    </>
  );
}
