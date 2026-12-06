import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL_TOOLS, getToolBySlug, getRelatedTools } from "@/lib/catalog";
import { absoluteUrl, toolUrl, categoryUrl, jsonLdProps } from "@/lib/site";
import { getToolGuide, getToolFaq } from "@/lib/content";
import { getBlogPostForTool } from "@/lib/blog";
import { GUIDES } from "@/lib/guides";
import { NOINDEX_TOOL_SLUGS } from "@/lib/seo-index";
import { ToolClient } from "./tool-client";

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return ALL_TOOLS.map((tool) => ({ slug: tool.slug }));
}

/**
 * Curated high-converting titles & descriptions for high-impression search queries.
 * Final titles with brand (" | FilesWow.com", 16 chars) remain strictly ≤ 60 chars.
 */
const HIGH_INTENT_METADATA: Record<string, { title: string; desc: string }> = {
  "pdf-studio": {
    title: "PDF Studio — Merge, Reorder, Sign & Watermark",
    desc: "Drop PDFs or images to reorder, rotate, delete, merge, annotate, sign, and watermark pages in your browser — 100% private, zero uploads.",
  },
  "split-pdf": {
    title: "Split PDF Into Multiple Files & Pages Online",
    desc: "Split a PDF into multiple files or separate pages online free. Extract custom page ranges or split every page in your browser — no upload, instant download.",
  },
  "split-pdf-by-size": {
    title: "Split PDF by File Size Online Free",
    desc: "Split large PDF files by file size target (MB/KB) online for free. Stay under email and upload portal limits. 100% private, no server upload.",
  },
  "split-pdf-by-bookmarks": {
    title: "Split PDF by Bookmarks Online Free",
    desc: "Split PDF documents by bookmarks and chapters online for free. Separate multi-page books and manuals by section automatically.",
  },
  "split-pdf-by-page-count": {
    title: "Split PDF by Page Count Online Free",
    desc: "Split PDF into equal chunks by page count online for free. Break large documents into 2, 5, 10 or N pages per file instantly.",
  },
  "extract-pdf-pages": {
    title: "Extract PDF Pages Online Free",
    desc: "Extract specific pages or page ranges from PDF online for free. Save extracted pages as a new standalone PDF document with zero quality loss.",
  },
  "merge-pdf": {
    title: "Merge PDF Online Free — Combine PDF Files",
    desc: "Combine multiple PDF files into one document online for free. Reorder pages, preview output, and save instantly. 100% private in your browser.",
  },
  "compress-pdf": {
    title: "Compress PDF Online Free (Reduce File Size)",
    desc: "Reduce PDF file size online for free while maintaining sharp text and high image quality. Runs entirely on your device with no server upload.",
  },
  "pdf-to-word": {
    title: "Convert PDF to Word Online Free (DOCX)",
    desc: "Convert PDF documents into editable Microsoft Word (DOCX) files online for free. Preserves formatting, tables, and text privately on your device.",
  },
  "word-to-pdf": {
    title: "Convert Word to PDF Online Free",
    desc: "Convert Microsoft Word documents (DOCX, DOC) to clean, printable PDF files online for free. 100% private client-side conversion.",
  },
  "jpg-to-pdf": {
    title: "Convert JPG to PDF Online Free",
    desc: "Convert JPG and JPEG images to clean PDF documents online for free. Combine multiple photos, adjust margins and orientation. 100% private.",
  },
  "pdf-to-jpg": {
    title: "Convert PDF to JPG Online Free",
    desc: "Convert PDF pages to high-resolution JPG images online for free. Preview in right drawer, download single images or a ZIP archive.",
  },
  "sign-pdf": {
    title: "Sign PDF Online Free — Electronic Signature",
    desc: "Sign PDF documents online for free. Draw, type, or upload your electronic signature. 100% private, client-side, and legally binding.",
  },
  "watermark-pdf": {
    title: "Watermark PDF Online Free — Add Text or Image",
    desc: "Add custom text or image watermarks to your PDF online for free. Customize transparency, font, position, and rotation with no server upload.",
  },
  "protect-pdf": {
    title: "Protect PDF Online Free — Encrypt with Password",
    desc: "Encrypt and password protect your PDF documents online for free with strong AES encryption. Runs 100% on your device for absolute privacy.",
  },
  "unlock-pdf": {
    title: "Unlock PDF Online Free — Remove Password",
    desc: "Remove PDF password security and printing restrictions online for free. Instant, private client-side decryption.",
  },
  "organize-pdf": {
    title: "Organize PDF Pages Online Free",
    desc: "Sort, reorder, delete, and rotate PDF pages online for free. Visual drag-and-drop page manager processed entirely in your browser.",
  },
  "rotate-pdf": {
    title: "Rotate PDF Pages Online Free",
    desc: "Rotate PDF pages 90, 180, or 270 degrees online for free. Rotate single pages or entire document with instant visual preview.",
  },
  "text-to-pdf": {
    title: "Convert Text to PDF Online Free",
    desc: "Convert plain text notes and documents into formatted PDF files online for free. Customize font, line spacing, margins, and download instantly.",
  },
  "add-page-numbers-pdf": {
    title: "Add Page Numbers to PDF Online Free",
    desc: "Add page numbers to your PDF online for free. Choose position, numbering style (Page X of Y, starting number), and skip cover pages. 100% private.",
  },
  "insert-pdf-pages": {
    title: "Insert Pages into PDF Online Free",
    desc: "Insert pages from one PDF into another online for free. Add pages at any position without uploading files. 100% private client-side processing.",
  },
  "add-blank-page-pdf": {
    title: "Add Blank Page to PDF Online Free",
    desc: "Insert blank pages into your PDF document at any position online for free. Perfect for duplex printing, chapter breaks, or notes. No upload.",
  },
  // Business flagships
  "qr-generator": {
    title: "Free QR Code Generator (PNG & SVG)",
    desc: "Generate custom QR codes for URLs, Wi-Fi, text, and contacts online free. Export crisp PNG or scalable SVG right in your browser.",
  },
  "invoice-generator": {
    title: "Free Invoice Generator — PDF With Tax",
    desc: "Create professional PDF invoices with line items, tax, and discounts online free. Instant watermark-free PDF download in your browser.",
  },
  "receipt-generator": {
    title: "Free Receipt Generator — Printable PDF",
    desc: "Create clean payment receipts with itemized charges and notes online free. Export printable PDF receipts privately in your browser.",
  },
  "profit-margin": {
    title: "Profit Margin & Markup Calculator Free",
    desc: "Calculate gross profit margin, markup percentage, and net profit from cost and selling price instantly in your browser.",
  },
  "salary-calculator": {
    title: "Hourly to Annual Salary Calculator Free",
    desc: "Convert hourly, daily, weekly, biweekly, monthly, and annual salary rates instantly online for free.",
  },
  // Template flagships (≤ 44 chars so + " | FilesWow.com" ≤ 60 chars)
  "id-card-generator": {
    title: "Free Business ID Card Generator (24+)",
    desc: "Design single or bulk employee & business ID cards with 24+ templates, QR/barcode, and high-res PNG, JPG, WebP, or print-ready PDF export.",
  },
  "marriage-card-generator": {
    title: "Marriage & Wedding Card Maker (36+)",
    desc: "Create custom wedding invitations with 36+ templates (including Nepali, Indian & global styles) in 32+ languages, with HD image & PDF export.",
  },
  "email-templates": {
    title: "Free Professional Email Templates (42+)",
    desc: "Copy 42+ ready-to-use email templates for job applications, HR job offers, leave & WFH requests, daily standups, and client billing.",
  },
  "company-letterhead": {
    title: "Free Company Letterhead Maker (24+)",
    desc: "Design corporate A4 letterheads with your logo, contact header, footer, and watermark. Download blank stationery or formatted letters as PDF/PNG.",
  },
  "experience-letter": {
    title: "Experience & Relieving Letter Maker Free",
    desc: "Generate official HR experience certificates, relieving letters, or combined letters in your browser and download as A4 PDF or PNG.",
  },
  "salary-slip-generator": {
    title: "Free Salary Slip & Payslip Generator",
    desc: "Create itemized monthly employee salary slips with automatic gross, deduction, and net pay calculations. Download as A4 PDF or PNG.",
  },
  "resume-builder": {
    title: "Free Resume & CV Builder (42+ Templates)",
    desc: "Build ATS-friendly, executive, and modern two-column resumes with 42+ templates and local auto-save drafts. Export as A4 PDF or PNG.",
  },
  "resignation-letter": {
    title: "Free Resignation Letter Maker (24+)",
    desc: "Write formal two-week notice, immediate, or personal resignation letters with 24+ templates. Copy, email, or download A4 PDF free.",
  },
  "cover-letter": {
    title: "Free Cover Letter Generator (24+)",
    desc: "Create ATS-friendly, recruiter-verified cover letters with 24+ proven templates for tech, business & entry-level jobs. Export A4 PDF free.",
  },
  "restaurant-menu-maker": {
    title: "Free Restaurant Menu Maker (42+ Designs)",
    desc: "Design printable restaurant, cafe, bar & takeout menus with 42+ real-world templates, QR menu link, and 300+ DPI PDF or PNG export.",
  },
  "promotional-poster-maker": {
    title: "Free Promotional Poster & Flyer Maker (30+)",
    desc: "Design sale flyers, grand opening banners, event posters & social graphics with 30+ templates, QR codes, and print-ready PDF, PNG, JPG, or WebP export.",
  },
  "business-card-maker": {
    title: "Free Business Card Maker Online (PDF/PNG)",
    desc: "Design printable 3.5x2 inch corporate, creative, dark mode & QR visiting cards live on canvas. Export high-res PNG or print-ready PDF with zero watermarks.",
  },
  "certificate-of-completion": {
    title: "Free Certificate of Completion Maker (PDF)",
    desc: "Create printable course, workshop, corporate training & achievement certificates with recipient name, date, seal & signature. Instant browser PDF export.",
  },
  "visitor-pass-badge": {
    title: "Free Visitor Pass & Event Badge Maker (PDF)",
    desc: "Generate printable office visitor badges, contractor passes, VIP event badges & press credentials with host, date & QR verification — 100% locally.",
  },
  "shipping-label-maker": {
    title: "Free Shipping Label Maker Online (PDF)",
    desc: "Create printable 4x6 thermal and A4 package shipping labels with From/To addresses, weight, tracking number & QR code. Runs 100% in your browser.",
  },
  "quote-generator": {
    title: "Free Quote & Estimate Generator Online (PDF)",
    desc: "Create client-ready project quotes, agency proposals & wholesale price estimates with validity dates, tax math & terms. Export crisp A4 PDFs locally.",
  },
  "purchase-order": {
    title: "Free Purchase Order (PO) Generator Online",
    desc: "Generate formal supplier Purchase Orders with PO numbers, vendor details, shipping address, SKUs, unit costs & approval signature — instant PDF download.",
  },
  "proforma-invoice": {
    title: "Free Proforma Invoice Generator Online",
    desc: "Create preliminary Proforma Invoices for international quotes, customs declarations, sample shipments & advance payments. Export clean A4 PDFs free.",
  },
  "employment-offer-letter": {
    title: "Free Employment Offer Letter Generator (PDF)",
    desc: "Draft formal full-time, part-time, internship & contract job offer letters with role, salary, start date & dual signature blocks. Instant PDF export.",
  },
  "nda-generator": {
    title: "Free NDA (Non-Disclosure Agreement) Maker",
    desc: "Generate Mutual (Two-Way) or One-Way Non-Disclosure Agreements with party details, confidentiality term, governing law & signatures — instant PDF.",
  },
  "service-agreement": {
    title: "Free Service Agreement & Contract Maker",
    desc: "Create freelance consulting, monthly retainer & creative client service agreements with scope of work, fees & signature blocks as a printable PDF.",
  },
  "work-order": {
    title: "Free Work Order Generator Online (PDF)",
    desc: "Prepare maintenance, repair & field-service work orders with job ID, technician, labor hours, parts cost & customer sign-off. Export printable PDF free.",
  },
  "timesheet-report": {
    title: "Free Timesheet Report Generator Online (PDF)",
    desc: "Log weekly, bi-weekly, or monthly employee & contractor hours with automatic overtime and total calculations. Export clean printable PDF timesheets.",
  },
  "leave-request-form": {
    title: "Free Leave Request Form Generator (PDF)",
    desc: "Create printable annual PTO, sick, casual & unpaid employee leave request forms with dates, reason & manager approval sign-off in your browser.",
  },
  "petty-cash-voucher": {
    title: "Free Petty Cash Voucher Generator (PDF)",
    desc: "Generate numbered office petty cash disbursement vouchers for supplies, courier & travel expenses with custodian and approval signature lines.",
  },
  "payment-reminder": {
    title: "Free Payment Reminder Generator (PDF/Text)",
    desc: "Send polite first nudges, overdue follow-ups & final invoice payment reminders with invoice number, due date & balance due. Copy or export PDF free.",
  },
  "wifi-qr-card": {
    title: "Free WiFi QR Card Generator (PNG/SVG)",
    desc: "Create printable cafe, Airbnb, office & home guest Wi-Fi QR code posters with network name & password so guests connect in one scan — 100% local.",
  },
  "unicode-to-preeti": {
    title: "Nepali Unicode to Preeti Converter Free",
    desc: "Convert Nepali Unicode (Mangal/Nirmala UI) to Preeti font and back with Romanized Nepali typing, voice typing, real Preeti preview & Word (.docx) export.",
  },
  "image-studio": {
    title: "Image Studio — Free Online Photo Editor",
    desc: "Edit photos in your browser with Lightroom-style sliders, AI background removal, custom backgrounds, draggable layers, crop & live-size PNG/JPG/WebP export.",
  },
  "text-studio": {
    title: "Text Studio — Free Online Document & Text Editor",
    desc: "Write, format, and edit documents in your browser with rich styles, tables, custom page numbers (Roman/Arabic), DOCX & PDF import/export, voice dictation, regex find/replace, and JSON/Base64 tools.",
  },
  // Developer flagships
  "json-formatter": {
    title: "JSON Formatter & Validator Online Free",
    desc: "Beautify, format, and validate JSON with custom indentation online free. Runs 100% locally in your browser with zero server upload.",
  },
  "regex-tester": {
    title: "Regex Tester & Debugger Online Free",
    desc: "Test JavaScript regular expressions with live match highlighting, capture groups, flags, and replace preview online free.",
  },
  "diff-checker": {
    title: "Diff Checker — Compare Text & Code Free",
    desc: "Compare two text, JSON, or code blocks side by side to highlight added and removed lines online free in your browser.",
  },
  "uuid-generator": {
    title: "UUID v4 & v7 Generator Online Free",
    desc: "Generate cryptographically random UUID v4 and time-ordered UUID v7 identifiers in bulk online free in your browser.",
  },
  "base64": {
    title: "Base64 Encoder & Data URL Tool Free",
    desc: "Encode UTF-8 text into standard or URL-safe Base64 strings and data URLs online free in your browser.",
  },
  "jwt-decoder": {
    title: "JWT Decoder & HMAC Verifier Online Free",
    desc: "Decode JWT headers, claims, and expiration timestamps locally and verify HS256/HS384/HS512 signatures in your browser.",
  },
  "hash-generator": {
    title: "SHA-256 & HMAC Hash Generator Free",
    desc: "Generate SHA-1, SHA-256, SHA-384, SHA-512, and HMAC cryptographic hashes using Web Crypto right in your browser.",
  },
  "url-encoder": {
    title: "URL Encoder & Percent-Encoding Tool Free",
    desc: "Percent-encode URLs, query parameters, and form payloads online free directly in your browser.",
  },
  "timestamp-converter": {
    title: "Unix Timestamp & ISO 8601 Converter",
    desc: "Convert between Unix epoch timestamps (seconds or ms), ISO 8601 dates, UTC, and local time online free.",
  },
  "color-tools": {
    title: "Color Picker — HEX, RGB, HSL & HSV",
    desc: "Pick colors and convert between HEX, RGB, HSL, and HSV formats with one-click copy online free in your browser.",
  },
  "contrast-checker": {
    title: "WCAG Color Contrast Checker Online Free",
    desc: "Check WCAG 2.1 AA and AAA contrast ratios for foreground and background colors online free in your browser.",
  },
  "sql-formatter": {
    title: "SQL Formatter & Beautifier Online Free",
    desc: "Format messy SQL queries with uppercase keywords and clean clause indentation online free in your browser.",
  },
  "yaml-json": {
    title: "YAML to JSON & JSON to YAML Converter",
    desc: "Convert bidirectionally between YAML and JSON online free while preserving nested objects, arrays, and types.",
  },
  "cron-helper": {
    title: "Cron Expression Parser & Schedule Helper",
    desc: "Parse 5-field cron expressions into plain English and preview upcoming run times online free in your browser.",
  },
  "subnet-calculator": {
    title: "IPv4 Subnet & CIDR Calculator Online Free",
    desc: "Calculate network address, broadcast, subnet mask, and usable host range from any IPv4 CIDR block online free.",
  },
};

