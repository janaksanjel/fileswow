"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ToolCard } from "@/components/tool-card";
import { categoryTile } from "@/lib/category-style";
import { CATEGORY_COUNTS, type ToolDef, type ToolCategory, type SubCategory } from "@/lib/catalog";
import { AdSlot } from "@/components/ad-unit";
import { useReveal } from "@/lib/use-reveal";
import { Accordion } from "@/components/ui/accordion";
import { BLOG_POSTS } from "@/lib/blog";
import {
  subscribeUsage,
  getTopToolsSnapshot,
  getRecentToolsSnapshot,
  getEmptyToolsSnapshot,
  hasPersonalHistorySnapshot,
  POPULAR_DEFAULT_SLUGS,
} from "@/lib/usage";

const CATEGORY_NAMES: Record<ToolCategory, string> = {
  pdf: "PDF",
  word: "Word",
  image: "Image",
  text: "Text",
  business: "Business",
  developer: "Developer",
  templates: "Templates",
  cross: "Cross-Format",
};

/* One quiet glyph per category for the page header */
const CATEGORY_GLYPHS: Record<ToolCategory, React.ReactNode> = {
  pdf: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </>
  ),
  word: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="8" y1="13" x2="16" y2="13" />
      <line x1="8" y1="17" x2="13" y2="17" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="m21 16-5-5-9 9" />
    </>
  ),
  text: (
    <>
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="10" x2="20" y2="10" />
      <line x1="4" y1="14" x2="16" y2="14" />
      <line x1="4" y1="18" x2="12" y2="18" />
    </>
  ),
  business: (
    <>
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
    </>
  ),
  developer: (
    <>
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </>
  ),
  templates: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18" />
      <path d="M9 21V9" />
    </>
  ),
  cross: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
};

interface CategoryEditorial {
  title: string;
  description: string;
  paragraphs: string[];
  faq: { q: string; a: string }[];
}

