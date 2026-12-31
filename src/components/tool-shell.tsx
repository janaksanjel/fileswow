"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { ToolDef } from "@/lib/catalog";
import {
  subscribeFavorites,
  getFavoritesSnapshot,
  getEmptyFavoritesSnapshot,
  toggleFavorite,
} from "@/lib/favorites";
import type { ToolGuide } from "@/lib/content";
import { ToolCard } from "./tool-card";
import { ToolIcon } from "./icon";
import { AdSlot } from "./ad-unit";
import { Accordion } from "./ui/accordion";
import { getToolOperationalDetails } from "@/lib/tool-details";
import { ShareButtons } from "./share-buttons";
import { toolUrl } from "@/lib/site";

interface ToolShellProps {
  tool: ToolDef;
  relatedTools?: ToolDef[];
  guide?: ToolGuide | null;
  faq?: { q: string; a: string }[];
  relatedPost?: {
    slug: string;
    title: string;
    description: string;
  } | null;
  relatedGuide?: {
    slug: string;
    title: string;
    description: string;
  } | null;
  children: React.ReactNode;
}

/**
 * Tools that sit near Google's "enabling dishonest behavior" policy line
 * (bypassing protection / rights markings). They're legitimate when used on
 * documents you own — the banner makes the acceptable-use boundary explicit,
 * visible to both users and any policy reviewer.
 */
const RESPONSIBLE_USE_SLUGS = new Set([
  "remove-watermark-pdf",
  "remove-watermark-word",
  "remove-watermark-image",
  "unlock-pdf",
]);

/**
 * The shared template behind every /tools/[slug] page:
 * breadcrumb → header (icon, H1, one-line description, "Processed on your
 * device" indicator) → tool workbench → how-to / guide / FAQ / related
 * tools at a readable ~68ch measure.
 */
