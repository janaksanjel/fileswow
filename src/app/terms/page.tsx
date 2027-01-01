import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, jsonLdProps, SITE_NAME, TOOL_COUNT } from "@/lib/site";
import { BrandLogo } from "@/components/brand-logo";

export const metadata: Metadata = {
  title: "Terms of Service — Usage Rules & Commercial Rights",
  description: `Terms of service for FilesWow.com. Understand usage rules, acceptable use, and commercial ownership for all ${TOOL_COUNT} free browser-based tools.`,
  alternates: {
    canonical: absoluteUrl("/terms"),
    languages: {
      "x-default": absoluteUrl("/terms"),
    },
  },
  openGraph: {
    title: `Terms of Service — ${SITE_NAME}`,
    description: `Usage terms and ownership rights for ${TOOL_COUNT} free browser-based tools on FilesWow.com.`,
    url: absoluteUrl("/terms"),
    type: "website",
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: `Terms of Service — ${SITE_NAME}`,
    description: `Usage terms and ownership rights for ${TOOL_COUNT} free browser-based tools on FilesWow.com.`,
  },
};

export default function TermsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Terms of Service — FilesWow.com",
    description: "Terms of service for FilesWow.com.",
    url: absoluteUrl("/terms"),
    dateModified: "2026-11-12",
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Terms of Service", item: absoluteUrl("/terms") },
    ],
  };

  return (
    <>
      <script {...jsonLdProps(jsonLd)} />
      <script {...jsonLdProps(breadcrumbJsonLd)} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <nav className="flex items-center gap-1.5 text-xs text-text-tertiary" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-text-primary transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-text-secondary font-medium">Terms of Service</span>
        </nav>

        <header className="glass-hero-bg rounded-[28px] border border-white/80 dark:border-white/12 tool-card-glass shadow-[var(--elevation-lg)] p-6 sm:p-9">
          <div className="mb-3">
            <BrandLogo size={34} textClassName="text-lg" />
          </div>
          <h1 className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold tracking-[-0.03em] leading-tight text-text-primary mb-2">
            Terms of Service
          </h1>
          <p className="text-[13.5px] text-text-secondary">
            Last updated: November 12, 2026 · Applies to all {TOOL_COUNT} browser-based tools
          </p>
        </header>

        <div className="rounded-[24px] border border-white/80 dark:border-white/12 bg-white/75 dark:bg-bg-surface/90 backdrop-blur-xl tool-card-glass shadow-[var(--elevation-sm)] p-6 sm:p-8 space-y-6 body-md text-text-secondary leading-relaxed">

          <div>
            <h2 className="heading-md text-text-primary">
              Acceptance of Terms
            </h2>
            <span className="accent-bar mt-2 mb-3" aria-hidden="true" />
          </div>
          <p>
            By accessing or using FilesWow.com, you agree to be bound by these
            Terms of Service. If you do not agree, do not use the service.
          </p>

          <h2 className="heading-md text-text-primary pt-4">
            Description of Service
          </h2>
          <p>
            FilesWow.com provides {TOOL_COUNT} free, client-side PDF, Word,
            image, text, template, business, and developer tools — plus direct
            peer-to-peer WebRTC file transfer — that run inside your web browser
            without storing your files on a FilesWow server.
          </p>

          <h2 className="heading-md text-text-primary pt-4">
            Your Output &amp; Commercial Rights
          </h2>
          <p>
            You retain full ownership of all files you process and all
            documents, ID cards, resumes, invoices, receipts, QR codes, and
            images you generate using FilesWow.com. You may use them freely for
            personal or commercial projects with zero watermarks.
          </p>

          <h2 className="heading-md text-text-primary pt-4">
            Acceptable Use
          </h2>
          <p>You agree not to:</p>
          <ul className="list-disc list-inside space-y-2 pl-2">
            <li>
              Use the service for any illegal purpose or in violation of any
              applicable laws.
            </li>
            <li>
              Use tools that modify document protections or markings (password
              removal, watermark removal) on files you do not own or are not
              authorized to modify. Such protections often assert legal rights,
              and removing them from another party&apos;s work may infringe
              copyright.
            </li>
            <li>
              Attempt to reverse-engineer, decompile, or extract the source code
              of the service.
            </li>
            <li>
              Use automated systems or bots to access or use the service.
            </li>
            <li>
              Interfere with or disrupt the service or its infrastructure.
            </li>
          </ul>

          <h2 className="heading-md text-text-primary pt-4">
            Intellectual Property
          </h2>
          <p>
            The FilesWow.com website, including its design, code, and content,
            is protected by copyright and other intellectual property laws. The
            tool functionality and processing libraries used are open-source and
            subject to their respective licenses.
          </p>

          <h2 className="heading-md text-text-primary pt-4">
            Disclaimer of Warranties
          </h2>
          <p>
            FilesWow.com is provided &quot;as is&quot; and &quot;as
            available&quot; without warranties of any kind, either express or
            implied. We do not guarantee that the service will be uninterrupted,
            error-free, or completely secure. You are responsible for reviewing
            and verifying all processed output before relying on it — see our{" "}
            <Link
              href="/disclaimer"
              className="font-medium text-accent-ink hover:underline underline-offset-2"
            >
              Disclaimer
            </Link>{" "}
            for details.
          </p>

          <h2 className="heading-md text-text-primary pt-4">
            Limitation of Liability
          </h2>
          <p>
            In no event shall FilesWow.com be liable for any indirect,
            incidental, special, consequential, or punitive damages arising out
            of or related to your use of the service.
          </p>

          <h2 className="heading-md text-text-primary pt-4">
            Changes to Terms
          </h2>
          <p>
            We reserve the right to modify these terms at any time. Changes
            will be effective upon posting. Continued use of the service after
            changes constitutes acceptance of the updated terms.
          </p>

          <h2 className="heading-md text-text-primary pt-4">Contact</h2>
          <p>
            Questions about these terms? Visit our{" "}
            <Link
              href="/contact"
              className="font-medium text-accent-ink hover:underline underline-offset-2"
            >
              contact page
            </Link>{" "}
            or email{" "}
            <a
              href="mailto:fileswow.contact@gmail.com"
              className="font-medium text-accent-ink hover:underline underline-offset-2"
            >
              fileswow.contact@gmail.com
            </a>
            .
          </p>

          <div className="pt-4 border-t border-border-base/80 flex flex-wrap gap-2.5 text-[13px]">
            <Link href="/disclaimer" className="btn-secondary !min-h-9 px-3.5">
              Disclaimer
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
