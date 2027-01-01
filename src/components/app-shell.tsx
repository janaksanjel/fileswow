"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useTheme } from "@/lib/theme-provider";
import { SearchModal } from "@/components/search-modal";
import { ToolIcon } from "@/components/icon";
import { BrandLogo } from "@/components/brand-logo";
import { Footer } from "@/components/footer";
import { LanguageSwitcher } from "@/components/language-switcher";
import { OnboardingModal, USER_NAME_EVENT, USER_NAME_STORAGE_KEY } from "@/components/onboarding-modal";
import { GlobalAppleToastHost } from "@/components/apple-toast";
import { ALL_TOOLS, type ToolCategory } from "@/lib/catalog";
import {
  subscribeFavorites,
  getFavoritesSnapshot,
  getEmptyFavoritesSnapshot,
} from "@/lib/favorites";
import {
  subscribeUsage,
  getRecentToolsSnapshot,
  getEmptyToolsSnapshot,
} from "@/lib/usage";
import {
  subscribeSettings,
  getSettingsSnapshot,
  getEmptySettingsSnapshot,
  setSidebarCollapsed,
} from "@/lib/settings";

const SIDEBAR_CATEGORIES: Array<{
  category: ToolCategory;
  label: string;
  href: string;
  tools: Array<{ slug: string; name: string }>;
}> = [
  {
    category: "pdf",
    label: "PDF",
    href: "/pdf-tools",
    tools: [
      { slug: "pdf-studio", name: "PDF Studio" },
      { slug: "merge-pdf", name: "Merge PDF" },
      { slug: "split-pdf", name: "Split PDF" },
      { slug: "compress-pdf", name: "Compress PDF" },
      { slug: "pdf-to-word", name: "PDF to Word" },
      { slug: "jpg-to-pdf", name: "JPG to PDF" },
      { slug: "sign-pdf", name: "Sign PDF" },
    ],
  },
  {
    category: "word",
    label: "Word",
    href: "/word-tools",
    tools: [
      { slug: "word-to-pdf", name: "Word to PDF" },
      { slug: "merge-word", name: "Merge Word" },
      { slug: "split-word", name: "Split Word" },
      { slug: "word-to-text", name: "Word to Text" },
      { slug: "word-to-html", name: "Word to HTML" },
      { slug: "protect-word", name: "Protect Word" },
    ],
  },
  {
    category: "image",
    label: "Image",
    href: "/image-tools",
    tools: [
      { slug: "image-studio", name: "Image Studio" },
      { slug: "compress-image", name: "Compress Image" },
      { slug: "background-remove-image", name: "Remove Background" },
      { slug: "resize-image", name: "Resize Image" },
      { slug: "crop-image", name: "Crop Image" },
      { slug: "jpg-to-png", name: "JPG to PNG" },
      { slug: "png-to-jpg", name: "PNG to JPG" },
    ],
  },
  {
    category: "text",
    label: "Text",
    href: "/text-tools",
    tools: [
      { slug: "text-studio", name: "Text Studio" },
      { slug: "unicode-to-preeti", name: "Unicode to Preeti" },
      { slug: "p2p-text", name: "P2P Text & Chat" },
      { slug: "text-to-pdf", name: "Text to PDF" },
      { slug: "side-by-side-diff", name: "Side-by-Side Diff" },
      { slug: "file-info", name: "File Info" },
      { slug: "universal-converter", name: "Universal Converter" },
    ],
  },
  {
    category: "business",
    label: "Business",
    href: "/business-tools",
    tools: [
      { slug: "invoice-generator", name: "Invoice Generator" },
      { slug: "receipt-generator", name: "Receipt Generator" },
      { slug: "qr-generator", name: "QR Code Generator" },
      { slug: "profit-margin", name: "Profit Margin Calculator" },
      { slug: "salary-calculator", name: "Hourly ↔ Annual Salary" },
    ],
  },
  {
    category: "developer",
    label: "Developer",
    href: "/developer-tools",
    tools: [
      { slug: "json-formatter", name: "JSON Formatter" },
      { slug: "regex-tester", name: "Regex Tester" },
      { slug: "jwt-decoder", name: "JWT Decoder" },
      { slug: "base64", name: "Base64 Encoder" },
      { slug: "diff-checker", name: "Diff Checker" },
      { slug: "uuid-generator", name: "UUID Generator" },
    ],
  },
];