const DUPLICATE_CANONICALS: Record<string, string> = {
  "pdf-to-word-2": "/tools/pdf-to-word",
  "word-to-pdf-2": "/tools/word-to-pdf",
  "image-to-pdf-image": "/tools/images-to-pdf",
};

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return {};

  const categoryLabel =
    tool.category === "pdf"
      ? "PDF"
      : tool.category === "word"
      ? "Word"
      : tool.category === "image"
      ? "Image"
      : tool.category === "text"
      ? "Text"
      : tool.category === "business"
      ? "Business"
      : tool.category === "developer"
      ? "Developer"
      : tool.category === "templates"
      ? "Templates"
      : "Cross-format";

  // SEO: keep final titles ≤ 60 chars. The root layout's title template
  // ("%s | FilesWow.com") appends the brand (16 chars) — keep title ≤ 44 chars.
  const BRAND = " | FilesWow.com";
  const custom = HIGH_INTENT_METADATA[slug];

  let title: string | { absolute: string };
  if (custom) {
    title = custom.title;
  } else {
    const hasCategory = tool.name.toLowerCase().includes(categoryLabel.toLowerCase());
    const baseWithCat = !hasCategory && categoryLabel !== "Cross-format" ? `${tool.name} ${categoryLabel}` : tool.name;

    if (`${baseWithCat} Online Free`.length + BRAND.length <= 60) {
      title = `${baseWithCat} Online Free`;
    } else if (`${tool.name} Online Free`.length + BRAND.length <= 60) {
      title = `${tool.name} Online Free`;
    } else if (`${tool.name} — Free Online`.length + BRAND.length <= 60) {
      title = `${tool.name} — Free Online`;
    } else if (tool.name.length + BRAND.length <= 60) {
      title = tool.name;
    } else {
      title = { absolute: tool.name };
    }
  }

  const description = custom?.desc ?? `${tool.description} Processed entirely in your browser. No upload required. 100% private and free.`;

  const canonicalUrl = DUPLICATE_CANONICALS[slug]
    ? absoluteUrl(DUPLICATE_CANONICALS[slug])
    : toolUrl(tool.slug);
  const shouldNoindex = NOINDEX_TOOL_SLUGS.has(slug);

  return {
    title,
    description,
    ...(shouldNoindex ? { robots: { index: false, follow: true } } : {}),
    keywords: [
      tool.name,
      `${tool.name} online`,
      `free ${tool.name.toLowerCase()}`,
      `browser ${tool.name.toLowerCase()}`,
      `${categoryLabel.toLowerCase()} tool`,
      "FilesWow",
    ],
    openGraph: {
      title: `${typeof title === "string" ? title : tool.name} | FilesWow.com`,
      description,
      url: canonicalUrl,
      type: "website",
      siteName: "FilesWow.com",
    },
    twitter: {
      card: "summary_large_image",
      title: `${typeof title === "string" ? title : tool.name} | FilesWow.com`,
      description,
    },
    alternates: {
      canonical: canonicalUrl,
      languages: {
        "x-default": canonicalUrl,
      },
    },
  };
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const relatedTools = getRelatedTools(tool);
  const categoryLabel =
    tool.category === "pdf"
      ? "PDF Tools"
      : tool.category === "word"
      ? "Word Tools"
      : tool.category === "image"
      ? "Image Tools"
      : tool.category === "text"
      ? "Text Tools"
      : tool.category === "business"
      ? "Business Tools"
      : tool.category === "developer"
      ? "Developer Tools"
      : tool.category === "templates"
      ? "Templates"
      : "Tools";
  const applicationCategory =
    tool.category === "developer"
      ? "DeveloperApplication"
      : tool.category === "business"
      ? "BusinessApplication"
      : "UtilitiesApplication";

  // SoftwareApplication schema (factual properties only — no fabricated ratings)
  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `FilesWow — ${tool.name}`,
    applicationCategory,
    operatingSystem: "All modern browsers (Windows, macOS, Linux, iOS, Android)",
    description: tool.description,
    url: toolUrl(tool.slug),
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
    isAccessibleForFree: true,
    creator: {
      "@type": "Organization",
      name: "FilesWow.com",
      url: absoluteUrl("/"),
    },
    featureList: tool.howItWorks.join(", "),
  };

  // HowTo schema
  const howToJsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to " + tool.name + " Online Free",
    description: tool.description,
    totalTime: "PT1M",
    estimatedCost: {
      "@type": "MonetaryAmount",
      currency: "USD",
      value: "0",
    },
    tool: [
      {
        "@type": "HowToTool",
        name: "FilesWow Web App",
      },
    ],
    step: tool.howItWorks.map((step, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: "Step " + (i + 1),
      text: step,
      url: toolUrl(tool.slug) + "#step-" + (i + 1),
    })),
  };

  // Breadcrumb schema
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: absoluteUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: categoryLabel,
        item: tool.category === "cross" ? absoluteUrl("/#cross") : categoryUrl(tool.category),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: tool.name,
        item: toolUrl(tool.slug),
      },
    ],
  };

  // Editorial guide + merged FAQ (catalog FAQ first, editorial FAQ deduped in)
  const guide = getToolGuide(slug);
  const faq = getToolFaq(slug, tool.faq);

  // FAQ schema — mirrors visible accordion with rich snippet answers
  const faqJsonLd = faq.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  } : null;

  // In-depth tutorial & guide from the blog and guides library
  const relatedPost = getBlogPostForTool(slug);
  const relatedGuide =
    GUIDES.find((g) => g.related.includes(slug)) ??
    GUIDES.find((g) => g.category === tool.category) ??
    null;

  return (
    <>
      <script {...jsonLdProps(softwareJsonLd)} />
      <script {...jsonLdProps(howToJsonLd)} />
      <script {...jsonLdProps(breadcrumbJsonLd)} />
      {faqJsonLd && <script {...jsonLdProps(faqJsonLd)} />}

      <ToolClient
        tool={tool}
        relatedTools={relatedTools}
        guide={guide}
        faq={faq}
        relatedPost={
          relatedPost
            ? {
                slug: relatedPost.slug,
                title: relatedPost.title,
                description: relatedPost.description,
              }
            : null
        }
        relatedGuide={
          relatedGuide
            ? {
                slug: relatedGuide.slug,
                title: relatedGuide.title,
                description: relatedGuide.description,
              }
            : null
        }
      />
    </>
  );
}

