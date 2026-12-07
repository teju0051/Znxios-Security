export type Currency = "INR" | "USD";
export type BillingCycle = "monthly" | "yearly";

export const YEARLY_DISCOUNT = 0.3; // 30% off final yearly quotation

// Effective Razorpay fee + 18% GST on fee (INR: ~2.5%, International USD: ~3.6%)
export const GATEWAY_FEE_RATE: Record<Currency, number> = {
  INR: 0.025,
  USD: 0.036,
};

export function formatMoney(amount: number, currency: Currency) {
  if (currency === "INR") {
    return `₹${amount.toLocaleString("en-IN")}`;
  }
  return `$${amount.toLocaleString("en-US")}`;
}

export function getPriceBreakdown(monthlyBase: number) {
  const discountedMonthly = Math.round(monthlyBase * (1 - YEARLY_DISCOUNT));
  const yearlyOriginal = monthlyBase * 12;
  const yearlyFinal = Math.round(yearlyOriginal * (1 - YEARLY_DISCOUNT));
  const yearlySavings = yearlyOriginal - yearlyFinal;

  return {
    monthlyBase,
    discountedMonthly,
    yearlyOriginal,
    yearlyFinal,
    yearlySavings,
  };
}

export function getCheckoutTotals(netPlanAmount: number, currency: Currency) {
  const rate = GATEWAY_FEE_RATE[currency];
  // Gross-up so Znxios / Zen-Tech International receives the full netPlanAmount
  const payableTotal = Math.ceil(netPlanAmount / (1 - rate));
  const gatewayFeeTotal = payableTotal - netPlanAmount;

  // Transparent split: Platform Fee + 18% GST on that fee
  const platformFee = Math.round(gatewayFeeTotal / 1.18);
  const gstOnFee = gatewayFeeTotal - platformFee;

  return {
    netPlanAmount,
    platformFee,
    gstOnFee,
    gatewayFeeTotal,
    payableTotal,
    feeRateLabel: currency === "INR" ? "~2.12%" : "~3.05%",
  };
}

export interface SizeTier {
  id: string;
  index: string;
  name: string;
  badge: string;
  teamSize: string;
  description: string;
  monthlyPrice: Record<Currency, number>;
  featured: boolean;
  cta: string;
  features: string[];
}

export interface NichePackage {
  id: string;
  niche: string;
  iconKey:
    | "shopping"
    | "education"
    | "logistics"
    | "saas"
    | "healthcare"
    | "fintech";
  tag: string;
  compliance: string;
  monthlyPrice: Record<Currency, number>;
  summary: string;
  deliverables: string[];
}

