import type { Metadata } from "next";
import Link from "next/link";
import { ALL_TOOLS, type ToolCategory } from "@/lib/catalog";
import { NOINDEX_TOOL_SLUGS } from "@/lib/seo-index";
import { absoluteUrl, categoryUrl, jsonLdProps } from "@/lib/site";
import { ToolIcon } from "@/components/icon";
import { categoryTile } from "@/lib/category-style";

export const metadata: Metadata = {
  title: "All Tools Directory — 500+ Free Browser Tools",
  description:
    "Browse every free PDF, Word, image, text, business, developer, and template tool on FilesWow. 100% browser-based with zero file uploads.",
  alternates: {
    canonical: absoluteUrl("/all-tools"),
  },
};

const CATEGORY_ORDER: { key: ToolCategory; label: string; href: string }[] = [
  { key: "pdf", label: "PDF Tools", href: "/pdf-tools" },
  { key: "word", label: "Word Tools", href: "/word-tools" },
  { key: "image", label: "Image Tools", href: "/image-tools" },
  { key: "text", label: "Text Tools", href: "/text-tools" },
  { key: "business", label: "Business Tools", href: "/business-tools" },
  { key: "developer", label: "Developer Tools", href: "/developer-tools" },
  { key: "templates", label: "Document Templates", href: "/templates" },
  { key: "cross", label: "Cross-Format Tools", href: "/#cross" },
];

export default function AllToolsDirectoryPage() {
  const indexableTools = ALL_TOOLS.filter((t) => !NOINDEX_TOOL_SLUGS.has(t.slug));

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "All FilesWow Tools Directory",
    description: `${indexableTools.length} free browser-based document, image, text, business, and developer tools.`,
    url: absoluteUrl("/all-tools"),
    numberOfItems: indexableTools.length,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "All Tools", item: absoluteUrl("/all-tools") },
    ],
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      <script {...jsonLdProps(collectionJsonLd)} />
      <script {...jsonLdProps(breadcrumbJsonLd)} />

      <header className="space-y-4 border-b border-border-base pb-7">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-bg-elevated text-[11.5px] font-semibold text-text-secondary">
          <span className="w-2 h-2 rounded-full bg-accent inline-block" aria-hidden="true" />
          <span>Complete Directory · {indexableTools.length} Tools</span>
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-[clamp(1.85rem,3.6vw,2.6rem)] font-bold tracking-[-0.03em] text-text-primary leading-tight">
              All {indexableTools.length} Free Browser Tools
            </h1>
            <p className="text-[14.5px] text-text-secondary max-w-2xl mt-1.5 leading-relaxed">
              Every tool on FilesWow runs 100% locally in your browser with zero file uploads, no registration, and no watermarks.
            </p>
          </div>
          <Link href="/search" className="btn-primary !min-h-10 px-5 text-[13px] self-start md:self-auto">
            Search All Tools
          </Link>
        </div>

        {/* Category Quick-Jump Pills */}
        <nav aria-label="Jump to category" className="flex flex-wrap gap-2 pt-1">
          {CATEGORY_ORDER.map((cat) => {
            const count = indexableTools.filter((t) => t.category === cat.key).length;
            if (count === 0) return null;
            return (
              <a
                key={cat.key}
                href={`#cat-${cat.key}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-bg-surface border border-border-base hover:border-accent/40 hover:bg-bg-elevated text-[12.5px] font-semibold text-text-primary shadow-[var(--elevation-sm)] transition-all"
              >
                <span>{cat.label}</span>
                <span className="text-[11px] text-text-tertiary">{count}</span>
              </a>
            );
          })}
        </nav>
      </header>

      <div className="space-y-10">
        {CATEGORY_ORDER.map((cat) => {
          const items = indexableTools.filter((t) => t.category === cat.key);
          if (items.length === 0) return null;
          return (
            <section key={cat.key} id={`cat-${cat.key}`} className="space-y-4 scroll-mt-24">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-xl font-bold tracking-tight text-text-primary">
                    <Link href={cat.href} className="hover:text-accent transition-colors">
                      {cat.label}
                    </Link>
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-bg-elevated text-[11.5px] font-semibold text-text-secondary">
                    {items.length}
                  </span>
                </div>
                <Link
                  href={cat.key === "cross" ? "/" : categoryUrl(cat.key)}
                  className="btn-secondary !min-h-8 px-3.5 py-1 text-[12px]"
                >
                  Open {cat.label} →
                </Link>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {items.map((tool) => (
                  <li key={tool.slug}>
                    <Link
                      href={`/tools/${tool.slug}`}
                      className="group flex items-start gap-3.5 p-3.5 rounded-2xl border border-border-base bg-bg-surface shadow-[var(--elevation-sm)] hover:shadow-[var(--elevation-md)] hover:border-accent/40 hover:-translate-y-0.5 transition-all"
                    >
                      <span
                        className={`w-11 h-11 rounded-xl border border-border-base flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${categoryTile(
                          tool.category
                        )}`}
                      >
                        <ToolIcon name={tool.slug} size={22} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[14px] font-semibold text-text-primary group-hover:text-accent transition-colors truncate">
                          {tool.name}
                        </div>
                        <div className="text-[12px] text-text-secondary line-clamp-2 mt-0.5 leading-snug">
                          {tool.description}
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
