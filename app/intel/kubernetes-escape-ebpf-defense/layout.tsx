import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { siteConfig } from "@/lib/site-config";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildTechArticleJsonLd,
} from "@/lib/seo";

const TITLE = "2026 Enterprise Kubernetes Escape & eBPF Defense Field Guide";
const DESC =
  "Mapping modern container breakout primitives from misconfigured hostPath mounts and CAP_SYS_ADMIN sidecars to kernel-level eBPF enforcement policies with Cilium Tetragon.";
const PATH = "/intel/kubernetes-escape-ebpf-defense";

export const metadata: Metadata = buildPageMetadata({
  title: TITLE,
  description: DESC,
  path: PATH,
  image: siteConfig.assets.intel2,
  type: "article",
  publishedTime: "2026-10-01",
  keywords: [
    "Kubernetes Escape",
    "eBPF Security",
    "Cilium Tetragon",
    "Container Breakout",
    "Pod Security",
  ],
});

export default function KubernetesGuideLayout({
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
            image: siteConfig.assets.intel2,
            datePublished: "2026-10-01",
            articleSection: "Research",
            keywords: ["Kubernetes", "eBPF", "Container Security", "Tetragon"],
          }),
        ]}
      />
      {children}
    </>
  );
}
