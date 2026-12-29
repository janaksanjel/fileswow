"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { ToolDef } from "@/lib/catalog";
import { ToolIcon } from "./icon";
import {
  subscribeFavorites,
  getFavoritesSnapshot,
  getEmptyFavoritesSnapshot,
  toggleFavorite,
} from "@/lib/favorites";

interface ToolCardProps {
  tool: ToolDef;
  index?: number;
}

function pickGlowIndex(slug: string): number {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return h % 8;
}

export function ToolCard({ tool, index = 0 }: ToolCardProps) {
  const tierLabel = tool.tier === 2 ? "WASM" : tool.tier === 3 ? "BETA" : null;
  const favorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getEmptyFavoritesSnapshot
  );
  const favorited = favorites.some((t) => t.slug === tool.slug);
  const glowIdx = pickGlowIndex(tool.slug);

  return (
    <div
      className={`group relative rounded-[22px] bg-bg-surface border border-border-base shadow-[var(--elevation-sm)] tool-card-glow-${glowIdx} hover:border-border-strong hover:-translate-y-0.5 hover:shadow-[var(--elevation-lg)] active:scale-[0.985] transition-[transform,box-shadow,border-color] duration-200 select-none overflow-hidden`}
      style={{ animationDelay: `${Math.min(index, 12) * 15}ms` }}
    >
      <Link href={`/tools/${tool.slug}`} className="flex flex-col h-full p-3.5 pt-4 sm:p-5 sm:pt-6 min-w-0">
        <div className="flex items-center justify-center h-14 sm:h-20 mb-2.5 sm:mb-3 transition-transform duration-200 group-hover:scale-110">
          <ToolIcon name={tool.slug} size={58} className="sm:hidden" />
          <ToolIcon name={tool.slug} size={78} className="hidden sm:block" />
        </div>

        <div className="mt-auto min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <h3 className="text-[13.5px] sm:text-[15.5px] font-semibold tracking-[-0.015em] text-text-primary group-hover:text-accent-ink transition-colors truncate">
              {tool.name}
            </h3>
            {tierLabel && (
              <span className="hidden sm:inline-flex text-[10px] font-semibold uppercase text-text-secondary bg-bg-elevated px-2 py-0.5 rounded-full shrink-0">
                {tierLabel}
              </span>
            )}
          </div>
          <p className="text-[11.5px] sm:text-[12.5px] text-text-secondary leading-snug line-clamp-2 mt-0.5 sm:mt-1">
            {tool.description}
          </p>
        </div>
      </Link>

      {/* Favorite star toggle (localStorage) */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleFavorite(tool.slug);
        }}
        aria-pressed={favorited}
        aria-label={favorited ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
        title={favorited ? "Remove from favorites" : "Add to favorites"}
        className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
          favorited
            ? "bg-accent text-text-on-accent shadow-[var(--elevation-sm)]"
            : "bg-bg-elevated/80 text-text-tertiary hover:bg-bg-hover hover:text-accent-ink opacity-0 group-hover:opacity-100 focus:opacity-100"
        }`}
      >
        <svg
          width="14"
          height="14"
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
      </button>
    </div>
  );
}
