"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ToolCard } from "@/components/tool-card";
import {
  subscribeUsage,
  getRecentToolsSnapshot,
  getEmptyToolsSnapshot,
  clearUsageHistory,
} from "@/lib/usage";

export function RecentClient() {
  const recentTools = useSyncExternalStore(
    subscribeUsage,
    getRecentToolsSnapshot,
    getEmptyToolsSnapshot
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Breadcrumb */}
      <nav
        className="flex items-center gap-2 text-xs font-medium text-text-tertiary mb-4"
        aria-label="Breadcrumb"
      >
        <Link href="/" className="hover:text-accent transition-colors">
          Home
        </Link>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="square"
          aria-hidden="true"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
        <span className="text-text-secondary">Recent</span>
      </nav>

      {/* Header */}
      <header className="pb-6 mb-7 border-b border-border-base flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-3 rounded-full bg-bg-elevated text-[11.5px] font-semibold text-text-secondary">
            <span>Local History · {recentTools.length} {recentTools.length === 1 ? "Tool" : "Tools"}</span>
          </div>
          <h1 className="text-[clamp(1.75rem,3.5vw,2.4rem)] font-bold tracking-[-0.03em] text-text-primary">
            Recently Used Tools
          </h1>
          <p className="text-[14.5px] text-text-secondary mt-1 max-w-xl">
            Tools you have opened recently, stored privately in your browser.
          </p>
        </div>

        {recentTools.length > 0 && (
          <button
            type="button"
            onClick={clearUsageHistory}
            className="btn-secondary !min-h-9 px-3.5 py-1.5 text-[12.5px] self-start sm:self-auto"
          >
            Clear history
          </button>
        )}
      </header>

      {/* Content */}
      {recentTools.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-strong bg-bg-surface p-8 sm:p-12 text-center shadow-[var(--elevation-sm)]">
          <div className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-bg-elevated flex items-center justify-center text-accent">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="square"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <polyline points="12 7 12 12 15 15" />
            </svg>
          </div>
          <h2 className="text-[17px] font-bold text-text-primary mb-1.5">
            No recent tools yet
          </h2>
          <p className="text-[13.5px] text-text-secondary max-w-md mx-auto mb-6">
            Open any tool on FilesWow and it will appear here automatically for quick access.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className="btn-primary">
              Browse All Tools
            </Link>
            <Link href="/pdf-tools" className="btn-secondary">
              Open PDF Tools
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {recentTools.map((tool, i) => (
            <ToolCard key={tool.slug} tool={tool} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
