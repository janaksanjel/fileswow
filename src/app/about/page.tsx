import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, jsonLdProps, TOOL_COUNT } from "@/lib/site";

export const metadata: Metadata = {
  title: "About — Free Private Document, Template, Business & Dev Tools",
  description:
    `Learn about FilesWow.com — ${TOOL_COUNT} free PDF, Word, image, text, templates (ID cards, marriage cards, resumes, letterheads, payslips, emails), business, and developer tools that run 100% in your browser.`,
  alternates: {
    canonical: absoluteUrl("/about"),
    languages: {
      "x-default": absoluteUrl("/about"),
    },
  },
  openGraph: {
    title: "About FilesWow.com — Free Private Browser Tools & Templates",
    description:
      `${TOOL_COUNT} free PDF, Word, image, template, business, and developer tools. Your files never leave your device.`,
    url: absoluteUrl("/about"),
    type: "website",
  },
};

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About FilesWow.com",
    description:
      `FilesWow.com provides ${TOOL_COUNT} free PDF, Word, image, text, template, business, and developer tools that run entirely in the browser.`,
    url: absoluteUrl("/about"),
  };

  return (
    <>
      <script {...jsonLdProps(jsonLd)} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <nav className="flex items-center gap-1.5 text-xs text-text-tertiary mb-5">
          <Link href="/" className="hover:text-text-primary transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-text-secondary">About</span>
        </nav>

        <header className="mb-8 pb-6 border-b border-border-base">
          <h1 className="heading-lg text-text-primary mb-2">
            About FilesWow.com
          </h1>
          <p className="body-md text-text-secondary max-w-2xl">
            A free suite of {TOOL_COUNT} PDF, Word, image, text, template,
            business, and developer tools built on one core principle: your files
            and data should never leave your device.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6 body-md text-text-secondary leading-relaxed">
            <section>
              <h2 className="heading-md text-text-primary mb-2">
                Why Client-Side Processing?
              </h2>
              <p>
                Most online document tools require you to upload files to their
                servers. This creates privacy concerns, especially when dealing with
                sensitive documents like contracts, financial records, or personal
                photos. FilesWow takes a different approach — every operation, from
                merging PDFs to removing image backgrounds, runs directly in your
                browser using modern web technologies like WebAssembly and the Canvas
                API.
              </p>
            </section>

            <section>
              <h2 className="heading-md text-text-primary mb-2">
                Our Technology
              </h2>
              <p>
                FilesWow is built with Next.js, React, and TypeScript. Document,
                business, and developer operations are powered by established
                client-side libraries and browser APIs including pdf-lib, pdf.js,
                jsPDF, Mammoth.js, docx, SheetJS, JSZip, qrcode, the Web Crypto
                API, and the HTML5 Canvas API. Because processing happens on your
                device, speed and maximum file size depend on your browser and
                available memory.
              </p>
            </section>

            <section>
              <h2 className="heading-md text-text-primary mb-2">
                What You Can Create &amp; Convert on FilesWow
              </h2>
              <ul className="space-y-2.5 text-[14.5px] list-disc list-inside">
                <li>
                  <strong className="text-text-primary">Templates &amp; Visual Generators:</strong>{" "}
                  Design and export high-resolution{" "}
                  <Link href="/tools/id-card-generator" className="text-accent-ink hover:underline font-medium">
                    Business ID Cards (24+ templates &amp; bulk CSV)
                  </Link>
                  ,{" "}
                  <Link href="/tools/marriage-card-generator" className="text-accent-ink hover:underline font-medium">
                    Marriage &amp; Wedding Cards (36+ templates &amp; 32+ languages including English, Hindi &amp; Nepali)
                  </Link>
                  ,{" "}
                  <Link href="/tools/resume-builder" className="text-accent-ink hover:underline font-medium">
                    ATS-friendly Resumes &amp; CVs (42+ templates with local draft auto-save)
                  </Link>
                  ,{" "}
                  <Link href="/tools/company-letterhead" className="text-accent-ink hover:underline font-medium">
                    Company Letterheads (24+ designs)
                  </Link>
                  ,{" "}
                  <Link href="/tools/experience-letter" className="text-accent-ink hover:underline font-medium">
                    Experience &amp; Relieving Letters
                  </Link>
                  ,{" "}
                  <Link href="/tools/salary-slip-generator" className="text-accent-ink hover:underline font-medium">
                    Salary Slips / Payslips
                  </Link>
                  , and{" "}
                  <Link href="/tools/email-templates" className="text-accent-ink hover:underline font-medium">
                    42+ Professional Email Templates
                  </Link>
                  .
                </li>
                <li>
                  <strong className="text-text-primary">PDF, Word &amp; Image Suites:</strong>{" "}
                  Merge, split, compress, sign, watermark, OCR, and convert PDF,
                  DOCX, JPG, PNG, WebP, and SVG files locally without watermarks.
                </li>
                <li>
                  <strong className="text-text-primary">Business &amp; Developer Utilities:</strong>{" "}
                  Generate watermark-free invoices, receipts, quotes, QR codes,
                  and format JSON, YAML, SQL, regex, and JWT payloads in your browser.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="heading-md text-text-primary mb-2">
                Our Mission
              </h2>
              <p>
                We believe everyone deserves access to powerful document tools
                without compromising their privacy. FilesWow exists to prove that
                privacy and functionality can coexist — that you don&apos;t need to
                upload your files to a server to get things done.
              </p>
            </section>
          </div>

          <aside className="lg:col-span-5 space-y-4">
            <div className="rounded-[22px] border border-border-base bg-bg-surface p-6 space-y-4">
              <h2 className="heading-sm text-text-primary">
                What Makes FilesWow Different
              </h2>
              <ul className="space-y-3 text-[13.5px] text-text-secondary leading-relaxed">
                <li>
                  <strong className="text-text-primary block">Browser-Based Processing</strong>
                  Files are processed locally in your browser rather than uploaded to a
                  FilesWow storage server. (P2P Transfer pairs devices via a public
                  signaling broker before data flows directly; AI background removal
                  downloads model assets on first use.)
                </li>
                <li>
                  <strong className="text-text-primary block">No Account Required</strong>
                  Use any tool instantly without signing up or sharing contact details.
                </li>
                <li>
                  <strong className="text-text-primary block">Free to Use</strong>
                  No paywalls, forced watermarks, or subscription tiers.
                </li>
                <li>
                  <strong className="text-text-primary block">{TOOL_COUNT} Tools &amp; Guides</strong>
                  PDF, Word (DOCX), image, text, templates, business, and developer utilities plus step-by-step guides.
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link href="/pdf-tools" className="btn-primary text-[13.5px]">
                PDF Tools
              </Link>
              <Link href="/templates" className="btn-secondary text-[13.5px]">
                Templates
              </Link>
              <Link href="/word-tools" className="btn-secondary text-[13.5px]">
                Word Tools
              </Link>
              <Link href="/image-tools" className="btn-secondary text-[13.5px]">
                Image Tools
              </Link>
              <Link href="/business-tools" className="btn-secondary text-[13.5px]">
                Business Tools
              </Link>
              <Link href="/developer-tools" className="btn-secondary text-[13.5px]">
                Developer Tools
              </Link>
              <Link href="/contact" className="btn-secondary text-[13.5px]">
                Contact
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