const CATEGORY_EDITORIAL: Record<ToolCategory, CategoryEditorial> = {
  pdf: {
    title: "About FilesWow Free In-Browser PDF Tools",
    description: "Complete browser-based PDF suite for merging, splitting, converting, annotating, and protecting documents without server uploads.",
    paragraphs: [
      "FilesWow provides a complete suite of professional PDF utilities designed to run directly in your web browser. Powered by modern client-side technologies (WebAssembly and pdf-lib), every PDF operation takes place entirely in your local device memory. Your documents never transit through or get stored on any external server, guaranteeing total privacy for sensitive contracts, personal invoices, and legal filings.",
      "Whether you need to combine multiple PDFs into a single file, compress large scans to meet email attachment limits, convert JPG photos to PDF, or stamp page numbers, FilesWow delivers fast results without daily file quotas, subscription fees, or watermarks.",
      "Because processing happens on your local hardware, you avoid slow upload times when dealing with large document batches. Once loaded, you can even continue working without an active internet connection.",
    ],
    faq: [
      {
        q: "Are FilesWow PDF tools really 100% free?",
        a: "Yes. Every PDF tool on FilesWow is completely free with no hidden fees, no limits on the number of files you can process, and no watermarks added.",
      },
      {
        q: "Are my PDF documents safe when using this site?",
        a: "Yes. Files are never uploaded to any remote server. All parsing, rendering, and modifications happen locally inside your web browser.",
      },
      {
        q: "How do I merge or split PDF files online?",
        a: "Simply navigate to Merge PDF or Split PDF from the list above, select your documents, arrange the pages or files, and download your final document instantly.",
      },
      {
        q: "Can I use these PDF tools on mobile phones?",
        a: "Yes. FilesWow is fully responsive and works on modern mobile browsers including Safari on iOS and Chrome on Android.",
      },
    ],
  },
  word: {
    title: "About FilesWow Word & DOCX Tools",
    description: "In-browser Microsoft Word (DOCX) tools for converting, merging, formatting, and inspecting documents privately.",
    paragraphs: [
      "FilesWow provides high-fidelity Word document processing right in your browser. Convert Word documents to PDF, merge multiple DOCX files, extract text and embedded images, or convert DOCX to clean HTML and Markdown.",
      "Unlike conventional converters that require sending company memos and proprietary reports to third-party cloud servers, FilesWow works with client-side document parsers. Your DOCX structure, text, and styles are analyzed locally without transmitting a single byte over the wire.",
    ],
    faq: [
      {
        q: "Can I convert Word (DOCX) files to PDF without Microsoft Office?",
        a: "Yes. You can convert any DOCX document to a clean PDF directly in your browser without needing Microsoft Office installed.",
      },
      {
        q: "Are my Word documents kept confidential?",
        a: "Yes. Processing runs entirely in your browser. No files are uploaded, saved, or logged anywhere.",
      },
      {
        q: "Does FilesWow support both .doc and .docx?",
        a: "Modern .docx (Office Open XML) is natively supported. For older binary .doc files, we recommend saving them as .docx first for the highest conversion fidelity.",
      },
    ],
  },
  image: {
    title: "About FilesWow Image Tools",
    description: "Fast, private image editor and converter for JPG, PNG, WebP, SVG, and GIFs.",
    paragraphs: [
      "FilesWow image tools let you convert, resize, crop, optimize, and edit photos and graphics without installing photo editing software. Convert JPG to PDF, remove backgrounds, compress photos for the web, or convert between formats (JPG, PNG, WebP, SVG) in seconds.",
      "All pixel manipulation occurs using the browser's Canvas API and WebAssembly image decoders. Your private photographs, personal ID scans, and creative assets never leave your device.",
    ],
    faq: [
      {
        q: "How do I convert JPG images to PDF?",
        a: "Select the JPG to PDF tool, drop your photos into the editor, order them as desired, choose paper size (A4 or Letter), and download your combined PDF.",
      },
      {
        q: "Will compressing images reduce visual quality?",
        a: "FilesWow uses smart optimization algorithms that strip excess metadata and optimize encoding without noticeable loss of image quality.",
      },
      {
        q: "Is background removal free?",
        a: "Yes. Our background remover runs locally and produces transparent PNG cutouts for free without limits.",
      },
    ],
  },
  text: {
    title: "About FilesWow Text Tools",
    description: "Handy developer and writer utilities for formatting, diffing, counting, and transforming text.",
    paragraphs: [
      "FilesWow text tools include line counters, diff comparators, JSON formatters, text cleaners, case converters, and encoding utilities designed for developers, writers, and students. Everything processes in real-time right inside your browser window.",
    ],
    faq: [
      {
        q: "Is my text data stored or shared?",
        a: "No. Any text entered into FilesWow tools stays solely in your browser memory and is never logged or sent to any server.",
      },
      {
        q: "Can I process large code or text files?",
        a: "Yes. Because computations run on your machine, our text tools handle large logs, code snippets, and essays with zero latency.",
      },
    ],
  },
  business: {
    title: "About FilesWow Business Tools",
    description: "Client-side invoice, receipt, quote, QR code, and finance/marketing calculator suite.",
    paragraphs: [
      "FilesWow Business Tools gives freelancers, founders, and teams instant PDF document generators (invoices, receipts, quotes, purchase orders, packing slips, credit notes) alongside profit margin, break-even, ROI, ROAS, salary, VAT, and mortgage calculators — all running locally in your browser.",
      "Because nothing is uploaded to any server, sensitive client billing details, tax numbers, and financial projections stay strictly on your device.",
    ],
    faq: [
      {
        q: "Are generated PDF invoices and receipts watermark-free?",
        a: "Yes. Every PDF invoice, receipt, quote, and purchase order exports cleanly with zero watermarks and zero limits.",
      },
      {
        q: "Is my business or financial data stored on a server?",
        a: "No. All calculations and PDF generation happen directly in your browser.",
      },
    ],
  },
  cross: {
    title: "About FilesWow Cross-Format Tools",
    description: "Convert and transfer documents across different document and image file types.",
    paragraphs: [
      "Our cross-format utilities allow seamless transitions between document types: convert images into PDFs, extract text from documents, or bundle multiple file types into unified archives.",
    ],
    faq: [
      {
        q: "Are cross-format conversions private?",
        a: "Yes. Every conversion runs on your device with no cloud server involvement.",
      },
    ],
  },
  developer: {
    title: "About FilesWow Developer Tools",
    description: "Client-side JSON, YAML, SQL, crypto, regex, CSS, HTTP, IP/CIDR, and Git developer utilities.",
    paragraphs: [
      "FilesWow Developer Tools packs 116+ everyday engineering utilities into a fast, zero-tracking workspace: format and convert JSON, YAML, XML, and SQL; encode or decode Base64, URL, HTML, Hex, and JWT payloads; generate Web Crypto hashes, UUIDs, and PEM key pairs; test regular expressions, calculate CIDR subnets, and compose cURL or fetch requests.",
      "Everything runs locally in your browser memory—no API tokens, JSON payloads, JWT secrets, or config files ever touch a remote server.",
    ],
    faq: [
      {
        q: "Are my tokens, keys, or JSON payloads sent to a server?",
        a: "No. All parsing, formatting, hashing, and Web Crypto key generation execute strictly in your browser.",
      },
      {
        q: "Do I need to install any CLI or extension?",
        a: "No. Every tool works out of the box in any modern desktop or mobile browser.",
      },
    ],
  },
  templates: {
    title: "About FilesWow Printable & Digital Templates",
    description: "Customizable ID cards, marriage & wedding invitations, business cards, certificates, and invoices in your browser.",
    paragraphs: [
      "FilesWow Templates brings together customizable visual card and document generators — including Business ID Card Generator (24+ templates & bulk CSV) and Marriage & Wedding Card Generator (36+ templates & 32+ languages).",
      "Design, preview, and export print-ready 300+ DPI images (PNG, JPG, WebP) and PDFs directly on your device with zero uploads.",
    ],
    faq: [
      {
        q: "Are template exports free and watermark-free?",
        a: "Yes. Every template exports at up to 3x Ultra print resolution with zero watermarks.",
      },
    ],
  },
};

