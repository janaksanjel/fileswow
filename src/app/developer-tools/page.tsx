import type { Metadata } from "next";
import { DEVELOPER_TOOLS, DEVELOPER_SUB_CATEGORIES, SUB_CATEGORY_LABELS } from "@/lib/catalog";
import { absoluteUrl, jsonLdProps, toolUrl } from "@/lib/site";
import { CategoryHubClient } from "../pdf-tools/category-hub-client";

const TITLE = "Free Developer Tools — JSON, Regex, Crypto, CSS, HTTP & Git Utilities";
const DESCRIPTION = `${DEVELOPER_TOOLS.length} free client-side developer tools: JSON/YAML/XML/SQL formatters, Base64, JWT & Web Crypto hashes, Regex tester, CSS clamp & color tools, HTTP & cURL generators, IP/CIDR & Git helpers.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: absoluteUrl("/developer-tools"),
    languages: { "x-default": absoluteUrl("/developer-tools") },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: absoluteUrl("/developer-tools"),
    type: "website",
  },
};

export default function DeveloperToolsPage() {
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Developer Tools — FilesWow.com",
    description: DESCRIPTION,
    url: absoluteUrl("/developer-tools"),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: DEVELOPER_TOOLS.length,
      itemListElement: DEVELOPER_TOOLS.map((t, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: t.name,
        url: toolUrl(t.slug),
      })),
    },
  };

  return (
    <>
      <script {...jsonLdProps(collectionJsonLd)} />
      <CategoryHubClient
        tools={DEVELOPER_TOOLS}
        title="Developer Tools"
        subtitle="JSON, YAML, XML & SQL formatters, Base64, JWT & Web Crypto hashes, Regex, CSS, HTTP & networking utilities — 100% in your browser."
        categories={DEVELOPER_SUB_CATEGORIES}
        categoryLabels={SUB_CATEGORY_LABELS}
      />
    </>
  );
}
