"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ToolCard } from "@/components/tool-card";
import { FilesWowFlowAnimation } from "@/components/fileswow-flow-animation";
import { Accordion } from "@/components/ui/accordion";
import { searchTools } from "@/lib/search";
import { ToolIcon } from "@/components/icon";
import { ALL_TOOLS, CATEGORY_COUNTS, type ToolDef } from "@/lib/catalog";
import {
  POPULAR_DEFAULT_SLUGS,
  subscribeUsage,
  getRecentToolsSnapshot,
  getEmptyToolsSnapshot,
} from "@/lib/usage";
import { useReveal } from "@/lib/use-reveal";
import { AdSlot } from "@/components/ad-unit";
import { useI18n, type MessageKey } from "@/lib/i18n";
import { BLOG_POSTS } from "@/lib/blog";
import {
  subscribeRecentFiles,
  getRecentFilesSnapshot,
  getEmptyRecentFilesSnapshot,
  clearRecentFiles,
} from "@/lib/recent-files";
import {
  subscribeSettings,
  getSettingsSnapshot,
  getEmptySettingsSnapshot,
} from "@/lib/settings";

const PINNED_STORAGE_KEY = "fileswow-pinned-tools";
const MAX_QUICK_TOOLS = 16;

const DEFAULT_QUICK_TOOL_SLUGS = [
  "merge-pdf",
  "split-pdf",
  "compress-pdf",
  "pdf-to-word",
  "text-to-pdf",
  "word-to-pdf",
  "pdf-stamp",
  "excel-to-pdf",
  "edit-pdf",
  "pdf-to-jpg",
  "jpg-to-pdf",
  "sign-pdf",
  "watermark-pdf",
];

const CURATED_POPULAR = new Set(POPULAR_DEFAULT_SLUGS);
const ORDERED_TOOLS: ToolDef[] = [
  ...ALL_TOOLS.filter((t) => CURATED_POPULAR.has(t.slug)),
  ...ALL_TOOLS.filter((t) => !CURATED_POPULAR.has(t.slug)),
];

const TOOL_BY_SLUG = new Map(ALL_TOOLS.map((t) => [t.slug, t]));

type ChipId = "all" | "organize" | "convert" | "edit" | "optimize" | "security" | "image";

const CHIPS: Array<{ id: ChipId; label: string; match: (t: ToolDef) => boolean }> = [
  { id: "all", label: "All", match: () => true },
  { id: "organize", label: "Organize", match: (t) => t.subCategory === "organize" || t.subCategory === "batch" },
  { id: "convert", label: "Convert", match: (t) => t.subCategory === "convert" },
  { id: "edit", label: "Edit", match: (t) => ["edit", "form", "annotate"].includes(t.subCategory) },
  { id: "optimize", label: "Optimize", match: (t) => t.subCategory === "utility" || t.slug.startsWith("compress-") },
  { id: "security", label: "Security", match: (t) => ["security", "sign"].includes(t.subCategory) },
  { id: "image", label: "Image", match: (t) => t.category === "image" },
];

const CHIP_LABEL_KEYS: Record<ChipId, MessageKey> = {
  all: "home.chipAll",
  organize: "home.chipOrganize",
  convert: "home.chipConvert",
  edit: "home.chipEdit",
  optimize: "home.chipOptimize",
  security: "home.chipSecurity",
  image: "home.chipImage",
};

const DEFAULT_VISIBLE = 12;
const MAX_VISIBLE = 48;

