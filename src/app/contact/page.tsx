import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, jsonLdProps, SITE_NAME } from "@/lib/site";
import { ContactForm } from "./contact-form";
import { BrandLogo } from "@/components/brand-logo";

export const metadata: Metadata = {
  title: "Contact — Support, Bug Reports & Inquiries",
  description:
    "Contact FilesWow.com — questions, bug reports, feedback, privacy requests, or sponsor/business inquiries. We reply to most messages within 1–2 business days.",
  alternates: {
    canonical: absoluteUrl("/contact"),
    languages: {
      "x-default": absoluteUrl("/contact"),
    },
  },
  openGraph: {
    title: `Contact ${SITE_NAME}`,
    description:
      "Questions, bug reports, feedback, or business inquiries — get in touch with the FilesWow.com team.",
    url: absoluteUrl("/contact"),
    type: "website",
    siteName: SITE_NAME,
  },
};

const CONTACT_CARDS: Array<{
  title: string;
  description: string;
  email: string;
  subject: string;
  icon: React.ReactNode;
}> = [
  {
    title: "General & Support",
    description:
      "Questions about how a tool works, something not behaving as expected, or feedback on the site. Most messages get a reply within 1–2 business days.",
    email: "fileswow.contact@gmail.com",
    subject: "General question",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
  },
  {
    title: "Bug Reports",
    description:
      "Found a tool that failed on a specific file? Tell us the tool name, your browser, and what happened — a screenshot or the error message helps us fix it fast.",
    email: "fileswow.contact@gmail.com",
    subject: "Bug report",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="8" y="6" width="8" height="14" rx="4" />
        <path d="M19 7l-3 2M5 7l3 2M19 19l-3-2M5 19l3-2M12 20v-4" />
        <path d="M8 6a4 4 0 0 1 8 0" />
      </svg>
    ),
  },
  {
    title: "Privacy Requests",
    description:
      "Questions or requests about personal data under GDPR/CCPA — including access, correction, or deletion requests. See the Privacy Policy for what little we collect.",
    email: "fileswow.contact@gmail.com",
    subject: "Privacy request",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: "Legal & Copyright",
    description:
      "Terms-of-service questions, DMCA takedown notices, or intellectual-property concerns. We take copyright seriously and respond to valid notices promptly.",
    email: "fileswow.contact@gmail.com",
    subject: "Legal inquiry",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3v18M5 7c4-3 10-3 14 0M5 17c4 3 10 3 14 0" />
        <path d="M4 21h16" opacity="0.4" />
      </svg>
    ),
  },
];

export default function ContactPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact FilesWow.com",
    description: "Contact options for FilesWow.com — support, privacy, and legal.",
    url: absoluteUrl("/contact"),
  };

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "FilesWow.com",
    url: absoluteUrl("/"),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "fileswow.contact@gmail.com",
        availableLanguage: "English",
      },
      {
        "@type": "ContactPoint",
        contactType: "legal",
        email: "fileswow.contact@gmail.com",
        availableLanguage: "English",
      },
    ],
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Contact", item: absoluteUrl("/contact") },
    ],
  };

  return (
    <>
      <script {...jsonLdProps(jsonLd)} />
      <script {...jsonLdProps(orgJsonLd)} />
      <script {...jsonLdProps(breadcrumbJsonLd)} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <nav className="flex items-center gap-1.5 text-xs text-text-tertiary" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-text-primary transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-text-secondary font-medium">Contact</span>
        </nav>

        <header className="glass-hero-bg rounded-[28px] border border-white/80 dark:border-white/12 tool-card-glass shadow-[var(--elevation-lg)] p-6 sm:p-9">
          <div className="mb-3">
            <BrandLogo size={34} textClassName="text-lg" />
          </div>
          <h1 className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold tracking-[-0.03em] leading-tight text-text-primary mb-2.5">
            Contact Us
          </h1>
          <p className="text-[15px] text-text-secondary max-w-2xl leading-relaxed">
            FilesWow is built and maintained by a small team. Whether it&apos;s a
            question, a bug, a privacy request, or a sponsor inquiry — we read
            every message and reply to most within 1–2 business days.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <ContactForm />
          </div>

          <div className="lg:col-span-5 space-y-3">
            {CONTACT_CARDS.map((card) => (
              <a
                key={card.title}
                href={`mailto:${card.email}?subject=${encodeURIComponent(`[FilesWow] ${card.subject}`)}`}
                className="glass-sheen group block p-4 rounded-[20px] bg-white/75 dark:bg-bg-surface/90 backdrop-blur-xl tool-card-glass border border-white/80 dark:border-white/12 hover:border-accent/45 hover:-translate-y-0.5 shadow-[var(--elevation-sm)] transition-all"
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-9 h-9 rounded-[11px] bg-accent-subtle border border-accent/20 text-accent-ink flex items-center justify-center shrink-0">
                    {card.icon}
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-[14.5px] font-semibold text-text-primary">{card.title}</h2>
                    <span className="text-[12.5px] font-medium text-accent-ink group-hover:underline underline-offset-2">
                      {card.email}
                    </span>
                  </div>
                </div>
                <p className="text-[12.5px] leading-relaxed text-text-secondary">
                  {card.description}
                </p>
              </a>
            ))}
          </div>
        </div>

        <section className="p-6 sm:p-7 rounded-[24px] bg-white/75 dark:bg-bg-surface/90 backdrop-blur-xl tool-card-glass border border-white/80 dark:border-white/12 shadow-[var(--elevation-sm)]">
          <h2 className="heading-md text-text-primary">Before you write</h2>
          <span className="accent-bar mt-2 mb-4" aria-hidden="true" />
          <ul className="space-y-2.5 body-md text-text-secondary">
            <li className="flex items-start gap-2.5">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-accent shrink-0 mt-1" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>
                <strong className="text-text-primary">We can&apos;t see your files.</strong>{" "}
                Everything runs in your browser — there is no server copy of
                your document, so we can&apos;t recover a file or see what you
                processed. If a tool failed, we&apos;ll ask for the tool name,
                browser, and what you saw.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-accent shrink-0 mt-1" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>
                <strong className="text-text-primary">Check the FAQ</strong> on
                the tool&apos;s page first — most how-does-this-work questions
                are answered right there.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-accent shrink-0 mt-1" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>
                <strong className="text-text-primary">Copyright notices:</strong>{" "}
                send DMCA notices to{" "}
                <a href="mailto:fileswow.contact@gmail.com" className="font-medium text-accent-ink hover:underline underline-offset-2">
                  fileswow.contact@gmail.com
                </a>{" "}
                with the work&apos;s identification, the URL in question, and
                your contact details.
              </span>
            </li>
          </ul>
        </section>

        <p className="text-[13px] text-text-secondary">
          Prefer the policies? Read the{" "}
          <Link href="/privacy" className="font-medium text-accent-ink hover:underline underline-offset-2">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/terms" className="font-medium text-accent-ink hover:underline underline-offset-2">
            Terms of Service
          </Link>
          .
        </p>
      </div>
    </>
  );
}
