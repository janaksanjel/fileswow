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
      className="group relative rounded-xs bg-bg-surface border-2 border-border-strong shadow-[3px_3px_0px_var(--shadow-color)] hover:border-accent hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[6px_6px_0px_var(--shadow-color)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_var(--shadow-color)] transition-all duration-150 select-none"
      style={{ animationDelay: `${Math.min(index, 12) * 15}ms` }}
    >
      <Link href={`/tools/${tool.slug}`} className="flex items-start gap-3.5 p-4 pr-11">
        <span
          className={`w-12 h-12 rounded-xs flex items-center justify-center shrink-0 border-2 border-border-strong shadow-[2px_2px_0px_var(--shadow-color)] transition-transform duration-150 group-hover:scale-105 ${categoryTile(
            tool.category
          )}`}
        >
          <ToolIcon name={tool.slug} size={28} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-[15px] font-bold tracking-tight text-text-primary group-hover:text-accent transition-colors truncate">
              {tool.name}
            </h3>
            {tierLabel && (
              <span className="text-[10px] font-mono font-bold uppercase text-text-primary bg-bg-warm border border-border-strong px-1.5 py-0.5 rounded-xs shrink-0">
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
        className={`absolute top-3 right-3 w-7 h-7 rounded-xs flex items-center justify-center border transition-all cursor-pointer ${
          favorited
            ? "bg-accent text-text-on-accent border-border-strong"
            : "bg-bg-warm/80 text-text-tertiary border-transparent hover:border-border-strong hover:text-accent opacity-80 group-hover:opacity-100"
        }`}
      >
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill={favorited ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="square"
          aria-hidden="true"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      </button>
    </div>
  );
}