export function HomeClient() {
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef);
  const { t } = useI18n();

  return (
    <div ref={rootRef}>
      {/* ─── 0. FilesWow Split Workbench Hero ───────────────────── */}
      <StudioHero />

      {/* ─── 0b. Three-Suite Workflow Bento ────────────────────── */}
      <FilesWowFlowAnimation />

      {/* ─── 1. Quick Tools (User Pinned Only) ─────────────────── */}
      <QuickShortcutsSection />

      {/* ─── 1b. Recent Files (Shown if Remember Recent Files is ON) */}
      <RecentFilesSection />

      {/* ─── 2. Recently Used Tools ──────────────────────────────── */}
      <RecentlyUsedSection />

      {/* ─── 3. Most Useful Tools (Toolbar + Compact Grid) ───────── */}
      <PopularTools />

      {/* Ad — renders nothing when no slot is configured */}
      <AdSlot slot="home" label="leaderboard (home)" className="max-w-6xl mx-auto px-4 sm:px-6 py-6" />

      {/* ─── 3. How It Works & Local Architecture ────────────────── */}
      <section className="border-t border-border-base bg-bg-base" aria-labelledby="architecture-heading">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <h2 id="architecture-heading" className="heading-lg text-text-primary">
              {t("home.privacyTitle")}
            </h2>
            <span className="accent-bar mt-2.5 mb-3.5" aria-hidden="true" />
            <p className="body-md text-text-secondary mb-6 max-w-[52ch]">
              {t("home.privacyIntro")}
            </p>

            <ol className="space-y-3">
              {[
                { num: "01", title: t("home.step1Title"), desc: t("home.step1Desc") },
                { num: "02", title: t("home.step2Title"), desc: t("home.step2Desc") },
                { num: "03", title: t("home.step3Title"), desc: t("home.step3Desc") },
              ].map((step) => (
                <li
                  key={step.num}
                  className="glass-sheen flex items-start gap-3.5 p-4 rounded-[18px] border border-border-base bg-white/75 dark:bg-bg-surface/90 backdrop-blur-md shadow-[var(--elevation-sm)] hover:-translate-y-0.5 transition-all"
                >
                  <span className="w-8 h-8 rounded-[10px] bg-accent-subtle border border-accent/20 text-accent-ink font-mono text-[12px] font-semibold flex items-center justify-center shrink-0">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="text-[14.5px] font-semibold text-text-primary">{step.title}</h3>
                    <p className="text-[13px] text-text-secondary leading-relaxed mt-0.5">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <figure className="rounded-[22px] border border-border-base bg-white/55 dark:bg-white/[0.03] backdrop-blur-md p-5 shadow-[var(--elevation-sm)]">
              <figcaption className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-text-tertiary mb-3.5">
                <span className="w-2 h-2 rounded-full bg-text-tertiary/60" aria-hidden="true" />
                <span>{t("home.otherSites")}</span>
              </figcaption>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <DiagramNode label={t("home.yourFile")} glyph={GLYPH_FILE} />
                <DiagramArrow />
                <DiagramNode label={t("home.theirServer")} glyph={GLYPH_SERVER} tone="muted" />
                <DiagramArrow />
                <DiagramNode label={t("home.result")} glyph={GLYPH_FILE} />
              </div>
              <p className="mt-3.5 text-[13px] text-text-secondary leading-relaxed">
                {t("home.otherCaption")}
              </p>
            </figure>

            <figure className="glass-sheen rounded-[22px] border border-accent/30 bg-white/80 dark:bg-bg-surface/95 backdrop-blur-xl tool-card-glass tool-card-glow-1 p-5 shadow-[var(--elevation-md)]">
              <figcaption className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-accent-ink mb-3.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.18)]" aria-hidden="true" />
                <span>{t("home.filesWow")}</span>
              </figcaption>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <DiagramNode label={t("home.yourFile")} glyph={GLYPH_FILE} />
                <DiagramArrow />
                <DiagramNode label={t("home.thisBrowser")} glyph={GLYPH_BROWSER} tone="accent" />
                <DiagramArrow />
                <DiagramNode label={t("home.result")} glyph={GLYPH_FILE} tone="accent" />
              </div>
              <p className="mt-3.5 text-[13px] text-text-secondary leading-relaxed">
                {t("home.ourCaption")}
                <span className="font-semibold text-accent-ink">{t("home.ourCaptionAccent")}</span>.
              </p>
            </figure>
          </div>
        </div>
      </section>

      {/* ─── 4. Practical Guides & Tutorials (AdSense editorial value) ── */}
      <section className="border-t border-border-base bg-bg-base py-12 sm:py-16" aria-labelledby="guides-heading">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <h2 id="guides-heading" className="heading-lg text-text-primary">
                Practical Guides &amp; Tutorials
              </h2>
              <span className="accent-bar mt-2 mb-2" aria-hidden="true" />
              <p className="text-[14px] text-text-secondary">
                Step-by-step workflows, format comparisons, and document privacy best practices.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[13px] font-semibold">
              <Link href="/guides" className="text-accent-ink hover:underline">
                All guides →
              </Link>
              <Link href="/blog" className="text-text-secondary hover:text-text-primary hover:underline">
                Read blog →
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {BLOG_POSTS.slice(0, 3).map((post, i) => {
              const guideGlow = i === 0 ? "tool-card-glow-1" : i === 1 ? "tool-card-glow-2" : "tool-card-glow-4";
              return (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className={`glass-sheen group rounded-[22px] border border-white/80 dark:border-white/12 bg-white/75 dark:bg-bg-surface/90 backdrop-blur-xl tool-card-glass ${guideGlow} p-5 sm:p-6 hover:border-accent/40 hover:-translate-y-1 shadow-[var(--elevation-sm)] hover:shadow-[var(--elevation-md)] transition-all flex flex-col justify-between`}
              >
                <div>
                  <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.06em] text-accent-ink mb-2">
                    {post.category} Guide
                  </span>
                  <h3 className="text-[15.5px] font-semibold text-text-primary group-hover:text-accent-ink transition-colors leading-snug mb-2">
                    {post.title}
                  </h3>
                  <p className="text-[13px] text-text-secondary leading-relaxed line-clamp-3">
                    {post.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-[12.5px] font-semibold text-accent-ink">
                  Read guide
                  <span aria-hidden="true">→</span>
                </span>
              </Link>
            );
            })}
          </div>
        </div>
      </section>

      {/* ─── 5. FAQ (2-column split) ─────────────────────────────── */}
      <section id="faq" className="border-t border-border-base bg-bg-base" aria-labelledby="faq-heading">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-4">
            <h2 id="faq-heading" className="heading-lg text-text-primary">
              {t("home.faqTitle")}
            </h2>
            <span className="accent-bar mt-2.5 mb-3" aria-hidden="true" />
            <p className="text-[14px] text-text-secondary leading-relaxed">
              Common questions about browser processing, privacy, and supported formats.
            </p>
          </div>
          <div className="lg:col-span-8">
            <Accordion items={FAQ_ITEMS} defaultOpen={null} />
          </div>
        </div>
      </section>
    </div>
  );
}

/* ─── Studio Hero & Instant Tool Finder ───────────────────────── */

const HERO_CATEGORIES = [
  {
    href: "/pdf-tools",
    label: "PDF",
    count: CATEGORY_COUNTS.pdf,
    desc: "Merge, split, compress, sign & convert",
    dotClass: "bg-[var(--cat-pdf)]",
  },
  {
    href: "/word-tools",
    label: "Word",
    count: CATEGORY_COUNTS.word,
    desc: "DOCX to PDF, merge, clean & extract",
    dotClass: "bg-[var(--cat-word)]",
  },
  {
    href: "/image-tools",
    label: "Image",
    count: CATEGORY_COUNTS.image,
    desc: "Resize, crop, remove BG & convert",
    dotClass: "bg-[var(--cat-image)]",
  },
  {
    href: "/text-tools",
    label: "Text",
    count: ALL_TOOLS.filter((t) => t.category === "text" || t.slug.includes("text")).length,
    desc: "Diff, format, OCR & P2P utilities",
    dotClass: "bg-[var(--cat-text)]",
  },
  {
    href: "/business-tools",
    label: "Business",
    count: CATEGORY_COUNTS.business,
    desc: "Invoices, QR codes & finance calculators",
    dotClass: "bg-[var(--cat-business)]",
  },
  {
    href: "/developer-tools",
    label: "Developer",
    count: CATEGORY_COUNTS.developer,
    desc: "JSON, regex, crypto, CSS & HTTP tools",
    dotClass: "bg-[var(--cat-developer)]",
  },
  {
    href: "/templates",
    label: "Templates",
    count: 18,
    desc: "ID cards, certificates, invoices & letters",
    dotClass: "bg-[var(--cat-image)]",
  },
];

