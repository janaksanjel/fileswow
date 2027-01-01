import type { Metadata } from "next";
import Link from "next/link";
import { ALL_TOOLS, CATEGORY_COUNTS, type ToolCategory } from "@/lib/catalog";
import { BLOG_POSTS } from "@/lib/blog";
import { GUIDES } from "@/lib/guides";
import { absoluteUrl, categoryUrl, jsonLdProps, SITE_NAME, TOOL_COUNT, toolUrl } from "@/lib/site";
import { BrandLogo } from "@/components/brand-logo";
import { ToolIcon } from "@/components/icon";
import { Accordion } from "@/components/ui/accordion";

export const metadata: Metadata = {
  title: `About — ${TOOL_COUNT} Free Private Browser Tools`,
  description: `Discover FilesWow.com — ${TOOL_COUNT} free PDF, Word, image, text, templates, business, and developer tools that run 100% locally in your browser with zero uploads and zero watermarks.`,
  keywords: [
    "FilesWow",
    "about FilesWow",
    "FilesWow.com",
    "client-side PDF tools",
    "private online file tools",
    "no upload PDF converter",
    "free browser tools",
    "P2P file transfer",
    "ID card maker online free",
    "resume builder no signup",
  ],
  alternates: {
    canonical: absoluteUrl("/about"),
    languages: {
      "x-default": absoluteUrl("/about"),
    },
  },
  openGraph: {
    title: `About ${SITE_NAME} — ${TOOL_COUNT} Private Browser Tools`,
    description: `${TOOL_COUNT} free PDF, Word, image, text, templates, business, and developer tools running 100% on your device. No server uploads, no accounts, no watermarks.`,
    url: absoluteUrl("/about"),
    type: "website",
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: `About ${SITE_NAME} — ${TOOL_COUNT} Private Browser Tools`,
    description: `${TOOL_COUNT} free browser-based file, template, business, and developer tools. Zero uploads, 100% private.`,
  },
};

const SUITES = [
  {
    name: "PDF Tools",
    href: "/pdf-tools",
    count: CATEGORY_COUNTS.pdf,
    dot: "bg-[var(--cat-pdf)]",
    glow: "tool-card-glow-1",
    desc: "Merge, split, compress, sign, watermark, OCR, encrypt, unlock, and edit PDFs in PDF Studio.",
  },
  {
    name: "Word Tools",
    href: "/word-tools",
    count: CATEGORY_COUNTS.word,
    dot: "bg-[var(--cat-word)]",
    glow: "tool-card-glow-2",
    desc: "Convert DOCX to PDF, merge Word files while keeping formatting, extract text, and export Markdown.",
  },
  {
    name: "Image Tools",
    href: "/image-tools",
    count: CATEGORY_COUNTS.image,
    dot: "bg-[var(--cat-image)]",
    glow: "tool-card-glow-3",
    desc: "Resize, crop, flip, filter, convert JPG/PNG/WebP/SVG, and edit photos in Image Studio.",
  },
  {
    name: "Text Tools",
    href: "/text-tools",
    count: ALL_TOOLS.filter((t) => t.category === "text" || t.slug.includes("text")).length,
    dot: "bg-[var(--cat-text)]",
    glow: "tool-card-glow-4",
    desc: "Rich Text Studio, diff checker, Nepali Unicode ↔ Preeti converter, regex cleanup, and counters.",
  },
  {
    name: "Business Tools",
    href: "/business-tools",
    count: CATEGORY_COUNTS.business,
    dot: "bg-[var(--cat-business)]",
    glow: "tool-card-glow-5",
    desc: "Watermark-free PDF invoices, receipts, quotes, purchase orders, QR codes, and finance calculators.",
  },
  {
    name: "Developer Tools",
    href: "/developer-tools",
    count: CATEGORY_COUNTS.developer,
    dot: "bg-[var(--cat-developer)]",
    glow: "tool-card-glow-6",
    desc: "Format JSON/YAML/SQL, test regex, decode JWTs locally, generate SHA/HMAC hashes, and convert colors.",
  },
  {
    name: "Templates & Makers",
    href: "/templates",
    count: CATEGORY_COUNTS.templates,
    dot: "bg-[var(--cat-image)]",
    glow: "tool-card-glow-7",
    desc: "Bulk Excel/CSV ID card maker, 36+ marriage cards, 42+ ATS resumes, salary slips, and letterheads.",
  },
  {
    name: "P2P Transfer & Chat",
    href: "/transfer",
    count: 2,
    dot: "bg-emerald-500",
    glow: "tool-card-glow-0",
    desc: "Send files and encrypted messages directly between two devices via WebRTC with a 4-character code.",
  },
];

