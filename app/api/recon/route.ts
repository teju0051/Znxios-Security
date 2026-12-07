import { NextResponse } from "next/server";
import dns from "dns/promises";

const DOMAIN_REGEX =
  /^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;

function cleanDomain(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/:\d+$/, "");
}

async function fetchSubdomains(domain: string): Promise<string[]> {
  const unique = new Set<string>();
  const suffix = `.${domain}`;

  const [crtRes, htRes] = await Promise.allSettled([
    // Source 1: Certificate Transparency (crt.sh)
    (async () => {
      const res = await fetch(
        `https://crt.sh/?q=${encodeURIComponent(`%.${domain}`)}&output=json`,
        {
          signal: AbortSignal.timeout(8000),
          headers: {
            "User-Agent": "Znxios-Recon-Passive/1.0",
            Accept: "application/json",
          },
        },
      );
      if (!res.ok) return [];
      const data: Array<{ name_value?: string }> = await res.json();
      const found: string[] = [];
      for (const entry of data) {
        if (!entry.name_value) continue;
        for (const sub of entry.name_value.split("\n")) {
          const cleaned = sub.trim().toLowerCase().replace(/^\*\./, "");
          if (cleaned.endsWith(suffix) && !cleaned.includes("*")) {
            found.push(cleaned);
          }
        }
      }
      return found;
    })(),

    // Source 2: Fast Passive Fallback (HackerTarget)
    (async () => {
      const res = await fetch(
        `https://api.hackertarget.com/hostsearch/?q=${encodeURIComponent(domain)}`,
        {
          signal: AbortSignal.timeout(5000),
          headers: { "User-Agent": "Znxios-Recon-Passive/1.0" },
        },
      );
      if (!res.ok) return [];
      const text = await res.text();
      const found: string[] = [];
      for (const line of text.split("\n")) {
        const host = line.split(",")[0]?.trim().toLowerCase();
        if (host && host.endsWith(suffix)) {
          found.push(host);
        }
      }
      return found;
    })(),
  ]);

  if (crtRes.status === "fulfilled") {
    crtRes.value.forEach((s) => unique.add(s));
  }
  if (htRes.status === "fulfilled") {
    htRes.value.forEach((s) => unique.add(s));
  }

  return Array.from(unique).sort().slice(0, 40);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const domain = cleanDomain(body?.domain || "");

    if (!domain || !DOMAIN_REGEX.test(domain) || domain.includes("localhost")) {
      return NextResponse.json(
        { error: "Enter a valid public domain (e.g., stripe.com)." },
        { status: 400 },
      );
    }

    const startTime = Date.now();

    const [httpResult, dnsResult, subdomainsResult] = await Promise.allSettled([
      // 1. Passive HTTP/TLS & Security Headers
      (async () => {
        const res = await fetch(`https://${domain}`, {
          method: "GET",
          redirect: "follow",
          signal: AbortSignal.timeout(6000),
          headers: { "User-Agent": "Znxios-Recon-Passive/1.0" },
        });
        const h = res.headers;
        return {
          httpsReachable: true,
          statusCode: res.status,
          finalUrl: res.url,
          headers: {
            hsts: h.get("strict-transport-security"),
            csp: h.get("content-security-policy"),
            xFrame: h.get("x-frame-options"),
            xContentType: h.get("x-content-type-options"),
            referrerPolicy: h.get("referrer-policy"),
            permissionsPolicy: h.get("permissions-policy"),
          },
          techLeak: {
            server: h.get("server"),
            poweredBy: h.get("x-powered-by"),
          },
        };
      })(),

      // 2. DNS, SPF & DMARC
      (async () => {
        const [aRecords, txtRecords, dmarcRecords] = await Promise.allSettled([
          dns.resolve4(domain),
          dns.resolveTxt(domain),
          dns.resolveTxt(`_dmarc.${domain}`),
        ]);

        const flatTxt =
          txtRecords.status === "fulfilled"
            ? txtRecords.value.map((r) => r.join(""))
            : [];
        const flatDmarc =
          dmarcRecords.status === "fulfilled"
            ? dmarcRecords.value.map((r) => r.join(""))
            : [];

        const spf =
          flatTxt.find((t) => t.toLowerCase().startsWith("v=spf1")) || null;
        const dmarc =
          flatDmarc.find((t) => t.toLowerCase().startsWith("v=dmarc1")) || null;

        return {
          ips: aRecords.status === "fulfilled" ? aRecords.value : [],
          spf,
          dmarc,
        };
      })(),

      // 3. Passive Subdomains (crt.sh + HackerTarget fallback)
      fetchSubdomains(domain),
    ]);

    const http =
      httpResult.status === "fulfilled"
        ? httpResult.value
        : {
            httpsReachable: false,
            statusCode: null,
            finalUrl: null,
            headers: {
              hsts: null,
              csp: null,
              xFrame: null,
              xContentType: null,
              referrerPolicy: null,
              permissionsPolicy: null,
            },
            techLeak: { server: null, poweredBy: null },
          };

    const dnsData =
      dnsResult.status === "fulfilled"
        ? dnsResult.value
        : { ips: [], spf: null, dmarc: null };

    const subdomains =
      subdomainsResult.status === "fulfilled" ? subdomainsResult.value : [];

    let score = 0;
    if (http.httpsReachable) score += 20;
    if (http.headers.hsts) score += 15;
    if (http.headers.csp) score += 15;
    if (http.headers.xFrame) score += 10;
    if (http.headers.xContentType) score += 10;
    if (http.headers.referrerPolicy) score += 5;
    if (dnsData.spf) score += 10;
    if (dnsData.dmarc) score += 15;
    if (http.techLeak.poweredBy) score = Math.max(0, score - 5);

    const grade =
      score >= 90
        ? "A+"
        : score >= 80
          ? "A"
          : score >= 65
            ? "B"
            : score >= 50
              ? "C"
              : "D";

    return NextResponse.json({
      domain,
      scannedAt: new Date().toISOString(),
      durationMs: Date.now() - startTime,
      score,
      grade,
      http,
      dns: dnsData,
      subdomains,
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "Passive scan failed. Target may be unreachable or blocking requests.",
      },
      { status: 500 },
    );
  }
}