const CATEGORY_TOOLS_MAP: Record<string, typeof ALL_TOOLS> = Object.fromEntries(
  SIDEBAR_CATEGORIES.map((menu) => [
    menu.category,
    ALL_TOOLS.filter((t) =>
      menu.category === "text"
        ? t.category === "text" || t.slug.includes("text")
        : menu.category === "business"
          ? t.category === "business" &&
            t.slug !== "id-card-generator" &&
            t.slug !== "marriage-card-generator"
          : t.category === menu.category
    ).sort((a, b) => {
      if (menu.category === "text") {
        if (a.slug === "text-studio") return -1;
        if (b.slug === "text-studio") return 1;
      }
      return 0;
    }),
  ])
);

function CategoryIcon({ category }: { category: ToolCategory }) {
  if (category === "pdf") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
      </svg>
    );
  }
  if (category === "word") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="8" y1="13" x2="16" y2="13" />
        <line x1="8" y1="17" x2="13" y2="17" />
      </svg>
    );
  }
  if (category === "image") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <circle cx="8.5" cy="9.5" r="1.5" />
        <path d="m21 16-5-5-9 9" />
      </svg>
    );
  }
  if (category === "business") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
      </svg>
    );
  }
  if (category === "developer") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      <line x1="5" y1="5" x2="19" y2="5" />
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="9" y1="19" x2="15" y2="19" />
    </svg>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userName, setUserName] = useState<string>("");
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState("");

  const settings = useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    getEmptySettingsSnapshot
  );
  const collapsed = settings.sidebarCollapsed;
  const setCollapsed = (updater: boolean | ((prev: boolean) => boolean)) => {
    const next = typeof updater === "function" ? updater(collapsed) : updater;
    setSidebarCollapsed(next);
  };

  const favoriteTools = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getEmptyFavoritesSnapshot
  );
  const recentTools = useSyncExternalStore(
    subscribeUsage,
    getRecentToolsSnapshot,
    getEmptyToolsSnapshot
  );

  useEffect(() => {
    const syncName = () => {
      try {
        setUserName(window.localStorage.getItem(USER_NAME_STORAGE_KEY) || "");
      } catch {
        // Ignore storage errors
      }
    };
    queueMicrotask(syncName);
    window.addEventListener(USER_NAME_EVENT, syncName);
    window.addEventListener("storage", syncName);
    return () => {
      window.removeEventListener(USER_NAME_EVENT, syncName);
      window.removeEventListener("storage", syncName);
    };
  }, []);

  const saveHeaderName = () => {
    const trimmed = draftName.trim();
    setUserName(trimmed);
    setEditingName(false);
    try {
      if (trimmed) {
        window.localStorage.setItem(USER_NAME_STORAGE_KEY, trimmed);
      } else {
        window.localStorage.removeItem(USER_NAME_STORAGE_KEY);
      }
      window.dispatchEvent(new Event(USER_NAME_EVENT));
    } catch {
      // Ignore storage errors
    }
  };

  // Determine active tool/category so its submenu starts open
  const activeTool = pathname.startsWith("/tools/")
    ? ALL_TOOLS.find((t) => t.slug === pathname.slice("/tools/".length).split("/")[0])
    : undefined;

  const activeCategory: ToolCategory | null = activeTool
    ? activeTool.category
    : pathname.startsWith("/pdf-tools")
      ? "pdf"
      : pathname.startsWith("/word-tools")
        ? "word"
        : pathname.startsWith("/image-tools")
          ? "image"
          : pathname.startsWith("/text-tools")
            ? "text"
            : pathname.startsWith("/business-tools")
              ? "business"
              : pathname.startsWith("/developer-tools")
                ? "developer"
                : pathname.startsWith("/templates")
                  ? "templates"
                  : null;

  // All category menus start collapsed; only the single clicked category opens.
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  // Track which sidebar menu was clicked so shared tools only highlight the menu used to open them.
  const [selectedMenu, setSelectedMenu] = useState<string | null>(null);

  // Close mobile drawer on route change
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMobileOpen(false);
  }

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const toggleCategory = (cat: string) => {
    if (collapsed) {
      setCollapsed(false);
      setOpenCategory(cat);
      return;
    }
    setOpenCategory((prev) => (prev === cat ? null : cat));
  };

  const sidebarContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full">
      {/* Brand Bar */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-border-base shrink-0">
        <Link
          href="/"
          className="flex items-center gap-2 min-w-0 hover:opacity-85 transition-opacity"
          aria-label="FilesWow — Home"
        >
          {collapsed && !isMobile ? (
            <BrandLogo size={36} iconOnly />
          ) : (
            <BrandLogo size={36} textClassName="text-xl" />
          )}
        </Link>
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-bg-elevated transition-colors"
            aria-label="Close navigation"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>

      {/* Mobile user greeting & inline name editor */}
      {isMobile && (
        <div className="px-4 py-2.5 border-b border-border-base bg-bg-warm flex items-center justify-between gap-2 shrink-0">
          {editingName ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveHeaderName();
              }}
              className="flex items-center gap-1.5 w-full"
            >
              <input
                type="text"
                maxLength={32}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Your name"
                autoFocus
                aria-label="Edit your name"
                className="input h-8 text-[12.5px] flex-1"
              />
              <button
                type="submit"
                className="btn-primary h-8 px-2.5 text-[12px] shrink-0"
              >
                Save
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setDraftName(userName);
                setEditingName(true);
              }}
              className="w-full flex items-center justify-between text-[13px] font-semibold text-text-primary hover:text-accent transition-colors cursor-pointer"
            >
              <span className="truncate">
                {userName ? `Hi, ${userName}` : "Add your name"}
              </span>
              <span className="text-[11px] font-medium text-text-tertiary">Edit</span>
            </button>
          )}
        </div>
      )}

      {/* Scrollable Menu + Sub-menus */}
      <nav className="sidebar-scroll flex-1 overflow-y-auto px-2.5 py-2 space-y-2.5" aria-label="Workspace navigation">
        {/* Core Workspace */}
        <div className="space-y-0.5">
          {(!collapsed || isMobile) && (
            <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-text-tertiary">
              Workspace
            </p>
          )}
          <SidebarLink
            href="/"
            label="Home"
            active={pathname === "/"}
            collapsed={collapsed && !isMobile}
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
              </svg>
            }
          />
          <SidebarLink
            href="/favorites"
            label="Favorites"
            count={favoriteTools.length}
            active={pathname.startsWith("/favorites")}
            collapsed={collapsed && !isMobile}
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill={favoriteTools.length > 0 ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            }
          />
          <SidebarLink
            href="/recent"
            label="Recent"
            count={recentTools.length}
            active={pathname.startsWith("/recent")}
            collapsed={collapsed && !isMobile}
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <polyline points="12 7 12 12 15 15" />
              </svg>
            }
          />
          <SidebarLink
            href="/transfer"
            label="Transfer"
            active={pathname.startsWith("/transfer")}
            collapsed={collapsed && !isMobile}
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="17 1 21 5 17 9" />
                <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                <polyline points="7 23 3 19 7 15" />
                <path d="M21 13v2a4 4 0 0 1-4 4H3" />
              </svg>
            }
          />
        </div>

        {/* Tools Menu & Sub-menus */}
        <div className="space-y-0.5">
          {(!collapsed || isMobile) && (
            <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-text-tertiary">
              Tools
            </p>
          )}

          {SIDEBAR_CATEGORIES.map((menu) => {
            const isOpen = openCategory === menu.category;
            const isCatActive =
              selectedMenu === "templates" && activeTool
                ? false
                : activeCategory === menu.category;
            const catTools = CATEGORY_TOOLS_MAP[menu.category] ?? [];

            return (
              <div key={menu.category}>
                <div
                  className={`w-full flex items-center rounded-[11px] text-[13.5px] border transition-all duration-150 ${
                    isCatActive
                      ? "bg-gradient-to-r from-[#0b5ed7]/12 to-[#38bdf8]/10 border-[#0b5ed7]/20 dark:from-[#0a84ff]/20 dark:to-[#5e5ce6]/14 dark:border-[#3f9eff]/28 text-accent-ink font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]"
                      : "border-transparent text-text-secondary font-medium hover:text-text-primary hover:bg-white/65 dark:hover:bg-white/[0.06] hover:border-white/70 dark:hover:border-white/[0.08]"
                  } ${collapsed && !isMobile ? "justify-center" : ""}`}
                >
                  <Link
                    href={menu.href}
                    onClick={() => setSelectedMenu(menu.category)}
                    title={collapsed && !isMobile ? `${menu.label} (${catTools.length})` : `Open ${menu.label} tools`}
                    className={`flex items-center gap-2.5 px-2 py-1 min-w-0 ${
                      collapsed && !isMobile ? "justify-center w-full" : "flex-1"
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-[9px] flex items-center justify-center shrink-0 transition-all ${
                        isCatActive
                          ? "bg-gradient-to-b from-[#1673ef] to-[#0b5ed7] text-white shadow-[0_3px_10px_-2px_rgba(11,94,215,0.45),inset_0_1px_0_rgba(255,255,255,0.3)]"
                          : "bg-white/80 dark:bg-white/[0.07] border border-border-base shadow-[0_1px_2px_rgba(15,45,90,0.05)]"
                      }`}
                      style={isCatActive ? undefined : { color: `var(--cat-${menu.category})` }}
                    >
                      <CategoryIcon category={menu.category} />
                    </span>
                    {(!collapsed || isMobile) && (
                      <span className="truncate">{menu.label}</span>
                    )}
                  </Link>
                  {(!collapsed || isMobile) && (
                    <button
                      type="button"
                      onClick={() => toggleCategory(menu.category)}
                      aria-expanded={isOpen}
                      aria-label={`Toggle ${menu.label} tools submenu`}
                      className="flex items-center gap-1.5 px-2 py-1.5 cursor-pointer shrink-0 hover:opacity-80"
                    >
                      <span className="px-1.5 py-0.5 rounded-full bg-white/70 dark:bg-white/[0.07] border border-border-base/80 font-mono text-[10.5px] font-semibold text-text-tertiary tabular-nums leading-none">
                        {catTools.length}
                      </span>
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={`text-text-tertiary transition-transform duration-150 ${isOpen ? "rotate-90" : ""}`}
                        aria-hidden="true"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  )}
                </div>

                {/* Scrollable list of ALL tools in this category */}
                {isOpen && (!collapsed || isMobile) && (
                  <div className="mt-1 ml-3 pl-3 border-l border-border-base py-1">
                    <div className="sidebar-scroll max-h-64 overflow-y-auto space-y-0.5 pr-1">
                      {catTools.map((tool) => {
                        const href = `/tools/${tool.slug}`;
                        const active = pathname === href;
                        return (
                          <Link
                            key={tool.slug}
                            href={href}
                            onClick={() => setSelectedMenu(menu.category)}
                            className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-[12.5px] transition-colors ${
                              active
                                ? "bg-bg-elevated text-text-primary font-semibold"
                                : "text-text-secondary hover:text-text-primary hover:bg-bg-elevated/60"
                            }`}
                          >
                            <ToolIcon name={tool.slug} size={22} className="shrink-0" />
                            <span className="truncate">{tool.name}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Templates Menu */}
          {(() => {
            const isOpen = openCategory === "templates";
            const TEMPLATE_SLUGS = new Set([
              "id-card-generator",
              "marriage-card-generator",
              "email-templates",
              "company-letterhead",
              "experience-letter",
              "salary-slip-generator",
              "resume-builder",
              "resignation-letter",
              "cover-letter",
              "restaurant-menu-maker",
              "promotional-poster-maker",
              "business-card-maker",
              "certificate-of-completion",
              "certificates-awards",
              "visitor-pass-badge",
              "shipping-label-maker",
              "invoice-generator",
              "receipt-generator",
            ]);
            const templateTools = [
              ...ALL_TOOLS.filter(
                (t) =>
                  t.slug === "id-card-generator" ||
                  t.slug === "marriage-card-generator" ||
                  t.slug === "certificates-awards" ||
                  t.slug === "email-templates"
              ),
              ...ALL_TOOLS.filter(
                (t) =>
                  TEMPLATE_SLUGS.has(t.slug) &&
                  t.slug !== "id-card-generator" &&
                  t.slug !== "marriage-card-generator" &&
                  t.slug !== "certificates-awards" &&
                  t.slug !== "email-templates"
              ),
            ];
            const isTemplatesActive =
              pathname.startsWith("/templates") ||
              activeCategory === "templates" ||
              (selectedMenu === "templates" &&
                templateTools.some((t) => pathname === `/tools/${t.slug}`));

            return (
              <div>
                <div
                  className={`w-full flex items-center rounded-[11px] text-[13.5px] border transition-all duration-150 ${
                    isTemplatesActive
                      ? "bg-gradient-to-r from-[#0b5ed7]/12 to-[#38bdf8]/10 border-[#0b5ed7]/20 dark:from-[#0a84ff]/20 dark:to-[#5e5ce6]/14 dark:border-[#3f9eff]/28 text-accent-ink font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]"
                      : "border-transparent text-text-secondary font-medium hover:text-text-primary hover:bg-white/65 dark:hover:bg-white/[0.06] hover:border-white/70 dark:hover:border-white/[0.08]"
                  } ${collapsed && !isMobile ? "justify-center" : ""}`}
                >
                  <Link
                    href="/templates"
                    onClick={() => setSelectedMenu("templates")}
                    title={collapsed && !isMobile ? `Templates (${templateTools.length})` : "Open Templates"}
                    className={`flex items-center gap-2.5 px-2 py-1 min-w-0 ${
                      collapsed && !isMobile ? "justify-center w-full" : "flex-1"
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-[9px] flex items-center justify-center shrink-0 transition-all ${
                        isTemplatesActive
                          ? "bg-gradient-to-b from-[#1673ef] to-[#0b5ed7] text-white shadow-[0_3px_10px_-2px_rgba(11,94,215,0.45),inset_0_1px_0_rgba(255,255,255,0.3)]"
                          : "bg-white/80 dark:bg-white/[0.07] border border-border-base shadow-[0_1px_2px_rgba(15,45,90,0.05)]"
                      }`}
                      style={isTemplatesActive ? undefined : { color: "var(--cat-image)" }}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                        <path d="M3 9h18" />
                        <path d="M9 21V9" />
                      </svg>
                    </span>
                    {(!collapsed || isMobile) && (
                      <span className="truncate">Templates</span>
                    )}
                  </Link>
                  {(!collapsed || isMobile) && (
                    <button
                      type="button"
                      onClick={() => toggleCategory("templates")}
                      aria-expanded={isOpen}
                      aria-label="Toggle Templates tools submenu"
                      className="flex items-center gap-1.5 px-2 py-1.5 cursor-pointer shrink-0 hover:opacity-80"
                    >
                      <span className="px-1.5 py-0.5 rounded-full bg-white/70 dark:bg-white/[0.07] border border-border-base/80 font-mono text-[10.5px] font-semibold text-text-tertiary tabular-nums leading-none">
                        {templateTools.length}
                      </span>
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={`text-text-tertiary transition-transform duration-150 ${isOpen ? "rotate-90" : ""}`}
                        aria-hidden="true"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  )}
                </div>

                {isOpen && (!collapsed || isMobile) && (
                  <div className="mt-1 ml-3 pl-3 border-l border-border-base py-1">
                    <div className="sidebar-scroll max-h-64 overflow-y-auto space-y-0.5 pr-1">
                      {templateTools.map((tool) => {
                        const href = `/tools/${tool.slug}`;
                        const active = pathname === href;
                        return (
                          <Link
                            key={tool.slug}
                            href={href}
                            onClick={() => setSelectedMenu("templates")}
                            className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-[12.5px] transition-colors ${
                              active
                                ? "bg-bg-elevated text-text-primary font-semibold"
                                : "text-text-secondary hover:text-text-primary hover:bg-bg-elevated/60"
                            }`}
                          >
                            <ToolIcon name={tool.slug} size={22} className="shrink-0" />
                            <span className="truncate">{tool.name}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </nav>

      {/* Sidebar Bottom — Profile + Settings */}
      <div className="p-2.5 border-t border-border-base shrink-0">
        {collapsed && !isMobile ? (
          <Link
            href="/settings"
            title="Profile & Settings"
            aria-label="Profile & Settings"
            className={`w-full h-11 rounded-[10px] flex items-center justify-center transition-colors ${
              pathname.startsWith("/settings")
                ? "bg-bg-elevated text-accent-ink"
                : "text-text-secondary hover:text-text-primary hover:bg-bg-elevated/70"
            }`}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </Link>
        ) : (
          <Link
            href="/settings"
            className={`flex items-center justify-between gap-2.5 px-2.5 py-2 min-h-11 rounded-[12px] transition-colors ${
              pathname.startsWith("/settings")
                ? "bg-bg-elevated text-accent-ink"
                : "text-text-primary hover:bg-bg-elevated/70"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-full bg-accent text-text-on-accent flex items-center justify-center text-[13px] font-semibold shrink-0">
                {userName.trim() ? userName.trim().charAt(0).toUpperCase() : "G"}
              </span>
              <div className="min-w-0">
                <span className="block text-[13px] font-semibold truncate">
                  {userName.trim() || "Guest"}
                </span>
                <span className="block text-[11px] text-text-secondary truncate">
                  Settings
                </span>
              </div>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-text-secondary" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <>
      <GlobalAppleToastHost />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />

      <div className="min-h-screen flex bg-bg-base overflow-x-clip">
        {/* Desktop Persistent Collapsible Sidebar (macOS Liquid Glass) */}
        <aside
          className={`hidden lg:block shrink-0 border-r border-border-base apple-glass sticky top-0 h-screen transition-[width] duration-200 ${
            collapsed ? "w-[68px]" : "w-[252px]"
          }`}
        >
          {sidebarContent(false)}
        </aside>

        {/* Mobile Slide-Over Sidebar Drawer */}
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-black/40 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <aside
              className="drawer-panel relative w-72 max-w-[85vw] h-full apple-glass border-r border-border-base shadow-[var(--elevation-xl)] z-10"
              role="dialog"
              aria-modal="true"
              aria-label="Tools menu"
            >
              {sidebarContent(true)}
            </aside>
          </div>
        )}

        {/* Right Workspace Column: Top Bar + Main + Footer */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Bar (Seamless Apple Liquid Glass) */}
          <header className="sticky top-0 z-30 h-14 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3 apple-glass border-b border-border-base transition-colors duration-200">
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
              {/* Mobile drawer button */}
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden w-9 h-9 -ml-1 rounded-lg flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-bg-elevated transition-colors shrink-0"
                aria-label="Open menu"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </svg>
              </button>

              {/* Desktop sidebar collapse toggle */}
              <button
                type="button"
                onClick={() => setCollapsed((v) => !v)}
                className="hidden lg:inline-flex w-9 h-9 -ml-1 rounded-lg items-center justify-center text-text-secondary hover:text-text-primary hover:bg-bg-elevated transition-colors cursor-pointer"
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </svg>
              </button>

              {/* Mobile logo */}
              <Link href="/" className="lg:hidden flex items-center shrink-0" aria-label="FilesWow — Home">
                <BrandLogo size={32} textClassName="text-lg" />
              </Link>

              {/* Editable user name beside hamburger toggle (desktop/tablet; mobile drawer shows it cleanly on small screens) */}
              {editingName ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveHeaderName();
                  }}
                  className="hidden sm:flex items-center gap-1"
                >
                  <input
                    type="text"
                    maxLength={32}
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") setEditingName(false);
                    }}
                    placeholder="Your name"
                    autoFocus
                    aria-label="Edit your name"
                    className="h-8 w-28 sm:w-36 px-2.5 rounded-lg bg-bg-input text-text-primary placeholder:text-text-tertiary border border-border-strong text-[12.5px] font-medium focus:outline-none focus:border-accent"
                  />
                  <button
                    type="submit"
                    aria-label="Save name"
                    className="w-7 h-7 rounded-lg bg-accent hover:bg-accent-hover text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingName(false)}
                    aria-label="Cancel editing name"
                    className="w-7 h-7 rounded-lg hover:bg-bg-elevated text-text-tertiary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(userName);
                    setEditingName(true);
                  }}
                  title={userName ? "Click to edit your name" : "Add your name"}
                  className="hidden sm:inline-flex group items-center gap-0 hover:gap-1.5 h-8 px-3 rounded-full bg-bg-elevated/80 hover:bg-bg-elevated border border-border-base text-[12.5px] font-medium text-text-primary transition-all cursor-pointer max-w-[180px]"
                >
                  <span className="truncate">
                    {userName ? `Hi, ${userName}` : "Add name"}
                  </span>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-0 opacity-0 group-hover:w-[11px] group-hover:opacity-75 transition-all duration-150 shrink-0 overflow-hidden text-text-secondary" aria-hidden="true">
                    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                  </svg>
                </button>
              )}
            </div>

            {/* Top Bar Right: Search + Trust Links + Language + Theme */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex items-center justify-center sm:justify-start gap-2 h-9 w-9 sm:w-64 px-0 sm:px-3.5 text-[13px] font-medium text-text-secondary bg-bg-elevated hover:bg-bg-hover rounded-full border border-border-base transition-all cursor-pointer"
                aria-label="Search tools (Ctrl+K)"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-text-tertiary shrink-0" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <span className="hidden sm:inline flex-1 text-left">Search tools…</span>
                <kbd className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-sans font-semibold bg-bg-surface text-text-secondary border border-border-base shadow-[var(--elevation-sm)]">
                  ⌘K
                </kbd>
              </button>

              <LanguageSwitcher direction="down" compact />

              <button
                type="button"
                onClick={(e) => toggle({ x: e.clientX, y: e.clientY })}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-bg-elevated border border-transparent hover:border-border-base transition-colors cursor-pointer"
                aria-label={`Toggle theme (currently ${theme})`}
                title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              >
                {theme === "dark" ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="5" />
                    <line x1="12" y1="1" x2="12" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="23" />
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                    <line x1="1" y1="12" x2="3" y2="12" />
                    <line x1="21" y1="12" x2="23" y2="12" />
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                )}
              </button>
            </div>
          </header>

          {/* Main Content Area */}
          <main className="flex-1 min-w-0 relative pb-24 lg:pb-0" id="main-content">
            <div className="relative">{children}</div>
          </main>

          {/* Footer */}
          <div className="pb-24 lg:pb-0">
            <Footer />
          </div>
        </div>
      </div>

      {/* Mobile Floating Liquid Glass Bottom Tab Bar (iOS 26 style) */}
      <nav
        aria-label="Primary sections"
        className="lg:hidden fixed left-1/2 -translate-x-1/2 z-40 apple-glass border border-[var(--glass-border)] rounded-[28px] p-1 flex items-center justify-around gap-0.5 w-[min(95vw,410px)] shadow-[0_8px_32px_rgba(0,0,0,0.18)]"
        style={{ bottom: "calc(env(safe-area-inset-bottom) + 10px)" }}
      >
        {[
          {
            href: "/",
            label: "Home",
            active: pathname === "/",
            icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill={pathname === "/" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />
              </svg>
            ),
          },
          {
            href: "/all-tools",
            label: "Tools",
            active:
              pathname.startsWith("/all-tools") ||
              pathname.startsWith("/pdf-tools") ||
              pathname.startsWith("/word-tools") ||
              pathname.startsWith("/image-tools") ||
              pathname.startsWith("/text-tools") ||
              pathname.startsWith("/business-tools") ||
              pathname.startsWith("/developer-tools") ||
              pathname.startsWith("/templates") ||
              pathname.startsWith("/tools/"),
            icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="3" width="7" height="7" rx="2" />
                <rect x="14" y="3" width="7" height="7" rx="2" />
                <rect x="3" y="14" width="7" height="7" rx="2" />
                <rect x="14" y="14" width="7" height="7" rx="2" />
              </svg>
            ),
          },
          {
            href: "/favorites",
            label: "Saved",
            active: pathname.startsWith("/favorites"),
            icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill={pathname.startsWith("/favorites") ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            ),
          },
          {
            href: "/transfer",
            label: "Transfer",
            active: pathname.startsWith("/transfer"),
            icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="17 1 21 5 17 9" />
                <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                <polyline points="7 23 3 19 7 15" />
                <path d="M21 13v2a4 4 0 0 1-4 4H3" />
              </svg>
            ),
          },
          {
            href: "/settings",
            label: "Settings",
            active: pathname.startsWith("/settings"),
            icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            ),
          },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={item.active ? "page" : undefined}
            className={`flex-1 min-w-[44px] min-h-[48px] px-1 py-1 rounded-[22px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              item.active
                ? "bg-bg-elevated text-accent-ink font-semibold"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* First-Visit 2-Step Onboarding (Language & Theme) */}
      <OnboardingModal />
    </>
  );
}

function SidebarLink({
  href,
  label,
  count,
  active,
  collapsed,
  icon,
}: {
  href: string;
  label: string;
  count?: number;
  active: boolean;
  collapsed: boolean;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      title={collapsed ? label : undefined}
      className={`flex items-center gap-2.5 px-2 py-1 rounded-[11px] text-[13.5px] border transition-all duration-150 ${
        active
          ? "bg-gradient-to-r from-[#0b5ed7]/12 to-[#38bdf8]/10 border-[#0b5ed7]/20 dark:from-[#0a84ff]/20 dark:to-[#5e5ce6]/14 dark:border-[#3f9eff]/28 text-accent-ink font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]"
          : "border-transparent text-text-secondary font-medium hover:text-text-primary hover:bg-white/65 dark:hover:bg-white/[0.06] hover:border-white/70 dark:hover:border-white/[0.08]"
      } ${collapsed ? "justify-center" : ""}`}
    >
      <span
        className={`w-7 h-7 rounded-[9px] flex items-center justify-center shrink-0 transition-all ${
          active
            ? "bg-gradient-to-b from-[#1673ef] to-[#0b5ed7] text-white shadow-[0_3px_10px_-2px_rgba(11,94,215,0.45),inset_0_1px_0_rgba(255,255,255,0.3)]"
            : "bg-white/80 dark:bg-white/[0.07] border border-border-base shadow-[0_1px_2px_rgba(15,45,90,0.05)]"
        }`}
      >
        {icon}
      </span>
      {!collapsed && <span className="truncate flex-1">{label}</span>}
      {!collapsed && typeof count === "number" && (
        <span className="px-1.5 py-0.5 rounded-full bg-white/70 dark:bg-white/[0.07] border border-border-base/80 font-mono text-[10.5px] font-semibold text-text-tertiary tabular-nums leading-none shrink-0">
          {count}
        </span>
      )}
    </Link>
  );
}
