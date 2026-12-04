import { ALL_TOOLS } from "./catalog";

/**
 * Central site configuration — the single source of truth for SEO URLs.
 *
 * IMPORTANT: The site is deployed at www.fileswow.com (see CNAME file at repo
 * root). Every canonical, sitemap entry, and JSON-LD URL MUST use this exact
 * host so Google sees one consistent canonical host. Never hardcode URLs.
 */
export const SITE_URL = "https://www.fileswow.com";

export const SITE_NAME = "FilesWow.com";

// Tool count comes from the catalog — never hardcode it, so copy and
// structured data can't disagree with the real number of tools again.
export const TOOL_COUNT = ALL_TOOLS.length;

export const SITE_DESCRIPTION =
  `${TOOL_COUNT} free PDF, Word, image, text, business, and developer tools. Merge, split, compress, convert, format, and calculate — entirely in your browser. No upload required. 100% private.`;

/** Build an absolute URL from a path starting with "/" */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path === "/" ? "" : path}`;
}

/** URL to a tool page */
export function toolUrl(slug: string): string {
  return absoluteUrl(`/tools/${slug}`);
}

/** URL to a category hub page */
export function categoryUrl(category: string): string {
  if (category === "templates") return absoluteUrl("/templates");
  return absoluteUrl(`/${category}-tools`);
}

/** Shared JSON-LD script component props */
export function jsonLdProps(data: unknown) {
  return {
    type: "application/ld+json" as const,
    dangerouslySetInnerHTML: { __html: JSON.stringify(data) },
  };
}
