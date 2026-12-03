"use client";

// Client-side tool search for /search — instant results as you type,
// with the query mirrored into the URL (?q=...) so searches are shareable
// and bookmarkable.

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { searchTools, type SearchResult } from "@/lib/search";
import { ALL_TOOLS } from "@/lib/catalog";
import { ToolIcon } from "@/components/icon";
import { categoryTile } from "@/lib/category-style";

export function SearchClient() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Restore ?q= from the URL on mount (shareable search URLs).
  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("q");
    if (initial) {
      setQuery(initial);
      setResults(searchTools(initial, 12));
    }
  }, []);

  // Live search + URL sync (replaceState so back-button stays sane).
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }
    const timer = window.setTimeout(() => {
      setResults(searchTools(trimmed, 12));
      setSelectedIdx(0);
      const url = new URL(window.location.href);
      url.searchParams.set("q", trimmed);
      window.history.replaceState(null, "", url.toString());
    }, 100);
    return () => window.clearTimeout(timer);
  }, [query]);

  const open = useCallback(
    (result: SearchResult | undefined) => {
      if (!result) return;
      router.push(`/tools/${result.tool.slug}`);
    },
    [router]
  );

  return (
    <div>
      <div className="relative max-w-2xl">
        <div className="flex items-center gap-3 px-4 sm:px-5 h-14 bg-bg-input border-2 border-border-strong rounded-xs shadow-[4px_4px_0px_var(--shadow-color)] transition-all duration-150 focus-within:border-accent">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-text-tertiary shrink-0"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") open(results[selectedIdx]);
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setSelectedIdx((prev) => Math.min(prev + 1, results.length - 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setSelectedIdx((prev) => Math.max(prev - 1, 0));
              }
            }}
            placeholder={`Search ${ALL_TOOLS.length} tools — try “merge pdf” or “word to pdf”`}
            className="flex-1 bg-transparent outline-none body-md text-text-primary placeholder:text-text-tertiary"
            aria-label="Search tools"
            autoComplete="off"
          />
          {query && (
            <button
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
                const url = new URL(window.location.href);
                url.searchParams.delete("q");
                window.history.replaceState(null, "", url.toString());
              }}
              className="text-text-tertiary hover:text-text-primary transition-colors p-1 rounded-md"
              aria-label="Clear search"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      <div ref={resultsRef} className="mt-5">
        {query.trim() && (
          <p className="text-[12.5px] font-medium text-text-tertiary mb-3" aria-live="polite">
            {results.length > 0
              ? `${results.length} tool${results.length === 1 ? "" : "s"} matching “${query.trim()}”`
              : `No tools matching “${query.trim()}” — try fewer words, or browse the A–Z index below.`}
          </p>
        )}
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {results.map((result, i) => (
            <li key={result.tool.slug}>
              <button
                type="button"
                onClick={() => open(result)}
                onMouseEnter={() => setSelectedIdx(i)}
                className={`group w-full text-left flex items-start gap-3.5 p-4 rounded-xs bg-bg-surface border-2 transition-all cursor-pointer ${
                  i === selectedIdx
                    ? "border-accent shadow-[5px_5px_0px_var(--accent)] -translate-x-[1.5px] -translate-y-[1.5px]"
                    : "border-border-strong shadow-[3px_3px_0px_var(--shadow-color)] hover:border-accent hover:-translate-x-[1.5px] hover:-translate-y-[1.5px] hover:shadow-[5px_5px_0px_var(--shadow-color)]"
                }`}
              >
                <span
                  className={`w-12 h-12 rounded-xs border-2 border-border-strong shadow-[2px_2px_0px_var(--shadow-color)] flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${categoryTile(
                    result.tool.category
                  )}`}
                >
                  <ToolIcon name={result.tool.slug} size={26} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[14.5px] font-semibold text-text-primary truncate">
                      {result.tool.name}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded font-mono font-medium uppercase bg-bg-elevated text-text-tertiary border border-border-base shrink-0">
                      {result.tool.category}
                    </span>
                  </div>
                  <p className="text-[12.5px] leading-snug text-text-secondary line-clamp-2">
                    {result.tool.description}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
