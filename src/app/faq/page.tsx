import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, jsonLdProps, SITE_NAME, TOOL_COUNT } from "@/lib/site";
import { Accordion } from "@/components/ui/accordion";
import { BrandLogo } from "@/components/brand-logo";

export const metadata: Metadata = {
  title: `FAQ — ${TOOL_COUNT} Free Private Browser Tools`,
  description: `Answers to common questions about FilesWow.com: local browser processing, zero-upload privacy, bulk Excel ID cards, supported formats, Business & Developer tools, and P2P Transfer.`,
  keywords: [
    "FilesWow FAQ",
    "FilesWow privacy",
    "no upload PDF tools",
    "client-side file converter",
    "P2P file transfer WebRTC",
    "bulk ID card generator Excel",
    "free online tools FAQ",
  ],
  alternates: {
    canonical: absoluteUrl("/faq"),
    languages: {
      "x-default": absoluteUrl("/faq"),
    },
  },
  openGraph: {
    title: `FAQ — ${SITE_NAME}`,
    description: `How FilesWow processes ${TOOL_COUNT} PDF, Word, image, template, business, and developer tools privately in your browser.`,
    url: absoluteUrl("/faq"),
    type: "website",
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: `FAQ — ${SITE_NAME}`,
    description: `Answers about browser-based processing, privacy, formats, and ${TOOL_COUNT} free tools on FilesWow.com.`,
  },
};

const FAQ_SECTIONS: Array<{
  id: string;
  heading: string;
  subtitle: string;
  items: Array<{ q: string; a: string }>;
}> = [
  {
    id: "privacy",
    heading: "Privacy & Local Processing",
    subtitle: "How your files stay on your device at all times.",
    items: [
      {
        q: "Are my files or inputs uploaded to FilesWow servers?",
        a: "No. All PDF, Word, image, text, template, business, and developer tools run locally inside your web browser using JavaScript, WebAssembly, Web Crypto, and the HTML5 Canvas API. Your files, invoices, JSON payloads, and keys never leave your device.",
      },
      {
        q: "How does P2P Transfer and P2P Chat work?",
        a: "Peer-to-peer transfer uses a lightweight public signaling broker only to exchange the initial WebRTC connection handshake so two devices can pair with a 4-character code. Once connected, files and messages travel directly between browsers over an encrypted WebRTC DataChannel with zero server storage.",
      },
      {
        q: "Why does AI Background Removal download files on first use?",
        a: "Because the segmentation model runs locally on your device instead of a remote API, your browser downloads and caches the client-side model weights on the first run. Your photos themselves are never uploaded.",
      },
    ],
  },
  {
    id: "formats",
    heading: "Tools, Formats & Limits",
    subtitle: "Supported file types, limits, and conversion accuracy.",
    items: [
      {
        q: "How many tools does FilesWow include, and are they really free?",
        a: `FilesWow provides ${TOOL_COUNT} browser-based tools across PDF, Word, Image, Text, Templates, Business, and Developer categories with no account sign-up, no watermarks, and no subscription paywalls.`,
      },
      {
        q: "Is there a maximum file size limit?",
        a: "There is no artificial server upload cap because files are not uploaded. Practical limits depend on your device's available RAM and browser memory—most modern laptops and phones handle typical PDFs, DOCX files, and images smoothly.",
      },
      {
        q: "Why do some Word or PDF conversions look slightly different from desktop software?",
        a: "Client-side format conversion (such as PDF to Word or Word to PDF) is best-effort inside the browser. Complex multi-column layouts, embedded fonts, or tracked changes can shift slightly compared to desktop office suites.",
      },
      {
        q: "Why do URL-to-PDF or HTTP Client sometimes show a CORS error?",
        a: "Web browsers enforce Cross-Origin Resource Sharing (CORS) security rules. If a third-party website or API does not send Access-Control-Allow-Origin headers, a browser tab cannot read its response directly.",
      },
    ],
  },
  {
    id: "templates",
    heading: "Templates & Bulk Makers",
    subtitle: "ID cards, marriage cards, resumes, letterheads, and Excel imports.",
    items: [
      {
        q: "How does bulk Excel ID card generation and local photo matching work?",
        a: "In the ID Card Generator, download the sample Excel (.xlsx) template, fill in your employee or student rows (including the Photo column with filenames or local paths), upload the sheet, and click Select Photo Folder once so the browser can match each row's photo locally for bulk ZIP or PDF export.",
      },
      {
        q: "Are Resume Builder drafts saved?",
        a: "Yes. Resume Builder and several template tools auto-save your work locally in your browser's localStorage so you can continue editing without creating an account.",
      },
    ],
  },
  {
    id: "business-dev",
    heading: "Business & Developer Tools",
    subtitle: "Commercial usage, invoices, QR codes, and Web Crypto tools.",
    items: [
      {
        q: "Can I use generated PDF invoices, receipts, and QR codes commercially?",
        a: "Yes. Invoices, receipts, quotes, contracts, ID cards, QR codes, and assets you create on FilesWow are yours to use for personal or commercial work with zero watermarks.",
      },
      {
        q: "Are JWTs, TOTP secrets, and PEM keys safe to test here?",
        a: "Yes. JWT decoding/signing, SHA/HMAC hashing, TOTP code generation, and RSA/ECDSA PEM key generation all run locally using your browser's Web Crypto API with no network logging.",
      },
    ],
  },
];

