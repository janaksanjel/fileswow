import type { Metadata } from "next";
import { ALL_TOOLS, SUB_CATEGORY_LABELS } from "@/lib/catalog";
import { absoluteUrl, jsonLdProps, toolUrl } from "@/lib/site";
import { CategoryHubClient } from "../pdf-tools/category-hub-client";

const TEMPLATE_TOOL_SLUGS = new Set([
  "id-card-generator",
  "marriage-card-generator",
  "email-templates",
  "company-letterhead",
  "experience-letter",
  "salary-slip-generator",
  "resume-builder",
  "resignation-letter",
  "cover-letter",
  "restaurant-menu-maker",
  "promotional-poster-maker",
  "business-card-maker",
  "certificate-of-completion",
  "certificates-awards",
  "visitor-pass-badge",
  "shipping-label-maker",
  "invoice-generator",
  "receipt-generator",
  "quote-generator",
  "purchase-order",
  "proforma-invoice",
  "employment-offer-letter",
  "nda-generator",
  "service-agreement",
  "work-order",
  "timesheet-report",
  "leave-request-form",
  "petty-cash-voucher",
  "payment-reminder",
  "wifi-qr-card",
]);

const TEMPLATE_TOOLS = [
  ...ALL_TOOLS.filter(
    (t) =>
      t.slug === "id-card-generator" ||
      t.slug === "marriage-card-generator" ||
      t.slug === "certificates-awards" ||
      t.slug === "email-templates"
  ),
  ...ALL_TOOLS.filter(
    (t) =>
      TEMPLATE_TOOL_SLUGS.has(t.slug) &&
      t.slug !== "id-card-generator" &&
      t.slug !== "marriage-card-generator" &&
      t.slug !== "certificates-awards" &&
      t.slug !== "email-templates"
  ),
];

const TEMPLATE_SUB_CATEGORIES = Array.from(
  new Set(TEMPLATE_TOOLS.map((t) => t.subCategory))
);

const TITLE = "Free Templates — ID Cards, Business Cards, Invoices & Certificates";
const DESCRIPTION = `${TEMPLATE_TOOLS.length} free printable & customizable templates: Business ID Card Generator (24+ designs & bulk CSV), Business Cards, Certificates, Invoices, Receipts, and Contracts — 100% in your browser.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: absoluteUrl("/templates"),
    languages: { "x-default": absoluteUrl("/templates") },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: absoluteUrl("/templates"),
    type: "website",
  },
};

export default function TemplatesPage() {
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Templates — FilesWow.com",
    description: DESCRIPTION,
    url: absoluteUrl("/templates"),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: TEMPLATE_TOOLS.length,
      itemListElement: TEMPLATE_TOOLS.map((t, idx) => ({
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
        tools={TEMPLATE_TOOLS}
        title="Templates"
        subtitle="Business ID cards, business cards, certificates, invoices, contracts, and printable pass templates — customize and export 100% in your browser."
        categories={TEMPLATE_SUB_CATEGORIES}
        categoryLabels={SUB_CATEGORY_LABELS}
      />
    </>
  );
}
