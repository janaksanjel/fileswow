import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, jsonLdProps, TOOL_COUNT } from "@/lib/site";

export const metadata: Metadata = {
  title: "FAQ — Frequently Asked Questions",
  description:
    `Answers to common questions about FilesWow.com: local browser processing, privacy, file size limits, supported formats, Business & Developer tools, and P2P Transfer.`,
  alternates: {
    canonical: absoluteUrl("/faq"),
    languages: {
      "x-default": absoluteUrl("/faq"),
    },
  },
  openGraph: {
    title: "FAQ — FilesWow.com",
    description:
      "How FilesWow processes PDF, Word, image, text, business, and developer tools privately in your browser.",
    url: absoluteUrl("/faq"),
    type: "website",
  },
};

const FAQ_SECTIONS: Array<{
  heading: string;
  items: Array<{ q: string; a: string }>;
}> = [
  {
    heading: "Privacy & Local Processing",
    items: [
      {
        q: "Are my files or inputs uploaded to FilesWow servers?",
        a: "No. All PDF, Word, image, text, business, and developer tools run locally inside your web browser using JavaScript, WebAssembly, Web Crypto, and the HTML5 Canvas API. Your files, invoices, JSON payloads, and keys never leave your device.",
      },
      {
        q: "How does P2P Transfer and P2P Text work?",
        a: "Peer-to-peer transfer uses the public PeerJS signaling broker (0.peerjs.com) only to exchange the initial WebRTC connection handshake so two devices can pair. Once connected, files and messages travel directly between browsers over an encrypted WebRTC DataChannel with zero server storage.",
      },
      {
        q: "Why does AI Background Removal download files on first use?",
        a: "Because the segmentation model runs locally on your device instead of a remote API, your browser downloads and caches the client-side model weights on the first run. Your photos themselves are never uploaded.",
      },
    ],
  },
  {
    heading: "Tools, Formats & Limits",
    items: [
      {
        q: `How many tools does FilesWow include, and are they really free?`,
        a: `FilesWow provides ${TOOL_COUNT} browser-based tools across PDF, Word, Image, Text, Business, and Developer categories with no account sign-up, no watermarks, and no subscription paywalls.`,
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
    heading: "Business & Developer Tools",
    items: [
      {
        q: "Can I use generated PDF invoices, receipts, and QR codes commercially?",
        a: "Yes. Invoices, receipts, quotes, contracts, QR codes, and assets you create on FilesWow are yours to use for personal or commercial work with zero watermarks.",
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

  return (
    <>
      <script {...jsonLdProps(faqJsonLd)} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <nav
          className="flex items-center gap-1.5 text-xs text-text-tertiary mb-5"
          aria-label="Breadcrumb"
        >
          <Link href="/" className="hover:text-text-primary transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-text-secondary">FAQ</span>
        </nav>

        <header className="mb-8 pb-6 border-b border-border-base">
          <h1 className="heading-lg text-text-primary mb-2">
            Frequently Asked Questions
          </h1>
          <p className="body-md text-text-secondary max-w-2xl">
            How FilesWow works, how your privacy is protected, and what to expect
            from browser-based document, business, and developer tools.
          </p>
        </header>

        <div className="space-y-8">
          {FAQ_SECTIONS.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="heading-md text-text-primary">{section.heading}</h2>
              <div className="space-y-0 rounded-[22px] border border-border-base bg-bg-surface divide-y divide-border-base overflow-hidden">
                {section.items.map((item) => (
                  <div
                    key={item.q}
                    className="p-5"
                  >
                    <h3 className="text-[15.5px] font-semibold text-text-primary mb-1.5">
                      {item.q}
                    </h3>
                    <p className="text-[14px] leading-relaxed text-text-secondary">
                      {item.a}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-border-base bg-bg-surface p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="heading-sm text-text-primary">Still have a question?</h2>
            <p className="text-[13.5px] text-text-secondary mt-1">
              Report a bug or send feedback directly to our team.
            </p>
          </div>
          <Link href="/contact" className="btn-primary shrink-0">
            Contact Us
          </Link>
        </div>
      </div>
    </>
  );
}