function SubCategorySvg({ subCat }: { subCat: SubCategory }) {
  switch (subCat) {
    case "organize":
    case "batch":
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      );
    case "convert":
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="17 1 21 5 17 9" />
          <path d="M3 11V9a4 4 0 0 1 4-4h14" />
          <polyline points="7 23 3 19 7 15" />
          <path d="M21 13v2a4 4 0 0 1-4 4H3" />
        </svg>
      );
    case "security":
    case "encoding_crypto":
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="11" width="18" height="11" rx="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          <circle cx="12" cy="16" r="1" />
        </svg>
      );
    case "sign":
    case "annotate":
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      );
    case "image":
    case "crop":
    case "filters":
    case "adjust":
    case "effects":
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="8.5" cy="9.5" r="1.5" />
          <path d="m21 16-5-5-9 9" />
        </svg>
      );
    case "finance":
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      );
    case "marketing":
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
          <polyline points="17 6 23 6 23 12" />
        </svg>
      );
    case "json_data":
    case "web_css":
    case "regex_git":
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
    case "http_url":
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      );
    case "analysis":
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      );
    default:
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="13" y2="17" />
        </svg>
      );
  }
}

interface CategoryHubClientProps {
  tools: ToolDef[];
  title: string;
  subtitle: string;
  categories: SubCategory[];
  categoryLabels: Record<SubCategory, string>;
}

