"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export interface GlassSelectOption {
  id: string;
  label: string;
  group?: string;
  description?: string;
}

interface GlassSelectProps {
  id?: string;
  value: string;
  options: GlassSelectOption[];
  onChange: (id: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
}

export function GlassSelect({
  id,
  value,
  options,
  onChange,
  placeholder = "Select an option…",
  searchPlaceholder = "Search…",
}: GlassSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState<string>("All");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected = useMemo(
    () => options.find((o) => o.id === value) ?? options[0],
    [options, value]
  );

  const groups = useMemo(() => {
    const set = new Set<string>();
    options.forEach((o) => {
      if (o.group) set.add(o.group);
    });
    return set.size > 1 ? ["All", ...Array.from(set)] : [];
  }, [options]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return options.filter((o) => {
      if (activeGroup !== "All" && o.group !== activeGroup) return false;
      if (!q) return true;
      return (
        o.label.toLowerCase().includes(q) ||
        (o.description && o.description.toLowerCase().includes(q)) ||
        (o.group && o.group.toLowerCase().includes(q))
      );
    });
  }, [options, activeGroup, query]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => searchRef.current?.focus(), 40);
    const onPointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const groupedRender = useMemo(() => {
    const map = new Map<string, GlassSelectOption[]>();
    for (const item of filtered) {
      const key = item.group || "Options";
      const list = map.get(key) || [];
      list.push(item);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setOpen((prev) => !prev);
          setQuery("");
        }}
        className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-[14px] border text-left transition-all cursor-pointer ${
          open
            ? "border-accent ring-3 ring-accent-subtle bg-white dark:bg-bg-surface"
            : "border-border-strong bg-white/85 dark:bg-bg-surface/90 hover:border-accent/50"
        } shadow-[var(--elevation-sm)]`}
      >
        <div className="min-w-0 flex-1">
          <span className="block text-[13.5px] font-semibold text-text-primary truncate">
            {selected ? selected.label : placeholder}
          </span>
          {selected?.description && (
            <span className="block text-[11px] text-text-tertiary truncate mt-0.5">
              {selected.description}
            </span>
          )}
        </div>
        <span
          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
            open
              ? "bg-accent-subtle text-accent-ink rotate-180"
              : "bg-bg-elevated/80 text-text-tertiary"
          }`}
          aria-hidden="true"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-full mt-2 z-50 rounded-[18px] border border-white/80 dark:border-white/14 bg-white/95 dark:bg-bg-surface/95 backdrop-blur-2xl tool-card-glass shadow-[var(--elevation-xl)] overflow-hidden"
        >
          {/* Search & Group Tabs */}
          <div className="p-2.5 border-b border-border-base/80 space-y-2">
            <div className="relative">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full h-8.5 pl-8.5 pr-3 rounded-[10px] bg-bg-base/80 dark:bg-white/[0.06] border border-border-base text-[12.5px] text-text-primary placeholder:text-text-tertiary outline-none focus:border-accent"
              />
            </div>

            {groups.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {groups.map((grp) => {
                  const active = activeGroup === grp;
                  return (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => setActiveGroup(grp)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? "bg-[#0b5ed7] text-white"
                          : "bg-bg-elevated/80 text-text-secondary hover:text-text-primary"
                      }`}
                    >
                      {grp}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Options List */}
          <div className="max-h-72 overflow-y-auto p-1.5 space-y-2">
            {filtered.length === 0 ? (
              <p className="py-5 text-center text-[12.5px] text-text-tertiary">
                No matches for &ldquo;{query}&rdquo;
              </p>
            ) : (
              groupedRender.map(([groupName, items]) => (
                <div key={groupName}>
                  {groups.length > 0 && (
                    <div className="px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-text-tertiary">
                      {groupName} ({items.length})
                    </div>
                  )}
                  <div className="space-y-0.5">
                    {items.map((opt) => {
                      const isSelected = opt.id === value;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            onChange(opt.id);
                            setOpen(false);
                          }}
                          className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-[11px] text-left transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-accent-subtle text-accent-ink"
                              : "hover:bg-bg-elevated/70 text-text-primary"
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <span className="block text-[12.5px] font-semibold truncate">
                              {opt.label}
                            </span>
                            {opt.description && (
                              <span className="block text-[11px] text-text-tertiary truncate">
                                {opt.description}
                              </span>
                            )}
                          </div>
                          {isSelected && (
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="text-accent-ink shrink-0"
                              aria-hidden="true"
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
