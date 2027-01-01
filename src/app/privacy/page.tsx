import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, jsonLdProps, SITE_NAME } from "@/lib/site";
import { BrandLogo } from "@/components/brand-logo";

export const metadata: Metadata = {
  title: "Privacy Policy — Zero-Upload Browser Processing",
  description:
    "Privacy policy for FilesWow.com. All file processing happens in your browser — files never leave your device. Learn about analytics and advertising cookies.",
  alternates: {
    canonical: absoluteUrl("/privacy"),
    languages: {
      "x-default": absoluteUrl("/privacy"),
    },
  },
  openGraph: {
    title: `Privacy Policy — ${SITE_NAME}`,
    description:
      "All file, business, and developer tool processing on FilesWow.com happens locally in your browser.",
    url: absoluteUrl("/privacy"),
    type: "website",
    siteName: SITE_NAME,
  },
};

export default function PrivacyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Privacy Policy — FilesWow.com",
    description: "Privacy policy for FilesWow.com. All file, business, and developer tool processing happens client-side.",
    url: absoluteUrl("/privacy"),
    dateModified: "2026-12-03",
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Privacy Policy", item: absoluteUrl("/privacy") },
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
          <span className="text-text-secondary font-medium">Privacy Policy</span>
        </nav>

        <header className="glass-hero-bg rounded-[28px] border border-white/80 dark:border-white/12 tool-card-glass shadow-[var(--elevation-lg)] p-6 sm:p-9">
          <div className="mb-3">
            <BrandLogo size={34} textClassName="text-lg" />
          </div>
          <h1 className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold tracking-[-0.03em] leading-tight text-text-primary mb-2">
            Privacy Policy
          </h1>
          <p className="text-[13.5px] text-text-secondary">
            Last updated: December 3, 2026 · Built for zero-upload local processing
          </p>
        </header>

        <div className="rounded-[24px] border border-white/80 dark:border-white/12 bg-white/75 dark:bg-bg-surface/90 backdrop-blur-xl tool-card-glass shadow-[var(--elevation-sm)] p-6 sm:p-8 space-y-6 body-md text-text-secondary leading-relaxed">

          <h2 className="heading-md text-text-primary pt-4">Overview</h2>
          <p>
            FilesWow.com is built with privacy as its foundation. Our tools
            process all files directly in your web browser —{" "}
            <strong className="text-text-primary">
              your files never leave your device
            </strong>
            . We have designed the service to collect as little data as possible.
          </p>

          <h2 className="heading-md text-text-primary pt-4">
            File, Business &amp; Developer Tool Processing
          </h2>
          <p>
            For our PDF, Word (DOCX), image, text, business, and developer tools
            — including document merging/splitting/conversion, PDF invoices and
            contracts, finance and SaaS calculators, QR generators, JSON/YAML/SQL
            formatters, regex testing, and Web Crypto hashing or key generation —
            all operations are performed within your browser using client-side
            JavaScript, Web Crypto, and WebAssembly. Files, billing details,
            JSON payloads, JWT tokens, and keys are never uploaded to a FilesWow
            storage server during processing.
          </p>
          <p>
            Two specialized features make limited network connections by design:
          </p>
          <ul className="list-disc list-inside space-y-2 pl-2">
            <li>
              <strong className="text-text-primary">P2P File Transfer &amp; P2P Chat</strong>{" "}
              — Uses the public PeerJS signaling broker (<code>0.peerjs.com</code>)
              only to exchange the initial WebRTC connection handshake so two
              browsers can find each other. After pairing, file chunks and
              messages travel directly between the two devices over an encrypted
              WebRTC DataChannel.
            </li>
            <li>
              <strong className="text-text-primary">AI Background Removal &amp; URL-to-PDF</strong>{" "}
              — Background Removal downloads its client-side machine-learning
              model assets on first use before running locally on your device.
              URL-to-PDF fetches the public webpage URL you enter directly from
              your browser.
            </li>
          </ul>

          <h2 className="heading-md text-text-primary pt-4">
            Data We Collect
          </h2>
          <ul className="list-disc list-inside space-y-2 pl-2">
            <li>
              <strong className="text-text-primary">No file or input data</strong> — We
              never see, store, or access your files, invoices, financial
              calculations, JSON payloads, tokens, or generated keys.
            </li>
            <li>
              <strong className="text-text-primary">No personal information</strong>{" "}
              — We don&apos;t require accounts, email addresses, or any
              personally identifiable information.
            </li>
            <li>
              <strong className="text-text-primary">Local storage only</strong>{" "}
              — Settings like theme preference and your recently used tools are
              stored in your browser&apos;s localStorage, which never leaves
              your device.
            </li>
          </ul>

          <h2 className="heading-md text-text-primary pt-4">
            Third-Party Services
          </h2>
          <p>
            We use a small number of third-party services to operate and improve
            the site. These services may collect information such as your IP
            address, browser type, and pages visited.
          </p>
          <ul className="list-disc list-inside space-y-2 pl-2">
            <li>
              <strong className="text-text-primary">Google Analytics</strong> —
              We use Google Analytics to understand aggregate usage of the site
              (for example, which tool pages are visited). Google Analytics
              collects anonymous statistics and does not receive your files.
            </li>
            <li>
              <strong className="text-text-primary">Google AdSense</strong> —
              We display ads served by Google AdSense (publisher ID
              ca-pub-5534909600353741) to keep the site free. Google, as a
              third-party vendor, uses cookies (including the DART cookie) to
              serve ads based on your prior visits to this and other websites.
              Google&apos;s use of advertising cookies enables it and its
              partners to serve ads to you based on your visit to our site
              and/or other sites on the Internet.
            </li>
          </ul>
          <p>
            You may opt out of personalized advertising by visiting{" "}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent-ink hover:underline underline-offset-2"
            >
              Google Ads Settings
            </a>
            , and you can opt out of third-party vendor cookies for personalized
            advertising at{" "}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent-ink hover:underline underline-offset-2"
            >
              www.aboutads.info
            </a>
            . For more details on how Google uses data from sites that use its
            services, see{" "}
            <a
              href="https://policies.google.com/technologies/partner-sites"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent-ink hover:underline underline-offset-2"
            >
              Google&apos;s Privacy &amp; Terms
            </a>
            .
          </p>

          <h2 className="heading-md text-text-primary pt-4">Cookies</h2>
          <p>
            FilesWow.com itself does not set advertising or tracking cookies.
            All your preferences and tool history are stored locally in your
            browser using localStorage.
          </p>
          <p>
            However, third-party services we use — Google AdSense and Google
            Analytics — may set their own cookies in your browser when you visit
            this site. These cookies are governed by Google&apos;s privacy
            policy, not ours. You can block or delete these cookies through your
            browser settings; the tools on this site will continue to work
            normally without them.
          </p>

          <h2 className="heading-md text-text-primary pt-4">
            Your Privacy Rights
          </h2>
          <p>
            Because FilesWow.com does not require accounts or store your
            documents on our servers, we generally do not hold personal file
            data about you. Depending on your jurisdiction (such as the EU/EEA
            under GDPR or California under CCPA/CPRA), you have the right to
            decline optional analytics cookies via our cookie banner (or the
            &ldquo;Cookie settings&rdquo; button at the bottom of the page),
            clear local browser storage at any time, and contact us with any
            privacy inquiry.
          </p>

          <h2 className="heading-md text-text-primary pt-4">
            Changes to This Policy
          </h2>
          <p>
            We may update this privacy policy from time to time. Any changes
            will be reflected on this page with an updated date.
          </p>

          <h2 className="heading-md text-text-primary pt-4">Contact</h2>
          <p>
            If you have questions about this privacy policy, please contact us
            at{" "}
            <a
              href="mailto:fileswow.contact@gmail.com"
              className="font-medium text-accent-ink hover:underline underline-offset-2"
            >
              fileswow.contact@gmail.com
            </a>
            .
          </p>
        </div>
      </div>
    </>
  );
}
