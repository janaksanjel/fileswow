import type { Metadata } from "next";
import { BUSINESS_TOOLS, BUSINESS_SUB_CATEGORIES, SUB_CATEGORY_LABELS } from "@/lib/catalog";
import { absoluteUrl, jsonLdProps, toolUrl } from "@/lib/site";
import { CategoryHubClient } from "../pdf-tools/category-hub-client";

const TITLE = "Free Business Tools — Invoices, Receipts, QR & Finance Calculators";
const DESCRIPTION = `${BUSINESS_TOOLS.length} free client-side business tools: Invoice & Receipt PDF generators, QR & vCard codes, profit margin, ROI, ROAS, salary, VAT, mortgage calculators, and UTM builder.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: absoluteUrl("/business-tools"),
    languages: { "x-default": absoluteUrl("/business-tools") },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: absoluteUrl("/business-tools"),
    type: "website",
  },
};

export default function BusinessToolsPage() {
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Business Tools — FilesWow.com",
    description: DESCRIPTION,
    url: absoluteUrl("/business-tools"),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: BUSINESS_TOOLS.length,
      itemListElement: BUSINESS_TOOLS.map((t, idx) => ({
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
        tools={BUSINESS_TOOLS}
        title="Business Tools"
        subtitle="Invoices, receipts, quotes, QR & vCard generators, and finance or marketing calculators — 100% in your browser."
        categories={BUSINESS_SUB_CATEGORIES}
        categoryLabels={SUB_CATEGORY_LABELS}
      />
    </>
  );
}
