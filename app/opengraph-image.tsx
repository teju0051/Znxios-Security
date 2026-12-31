import { ImageResponse } from "next/og";
import { siteConfig, hasRealFounderName } from "@/lib/site-config";

export const alt = `${siteConfig.legalName} — ${siteConfig.tagline}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  const showFounder = hasRealFounderName();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background:
            "radial-gradient(circle at 85% 20%, rgba(124,58,237,0.35), rgba(9,8,14,1) 58%), #09080e",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              fontSize: 28,
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 999,
                background: "#8b5cf6",
              }}
            />
            <span>{siteConfig.legalName}</span>
          </div>
          <div
            style={{
              display: "flex",
              padding: "8px 18px",
              borderRadius: 999,
              border: "1px solid rgba(167,139,250,0.4)",
              background: "rgba(109,40,217,0.2)",
              color: "#ddd6fe",
              fontSize: 18,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            Offensive Security · AI Red Team
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            maxWidth: "980px",
          }}
        >
          <div
            style={{
              fontSize: 64,
              fontWeight: 500,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#ffffff",
            }}
          >
            {siteConfig.tagline}
          </div>
          <div
            style={{
              fontSize: 26,
              lineHeight: 1.45,
              color: "#a1a1aa",
            }}
          >
            Red Teaming · Zero-Day Research · Cloud &amp; Kubernetes · 24/7 DFIR
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: "28px",
            fontSize: 20,
            color: "#c4b5fd",
          }}
        >
          <span>{siteConfig.url.replace(/^https?:\/\//, "")}</span>
          <span>
            {showFounder
              ? `${siteConfig.founder.name} — ${siteConfig.founder.jobTitle}`
              : `Operated under ${siteConfig.parentOrganization}`}
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
