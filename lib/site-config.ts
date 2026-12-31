/**
 * Central SEO, Brand & Founder Entity Configuration
 * ---------------------------------------------------------------------------
 * Single source of truth for every meta tag, sitemap entry, Open Graph card,
 * robots.txt, web manifest, and JSON-LD structured data block on Znxios.
 */

export const siteConfig = {
  // ── 1. DOMAIN & CANONICAL URL ────────────────────────────────────────────
  url: "https://znxios.vercel.app",
  lastUpdated: "2026-12-31",

  // ── 2. BRAND IDENTITY ────────────────────────────────────────────────────
  name: "Znxios",
  legalName: "Znxios Security",
  shortName: "Znxios",
  alternateNames: ["Znxis", "Znxios Security", "Znxios Labs"],
  tagline: "Offensive Cyber Security Consultancy & Red Teaming",
  description:
    "Znxios is a specialized offensive cybersecurity consultancy owned by T-Service Group and managed by Zen-Tech India & International, founded by Tejas Sushil Shinde. Services include adversarial red teaming, zero-day research, AI/LLM security auditing, cloud hardening, and 24/7 DFIR incident response.",

  parentOrganization: "T-Service Group",
  billingPartner: "Zen-Tech India & International",
  foundingDate: "2025-09-13",

  // ── 3. CONTACT DETAILS ───────────────────────────────────────────────────
  contactEmail: "connect.znxios@gmail.com",
  irEmail: "connect.znxios@gmail.com",
  phone: "",
  pgpFingerprint: "4F9A 8C12 E07B 3D41 ZNXIOS 9920 11A4 B77E",

  // ── 4. HQ / LOCATION ─────────────────────────────────────────────────────
  location: {
    district: "Singapore Central Business District (CBD)",
    city: "Singapore",
    region: "", // City-state: no state/province
    subregion: "Southeast Asia",
    country: "Singapore",
    countryCode: "SG",
  },

  // ── 5. FOUNDER / PERSONAL NAME SEO ───────────────────────────────────────
  founder: {
    name: "Tejas Sushil Shinde",
    honorificPrefix: "Mr.",
    givenName: "Tejas",
    additionalName: "Sushil",
    familyName: "Shinde",
    alternateNames: [
      "Mr. Tejas Sushil Shinde",
      "Tejas Shinde",
      "Tejas S. Shinde",
    ],
    jobTitle: "Founder, SOC Analyst & Lead Security Researcher",
    roles: [
      "Founder, SOC Analyst & Lead Security Researcher — Znxios Security",
      "CEO — Zen-Tech India",
      "Director & Board Member — T-Service Group Global",
    ],
    bio: "Tejas Sushil Shinde serves as Founder, SOC Analyst, and Lead Security Researcher at Znxios Security, CEO of Zen-Tech India, and Director & Board Member of T-Service Group Global. Holding dual certifications in Cybersecurity and Ethical Hacking alongside active bug bounty research on YesWeHack, he specializes in web, mobile, and API penetration testing (SQLi, XSS, IDOR, SSRF), attack surface reconnaissance, and vulnerability management using Kali Linux and Burp Suite. His key achievements include architecting flagship compliance and security solutions like DPDP Guard and automated security scanners, helping organizations proactively uncover critical flaws and strengthen their digital defense.",
    image: "", // No personal portrait photo by preference
    city: "Panvel, Navi Mumbai",
    region: "Maharashtra",
    country: "India",
    credentials: [
      "Certification in Cybersecurity",
      "Certification in Ethical Hacking",
      "Active Bug Bounty Researcher — YesWeHack",
    ],
    alumniOf: "",
    knowsLanguage: ["English", "Hindi", "Marathi", "Japanese"],
    knowsAbout: [
      "Offensive Cybersecurity",
      "SOC Analysis",
      "Red Teaming",
      "Web Application Penetration Testing",
      "Mobile Application Security",
      "API Penetration Testing",
      "SQL Injection (SQLi)",
      "Cross-Site Scripting (XSS)",
      "IDOR & SSRF Research",
      "Bug Bounty Hunting (YesWeHack)",
      "Attack Surface Reconnaissance",
      "Vulnerability Management",
      "Kali Linux",
      "Burp Suite",
      "DPDP Compliance & DPDP Guard",
      "AI & LLM Security Auditing",
      "Prompt Injection Defense",
      "Kubernetes & eBPF Security",
      "Cloud Security Hardening",
      "Digital Forensics & Incident Response (DFIR)",
    ],
    socials: {
      linkedin: "https://www.linkedin.com/in/tejas-shinde-/",
      github: "",
      twitter: "",
      instagram: "",
      youtube: "",
      medium: "",
      devto: "",
      hackerone: "",
      bugcrowd: "",
      other: [] as string[],
    },
  },

  // ── 6. COMPANY SOCIAL PROFILES (sameAs for Organization schema) ──────────
  socials: {
    linkedin: "https://www.linkedin.com/company/znxios",
    github: "",
    twitter: "",
    twitterHandle: "",
    youtube: "",
    instagram: "",
    relatedProjects: ["https://pixvertesa.vercel.app/"],
  },

  // ── 7. SEARCH ENGINE VERIFICATION CODES ──────────────────────────────────
  // Paste token only (the content="..." value) once you register on Google Search Console
  verification: {
    google: "DLOOL8SWInqGRojutZnHiTzVa4WrvSlU5bPDEC5mu-w",
    bing: "",
  },

  // ── 8. TARGET SEO KEYWORDS ───────────────────────────────────────────────
  keywords: [
    // Personal Entity & Disambiguation Keywords
    "Tejas Sushil Shinde",
    "Tejas Shinde cybersecurity",
    "Tejas Shinde Znxios",
    "Tejas Sushil Shinde Panvel",
    "Tejas Shinde Navi Mumbai",
    "Tejas Shinde Zen-Tech India",
    "Tejas Shinde T-Service Group",
    "Tejas Shinde SOC Analyst",
    "Tejas Shinde Ethical Hacker",
    "Tejas Shinde Bug Bounty YesWeHack",
    "DPDP Guard",
    // Brand & Organization Keywords
    "Znxios",
    "Znxios Security",
    "Znxis",
    "Znxios Labs",
    "Znxios Recon",
    "Znxios Shield",
    "T-Service Group",
    "Zen-Tech India & International",
    "Zen-Tech India",
    // Core Services & Technical Keywords
    "Offensive Cybersecurity Consultancy",
    "Red Teaming Services",
    "Web Penetration Testing",
    "Mobile Application Penetration Testing",
    "API Security Testing",
    "SQLi XSS IDOR SSRF Testing",
    "VAPT Services India",
    "VAPT Services Singapore",
    "Cybersecurity Consultancy Singapore",
    "Cybersecurity Panvel Navi Mumbai",
    "SOC Analyst Services",
    "Attack Surface Reconnaissance",
    "Vulnerability Management",
    "AI Security Auditing",
    "LLM Red Teaming",
    "Prompt Injection Firewall",
    "Cloud Security Hardening",
    "Kubernetes Escape eBPF Defense",
    "OAuth Token Theft DFIR",
    "24/7 Incident Response",
    "Zero-Day Vulnerability Research",
    "DPDP Act Compliance Security",
    "Automated Security Scanner",
  ],

  // Cover assets mapped to verified files in /public/
  assets: {
    logo: "/logo.png",
    banner: "/banner.png",
    team: "/team.png",
    intel1: "/intel_1.png",
    intel2: "/banner.png",
    intel3: "/intel_1.png",
  },
};

/** Returns true once a real founder name is configured. */
export function hasRealFounderName(): boolean {
  const n = siteConfig.founder.name.trim();
  return n.length > 0 && !n.includes("[") && !n.includes("]");
}

/** Strips empty strings and "#" placeholders from a list of profile URLs. */
export function cleanUrls(urls: (string | undefined)[]): string[] {
  return Array.from(
    new Set(
      urls
        .map((u) => (u ?? "").trim())
        .filter((u) => u.startsWith("http://") || u.startsWith("https://")),
    ),
  );
}

/** Builds absolute canonical URL for any route path. */
export function absoluteUrl(path = "/"): string {
  const base = siteConfig.url.replace(/\/+$/, "");
  if (!path || path === "/") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