export default function FaqPage() {
  const allItems = FAQ_SECTIONS.flatMap((s) => s.items);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: allItems.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "FAQ", item: absoluteUrl("/faq") },
    ],
  };

  return (
    <>
      <script {...jsonLdProps(faqJsonLd)} />
      <script {...jsonLdProps(breadcrumbJsonLd)} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 sm:space-y-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-text-tertiary" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-text-primary transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-text-secondary font-medium">FAQ</span>
        </nav>

        {/* Liquid Glass Header */}
        <header className="glass-hero-bg rounded-[28px] border border-white/80 dark:border-white/12 tool-card-glass shadow-[var(--elevation-lg)] p-6 sm:p-9">
          <div className="mb-3">
            <BrandLogo size={34} textClassName="text-lg" />
          </div>
          <h1 className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold tracking-[-0.03em] leading-tight text-text-primary mb-2.5">
            Frequently Asked Questions
          </h1>
          <p className="text-[15px] text-text-secondary max-w-2xl leading-relaxed mb-5">
            Everything about how FilesWow runs {TOOL_COUNT} tools locally in your browser, protects
            your privacy, and handles files, templates, and P2P transfers.
          </p>

          <div className="flex flex-wrap gap-2">
            {FAQ_SECTIONS.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-white/[0.06] border border-border-base hover:border-accent/45 text-[12.5px] font-medium text-text-primary hover:text-accent-ink shadow-[var(--elevation-sm)] transition-all"
              >
                {sec.heading}
              </a>
            ))}
          </div>
        </header>

        {/* Grouped Liquid Glass Accordions */}
        <div className="space-y-8">
          {FAQ_SECTIONS.map((section, idx) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`faq-${section.id}`}
              className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start scroll-mt-20"
            >
              <div className="lg:col-span-4">
                <h2 id={`faq-${section.id}`} className="heading-md text-text-primary">
                  {section.heading}
                </h2>
                <span className="accent-bar mt-2 mb-2.5" aria-hidden="true" />
                <p className="text-[13.5px] text-text-secondary leading-relaxed">
                  {section.subtitle}
                </p>
              </div>
              <div className="lg:col-span-8">
                <Accordion items={section.items} defaultOpen={idx === 0 ? 0 : null} />
              </div>
            </section>
          ))}
        </div>

        {/* Bottom CTA */}
        <section className="rounded-[24px] border border-accent/25 bg-white/80 dark:bg-bg-surface/95 backdrop-blur-xl tool-card-glass tool-card-glow-2 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-[var(--elevation-md)]">
          <div>
            <h2 className="text-[18px] font-semibold text-text-primary">
              Still have a question?
            </h2>
            <p className="text-[13.5px] text-text-secondary mt-1">
              Explore all {TOOL_COUNT} tools, read our About page, or contact us directly.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link href="/all-tools" className="btn-primary text-[13.5px]">
              Browse All Tools
            </Link>
            <Link href="/about" className="btn-secondary text-[13.5px]">
              About
            </Link>
            <Link href="/contact" className="btn-secondary text-[13.5px]">
              Contact Us
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
