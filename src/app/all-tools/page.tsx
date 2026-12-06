import type { Metadata } from "next";
import Link from "next/link";
import { ALL_TOOLS, type ToolCategory } from "@/lib/catalog";
import { NOINDEX_TOOL_SLUGS } from "@/lib/seo-index";
import { absoluteUrl, categoryUrl, jsonLdProps, toolUrl } from "@/lib/site";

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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <script {...jsonLdProps(collectionJsonLd)} />
      <script {...jsonLdProps(breadcrumbJsonLd)} />

      <header className="space-y-3 border-b-2 border-border-strong pb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-text-primary">
          All {indexableTools.length} Free Browser Tools
        </h1>
        <p className="text-sm sm:text-base text-text-secondary max-w-2xl">
          Every tool on FilesWow runs 100% locally in your browser with zero file uploads, no registration, and no watermarks.
        </p>
      </header>

      <div className="space-y-10">
        {CATEGORY_ORDER.map((cat) => {
          const items = indexableTools.filter((t) => t.category === cat.key);
          if (items.length === 0) return null;
          return (
            <section key={cat.key} className="space-y-4">
              <div className="flex items-center justify-between border-b border-border-base pb-2">
                <h2 className="text-xl font-bold text-text-primary">
                  <Link href={cat.href} className="hover:text-accent transition-colors">
                    {cat.label} ({items.length})
                  </Link>
                </h2>
                <Link
                  href={cat.key === "cross" ? "/" : categoryUrl(cat.key)}
                  className="text-xs font-mono font-bold text-accent hover:underline"
                >
                  Open {cat.label} Hub →
                </Link>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
                {items.map((tool) => (
                  <li key={tool.slug}>
                    <Link
                      href={`/tools/${tool.slug}`}
                      className="block p-2.5 rounded-xs border border-border-base bg-bg-surface hover:border-accent transition-colors"
                    >
                      <div className="text-sm font-semibold text-text-primary truncate">{tool.name}</div>
                      <div className="text-xs text-text-tertiary truncate">{tool.description}</div>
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