export const BUSINESS_SIZE_TIERS: SizeTier[] = [
  {
    id: "tier-small-business",
    index: "01",
    name: "Small Business",
    badge: "STARTUPS · LOCAL & GROWING TEAMS",
    teamSize: "1 – 25 Employees",
    description:
      "Affordable, hands-on security built for small businesses, agencies, local stores, and early-stage founders who need real protection without enterprise costs.",
    monthlyPrice: { INR: 8000, USD: 100 },
    featured: false,
    cta: "Pay & Start Small Business",
    features: [
      "Manual penetration testing on 1 website or web app (never scanner-only)",
      "Login, checkout, payment gateway & admin panel security audit",
      "SSL/TLS, domain DNS (SPF/DKIM/DMARC) & email spoofing hardening",
      "Hosting, firewall & basic cloud misconfiguration security review",
      "Plain-English vulnerability report with screenshots & exact fix steps",
      "1-on-1 live remediation walkthrough call with your developer",
      "Zero-downtime, production-safe testing rules & rate limits",
      "Mutual NDA signed before work begins for full confidentiality",
      "Monthly automated security health check + free verification retesting",
    ],
  },
  {
    id: "tier-medium-business",
    index: "02",
    name: "Medium Business",
    badge: "MOST POPULAR · GROWING COMPANIES",
    teamSize: "25 – 200 Employees",
    description:
      "Manual offensive testing across web apps, APIs, cloud accounts, and office networks built for mid-sized businesses scaling customers and compliance.",
    monthlyPrice: { INR: 25000, USD: 300 },
    featured: true,
    cta: "Pay & Start Medium Business",
    features: [
      "Everything included in the Small Business security plan",
      "Manual OWASP Top 10 & REST/GraphQL API business-logic pentesting",
      "AWS, GCP, or Azure cloud posture & IAM privilege-escalation audit",
      "Office Wi-Fi, VPN, firewall & internal network vulnerability review",
      "Staff phishing simulation drill with actionable awareness scorecard",
      "Dedicated encrypted Slack / WhatsApp bridge with senior operators",
      "Real-time critical vulnerability alerts the moment a bug is confirmed",
      "Signed Security Attestation Letter for enterprise clients & tenders",
      "Quarterly manual re-audits & continuous dark-web credential alerts",
      "Unlimited verification retesting until every finding is closed",
    ],
  },
  {
    id: "tier-enterprise",
    index: "03",
    name: "Enterprise",
    badge: "MULTI-ASSET · REGULATED ORGS",
    teamSize: "200+ Employees",
    description:
      "Full-spectrum adversary emulation, multi-cloud & Active Directory hardening, AI red teaming, and 24/7 rapid incident response for complex organizations.",
    monthlyPrice: { INR: 75000, USD: 900 },
    featured: false,
    cta: "Pay & Start Enterprise",
    features: [
      "Everything included in the Medium Business security plan",
      "Unrestricted Red Teaming across web, mobile, API & internal LAN",
      "Adversarial AI / LLM router, RAG & MCP tool-server red teaming",
      "Kubernetes breakout audits & kernel-level eBPF runtime enforcement",
      "Active Directory Tier-0 attack-path closure & Zero-Trust hardening",
      "SOC 2, ISO 27001, PCI-DSS, HIPAA & DPDP Act audit evidence packs",
      "Custom CI/CD security regression guardrails delivered as PRs",
      "Guaranteed < 15-minute 24/7 DFIR emergency breach containment SLA",
      "Dedicated Virtual CISO (vCISO) advisory for board & risk reviews",
      "Custom MSA, dedicated operator pod & unlimited verification retests",
    ],
  },
];

