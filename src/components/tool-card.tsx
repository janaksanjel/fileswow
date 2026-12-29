"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { ToolDef } from "@/lib/catalog";
import { ToolIcon } from "./icon";
import { categoryTile } from "@/lib/category-style";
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

export function ToolCard({ tool, index = 0 }: ToolCardProps) {
  const tierLabel = tool.tier === 2 ? "WASM" : tool.tier === 3 ? "BETA" : null;
  const favorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getEmptyFavoritesSnapshot
  );
  const favorited = favorites.some((t) => t.slug === tool.slug);

  return (
    <div
      className="group relative rounded-2xl bg-bg-surface border border-border-base shadow-[var(--elevation-sm)] hover:border-accent/40 hover:-translate-y-0.5 hover:shadow-[var(--elevation-md)] active:scale-[0.99] transition-[transform,box-shadow,border-color] duration-150 select-none will-change-transform"
      style={{ animationDelay: `${Math.min(index, 12) * 15}ms` }}
    >
      <Link href={`/tools/${tool.slug}`} className="flex items-start gap-3.5 p-4 pr-11">
        <span
          className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border border-border-base transition-transform duration-150 group-hover:scale-105 ${categoryTile(
            tool.category
          )}`}
        >
          <ToolIcon name={tool.slug} size={28} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-[15px] font-semibold tracking-tight text-text-primary group-hover:text-accent transition-colors truncate">
              {tool.name}
            </h3>
            {tierLabel && (
              <span className="text-[10px] font-semibold uppercase text-text-secondary bg-bg-elevated px-2 py-0.5 rounded-full shrink-0">
                {tierLabel}
              </span>
            )}
          </div>
          <p className="text-[12.5px] text-text-secondary leading-snug line-clamp-2 mt-1">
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
        className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
          favorited
            ? "bg-accent text-text-on-accent shadow-[var(--elevation-sm)]"
            : "bg-bg-elevated/80 text-text-tertiary hover:bg-bg-hover hover:text-accent-ink opacity-80 group-hover:opacity-100"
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
