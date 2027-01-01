import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, jsonLdProps, SITE_NAME } from "@/lib/site";
import { BrandLogo } from "@/components/brand-logo";

export const metadata: Metadata = {
  title: "Disclaimer — Browser Tool Limitations & Verification",
  description:
    "Disclaimer for FilesWow.com. Understand the limitations of automated browser-based document tools and your responsibility to verify important output.",
  alternates: {
    canonical: absoluteUrl("/disclaimer"),
    languages: {
      "x-default": absoluteUrl("/disclaimer"),
    },
  },
  openGraph: {
    title: `Disclaimer — ${SITE_NAME}`,
    description:
      "Limitations of automated browser-based document tools and user verification responsibilities.",
    url: absoluteUrl("/disclaimer"),
    type: "website",
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: `Disclaimer — ${SITE_NAME}`,
    description:
      "Limitations of automated browser-based document tools and user verification responsibilities.",
  },
};

export default function DisclaimerPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Disclaimer — FilesWow.com",
    description:
      "Disclaimer for FilesWow.com covering automated document-processing limitations and output verification.",
    url: absoluteUrl("/disclaimer"),
    dateModified: "2026-11-12",
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Disclaimer", item: absoluteUrl("/disclaimer") },
    ],
  };

  return (
    <>
      <script {...jsonLdProps(jsonLd)} />
      <script {...jsonLdProps(breadcrumbJsonLd)} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <nav
          className="flex items-center gap-1.5 text-xs text-text-tertiary"
          aria-label="Breadcrumb"
        >
          <Link href="/" className="hover:text-text-primary transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-text-secondary font-medium">Disclaimer</span>
        </nav>

        <header className="glass-hero-bg rounded-[28px] border border-white/80 dark:border-white/12 tool-card-glass shadow-[var(--elevation-lg)] p-6 sm:p-9">
          <div className="mb-3">
            <BrandLogo size={34} textClassName="text-lg" />
          </div>
          <h1 className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold tracking-[-0.03em] leading-tight text-text-primary mb-2">
            Disclaimer
          </h1>
          <p className="text-[13.5px] text-text-secondary">
            Last updated: November 12, 2026 · Automated browser-based processing notice
          </p>
        </header>

        <div className="rounded-[24px] border border-white/80 dark:border-white/12 bg-white/75 dark:bg-bg-surface/90 backdrop-blur-xl tool-card-glass shadow-[var(--elevation-sm)] p-6 sm:p-8 space-y-6 body-md text-text-secondary leading-relaxed">

          <div>
            <h2 className="heading-md text-text-primary">
              Automated Document-Processing Limitations
            </h2>
            <span className="accent-bar mt-2 mb-3" aria-hidden="true" />
          </div>
          <p>
            FilesWow.com provides free, automated, browser-based utilities for
            working with PDF, Word (DOCX), image, and text files. While we test
            and maintain these tools for everyday reliability, automated format
            conversions, compression, and layout edits are best-effort
            operations. Complex layouts, embedded fonts, tables, vector
            graphics, scanned documents, or non-standard files may shift, lose
            formatting, or produce unexpected results.
          </p>

          <h2 className="heading-md text-text-primary pt-4">
            Verify Important Output Before Use
          </h2>
          <p>
            You are solely responsible for reviewing and verifying any output
            file before relying on it, printing it, submitting it to an
            organization, or sharing it with others. Always keep a backup copy
            of your original files before modifying, compressing, redacting, or
            converting them.
          </p>
          <p>
            In particular, for legal contracts, tax filings, medical records,
            academic submissions, or high-resolution print production, inspect
            every page of the generated file carefully to confirm that text,
            numbers, signatures, redactions, and margins remain accurate and
            complete.
          </p>

          <h2 className="heading-md text-text-primary pt-4">
            Not Legal, Financial, or Professional Advice
          </h2>
          <p>
            The educational articles, guides, and FAQs published on
            FilesWow.com are provided for general informational purposes only.
            Nothing on this website constitutes legal, compliance, security, or
            professional advice. For example, electronic signature tools and
            redaction utilities help you modify PDFs, but whether a document
            meets a specific jurisdiction&apos;s legal or regulatory standard
            depends on your own requirements and professional counsel.
          </p>

          <h2 className="heading-md text-text-primary pt-4">
            Templates, Bulk Imports &amp; AI/OCR Accuracy
          </h2>
          <p>
            When using template makers (such as the ID Card Generator with Excel
            or CSV bulk imports and local photo matching), Resume Builder, or
            OCR / AI background removal, please inspect generated previews before
            final download or printing. Local drafts and recent-file history
            stored in your browser&apos;s <code>localStorage</code> can be cleared
            if you clear site data or switch browsers.
          </p>

          <h2 className="heading-md text-text-primary pt-4">
            Browser &amp; Device Constraints
          </h2>
          <p>
            Because processing runs inside your web browser, performance and
            maximum file size depend on your device&apos;s available memory,
            CPU, and browser version. Very large files or multi-hundred-page
            scans may slow down or fail on memory-constrained devices.
          </p>

          <h2 className="heading-md text-text-primary pt-4">
            External Links &amp; Third-Party Services
          </h2>
          <p>
            FilesWow.com may include links to external websites or use
            third-party services (such as Google Analytics, Google AdSense, or
            PeerJS WebRTC signaling for P2P transfer). We do not control and are
            not responsible for the content, availability, or practices of
            external sites.
          </p>

          <div className="pt-4 border-t border-border-base/80 flex flex-wrap gap-2.5 text-[13px]">
            <Link href="/terms" className="btn-secondary !min-h-9 px-3.5">
              Terms of Service
            </Link>
            <Link href="/privacy" className="btn-secondary !min-h-9 px-3.5">
              Privacy Policy
            </Link>
            <Link href="/about" className="btn-secondary !min-h-9 px-3.5">
              About
            </Link>
            <Link href="/contact" className="btn-primary !min-h-9 px-4">
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