const TECH_STACK = [
  { name: "Next.js 15 & React 19", role: "Fast static-first shell & client workbench" },
  { name: "pdf-lib & pdfjs-dist", role: "In-browser PDF assembly, rendering & editing" },
  { name: "jsPDF & SheetJS (xlsx)", role: "Print-ready PDF export & Excel/CSV parsing" },
  { name: "Mammoth.js & docx", role: "Word document conversion & generation" },
  { name: "Tesseract.js (WASM)", role: "On-device OCR text recognition" },
  { name: "JSZip & HTML5 Canvas", role: "Batch ZIP packaging & pixel-exact image tools" },
  { name: "Web Crypto & WebRTC", role: "Local hashing, encryption & direct P2P transfer" },
];

const ABOUT_FAQ = [
  {
    q: "Does FilesWow upload my files to a server?",
    a: "No. Every PDF, Word, image, template, business, and developer tool runs directly inside your browser tab using JavaScript, Canvas, and WebAssembly. Your files never touch a FilesWow storage server.",
  },
  {
    q: "How does P2P Transfer work without server storage?",
    a: "P2P File Transfer and P2P Chat use WebRTC. A lightweight public signaling broker only helps the two browsers find each other using a 4-character room code — once connected, files and messages stream directly device-to-device.",
  },
  {
    q: "Is FilesWow free for commercial and bulk use?",
    a: `Yes. All ${TOOL_COUNT} tools — including bulk Excel/CSV ID card generation, PDF Studio, Resume Builder, and Invoice Generator — are 100% free with no account, no usage caps, and no watermarks.`,
  },
  {
    q: "Does FilesWow work offline or on mobile?",
    a: "Yes. Every tool layout is responsive across mobile, tablet, and desktop, and because processing happens locally on your device, most tools continue working smoothly even on slow connections.",
  },
];

const DIRECTORY_CATEGORIES: Array<{
  key: ToolCategory;
  title: string;
  href: string;
  dot: string;
  seoSummary: string;
}> = [
  {
    key: "pdf",
    title: "PDF Tools",
    href: "/pdf-tools",
    dot: "bg-[var(--cat-pdf)]",
    seoSummary: "Merge, split, compress, sign, watermark, OCR, encrypt, unlock, repair, and convert PDFs online free with no server upload.",
  },
  {
    key: "word",
    title: "Word Tools",
    href: "/word-tools",
    dot: "bg-[var(--cat-word)]",
    seoSummary: "Convert DOCX to PDF, merge Word files while preserving styles, extract text/images, and clean formatting privately in your browser.",
  },
  {
    key: "image",
    title: "Image Tools",
    href: "/image-tools",
    dot: "bg-[var(--cat-image)]",
    seoSummary: "Convert PNG/JPG/WebP/SVG, resize, crop, flip, remove backgrounds, apply filters, and edit photos locally with zero quality loss.",
  },
  {
    key: "text",
    title: "Text Tools",
    href: "/text-tools",
    dot: "bg-[var(--cat-text)]",
    seoSummary: "Rich Text Studio, diff checker, Nepali Unicode to Preeti converter, regex text cleanup, case conversion, and word counters.",
  },
  {
    key: "business",
    title: "Business Tools",
    href: "/business-tools",
    dot: "bg-[var(--cat-business)]",
    seoSummary: "Create watermark-free PDF invoices, receipts, quotes, purchase orders, QR codes, and SaaS/profit/salary calculations.",
  },
  {
    key: "developer",
    title: "Developer Tools",
    href: "/developer-tools",
    dot: "bg-[var(--cat-developer)]",
    seoSummary: "Format JSON/YAML/SQL/XML, test regex, decode JWT tokens locally, compute SHA/HMAC hashes, and check WCAG contrast.",
  },
  {
    key: "templates",
    title: "Templates & Makers",
    href: "/templates",
    dot: "bg-[var(--cat-image)]",
    seoSummary: "Design bulk Excel/CSV ID cards, 36+ marriage cards, 42+ ATS resumes, company letterheads, payslips, certificates, and contracts.",
  },
  {
    key: "cross",
    title: "Cross-Format & P2P Tools",
    href: "/all-tools",
    dot: "bg-emerald-500",
    seoSummary: "Direct device-to-device WebRTC file transfer, P2P encrypted chat, and cross-format document conversions.",
  },
];

