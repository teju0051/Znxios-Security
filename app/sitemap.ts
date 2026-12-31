import type { MetadataRoute } from "next";
import { ALL_INTEL_TOPICS } from "@/app/intel/intel-data";
import {
  siteConfig,
  absoluteUrl,
  hasRealFounderName,
} from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = siteConfig.lastUpdated;

  const coreRoutes: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
      images: [
        absoluteUrl(siteConfig.assets.banner),
        absoluteUrl(siteConfig.assets.team),
      ],
    },
    ...(hasRealFounderName()
      ? [
          {
            url: absoluteUrl("/founder"),
            lastModified,
            changeFrequency: "monthly" as const,
            priority: 0.95,
            ...(siteConfig.founder.image
              ? { images: [absoluteUrl(siteConfig.founder.image)] }
              : {}),
          },
        ]
      : []),
    {
      url: absoluteUrl("/pricing"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/recon"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: absoluteUrl("/shield"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: absoluteUrl("/responsible-disclosure"),
      lastModified,
      changeFrequency: "yearly",
      priority: 0.6,
    },
    {
      url: absoluteUrl("/privacy-policy"),
      lastModified,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: absoluteUrl("/terms-and-conditions"),
      lastModified,
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];

  // Resolve cover image safely against existing public/ assets
  const resolveImage = (img?: string) => {
    if (img === "/intel_2.png") return absoluteUrl(siteConfig.assets.intel2);
    if (img === "/intel_3.png") return absoluteUrl(siteConfig.assets.intel3);
    return absoluteUrl(img || siteConfig.assets.intel1);
  };

  const intelRoutes: MetadataRoute.Sitemap = ALL_INTEL_TOPICS.map((topic) => ({
    url: absoluteUrl(`/intel/${topic.slug}`),
    lastModified,
    changeFrequency: "monthly",
    priority: topic.kind === "advisory" ? 0.85 : 0.75,
    images: [resolveImage(topic.coverImage)],
  }));

  return [...coreRoutes, ...intelRoutes];
}
