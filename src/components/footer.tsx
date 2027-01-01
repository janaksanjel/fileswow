"use client";

import Link from "next/link";
import { BLOG_POSTS } from "@/lib/blog";
import { useI18n } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/language-switcher";
import { BrandLogo } from "@/components/brand-logo";

const POPULAR_TOOLS: Array<[string, string]> = [
  ["Merge PDF", "/tools/merge-pdf"],
  ["Compress PDF", "/tools/compress-pdf"],
  ["Split PDF", "/tools/split-pdf"],
  ["PDF to Word", "/tools/pdf-to-word"],
  ["Word to PDF", "/tools/word-to-pdf"],
  ["JPG to PDF", "/tools/jpg-to-pdf"],
  ["PDF to JPG", "/tools/pdf-to-jpg"],
];

export function Footer() {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  const categoryLinks: Array<[string, string]> = [
    [t("footer.pdfTools"), "/pdf-tools"],
    [t("footer.wordTools"), "/word-tools"],
    [t("footer.imageTools"), "/image-tools"],
    [t("footer.textTools"), "/text-tools"],
    ["Business Tools", "/business-tools"],
    ["Developer Tools", "/developer-tools"],
    [t("footer.transfer"), "/transfer"],
    [t("footer.allTools"), "/all-tools"],
  ];

  const legalLinks: Array<[string, string]> = [
    [t("footer.about"), "/about"],
    ["FAQ", "/faq"],
    [t("footer.contact"), "/contact"],
    [t("footer.privacy"), "/privacy"],
    [t("footer.terms"), "/terms"],
    ["Disclaimer", "/disclaimer"],
    [t("footer.sitemap"), "/sitemap.xml"],
  ];

  return (
    <footer className="border-t border-border-base bg-bg-base text-text-secondary">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="rounded-[26px] border border-white/80 dark:border-white/12 bg-white/75 dark:bg-bg-surface/90 backdrop-blur-xl tool-card-glass shadow-[var(--elevation-md)] p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col lg:flex-row gap-10 lg:gap-12">
            {/* Brand + language */}
            <div className="lg:w-[270px] shrink-0">
              <Link href="/" className="inline-flex items-center hover:opacity-85 transition-opacity" aria-label="FilesWow.com — Home">
                <BrandLogo size={32} textClassName="text-lg" />
              </Link>
              <p className="mt-3 text-[13px] leading-relaxed text-text-secondary max-w-xs">
                {t("footer.tagline")}
              </p>

              <div className="mt-5">
                <LanguageSwitcher />
              </div>

              <div className="mt-4">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-text-tertiary mb-2">
                  Follow Us
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href="https://www.tiktok.com/@fileswow.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="FilesWow on TikTok"
                    className="glass-sheen inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/80 dark:bg-white/[0.06] border border-border-base text-[12.5px] font-medium text-text-primary hover:border-accent/45 hover:-translate-y-0.5 shadow-[var(--elevation-sm)] transition-all"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.73a8.19 8.19 0 0 0 4.76 1.52V6.8a4.84 4.84 0 0 1-1-.11z" />
                    </svg>
                    <span>TikTok · @fileswow.com</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Link columns */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-8 gap-y-8 flex-1">
              <FooterColumn heading={t("footer.otherTools")} links={POPULAR_TOOLS} />
              <FooterColumn heading="Categories" links={categoryLinks} />
              <FooterColumn
                heading={t("footer.guides")}
                links={[
                  ...BLOG_POSTS.slice(0, 4).map(
                    (p) => [p.shortTitle, `/blog/${p.slug}`] as [string, string],
                  ),
                  [t("footer.allGuides"), "/guides"],
                  [t("footer.blog"), "/blog"],
                ]}
              />
              <FooterColumn heading="Company & Legal" links={legalLinks} />
            </div>
          </div>

          {/* Bottom bar (pr-16 clears floating bottom-right button) */}
          <div className="mt-10 pt-6 border-t border-border-base/80 flex flex-col sm:flex-row items-center justify-between gap-3 sm:pr-14">
            <p className="order-2 sm:order-1 text-[12.5px] text-text-secondary">
              &copy; {year} FilesWow.com — {t("footer.rights")}
            </p>
            <span className="order-1 sm:order-2 inline-flex items-center gap-2 text-[12px] font-medium text-text-secondary px-3.5 py-1.5 rounded-full bg-white/75 dark:bg-white/[0.06] border border-border-base shadow-[var(--elevation-sm)]">
              <span className="w-2 h-2 rounded-full bg-success shadow-[0_0_0_3px_rgba(36,138,61,0.16)] inline-block" aria-hidden="true" />
              {t("footer.systems")}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  heading,
  links,
}: {
  heading: string;
  links: Array<[string, string]>;
}) {
  return (
    <nav aria-label={heading}>
      <h3 className="text-[11.5px] font-semibold uppercase tracking-wider text-text-primary mb-2">
        {heading}
      </h3>
      <span className="accent-bar mb-3.5" aria-hidden="true" />
      <ul className="space-y-2">
        {links.map(([label, href]) => (
          <li key={href}>
            <Link
              href={href}
              className="inline-block text-[13px] font-medium text-text-secondary hover:text-accent-ink hover:translate-x-0.5 transition-all"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