function StudioHero() {
  const router = useRouter();
  const [heroQuery, setHeroQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const buildAdMailto = (slotLabel: string) => {
    const subject = `Ad Slot Inquiry: ${slotLabel} - FilesWow`;
    const body = [
      "Hi FilesWow Team,",
      "",
      `I would like to book the ${slotLabel} on FilesWow.com.`,
      "- Brand / Website URL: ",
      "- Duration (weeks): ",
      "- Short Tagline: ",
      "",
      "Please share payment & setup details. Thanks!",
    ].join("\n");
    return `mailto:fileswow.contact@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const [activeIndex, setActiveIndex] = useState(0);

  const liveMatches = useMemo(() => {
    const q = heroQuery.trim();
    return q ? searchTools(q, 6) : [];
  }, [heroQuery]);

  const navigateHero = () => {
    if (liveMatches.length > 0) {
      const target = liveMatches[Math.min(activeIndex, liveMatches.length - 1)] ?? liveMatches[0];
      setFocused(false);
      router.push(`/tools/${target.tool.slug}`);
      return;
    }
    const q = heroQuery.trim();
    setFocused(false);
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateHero();
  };

  return (
    <section className="relative glass-hero-bg py-8 sm:py-11" aria-label="Workspace overview">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
          {/* Left: Frosted Glass Hero Intro + Spotlight Search */}
          <div className="lg:col-span-7">
            <h1 className="text-[clamp(2.2rem,4.5vw,3.35rem)] font-semibold tracking-[-0.035em] leading-[1.06] text-text-primary [text-wrap:balance] mb-3.5">
              Every file tool you need.{" "}
              <span className="text-accent-ink">Private by design.</span>
            </h1>

            <p className="text-[15.5px] font-normal text-text-secondary max-w-[46ch] leading-relaxed mb-5.5">
              PDFs, docs, images, invoices, and dev tools — all in your browser with zero uploads.
            </p>

            {/* Frosted Glass Spotlight Search Capsule */}
            <form onSubmit={handleHeroSubmit} className="relative max-w-xl mb-5">
              <div className="flex items-center h-13 rounded-full bg-white/85 dark:bg-bg-surface backdrop-blur-md border border-border-base shadow-[var(--elevation-md)] focus-within:border-accent focus-within:ring-4 focus-within:ring-accent-subtle transition-all pl-4.5 pr-1.5">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-text-tertiary shrink-0 mr-2.5" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="search"
                  value={heroQuery}
                  onChange={(e) => {
                    setHeroQuery(e.target.value);
                    setActiveIndex(0);
                    setFocused(true);
                  }}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setTimeout(() => setFocused(false), 160)}
                  onKeyDown={(e) => {
                    if (e.nativeEvent.isComposing) return;
                    if (e.key === "ArrowDown" && liveMatches.length > 0) {
                      e.preventDefault();
                      setActiveIndex((i) => (i + 1) % liveMatches.length);
                    } else if (e.key === "ArrowUp" && liveMatches.length > 0) {
                      e.preventDefault();
                      setActiveIndex((i) => (i - 1 + liveMatches.length) % liveMatches.length);
                    } else if (e.key === "Escape") {
                      setFocused(false);
                    } else if (e.key === "Enter") {
                      e.preventDefault();
                      navigateHero();
                    }
                  }}
                  placeholder={`Search ${ALL_TOOLS.length} tools — "Merge PDF", "Invoice", "JWT"…`}
                  aria-label="Find a tool"
                  className="flex-1 bg-transparent text-[14.5px] font-normal text-text-primary placeholder:text-text-tertiary outline-none min-w-0 pr-2"
                />
                <button
                  type="submit"
                  className="h-10 px-5 rounded-full bg-gradient-to-r from-[#0b5ed7] to-[#1565d8] hover:from-[#0a52be] hover:to-[#0b5ed7] text-text-on-accent text-[13.5px] font-semibold shadow-[0_6px_16px_-4px_rgba(11,94,215,0.45)] transition-all active:scale-[0.97] cursor-pointer shrink-0"
                >
                  Search
                </button>
              </div>

              {focused && liveMatches.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 z-20 rounded-[22px] apple-glass border border-border-base shadow-[var(--elevation-xl)] overflow-hidden divide-y divide-border-base">
                  {liveMatches.map(({ tool }, idx) => (
                    <Link
                      key={tool.slug}
                      href={`/tools/${tool.slug}`}
                      className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${
                        idx === activeIndex ? "bg-accent-subtle" : "hover:bg-bg-elevated/60"
                      }`}
                    >
                      <ToolIcon name={tool.slug} size={18} className="shrink-0" />
                      <div className="min-w-0 flex-1">
                        <span className="block text-[13.5px] font-semibold text-text-primary truncate">{tool.name}</span>
                        <span className="block text-[12px] text-text-secondary truncate">{tool.description}</span>
                      </div>
                      <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full bg-bg-elevated text-text-secondary shrink-0">
                        {tool.category}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </form>

            {/* Clean Glass Category Launch Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {HERO_CATEGORIES.map((cat) => (
                <Link
                  key={cat.href}
                  href={cat.href}
                  className="inline-flex items-center gap-2 min-h-9 px-3.5 rounded-full bg-white/82 dark:bg-bg-surface backdrop-blur-md border border-border-base hover:border-border-strong hover:-translate-y-0.5 text-[13px] font-medium text-text-primary shadow-[var(--elevation-sm)] transition-all"
                >
                  <span className={`w-2 h-2 rounded-full ${cat.dotClass}`} aria-hidden="true" />
                  <span>{cat.label}</span>
                  <span className="text-[11.5px] text-text-tertiary tabular-nums">{cat.count}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Right: Apple Liquid Glass Sponsor Widget */}
          <div className="lg:col-span-5">
            <div className="rounded-[26px] border border-white/80 dark:border-white/12 bg-white/75 dark:bg-bg-surface/90 backdrop-blur-2xl tool-card-glass shadow-[var(--elevation-lg)] overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-border-base/80">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.18)]" aria-hidden="true" />
                  <span className="text-[12px] font-semibold tracking-wide uppercase text-text-secondary">
                    Sponsor Slots
                  </span>
                </div>
                <Link href="/contact" className="text-[12px] font-semibold text-accent-ink hover:underline">
                  Advertise ›
                </Link>
              </div>

              <div className="p-4 space-y-2.5">
                {/* Featured Slot */}
                <a
                  href={buildAdMailto("Featured Sponsor ($20/week)")}
                  className="glass-sheen group flex items-center justify-between gap-3 px-4 py-3.5 rounded-[18px] border border-accent/25 bg-accent/[0.06] dark:bg-accent/[0.12] hover:border-accent/50 hover:-translate-y-0.5 shadow-[var(--elevation-sm)] transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-[11px] bg-white/85 dark:bg-white/10 border border-accent/20 text-accent-ink flex items-center justify-center text-[16px] font-medium shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                      +
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[13.5px] font-semibold text-text-primary group-hover:text-accent-ink transition-colors truncate">
                        Featured Brand Slot
                      </span>
                      <span className="block text-[11.5px] text-text-secondary truncate">
                        Prime hero placement · zero tracking
                      </span>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#0b5ed7] text-white text-[11.5px] font-semibold shrink-0 shadow-[0_4px_12px_-2px_rgba(11,94,215,0.45)]">
                    $20/wk
                  </span>
                </a>

                {/* Mid-tier 2 Slots */}
                <div className="grid grid-cols-2 gap-2.5">
                  {["Slot 02", "Slot 03"].map((slot) => (
                    <a
                      key={slot}
                      href={buildAdMailto(`${slot} ($10/week)`)}
                      className="glass-sheen group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-[15px] border border-border-base bg-white/65 dark:bg-white/[0.04] hover:border-accent/45 hover:-translate-y-0.5 shadow-[var(--elevation-sm)] transition-all"
                    >
                      <span className="text-[12.5px] font-medium text-text-primary group-hover:text-accent-ink truncate">
                        + {slot}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-accent-subtle text-[11px] font-semibold text-accent-ink shrink-0">
                        $10/wk
                      </span>
                    </a>
                  ))}
                </div>

                {/* Compact 3 Slots */}
                <div className="grid grid-cols-3 gap-2">
                  {["Slot 04", "Slot 05", "Slot 06"].map((slot) => (
                    <a
                      key={slot}
                      href={buildAdMailto(`${slot} ($5/week)`)}
                      className="group px-2.5 py-2 rounded-[13px] border border-border-base bg-white/55 dark:bg-white/[0.03] hover:border-accent/45 hover:-translate-y-0.5 transition-all text-center shadow-[var(--elevation-sm)]"
                    >
                      <span className="block text-[11.5px] font-medium text-text-secondary group-hover:text-accent-ink truncate">
                        + {slot}
                      </span>
                      <span className="block text-[10.5px] font-semibold text-accent-ink">
                        $5/wk
                      </span>
                    </a>
                  ))}
                </div>
              </div>

              {/* Clean Contact Footer */}
              <a
                href={buildAdMailto("Sponsor Slot Inquiry")}
                className="group flex items-center justify-between gap-3 px-4.5 py-3 border-t border-border-base/80 bg-white/55 dark:bg-white/[0.03] hover:bg-white/80 dark:hover:bg-white/[0.06] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/janaksanjel.jpg"
                    alt="FilesWow Contact"
                    width={36}
                    height={36}
                    className="w-9 h-9 rounded-full object-cover object-top border border-border-base bg-white shrink-0 shadow-xs"
                  />
                  <div className="min-w-0">
                    <span className="block text-[12.5px] font-semibold text-text-primary truncate">
                      Book a sponsor slot
                    </span>
                    <span className="block text-[11.5px] font-medium text-text-secondary truncate">
                      fileswow.contact@gmail.com
                    </span>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-accent-subtle text-[12px] font-semibold text-accent-ink group-hover:bg-[#0b5ed7] group-hover:text-white transition-colors shrink-0">
                  Email →
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const WORKFLOW_SUITES = [
  {
    title: "Document & PDF Desk",
    desc: "Visual PDF Studio, page organizing, compression, e-signing, and DOCX conversions.",
    href: "/pdf-tools",
    cta: `Explore ${CATEGORY_COUNTS.pdf + CATEGORY_COUNTS.word} Document Tools`,
    dot: "bg-[var(--cat-pdf)]",
    slugs: ["pdf-studio", "merge-pdf", "compress-pdf", "pdf-to-word", "sign-pdf", "word-to-pdf"],
  },
  {
    title: "Business & Finance Office",
    desc: "Watermark-free PDF invoices, receipts, contracts, QR codes, and SaaS/finance calculators.",
    href: "/business-tools",
    cta: `Explore ${CATEGORY_COUNTS.business} Business Tools`,
    dot: "bg-[var(--cat-business)]",
    slugs: ["invoice-generator", "receipt-generator", "qr-generator", "profit-margin", "salary-calculator", "business-card-maker"],
  },
  {
    title: "Developer, Image & Text Lab",
    desc: "JSON/SQL formatters, Regex, JWT & Web Crypto, image editing, and Markdown utilities.",
    href: "/developer-tools",
    cta: `Explore ${CATEGORY_COUNTS.developer + CATEGORY_COUNTS.image + CATEGORY_COUNTS.text} Lab Tools`,
    dot: "bg-[var(--cat-developer)]",
    slugs: ["json-formatter", "regex-tester", "jwt-decoder", "compress-image", "background-remove-image", "markdown-editor"],
  },
];

function WorkflowSuitesSection() {
  return (
    <section className="border-b border-border-base bg-bg-base py-10 sm:py-12" aria-label="Workflow suites">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="heading-md text-text-primary">What do you want to work on today?</h2>
            <span className="accent-bar mt-2" aria-hidden="true" />
          </div>
          <Link href="/all-tools" className="text-[13px] font-semibold text-accent hover:underline">
            Browse all {ALL_TOOLS.length} tools →
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {WORKFLOW_SUITES.map((suite) => (
            <div
              key={suite.title}
              className="glass-sheen rounded-[20px] border border-border-base bg-bg-surface tool-card-glass p-5 sm:p-6 hover:-translate-y-1 transition-[transform,box-shadow,border-color] duration-200 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${suite.dot}`} aria-hidden="true" />
                  <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-text-primary">{suite.title}</h3>
                </div>
                <p className="text-[13.5px] text-text-secondary leading-relaxed mb-4">
                  {suite.desc}
                </p>

                <div className="rounded-[14px] border border-border-base bg-bg-base/50 divide-y divide-border-base overflow-hidden">
                  {suite.slugs.map((slug) => {
                    const tool = TOOL_BY_SLUG.get(slug);
                    if (!tool) return null;
                    return (
                      <Link
                        key={slug}
                        href={`/tools/${slug}`}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-bg-elevated/80 transition-colors min-w-0"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <ToolIcon name={tool.slug} size={17} className="shrink-0" />
                          <span className="text-[13.5px] font-medium text-text-primary truncate">{tool.name}</span>
                        </span>
                        <span className="text-text-tertiary text-[15px] shrink-0" aria-hidden="true">›</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <Link
                href={suite.href}
                className="inline-flex items-center justify-center gap-2 min-h-10 px-4 rounded-full bg-accent-subtle hover:bg-[rgba(0,122,255,0.18)] text-[13.5px] font-semibold text-accent-ink transition-colors"
              >
                <span>{suite.cta}</span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Customizable Quick Shortcuts (localStorage + Most Useful) ─── */

function QuickShortcutsSection() {
  const [pinnedSlugs, setPinnedSlugs] = useState<string[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState("");
  const [draggedSlug, setDraggedSlug] = useState<string | null>(null);
  const [dragOverSlug, setDragOverSlug] = useState<string | null>(null);
  const pickerInputRef = useRef<HTMLInputElement>(null);

  // Load saved custom shortcuts from localStorage; seed iLovePDF-style defaults on first visit
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PINNED_STORAGE_KEY);
      if (raw === null) {
        const defaults = DEFAULT_QUICK_TOOL_SLUGS.filter((s) => TOOL_BY_SLUG.has(s)).slice(0, MAX_QUICK_TOOLS);
        queueMicrotask(() => setPinnedSlugs(defaults));
        return;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        queueMicrotask(() =>
          setPinnedSlugs(
            parsed.filter((s) => typeof s === "string" && TOOL_BY_SLUG.has(s)).slice(0, MAX_QUICK_TOOLS)
          )
        );
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Save custom shortcuts to localStorage
  const savePinned = (next: string[]) => {
    setPinnedSlugs(next);
    try {
      window.localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    if (pickerOpen) {
      const timer = setTimeout(() => pickerInputRef.current?.focus(), 80);
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") setPickerOpen(false);
      };
      window.addEventListener("keydown", onKey);
      return () => {
        clearTimeout(timer);
        window.removeEventListener("keydown", onKey);
      };
    }
  }, [pickerOpen]);

  // Only show tools explicitly added/pinned by the user (no auto-injected recents or defaults)
  const displayShortcuts = useMemo(() => {
    const seen = new Set<string>();
    const items: Array<{ tool: ToolDef; badge: "Pinned"; isPinned: boolean }> = [];

    for (const slug of pinnedSlugs) {
      if (seen.has(slug)) continue;
      const tool = TOOL_BY_SLUG.get(slug);
      if (tool) {
        seen.add(slug);
        items.push({ tool, badge: "Pinned", isPinned: true });
      }
    }

    return items.slice(0, MAX_QUICK_TOOLS);
  }, [pinnedSlugs]);

  const togglePin = (slug: string) => {
    if (pinnedSlugs.includes(slug)) {
      savePinned(pinnedSlugs.filter((s) => s !== slug));
    } else if (pinnedSlugs.length < MAX_QUICK_TOOLS && displayShortcuts.length < MAX_QUICK_TOOLS) {
      savePinned([...pinnedSlugs, slug]);
    }
  };

  // Drag-and-drop reorder handler — persists full custom order to localStorage
  const handleDropOnCard = (targetSlug: string) => {
    if (!draggedSlug || draggedSlug === targetSlug) {
      setDraggedSlug(null);
      setDragOverSlug(null);
      return;
    }
    const currentOrder = displayShortcuts.map((d) => d.tool.slug);
    const fromIdx = currentOrder.indexOf(draggedSlug);
    const toIdx = currentOrder.indexOf(targetSlug);
    if (fromIdx === -1 || toIdx === -1) return;

    const reordered = [...currentOrder];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    savePinned(reordered);
    setDraggedSlug(null);
    setDragOverSlug(null);
  };

  const pickerResults = useMemo(() => {
    if (!pickerQuery.trim()) return ORDERED_TOOLS.slice(0, 24);
    return searchTools(pickerQuery, 24).map((r) => r.tool);
  }, [pickerQuery]);

  return (
    <section className="border-b border-border-base bg-bg-base py-8 sm:py-10" aria-label="Quick tools">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-baseline gap-2.5">
              <h2 className="heading-md text-text-primary">Quick Tools</h2>
              <span className="hidden sm:inline text-[12.5px] text-text-tertiary">
                Drag to reorder
              </span>
            </div>
            <span className="accent-bar mt-1.5" aria-hidden="true" />
          </div>

          <div className="flex items-center gap-2">
            {displayShortcuts.length < MAX_QUICK_TOOLS && (
              <button
                type="button"
                onClick={() => {
                  setPickerQuery("");
                  setPickerOpen(true);
                }}
                className="inline-flex items-center gap-1.5 min-h-8 px-3.5 rounded-full text-[12.5px] font-semibold text-accent-ink bg-accent-subtle hover:bg-[#0b5ed7] hover:text-white transition-colors cursor-pointer"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                <span>Add Tool</span>
              </button>
            )}
            {pinnedSlugs.length > 0 && (
              <button
                type="button"
                onClick={() => savePinned([])}
                className="inline-flex items-center gap-1.5 min-h-8 px-3 rounded-full text-[12.5px] font-medium text-text-secondary hover:text-[var(--danger)] hover:bg-bg-elevated transition-colors cursor-pointer"
                title="Clear all pinned quick tools"
              >
                <span>Clear All</span>
              </button>
            )}
          </div>
        </div>

        <div className="rounded-[24px] bg-white/70 dark:bg-bg-surface/90 backdrop-blur-xl border border-white/80 dark:border-white/12 tool-card-glass p-3 sm:p-4 shadow-[var(--elevation-md)]">
          {displayShortcuts.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-[14px] text-text-secondary mb-3">No pinned tools yet.</p>
              <button
                type="button"
                onClick={() => {
                  setPickerQuery("");
                  setPickerOpen(true);
                }}
                className="btn-primary !min-h-9 px-4 text-[13px]"
              >
                Add Your First Tool
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-2.5">
              {displayShortcuts.map(({ tool, isPinned }) => {
                const isOver = dragOverSlug === tool.slug && draggedSlug !== tool.slug;
                return (
                  <div
                    key={tool.slug}
                    draggable
                    onDragStart={(e) => {
                      setDraggedSlug(tool.slug);
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", tool.slug);
                      try {
                        e.dataTransfer.setDragImage(e.currentTarget, 24, 24);
                      } catch {
                        // Ignore in browsers that restrict setDragImage
                      }
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = "move";
                      if (dragOverSlug !== tool.slug) setDragOverSlug(tool.slug);
                    }}
                    onDragLeave={() => {
                      if (dragOverSlug === tool.slug) setDragOverSlug(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleDropOnCard(tool.slug);
                    }}
                    onDragEnd={() => {
                      setDraggedSlug(null);
                      setDragOverSlug(null);
                    }}
                    className={`group relative rounded-[16px] select-none transition-all ${
                      isOver ? "ring-2 ring-accent bg-accent-subtle" : ""
                    } ${draggedSlug === tool.slug ? "opacity-40 scale-[0.97]" : ""}`}
                  >
                    <Link
                      href={`/tools/${tool.slug}`}
                      draggable={false}
                      className="glass-sheen flex items-center gap-2.5 px-2.5 py-2.5 rounded-[16px] border border-border-base/80 bg-white/75 dark:bg-white/[0.04] hover:border-accent/45 hover:bg-white dark:hover:bg-white/[0.08] hover:-translate-y-0.5 shadow-[var(--elevation-sm)] transition-all cursor-grab active:cursor-grabbing select-none"
                    >
                      <span className="w-9 h-9 rounded-[11px] bg-bg-elevated/75 dark:bg-white/[0.06] border border-border-base/60 flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105">
                        <ToolIcon name={tool.slug} size={24} />
                      </span>
                      <span className="min-w-0 flex-1 pr-4">
                        <span className="block text-[13px] font-semibold text-text-primary group-hover:text-accent-ink transition-colors truncate">
                          {tool.name}
                        </span>
                      </span>
                    </Link>

                    {isPinned && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          togglePin(tool.slug);
                        }}
                        title={`Remove ${tool.name} from quick tools`}
                        aria-label={`Remove ${tool.name}`}
                        className="absolute top-1/2 -translate-y-1/2 right-1.5 w-6 h-6 rounded-full flex items-center justify-center text-text-tertiary opacity-0 group-hover:opacity-100 hover:text-[var(--danger)] hover:bg-bg-surface transition-all cursor-pointer"
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Custom Tool Picker Modal */}
      {pickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setPickerOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Add custom quick tools"
            className="relative w-full max-w-lg rounded-[22px] bg-bg-surface border border-border-base shadow-[var(--elevation-xl)] overflow-hidden z-10 animate-fade-in-up"
          >
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-border-base">
              <h2 className="text-[15px] font-semibold text-text-primary">
                Customize Quick Tools
              </h2>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-bg-elevated cursor-pointer"
                aria-label="Close"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="p-3 border-b border-border-base">
              <input
                ref={pickerInputRef}
                type="text"
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                placeholder={`Search ${ALL_TOOLS.length} tools to pin…`}
                className="input h-10 text-[14px]"
              />
            </div>

            <ul className="sidebar-scroll max-h-80 overflow-y-auto divide-y divide-border-base">
              {pickerResults.map((tool) => {
                const pinned = pinnedSlugs.includes(tool.slug);
                const atLimit = displayShortcuts.length >= MAX_QUICK_TOOLS || pinnedSlugs.length >= MAX_QUICK_TOOLS;
                return (
                  <li key={tool.slug}>
                    <button
                      type="button"
                      disabled={!pinned && atLimit}
                      onClick={() => togglePin(tool.slug)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-bg-elevated/60 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <ToolIcon name={tool.slug} size={18} className="shrink-0" />
                      <div className="min-w-0 flex-1">
                        <span className="block text-[13.5px] font-medium text-text-primary truncate">
                          {tool.name}
                        </span>
                        <span className="block text-[11.5px] text-text-tertiary truncate">
                          {tool.description}
                        </span>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-lg text-[11.5px] font-medium shrink-0 ${
                          pinned
                            ? "bg-accent text-text-on-accent"
                            : "bg-bg-elevated text-text-secondary"
                        }`}
                      >
                        {pinned ? "Pinned" : "+ Add"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="px-4 py-3 border-t border-border-base bg-bg-base flex items-center justify-between text-[12px] text-text-secondary">
              <span>Saved locally in your browser</span>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="btn-primary !min-h-8 px-4 py-1 text-[12.5px]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* ─── Recent Files (LocalStorage, respects Settings toggle) ───── */

function formatFileBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function RecentFilesSection() {
  const settings = useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    getEmptySettingsSnapshot
  );
  const recentFiles = useSyncExternalStore(
    subscribeRecentFiles,
    getRecentFilesSnapshot,
    getEmptyRecentFilesSnapshot
  );

  if (!settings.rememberRecentFiles || recentFiles.length === 0) return null;

  return (
    <section className="border-b border-border-base bg-bg-base py-8 sm:py-10" aria-label="Recent files">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-baseline gap-2.5">
              <h2 className="heading-md text-text-primary">Recent Files</h2>
              <span className="text-[12.5px] text-text-tertiary">
                Stored locally in this browser
              </span>
            </div>
            <span className="accent-bar mt-1.5" aria-hidden="true" />
          </div>
          <div className="flex items-center gap-3 text-[12.5px]">
            <button
              type="button"
              onClick={() => clearRecentFiles()}
              className="text-text-secondary hover:text-[var(--danger)] font-medium cursor-pointer"
            >
              Clear
            </button>
            <Link href="/settings" className="text-accent-ink hover:underline font-medium">
              Manage Storage ›
            </Link>
          </div>
        </div>

        <div className="rounded-[24px] bg-white/70 dark:bg-bg-surface/90 backdrop-blur-xl border border-white/80 dark:border-white/12 tool-card-glass p-3 sm:p-4 shadow-[var(--elevation-md)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
            {recentFiles.slice(0, 8).map((file) => (
              <Link
                key={file.id}
                href={
                  file.toolSlug === "transfer"
                    ? `/transfer?recentFileId=${encodeURIComponent(file.id)}`
                    : `/tools/${file.toolSlug}?recentFileId=${encodeURIComponent(file.id)}`
                }
                className="glass-sheen group flex items-center gap-2.5 px-2.5 py-2.5 rounded-[16px] border border-border-base/80 bg-white/75 dark:bg-white/[0.04] hover:border-accent/45 hover:bg-white dark:hover:bg-white/[0.08] hover:-translate-y-0.5 shadow-[var(--elevation-sm)] transition-all min-w-0"
              >
                {file.thumbDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={file.thumbDataUrl}
                    alt=""
                    className="w-9 h-9 rounded-[11px] object-cover border border-border-base shrink-0 bg-white"
                  />
                ) : (
                  <span className="w-9 h-9 rounded-[11px] bg-accent-subtle border border-accent/20 flex items-center justify-center font-mono text-[10.5px] font-semibold uppercase text-accent-ink shrink-0">
                    {file.ext.slice(0, 4)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold text-text-primary group-hover:text-accent-ink transition-colors truncate">
                    {file.name}
                  </span>
                  <span className="block text-[11.5px] text-text-tertiary truncate">
                    {formatFileBytes(file.size)} · {file.toolName}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Recently Used Tools (Separate Section Below Quick Tools) ── */

function RecentlyUsedSection() {
  const recentTools = useSyncExternalStore(
    subscribeUsage,
    getRecentToolsSnapshot,
    getEmptyToolsSnapshot
  );

  if (recentTools.length === 0) return null;

  return (
    <section className="border-b border-border-base bg-bg-base py-8 sm:py-10" aria-label="Recently used tools">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="heading-md text-text-primary">Recently Used</h2>
            <span className="accent-bar mt-1.5" aria-hidden="true" />
          </div>
          <Link href="/recent" className="text-[12.5px] font-semibold text-accent-ink hover:underline">
            View All ›
          </Link>
        </div>

        <div className="rounded-[24px] bg-white/70 dark:bg-bg-surface/90 backdrop-blur-xl border border-white/80 dark:border-white/12 tool-card-glass p-3 sm:p-4 shadow-[var(--elevation-md)]">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-2.5">
            {recentTools.slice(0, 8).map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="glass-sheen group flex items-center gap-2.5 px-2.5 py-2.5 rounded-[16px] border border-border-base/80 bg-white/75 dark:bg-white/[0.04] hover:border-accent/45 hover:bg-white dark:hover:bg-white/[0.08] hover:-translate-y-0.5 shadow-[var(--elevation-sm)] transition-all"
              >
                <span className="w-9 h-9 rounded-[11px] bg-bg-elevated/75 dark:bg-white/[0.06] border border-border-base/60 flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105">
                  <ToolIcon name={tool.slug} size={24} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold text-text-primary group-hover:text-accent-ink transition-colors truncate">
                    {tool.name}
                  </span>
                  <span className="block text-[11.5px] text-text-tertiary capitalize truncate">
                    {tool.category}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function PopularTools() {
  const { t } = useI18n();
  const [chip, setChip] = useState<ChipId>("all");
  const [showAll, setShowAll] = useState(false);

  const matched = useMemo(() => {
    const active = CHIPS.find((c) => c.id === chip) ?? CHIPS[0];
    return ORDERED_TOOLS.filter(active.match);
  }, [chip]);

  const visible = showAll ? matched.slice(0, MAX_VISIBLE) : matched.slice(0, DEFAULT_VISIBLE);

  return (
    <section className="py-10 sm:py-14" aria-labelledby="popular-heading">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-7">
          <div>
            <h2 id="popular-heading" className="heading-lg text-text-primary">
              {t("home.popularTitle")}
            </h2>
            <span className="accent-bar mt-2 mb-2" aria-hidden="true" />
            <p className="text-[13.5px] text-text-secondary">
              {t("home.popularSub").replace("{count}", String(matched.length))}
            </p>
          </div>

          <div className="inline-flex flex-wrap gap-1 p-1 rounded-full bg-white/75 dark:bg-bg-surface/90 backdrop-blur-md border border-border-base shadow-[var(--elevation-sm)] self-start" role="group" aria-label="Filter popular tools">
            {CHIPS.map((c) => {
              const active = chip === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setChip(c.id);
                    setShowAll(false);
                  }}
                  className={`px-3.5 py-1.5 min-h-8 rounded-full text-[12.5px] font-medium transition-all cursor-pointer ${
                    active
                      ? "bg-[#0b5ed7] text-white font-semibold shadow-[0_4px_12px_-2px_rgba(11,94,215,0.45)]"
                      : "text-text-secondary hover:text-text-primary hover:bg-bg-elevated/60"
                  }`}
                >
                  {t(CHIP_LABEL_KEYS[c.id])}
                </button>
              );
            })}
          </div>
        </div>

        <div
          key={chip}
          className="grid gap-2.5 sm:gap-3 grid-cols-2 lg:grid-cols-3 animate-fade-in-up"
        >
          {visible.map((tool, i) => (
            <ToolCard key={tool.slug} tool={tool} index={i} />
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border-base pt-5">
          <p className="text-[13px] text-text-secondary">
            {t("home.showing")
              .replace("{n}", String(visible.length))
              .replace("{m}", String(matched.length))}
          </p>
          <div className="flex items-center gap-4">
            {!showAll && matched.length > DEFAULT_VISIBLE && (
              <button type="button" className="btn-secondary text-[13.5px]" onClick={() => setShowAll(true)}>
                {t("home.showAll").replace("{count}", String(Math.min(matched.length, MAX_VISIBLE)))}
              </button>
            )}
            <Link href="/search" className="text-[13.5px] font-medium text-accent-ink hover:underline underline-offset-2">
              {t("home.browseAllCount").replace("{count}", String(ALL_TOOLS.length))} →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function DiagramNode({ label, glyph, tone = "default" }: { label: string; glyph: React.ReactNode; tone?: "default" | "accent" | "muted" }) {
  const toneClass =
    tone === "accent"
      ? "border-accent/30 bg-accent-subtle text-text-primary"
      : tone === "muted"
        ? "border-dashed border-border-strong text-text-secondary"
        : "border-border-base bg-bg-elevated text-text-primary";
  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[13px] font-medium ${toneClass}`}>
      <span className={tone === "accent" ? "text-accent-ink" : "text-text-tertiary"} aria-hidden="true">
        {glyph}
      </span>
      {label}
    </span>
  );
}

function DiagramArrow({ className = "" }: { className?: string }) {
  return (
    <svg width="24" height="12" viewBox="0 0 30 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 text-text-tertiary ${className}`} aria-hidden="true">
      <line x1="1" y1="6" x2="25" y2="6" />
      <polyline points="20 1.5 25.5 6 20 10.5" />
    </svg>
  );
}

const GLYPH_FILE = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9z" />
    <path d="M13 3v6h6" />
  </svg>
);

const GLYPH_SERVER = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="7" rx="1.5" />
    <rect x="3" y="13" width="18" height="7" rx="1.5" />
    <line x1="7" y1="7.5" x2="7.01" y2="7.5" />
    <line x1="7" y1="16.5" x2="7.01" y2="16.5" />
  </svg>
);

const GLYPH_BROWSER = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <line x1="3" y1="9" x2="21" y2="9" />
    <line x1="6.5" y1="6.5" x2="6.51" y2="6.5" />
  </svg>
);

const FAQ_ITEMS = [
  {
    q: "Are these tools really free?",
    a: "Yes. Every tool on FilesWow is completely free with no usage limits, no watermarks, and no hidden premium tiers.",
  },
  {
    q: "Are my files uploaded to a server?",
    a: "No. All processing happens locally in your browser using JavaScript and WebAssembly. Your files never leave your device.",
  },
  {
    q: "Do I need to create an account?",
    a: "No account or email is required. Open a tool, add your file, and get the result — that's it.",
  },
  {
    q: "What file types are supported?",
    a: `FilesWow covers PDF, Word (DOCX), images (JPG, PNG, WebP, SVG), and plain text formats — ${ALL_TOOLS.length} tools across these categories, all running in your browser.`,
  },
  {
    q: "Is it safe to use with confidential documents?",
    a: "Yes. Because files are processed on your own device and never uploaded, confidential documents stay private — nothing is stored or logged anywhere.",
  },
  {
    q: "Does it work on mobile?",
    a: "Yes. The site works in any modern mobile or desktop browser. Files are processed on your device, so very large files may take longer on older phones.",
  },
];