export function ToolShell({
  tool,
  relatedTools = [],
  guide = null,
  faq,
  relatedPost,
  relatedGuide,
  children,
}: ToolShellProps) {
  const details = getToolOperationalDetails(tool);
  const tierLabel = tool.tier === 2 ? "WASM" : tool.tier === 3 ? "BETA" : null;
  const favorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getEmptyFavoritesSnapshot
  );
  const favorited = favorites.some((t) => t.slug === tool.slug);

  return (
    <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-4 sm:py-6">
      {/* Unified Liquid Glass Tool Window */}
      <div className="rounded-[26px] border border-border-base bg-bg-surface tool-card-glass shadow-[var(--elevation-lg)] overflow-hidden mb-6 sm:mb-8">
        <div className="px-4 sm:px-6 py-5 sm:py-6 border-b border-border-base tool-card-glow-1 bg-white/55 dark:bg-white/[0.03] backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <span className="w-14 h-14 flex items-center justify-center shrink-0 drop-shadow-[0_6px_14px_rgba(11,94,215,0.16)]">
              <ToolIcon name={tool.slug} size={56} />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.025em] text-text-primary leading-tight">{tool.name}</h1>
                {tierLabel && (
                  <span
                    className={`badge badge-mono ${
                      tool.tier === 2 ? "badge-accent" : ""
                    }`}
                  >
                    {tierLabel}
                  </span>
                )}
              </div>
              <p className="text-[14px] text-text-secondary mt-1">{tool.description}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-text-primary shrink-0">
            <button
              type="button"
              onClick={() => toggleFavorite(tool.slug)}
              aria-pressed={favorited}
              title={favorited ? "Remove from favorites" : "Add to favorites"}
              className={`inline-flex items-center gap-1.5 min-h-9 px-3.5 py-1.5 rounded-full border transition-all cursor-pointer ${
                favorited
                  ? "bg-gradient-to-b from-[#1673ef] to-[#0b5ed7] text-white border-transparent shadow-[0_6px_16px_-4px_rgba(11,94,215,0.45)]"
                  : "bg-white/80 dark:bg-white/[0.07] text-text-primary border-border-base hover:border-border-strong hover:-translate-y-0.5 shadow-[var(--elevation-sm)]"
              }`}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill={favorited ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              <span>{favorited ? "Saved" : "Save"}</span>
            </button>

            <span className="inline-flex items-center gap-1.5 min-h-9 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-white/[0.07] border border-border-base text-text-secondary shadow-[var(--elevation-sm)]">
              <span className="w-2 h-2 rounded-full bg-[var(--success)] shadow-[0_0_0_3px_rgba(36,138,61,0.16)] shrink-0" aria-hidden="true" />
              <span>{tool.slug === "p2p-text" ? "P2P WebRTC" : "On-Device"}</span>
              {tool.slug !== "p2p-text" && tool.slug !== "pdf-create-from-url" && (
                <>
                  <span className="text-text-tertiary" aria-hidden="true">·</span>
                  <span>No Upload</span>
                </>
              )}
            </span>
          </div>
        </div>

        {/* Responsible-use notice for tools that interact with protections/markings */}
        {RESPONSIBLE_USE_SLUGS.has(tool.slug) && (
          <div className="mx-3.5 sm:mx-6 mt-4 sm:mt-5 px-3.5 sm:px-4 py-3 rounded-xl bg-warning/[0.06] border border-warning/25 flex items-start gap-3">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-warning mt-0.5 shrink-0" aria-hidden="true">
              <path d="M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
            </svg>
            <p className="text-[13px] leading-relaxed text-text-secondary">
              <strong className="text-text-primary font-semibold">
                Use only on documents you own or are authorized to modify.
              </strong>{" "}
              Watermarks and password protection often assert legal rights — removing them
              from someone else&apos;s work may infringe copyright. See our{" "}
              <Link
                href="/terms"
                className="font-semibold text-text-primary underline decoration-warning underline-offset-2 hover:opacity-80 transition-opacity"
              >
                Terms of Service
              </Link>
              .
            </p>
          </div>
        )}

        {/* Tool workbench */}
        <div className="relative min-h-[clamp(200px,34dvh,320px)] p-3 sm:p-5">{children}</div>
      </div>

      {/* Share bar — 7 popular social platforms + copy link */}
      <div className="mb-7 sm:mb-9 px-4 sm:px-5 py-3.5 rounded-[20px] border border-border-base bg-bg-surface tool-card-glass shadow-[var(--elevation-sm)]">
        <ShareButtons
          url={toolUrl(tool.slug)}
          title={`${tool.name} — Free Online Tool on FilesWow.com`}
          label={`Share ${tool.name}`}
        />
      </div>

      {/* Tier notice for Tier 3 tools */}
      {tool.tier === 3 && (
        <div className="mb-8 p-4 rounded-xl bg-warning/[0.06] border border-warning/25">
          <div className="flex items-start gap-3">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-warning mt-0.5 shrink-0" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <div>
              <p className="text-[13px] font-semibold text-warning mb-0.5">
                Best-effort conversion
              </p>
              <p className="text-[13px] text-text-secondary leading-relaxed">
                Complex layouts, tables, and tracked changes may shift. This is a
                limitation of all client-side approaches.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* How It Works */}
      {tool.howItWorks.length > 0 && (
        <section className="mb-8 sm:mb-9 p-5 sm:p-7 rounded-[22px] border border-border-base bg-bg-surface tool-card-glass shadow-[var(--elevation-sm)]" aria-labelledby="how-to-heading">
          <div className="mb-5">
            <h2 id="how-to-heading" className="heading-md text-text-primary">
              How to use it
            </h2>
            <span className="accent-bar mt-2" aria-hidden="true" />
          </div>
          <ol className="space-y-3.5 max-w-[74ch]">
            {tool.howItWorks.map((step, i) => (
              <li key={i} className="flex items-start gap-3.5">
                <span className="w-7 h-7 rounded-[10px] bg-accent-subtle border border-accent/20 text-accent-ink font-mono text-[11.5px] font-semibold flex items-center justify-center shrink-0">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="text-[14px] sm:text-[14.5px] text-text-secondary leading-relaxed pt-0.5">{step}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Editorial guide — substantial hand-written content for this tool. */}
      {guide && guide.paragraphs.length > 0 && (
        <section className="mb-8 sm:mb-9 p-5 sm:p-7 rounded-[22px] border border-border-base bg-bg-surface tool-card-glass shadow-[var(--elevation-sm)]" aria-labelledby="guide-heading">
          <div className="mb-4">
            <h2 id="guide-heading" className="heading-md text-text-primary">
              About {tool.name}
            </h2>
            <span className="accent-bar mt-2" aria-hidden="true" />
          </div>
          <div className="space-y-4 max-w-[76ch]">
            {guide.paragraphs.map((paragraph, i) => (
              <p key={i} className="text-[14px] sm:text-[14.5px] leading-relaxed text-text-secondary">
                {paragraph}
              </p>
            ))}
          </div>
        </section>
      )}

      {/* Supported Formats, Use Cases, Limitations & Privacy Handling */}
      <section className="mb-8 sm:mb-9 grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4" aria-label="Tool specifications and handling">
        <div className="glass-sheen p-5 sm:p-6 rounded-[22px] bg-bg-surface border border-border-base tool-card-glass tool-card-glow-1 hover:-translate-y-0.5 transition-[transform,box-shadow,border-color] duration-200">
          <h2 className="text-[15px] font-semibold text-text-primary mb-3">Supported Formats</h2>
          <div className="space-y-2.5 text-[13.5px] text-text-secondary">
            <div>
              <span className="font-semibold text-text-primary">Input: </span>
              <span>{details.inputFormats.join(", ")}</span>
            </div>
            <div>
              <span className="font-semibold text-text-primary">Output: </span>
              <span>{details.outputFormats.join(", ")}</span>
            </div>
          </div>
        </div>

        <div className="glass-sheen p-5 sm:p-6 rounded-[22px] bg-bg-surface border border-border-base tool-card-glass tool-card-glow-2 hover:-translate-y-0.5 transition-[transform,box-shadow,border-color] duration-200">
          <h2 className="text-[15px] font-semibold text-text-primary mb-3">Privacy &amp; File Handling</h2>
          <p className="text-[13.5px] leading-relaxed text-text-secondary">
            {details.privacySummary}
          </p>
        </div>

        <div className="glass-sheen p-5 sm:p-6 rounded-[22px] bg-bg-surface border border-border-base tool-card-glass tool-card-glow-4 hover:-translate-y-0.5 transition-[transform,box-shadow,border-color] duration-200">
          <h2 className="text-[15px] font-semibold text-text-primary mb-3">Practical Use Cases</h2>
          <ul className="space-y-1.5 text-[13.5px] leading-relaxed text-text-secondary list-disc list-inside">
            {details.useCases.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="glass-sheen p-5 sm:p-6 rounded-[22px] bg-bg-surface border border-border-base tool-card-glass tool-card-glow-5 hover:-translate-y-0.5 transition-[transform,box-shadow,border-color] duration-200">
          <h2 className="text-[15px] font-semibold text-text-primary mb-3">Limitations</h2>
          <ul className="space-y-1.5 text-[13.5px] leading-relaxed text-text-secondary list-disc list-inside">
            {details.limitations.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ — content mirrors the FAQPage JSON-LD emitted in page.tsx */}
      {(() => {
        const items = faq ?? tool.faq;
        if (items.length === 0) return null;
        return (
          <section className="mb-8 sm:mb-9" aria-labelledby="faq-heading">
            <h2 id="faq-heading" className="heading-md text-text-primary mb-4">
              FAQ
            </h2>
            <Accordion items={items} defaultOpen={0} />
          </section>
        );
      })()}

      {/* In-depth blog guide / tutorial cross-links */}
      {(relatedPost || relatedGuide) && (
        <section
          className="mb-8 sm:mb-9 grid grid-cols-1 md:grid-cols-2 gap-4"
          aria-labelledby="deep-guide-heading"
        >
          {relatedPost && (
            <div className="glass-sheen rounded-[22px] border border-border-base bg-bg-surface tool-card-glass p-5 sm:p-6 hover:-translate-y-0.5 transition-[transform,box-shadow,border-color] duration-200">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-accent-ink mb-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
                In-Depth Guide &amp; Tutorial
              </div>
              <h3 id="deep-guide-heading" className="text-base sm:text-lg font-bold text-text-primary mb-2">
                <Link href={`/blog/${relatedPost.slug}`} className="hover:text-accent transition-colors">
                  {relatedPost.title}
                </Link>
              </h3>
              <p className="text-[13.5px] leading-relaxed text-text-secondary mb-4">
                {relatedPost.description}
              </p>
              <Link
                href={`/blog/${relatedPost.slug}`}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-accent-ink hover:underline"
              >
                Read the complete step-by-step tutorial →
              </Link>
            </div>
          )}

          {relatedGuide && (
            <div className="glass-sheen rounded-[22px] border border-border-base bg-bg-surface tool-card-glass p-5 sm:p-6 hover:-translate-y-0.5 transition-[transform,box-shadow,border-color] duration-200">
              <div className="text-[11px] font-bold uppercase tracking-wider text-text-tertiary mb-1.5">
                Related Reference Guide
              </div>
              <h3 className="text-base font-bold text-text-primary mb-1.5">
                <Link href={`/guides/${relatedGuide.slug}`} className="hover:text-accent transition-colors">
                  {relatedGuide.title}
                </Link>
              </h3>
              <p className="text-[13px] leading-relaxed text-text-secondary mb-3">
                {relatedGuide.description}
              </p>
              <Link
                href={`/guides/${relatedGuide.slug}`}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-accent-ink hover:underline"
              >
                Read reference guide →
              </Link>
            </div>
          )}
        </section>
      )}

      {/* Ad — between tool content and related tools.
          Renders nothing (no gap) when no ad slot is configured. */}
      <AdSlot slot="tool" label="in-article (tool)" className="mb-9" />

      {/* Related tools */}
      {tool.relatedSlugs.length > 0 && relatedTools.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-[12px] font-semibold uppercase tracking-wider text-text-secondary whitespace-nowrap">
              Continue with
            </h2>
            <div className="flex-1 h-px bg-border-base" aria-hidden="true" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
            {relatedTools.slice(0, 6).map((related) => (
              <ToolCard key={related.slug} tool={related} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