export function CategoryHubClient({
  tools,
  title,
  subtitle,
  categories,
  categoryLabels,
}: CategoryHubClientProps) {
  const category: ToolCategory = tools[0]?.category ?? "pdf";
  const tile = categoryTile(category);
  const count = CATEGORY_COUNTS[category];
  const categoryName = CATEGORY_NAMES[category] ?? "Category";
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef);

  const [query, setQuery] = useState("");
  const [activeSub, setActiveSub] = useState<SubCategory | "all">("all");
  const [sortBy, setSortBy] = useState<"recommended" | "popular" | "recent" | "az">("recommended");

  const recentTools = useSyncExternalStore(
    subscribeUsage,
    getRecentToolsSnapshot,
    getEmptyToolsSnapshot
  );

  // Search within this category — flat results replace the grouped sections.
  const q = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (!q) return null;
    return tools.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.slug.includes(q) ||
        categoryLabels[t.subCategory]?.toLowerCase().includes(q)
    );
  }, [q, tools, categoryLabels]);

  const topTools = useSyncExternalStore(
    subscribeUsage,
    getTopToolsSnapshot,
    getEmptyToolsSnapshot
  );
  const hasPersonalHistory = useSyncExternalStore(
    subscribeUsage,
    hasPersonalHistorySnapshot,
    () => false
  );

  const popularTools = useMemo(() => {
    if (!tools || tools.length === 0) return [];

    const toolMap = new Map(tools.map((t) => [t.slug, t]));
    const result: ToolDef[] = [];
    const seen = new Set<string>();

    // 1. Personalized top tools in this category
    for (const t of topTools) {
      if (toolMap.has(t.slug) && !seen.has(t.slug)) {
        seen.add(t.slug);
        result.push(toolMap.get(t.slug)!);
      }
    }

    // 2. Curated popular defaults for this category
    for (const slug of POPULAR_DEFAULT_SLUGS) {
      if (toolMap.has(slug) && !seen.has(slug)) {
        seen.add(slug);
        result.push(toolMap.get(slug)!);
      }
    }

    // 3. Fallback: pad with tier 1 tools of this category
    const targetCount = Math.min(tools.length, 8);
    if (result.length < targetCount) {
      const sorted = [...tools].sort((a, b) => a.tier - b.tier);
      for (const t of sorted) {
        if (!seen.has(t.slug)) {
          seen.add(t.slug);
          result.push(t);
          if (result.length >= targetCount) break;
        }
      }
    }

    return result.slice(0, targetCount);
  }, [tools, topTools]);

  // Sections that actually have tools (drives the sticky filter bar)
  const sections = categories
    .map((subCat) => ({
      subCat,
      label: categoryLabels[subCat],
      tools: tools.filter((t) => t.subCategory === subCat),
    }))
    .filter((s) => s.tools.length > 0);

  const visibleSections =
    activeSub === "all" ? sections : sections.filter((s) => s.subCat === activeSub);

  const scopedTools = useMemo(
    () => (activeSub === "all" ? tools : tools.filter((t) => t.subCategory === activeSub)),
    [activeSub, tools]
  );

  const sortedFlatTools = useMemo(() => {
    if (sortBy === "recommended") return null;
    if (sortBy === "az") {
      return [...scopedTools].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === "recent") {
      const rank = new Map(recentTools.map((t, i) => [t.slug, i]));
      return [...scopedTools].sort((a, b) => {
        const ra = rank.get(a.slug) ?? 9999;
        const rb = rank.get(b.slug) ?? 9999;
        return ra - rb;
      });
    }
    // popular
    const popRank = new Map(POPULAR_DEFAULT_SLUGS.map((s, i) => [s, i]));
    const topRank = new Map(topTools.map((t, i) => [t.slug, i]));
    return [...scopedTools].sort((a, b) => {
      const ta = topRank.get(a.slug) ?? 9999;
      const tb = topRank.get(b.slug) ?? 9999;
      if (ta !== tb) return ta - tb;
      const pa = popRank.get(a.slug) ?? 9999;
      const pb = popRank.get(b.slug) ?? 9999;
      return pa - pb;
    });
  }, [sortBy, scopedTools, recentTools, topTools]);

  return (
    <div ref={rootRef}>
      {/* ─── Page header ─────────────────────────────────────────── */}
      <section className="bg-bg-surface border-b-2 border-border-strong pt-6 sm:pt-8 pb-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs font-medium text-text-tertiary mb-4" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-accent transition-colors">
              Home
            </Link>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="9 18 15 12 9 6" />
            </svg>
            <span className="text-text-secondary">{title}</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
            <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
              <span className={`hidden sm:flex w-13 h-13 rounded-xs border-2 border-border-strong shadow-[3px_3px_0px_var(--shadow-color)] items-center justify-center shrink-0 mt-0.5 ${tile}`}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
                  {CATEGORY_GLYPHS[category]}
                </svg>
              </span>
              <div className="min-w-0">
                <h1 className="text-[clamp(1.85rem,3.6vw,2.5rem)] font-bold tracking-[-0.03em] text-text-primary leading-tight mb-1.5">{title}</h1>
                <p className="text-[14.5px] text-text-secondary max-w-2xl leading-relaxed">{subtitle}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11.5px] font-mono font-bold uppercase">
                  <span className="px-2.5 py-0.5 rounded-xs border-2 border-border-strong bg-bg-warm text-accent-ink">
                    {count} {count === 1 ? "Tool" : "Tools"}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-xs border border-border-strong bg-bg-warm text-text-secondary">
                    100% Browser
                  </span>
                  <span className="px-2.5 py-0.5 rounded-xs border border-border-strong bg-bg-warm text-text-secondary">
                    No Upload · Free
                  </span>
                </div>
              </div>
            </div>

            {/* Unified Category Search */}
            <div className="w-full md:w-72 lg:w-80 shrink-0">
              <label className="sr-only" htmlFor="hub-search">
                Search {title}
              </label>
              <div className="relative">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  id="hub-search"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${count} ${categoryName.toLowerCase()} tools…`}
                  className="input h-10 pl-9 pr-14"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] font-bold uppercase text-accent hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Unified Sticky Filter & Sort Bar ────────────────────── */}
      <nav
        aria-label="Filter and sort tools"
        className="sticky top-16 z-20 bg-bg-warm/95 backdrop-blur border-b-2 border-border-strong"
      >
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2 py-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full sm:flex-wrap pb-0.5 sm:pb-0">
            <button
              type="button"
              onClick={() => setActiveSub("all")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xs border-2 text-[12px] font-mono font-bold uppercase whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                activeSub === "all"
                  ? "bg-text-primary text-bg-surface border-border-strong"
                  : "bg-bg-surface text-text-secondary border-border-strong/40 hover:border-border-strong hover:text-text-primary"
              }`}
            >
              All <span className="opacity-70">{tools.length}</span>
            </button>
            {sections.map((s) => (
              <button
                key={s.subCat}
                type="button"
                onClick={() => setActiveSub(s.subCat)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xs border-2 text-[12px] font-mono font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  activeSub === s.subCat
                    ? "bg-text-primary text-bg-surface border-border-strong"
                    : "bg-bg-surface text-text-secondary border-border-strong/40 hover:border-border-strong hover:text-text-primary"
                }`}
              >
                {s.label}
                <span className="opacity-70">{s.tools.length}</span>
              </button>
            ))}
          </div>

          {results === null && (
            <div className="inline-flex items-center gap-0.5 p-0.5 rounded-xs bg-bg-surface border-2 border-border-strong shrink-0 self-start sm:self-auto max-w-full overflow-x-auto no-scrollbar" role="group" aria-label="Sort tools">
              {(
                [
                  ["recommended", "Recommended"],
                  ["popular", "Popular"],
                  ["recent", "Recent"],
                  ["az", "A–Z"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={sortBy === id}
                  onClick={() => setSortBy(id)}
                  className={`px-2.5 py-1 rounded-xs font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                    sortBy === id
                      ? "bg-text-primary text-bg-surface"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </nav>

      {/* ─── Content ─────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-9">

        {/* Search results replace the grouped sections */}
        {results !== null ? (
          <section aria-label="Search results">
            <div className="flex items-center gap-3 mb-5">
              <h2 className="text-[13px] font-bold uppercase tracking-widest text-text-secondary whitespace-nowrap">
                {results.length} {results.length === 1 ? "match" : "matches"}
              </h2>
              <div className="flex-1 h-px bg-border-base" />
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-[12px] font-semibold text-accent hover:underline underline-offset-2"
              >
                Clear search
              </button>
            </div>
            {results.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {results.map((tool, i) => (
                  <ToolCard key={tool.slug} tool={tool} index={i} />
                ))}
              </div>
            ) : (
              <div className="card p-8 text-center">
                <p className="text-[15px] font-semibold text-text-primary mb-1">
                  No tools match “{query}”
                </p>
                <p className="text-[13px] text-text-secondary">
                  Try a shorter word, or search all {tools.length} tools from the
                  command palette (⌘K).
                </p>
              </div>
            )}
          </section>
        ) : sortedFlatTools !== null ? (
          <section aria-label="Sorted tools" className="mb-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {sortedFlatTools.map((tool, i) => (
                <ToolCard key={tool.slug} tool={tool} index={i} />
              ))}
            </div>
          </section>
        ) : (
          <>
            {/* Big SVG Category Overview Cards */}
            {activeSub === "all" && sections.length > 1 && (
              <section className="mb-10 sm:mb-12" aria-label="Browse sub-categories">
                <div className="flex items-baseline justify-between gap-3 mb-4">
                  <h2 className="heading-md text-text-primary">Browse Categories</h2>
                  <span className="font-mono text-[11.5px] font-bold uppercase text-text-tertiary">
                    {sections.length} Categories
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {sections.map((s) => (
                    <button
                      key={s.subCat}
                      type="button"
                      onClick={() => setActiveSub(s.subCat)}
                      className="group text-left p-5 rounded-xs border-2 border-border-strong bg-bg-surface hover:bg-bg-warm shadow-[3px_3px_0px_var(--shadow-color)] hover:shadow-[5px_5px_0px_var(--shadow-color)] transition-all cursor-pointer flex items-start gap-4"
                    >
                      <span className={`w-14 h-14 rounded-xs border-2 border-border-strong flex items-center justify-center shrink-0 ${tile}`}>
                        <SubCategorySvg subCat={s.subCat} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[16px] font-bold text-text-primary group-hover:text-accent transition-colors truncate">
                            {s.label}
                          </span>
                          <span className="px-2 py-0.5 rounded-xs border border-border-strong bg-bg-warm font-mono text-[11px] font-bold text-text-secondary shrink-0">
                            {s.tools.length}
                          </span>
                        </div>
                        <p className="text-[12.5px] text-text-secondary line-clamp-2 leading-relaxed">
                          {s.tools.slice(0, 3).map((t) => t.name).join(" · ")}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Popular (only shown when viewing All and category has > 6 tools) */}
            {activeSub === "all" && tools.length > 6 && popularTools.length > 0 && (
              <section className="mb-12 sm:mb-14" aria-labelledby="popular-category-tools">
                <div className="flex items-baseline justify-between gap-3 mb-5">
                  <h2
                    id="popular-category-tools"
                    className="heading-md text-text-primary"
                  >
                    {hasPersonalHistory
                      ? `Top ${categoryName} tools for you`
                      : `Popular ${categoryName} tools`}
                  </h2>
                  <span className="text-[12px] font-medium text-text-tertiary tabular-nums">
                    {popularTools.length} {popularTools.length === 1 ? "tool" : "tools"}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {popularTools.map((tool, i) => (
                    <ToolCard key={tool.slug} tool={tool} index={i} />
                  ))}
                </div>
              </section>
            )}

            {/* Ad — top of the listing. Renders nothing when not configured. */}
            <AdSlot slot="category" label="billboard (category top)" className="mb-12 sm:mb-14" />

            {/* Grouped sections — ad after every 2nd section */}
            {visibleSections.map((section, catIdx) => (
              <div key={section.subCat}>
                <section
                  id={`sec-${section.subCat}`}
                  className="mb-12 sm:mb-14 scroll-mt-32"
                  aria-labelledby={`sec-label-${section.subCat}`}
                >
                  <div className="flex items-baseline justify-between gap-3 mb-5">
                    <h2
                      id={`sec-label-${section.subCat}`}
                      className="heading-md text-text-primary"
                    >
                      {section.label}
                    </h2>
                    <span className="text-[12px] font-medium text-text-tertiary tabular-nums">
                      {section.tools.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {section.tools.map((tool, i) => (
                      <ToolCard key={tool.slug} tool={tool} index={i} />
                    ))}
                  </div>
                </section>
                {catIdx > 0 && (catIdx + 1) % 2 === 0 && (
                  <AdSlot slot="category" label="in-feed (category)" className="-mt-4 mb-12 sm:mb-14" />
                )}
              </div>
            ))}

            {/* Category In-Depth Overview & Editorial Guide (E-E-A-T & AdSense quality) */}
            {CATEGORY_EDITORIAL[category] && (
              <section className="mt-16 pt-12 border-t border-border-base max-w-3xl" aria-labelledby="cat-editorial-heading">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-accent mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                  Guide & Overview
                </div>
                <h2 id="cat-editorial-heading" className="heading-lg text-text-primary mb-4">
                  {CATEGORY_EDITORIAL[category].title}
                </h2>
                <div className="space-y-4 body-md text-text-secondary leading-relaxed mb-10">
                  {CATEGORY_EDITORIAL[category].paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                {/* Category FAQ */}
                {CATEGORY_EDITORIAL[category].faq.length > 0 && (
                  <div className="mb-12">
                    <h3 className="heading-md text-text-primary mb-4">
                      Frequently Asked Questions
                    </h3>
                    <Accordion items={CATEGORY_EDITORIAL[category].faq} defaultOpen={0} />
                  </div>
                )}

                {/* Relevant Guides / Blog Posts for this Category */}
                {(() => {
                  const categoryPosts = BLOG_POSTS.filter((p) => p.category === category).slice(0, 3);
                  if (categoryPosts.length === 0) return null;
                  return (
                    <div className="rounded-2xl border border-border-base bg-bg-surface/50 p-6">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-text-secondary mb-4">
                        Step-by-Step {categoryName} Tutorials & Guides
                      </h3>
                      <div className="space-y-3">
                        {categoryPosts.map((post) => (
                          <div key={post.slug} className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4">
                            <Link
                              href={`/blog/${post.slug}`}
                              className="text-[14.5px] font-medium text-text-primary hover:text-accent transition-colors"
                            >
                              {post.title}
                            </Link>
                            <span className="text-xs text-text-tertiary shrink-0">Read guide →</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