const SUPPORTED_FORMATS = [
  { group: "Documents", formats: "PDF, DOCX, DOC, TXT, MD, RTF, HTML, EPUB" },
  { group: "Spreadsheets & Data", formats: "XLSX, XLS, CSV, TSV, JSON, YAML, XML, SQL" },
  { group: "Images & Vector", formats: "PNG, JPG, JPEG, WebP, SVG, GIF, BMP, AVIF" },
  { group: "Print & Templates", formats: "CR80 ID Cards, A4 PDF, 4×6 Labels, ZIP" },
];

export default function AboutPage() {
  const toolsByCategory = DIRECTORY_CATEGORIES.map((cat) => ({
    ...cat,
    tools: ALL_TOOLS.filter((t) => t.category === cat.key),
  })).filter((c) => c.tools.length > 0);

  const directoryJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `FilesWow Complete Tool Directory (${TOOL_COUNT} Free Online Tools)`,
    numberOfItems: ALL_TOOLS.length,
    itemListElement: DIRECTORY_CATEGORIES.map((cat, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: cat.title,
      description: cat.seoSummary,
      url: categoryUrl(cat.key),
    })),
  };

  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `About ${SITE_NAME}`,
    description: `FilesWow.com provides ${TOOL_COUNT} free PDF, Word, image, text, template, business, and developer tools that run entirely in the browser.`,
    url: absoluteUrl("/about"),
    mainEntity: {
      "@type": "Organization",
      name: SITE_NAME,
      url: absoluteUrl("/"),
      email: "fileswow.contact@gmail.com",
      sameAs: ["https://www.tiktok.com/@fileswow.com"],
      description: `Privacy-first browser platform offering ${TOOL_COUNT} free online file, template, business, and developer tools with zero server uploads.`,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "About", item: absoluteUrl("/about") },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: ABOUT_FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <script {...jsonLdProps(aboutJsonLd)} />
      <script {...jsonLdProps(breadcrumbJsonLd)} />
      <script {...jsonLdProps(faqJsonLd)} />
      <script {...jsonLdProps(directoryJsonLd)} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 sm:space-y-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-text-tertiary">
          <Link href="/" className="hover:text-text-primary transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-text-secondary font-medium">About</span>
        </nav>

        {/* Hero Overview Card */}
        <header className="glass-hero-bg rounded-[28px] border border-white/80 dark:border-white/12 tool-card-glass shadow-[var(--elevation-lg)] p-6 sm:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <div className="mb-4">
                <BrandLogo size={38} textClassName="text-xl" />
              </div>
              <h1 className="text-[clamp(1.85rem,3.6vw,2.75rem)] font-semibold tracking-[-0.03em] leading-[1.1] text-text-primary mb-3">
                Built so your files{" "}
                <span className="text-accent-ink">never leave your device.</span>
              </h1>
              <p className="text-[15.5px] leading-relaxed text-text-secondary">
                FilesWow.com is a free, privacy-first suite of{" "}
                <strong className="text-text-primary font-semibold">{TOOL_COUNT} browser tools</strong>{" "}
                covering PDFs, Word documents, images, text, printable templates, business generators,
                and developer utilities — with zero server uploads, zero accounts, and zero watermarks.
              </p>
            </div>

            {/* Live Metrics */}
            <div className="grid grid-cols-2 gap-3 shrink-0 lg:w-[320px]">
              {[
                { value: `${TOOL_COUNT}`, label: "Free Tools" },
                { value: "0", label: "Server Uploads" },
                { value: `${BLOG_POSTS.length + GUIDES.length}+`, label: "Guides & Tutorials" },
                { value: "100%", label: "No Watermark" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-[18px] border border-border-base bg-white/75 dark:bg-white/[0.05] backdrop-blur-md p-4 shadow-[var(--elevation-sm)]"
                >
                  <span className="block text-[22px] font-bold tracking-tight text-accent-ink tabular-nums">
                    {stat.value}
                  </span>
                  <span className="block text-[12px] font-medium text-text-secondary mt-0.5">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </header>

        {/* All Tool Suites */}
        <section aria-labelledby="suites-heading">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
            <div>
              <h2 id="suites-heading" className="heading-md text-text-primary">
                Complete Platform Overview
              </h2>
              <span className="accent-bar mt-2" aria-hidden="true" />
            </div>
            <Link href="/all-tools" className="text-[13px] font-semibold text-accent-ink hover:underline">
              Browse all {TOOL_COUNT} tools →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {SUITES.map((suite) => (
              <Link
                key={suite.name}
                href={suite.href}
                className={`glass-sheen group rounded-[20px] border border-white/80 dark:border-white/12 bg-white/75 dark:bg-bg-surface/90 backdrop-blur-xl tool-card-glass ${suite.glow} p-5 hover:border-accent/40 hover:-translate-y-0.5 shadow-[var(--elevation-sm)] hover:shadow-[var(--elevation-md)] transition-all flex flex-col justify-between gap-3`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${suite.dot}`} aria-hidden="true" />
                      <h3 className="text-[15px] font-semibold text-text-primary group-hover:text-accent-ink transition-colors">
                        {suite.name}
                      </h3>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-accent-subtle text-[11px] font-semibold text-accent-ink tabular-nums">
                      {suite.count}
                    </span>
                  </div>
                  <p className="text-[13px] text-text-secondary leading-relaxed">
                    {suite.desc}
                  </p>
                </div>
                <span className="text-[12.5px] font-semibold text-accent-ink">
                  Explore →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Architecture + Flagship Studios */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Why Client-Side & Flagships */}
          <div className="lg:col-span-7 space-y-6">
            <section className="rounded-[24px] border border-white/80 dark:border-white/12 bg-white/75 dark:bg-bg-surface/90 backdrop-blur-xl tool-card-glass p-6 sm:p-7 shadow-[var(--elevation-sm)] space-y-4">
              <div>
                <h2 className="heading-md text-text-primary">Why On-Device Processing?</h2>
                <span className="accent-bar mt-2" aria-hidden="true" />
              </div>
              <p className="text-[14.5px] text-text-secondary leading-relaxed">
                Traditional online converters ask you to upload contracts, ID photos, invoices, and
                spreadsheets to remote servers. FilesWow eliminates that risk by running every
                conversion, merge, compression, OCR scan, and generator locally in your browser tab.
              </p>
              <p className="text-[14.5px] text-text-secondary leading-relaxed">
                Because nothing is queued on a backend server, there are no artificial file limits,
                waiting queues, or watermarks — speed scales directly with your device.
              </p>

              <div className="pt-2">
                <h3 className="text-[13px] font-semibold uppercase tracking-wider text-text-tertiary mb-3">
                  Flagship Studios &amp; Makers
                </h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    ["PDF Studio", "/tools/pdf-studio"],
                    ["Image Studio", "/tools/image-studio"],
                    ["Text Studio", "/tools/text-studio"],
                    ["ID Card Maker (Excel Bulk)", "/tools/id-card-generator"],
                    ["Marriage Card Maker", "/tools/marriage-card-generator"],
                    ["Resume Builder", "/tools/resume-builder"],
                    ["Invoice Generator", "/tools/invoice-generator"],
                    ["Unicode ↔ Preeti", "/tools/unicode-to-preeti"],
                    ["P2P Chat & Transfer", "/tools/p2p-text"],
                  ].map(([label, href]) => (
                    <Link
                      key={href}
                      href={href}
                      className="px-3 py-1.5 rounded-full bg-bg-elevated/80 dark:bg-white/[0.06] border border-border-base hover:border-accent/45 text-[12.5px] font-medium text-text-primary hover:text-accent-ink transition-colors"
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Right: Technology Stack */}
          <aside className="lg:col-span-5">
            <section className="rounded-[24px] border border-white/80 dark:border-white/12 bg-white/75 dark:bg-bg-surface/90 backdrop-blur-xl tool-card-glass tool-card-glow-1 p-6 sm:p-7 shadow-[var(--elevation-sm)] h-full">
              <div className="mb-4">
                <h2 className="heading-md text-text-primary">Browser Technology Stack</h2>
                <span className="accent-bar mt-2" aria-hidden="true" />
              </div>
              <ul className="divide-y divide-border-base/80">
                {TECH_STACK.map((item) => (
                  <li key={item.name} className="py-2.5 first:pt-0 last:pb-0">
                    <span className="block text-[13.5px] font-semibold text-text-primary">
                      {item.name}
                    </span>
                    <span className="block text-[12.5px] text-text-secondary">
                      {item.role}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>

        {/* Supported Formats & SEO Highlights */}
        <section aria-labelledby="formats-heading">
          <div className="mb-5">
            <h2 id="formats-heading" className="heading-md text-text-primary">
              Supported Formats &amp; Output Standards
            </h2>
            <span className="accent-bar mt-2" aria-hidden="true" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {SUPPORTED_FORMATS.map((item) => (
              <div
                key={item.group}
                className="rounded-[20px] border border-white/80 dark:border-white/12 bg-white/75 dark:bg-bg-surface/90 backdrop-blur-xl tool-card-glass p-4.5 shadow-[var(--elevation-sm)]"
              >
                <span className="block text-[12px] font-semibold uppercase tracking-wider text-accent-ink mb-1.5">
                  {item.group}
                </span>
                <p className="text-[13px] font-mono text-text-primary leading-relaxed">
                  {item.formats}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Complete SEO Tool Directory (All 510 Tools by Category) */}
        <section aria-labelledby="directory-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="directory-heading" className="heading-md text-text-primary">
                Complete Directory — All {TOOL_COUNT} Tools
              </h2>
              <span className="accent-bar mt-2 mb-2" aria-hidden="true" />
              <p className="text-[13.5px] text-text-secondary">
                Every tool on FilesWow.com organized by category with direct links and descriptions.
              </p>
            </div>
            <Link href="/all-tools" className="text-[13px] font-semibold text-accent-ink hover:underline">
              Open interactive directory →
            </Link>
          </div>

          <div className="rounded-[24px] border border-white/80 dark:border-white/12 bg-white/75 dark:bg-bg-surface/90 backdrop-blur-xl tool-card-glass shadow-[var(--elevation-md)] divide-y divide-border-base/80 overflow-hidden">
            {toolsByCategory.map((cat, idx) => (
              <details
                key={cat.key}
                open={idx === 0}
                className="group"
              >
                <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer list-none select-none hover:bg-white/60 dark:hover:bg-white/[0.04] transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${cat.dot}`} aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-[15px] font-semibold text-text-primary">
                          {cat.title}
                        </h3>
                        <span className="px-2 py-0.5 rounded-full bg-accent-subtle text-[11px] font-semibold text-accent-ink tabular-nums">
                          {cat.tools.length}
                        </span>
                      </div>
                      <p className="text-[12.5px] text-text-secondary mt-0.5 line-clamp-1">
                        {cat.seoSummary}
                      </p>
                    </div>
                  </div>
                  <span
                    className="w-7 h-7 rounded-full bg-bg-elevated/80 dark:bg-white/[0.06] text-text-tertiary flex items-center justify-center shrink-0 transition-all duration-200 group-open:rotate-180 group-open:bg-accent-subtle group-open:text-accent-ink"
                    aria-hidden="true"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </span>
                </summary>

                <div className="px-5 pb-5 pt-3 border-t border-border-base/70 bg-bg-base/45 dark:bg-black/15 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[12px] font-medium text-text-tertiary">
                      Showing all {cat.tools.length} {cat.title.toLowerCase()}
                    </span>
                    <Link
                      href={cat.href}
                      className="text-[12.5px] font-semibold text-accent-ink hover:underline shrink-0"
                    >
                      Open {cat.title} hub →
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {cat.tools.map((tool) => (
                      <Link
                        key={tool.slug}
                        href={toolUrl(tool.slug).replace("https://www.fileswow.com", "")}
                        className="glass-sheen group/item flex items-center gap-3 rounded-[15px] border border-border-base/80 bg-white/80 dark:bg-white/[0.04] hover:border-accent/45 hover:bg-white dark:hover:bg-white/[0.08] hover:-translate-y-0.5 px-3 py-2.5 shadow-[var(--elevation-sm)] transition-all min-w-0"
                      >
                        <span className="w-8 h-8 rounded-[10px] bg-bg-elevated/80 dark:bg-white/[0.06] border border-border-base/60 flex items-center justify-center shrink-0">
                          <ToolIcon name={tool.slug} size={20} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="block text-[13px] font-semibold text-text-primary group-hover/item:text-accent-ink truncate">
                            {tool.name}
                          </span>
                          <span className="block text-[11.5px] text-text-secondary line-clamp-1">
                            {tool.description}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section aria-labelledby="about-faq-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4">
            <h2 id="about-faq-heading" className="heading-md text-text-primary">
              Common Questions
            </h2>
            <span className="accent-bar mt-2 mb-3" aria-hidden="true" />
            <p className="text-[13.5px] text-text-secondary leading-relaxed">
              How FilesWow handles privacy, offline speed, P2P transfers, and free access.
            </p>
          </div>
          <div className="lg:col-span-8">
            <Accordion items={ABOUT_FAQ} defaultOpen={0} />
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="rounded-[24px] border border-accent/25 bg-white/80 dark:bg-bg-surface/95 backdrop-blur-xl tool-card-glass tool-card-glow-2 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[var(--elevation-md)]">
          <div>
            <h2 className="text-[18px] font-semibold text-text-primary">
              Ready to get started?
            </h2>
            <p className="text-[13.5px] text-text-secondary mt-1">
              Explore all {TOOL_COUNT} tools, read our step-by-step guides, or reach out directly.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link href="/all-tools" className="btn-primary text-[13.5px]">
              Browse All Tools
            </Link>
            <Link href="/guides" className="btn-secondary text-[13.5px]">
              Guides
            </Link>
            <Link href="/contact" className="btn-secondary text-[13.5px]">
              Contact
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