export const NICHE_PACKAGES: NichePackage[] = [
  {
    id: "niche-retail-ecommerce",
    niche: "E-Commerce & Local Business",
    iconKey: "shopping",
    tag: "STOREFRONTS & D2C",
    compliance: "Payment & Storefront Safety",
    monthlyPrice: { INR: 9000, USD: 110 },
    summary:
      "Protect online stores, checkout flows, coupon/cart logic, and customer accounts against card skimming, account takeover, and downtime.",
    deliverables: [
      "Checkout, cart price-tampering & coupon abuse testing",
      "Payment gateway webhook & order-status spoof verification",
      "Shopify / WooCommerce / Custom store plugin & admin hardening",
      "Customer account takeover, brute-force & bot defense",
      "Magecart / client-side script & card-skimming protection",
      "SSL/TLS, WAF rule tuning & DDoS resilience checks",
      "Plain-English developer fix guide & live review call",
      "Signed Mutual NDA + complimentary verification retest",
    ],
  },
  {
    id: "niche-education",
    niche: "Colleges, Schools & EdTech",
    iconKey: "education",
    tag: "CAMPUS & LMS PORTALS",
    compliance: "Student Privacy · DPDP",
    monthlyPrice: { INR: 11000, USD: 130 },
    summary:
      "Affordable protection for college ERPs, fee portals, exam platforms, and student databases against defacement and unauthorized record access.",
    deliverables: [
      "Student ERP, attendance & grade-tampering security testing",
      "Online fee-payment portal & receipt manipulation audit",
      "Exam / LMS platform anti-cheat & privilege-escalation check",
      "Student & faculty PII database leak prevention (DPDP ready)",
      "Website defacement hardening & admin login lockdown",
      "Campus Wi-Fi segmentation & staff phishing awareness brief",
      "Automated backup verification & rapid recovery checklist",
      "Official Security Audit Certificate + free retesting",
    ],
  },
  {
    id: "niche-logistics-corp",
    niche: "Logistics, Manufacturing & Offices",
    iconKey: "logistics",
    tag: "OPERATIONS & LAN",
    compliance: "ISO 27001 · Supply Chain",
    monthlyPrice: { INR: 16000, USD: 200 },
    summary:
      "Hardening corporate networks, Active Directory, warehouse/fleet ERPs, and employee email against invoice fraud and supply-chain ransomware.",
    deliverables: [
      "Office LAN, firewall, router & remote VPN penetration audit",
      "Active Directory & shared file-server privilege hardening",
      "Warehouse, fleet & vendor ERP portal security testing",
      "Employee phishing drill & BEC invoice-fraud prevention",
      "SPF/DKIM/DMARC corporate email spoofing lockdown",
      "Ransomware lateral-movement & immutable backup audit",
      "Incident containment playbook tailored to your operations",
      "Mutual NDA, executive summary & free verification retest",
    ],
  },
  {
    id: "niche-saas-ai",
    niche: "SaaS, Startups & AI Products",
    iconKey: "saas",
    tag: "MULTI-TENANT & LLM",
    compliance: "SOC 2 · Vendor Review Ready",
    monthlyPrice: { INR: 18000, USD: 220 },
    summary:
      "Built for software and AI teams shipping fast stopping cross-tenant data leaks, prompt injection to SSRF, and cloud misconfigurations.",
    deliverables: [
      "Multi-tenant isolation, IDOR/BOLA & RBAC bypass testing",
      "REST, GraphQL & webhook API authentication deep dive",
      "AI / LLM indirect prompt injection, RAG & SSRF auditing",
      "AWS / GCP / Vercel IAM, bucket & secret-leak review",
      "GitHub Actions CI/CD pipeline & dependency security audit",
      "Direct developer Slack/Discord pairing during patch sprints",
      "Enterprise buyer Security Questionnaire & SOC 2 evidence",
      "Signed Attestation Letter + unlimited retests for 45 days",
    ],
  },
  {
    id: "niche-healthcare",
    niche: "Healthcare, Clinics & Hospitals",
    iconKey: "healthcare",
    tag: "PATIENT DATA & ERP",
    compliance: "HIPAA · DISHA · DPDP Ready",
    monthlyPrice: { INR: 20000, USD: 250 },
    summary:
      "Securing patient records (PHI), hospital ERPs, diagnostic portals, and clinic Wi-Fi/LAN endpoints against ransomware and data leaks.",
    deliverables: [
      "Hospital ERP, EHR & patient portal access-control audit",
      "Diagnostic lab report & prescription link privacy testing",
      "HL7 / FHIR / billing API encryption & authentication review",
      "Hospital network segmentation (guest Wi-Fi vs. clinical LAN)",
      "Endpoint & medical-workstation ransomware defense audit",
      "Backup isolation & emergency clinical uptime playbook",
      "HIPAA, DISHA & India DPDP Act compliance gap report",
      "Strict NDA, compliance certificate & free retesting",
    ],
  },
  {
    id: "niche-fintech",
    niche: "FinTech, NBFC & Payments",
    iconKey: "fintech",
    tag: "HIGH-TRUST FINANCE",
    compliance: "PCI-DSS · RBI · CERT-In Aligned",
    monthlyPrice: { INR: 32000, USD: 400 },
    summary:
      "Deep manual testing of transaction ledgers, KYC workflows, wallet APIs, and authentication flows to prevent financial fraud and bypasses.",
    deliverables: [
      "Transaction race-condition, double-spend & ledger logic audit",
      "Wallet, UPI & payout API BOLA/IDOR exploitation testing",
      "JWT, OAuth, OTP & biometric mobile-auth bypass review",
      "KYC document vault encryption & PII isolation checks",
      "Cloud production VPC, KMS key & secrets hardening",
      "Zero-false-positive PoCs with code-level patch guidance",
      "CERT-In, RBI & PCI-DSS aligned executive audit report",
      "Signed Security Attestation + priority verification retest",
    ],
  },
];

export function findPlanById(planId: string): {
  id: string;
  name: string;
  monthlyPrice: Record<Currency, number>;
} | null {
  const tier = BUSINESS_SIZE_TIERS.find((t) => t.id === planId);
  if (tier) {
    return {
      id: tier.id,
      name: `${tier.name} Plan`,
      monthlyPrice: tier.monthlyPrice,
    };
  }

  const niche = NICHE_PACKAGES.find((n) => n.id === planId);
  if (niche) {
    return {
      id: niche.id,
      name: `${niche.niche} Security Plan`,
      monthlyPrice: niche.monthlyPrice,
    };
  }

  return null;
}
