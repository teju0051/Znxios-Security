import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { siteConfig } from "@/lib/site-config";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildTechArticleJsonLd,
} from "@/lib/seo";
import { ALL_INTEL_TOPICS, getIntelTopicBySlug } from "../intel-data";
import { IntelTopicView } from "./IntelTopicClient";

function resolveTopicImage(img?: string): string {
  if (img === "/intel_2.png") return siteConfig.assets.intel2;
  if (img === "/intel_3.png") return siteConfig.assets.intel3;
  return img || siteConfig.assets.intel1;
}

export function generateStaticParams() {
  return ALL_INTEL_TOPICS.map((topic) => ({
    topicname: topic.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ topicname: string }>;
}): Promise<Metadata> {
  const { topicname } = await params;
  const topic = getIntelTopicBySlug(topicname);

  if (!topic) {
    return buildPageMetadata({
      title: "Advisory Not Found",
      description: `The requested security advisory could not be found on ${siteConfig.legalName}.`,
      path: `/intel/${topicname}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: topic.fullTitle,
    description: topic.subtitle,
    path: `/intel/${topic.slug}`,
    image: resolveTopicImage(topic.coverImage),
    type: "article",
    keywords: [topic.tag, topic.code, topic.dateOrSector, "Threat Intel", "Znxios Labs"],
  });
}

export default async function IntelTopicPage({
  params,
}: {
  params: Promise<{ topicname: string }>;
}) {
  const { topicname } = await params;
  const topic = getIntelTopicBySlug(topicname);

  if (!topic) {
    notFound();
  }

  const image = resolveTopicImage(topic.coverImage);
  const path = `/intel/${topic.slug}`;

  return (
    <>
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Threat Intel", path: "/#intel" },
            { name: topic.fullTitle, path },
          ]),
          buildTechArticleJsonLd({
            title: topic.fullTitle,
            description: topic.subtitle,
            path,
            image,
            articleSection: topic.tag,
            keywords: [topic.tag, topic.code, topic.dateOrSector, siteConfig.name],
          }),
        ]}
      />
      <IntelTopicView topic={topic} />
    </>
  );
}
