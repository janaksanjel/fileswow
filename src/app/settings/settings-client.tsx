"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useTheme, type ThemeMode } from "@/lib/theme-provider";
import { clearRecentFiles } from "@/lib/recent-files";
import {
  subscribeSettings,
  getSettingsSnapshot,
  getEmptySettingsSnapshot,
  setSidebarCollapsed,
  setRememberRecentFiles,
  getLocalStorageBytes,
  formatStorageSize,
} from "@/lib/settings";
import {
  subscribeUsage,
  getRecentToolsSnapshot,
  getEmptyToolsSnapshot,
  clearUsageHistory,
} from "@/lib/usage";
import {
  subscribeFavorites,
  getFavoritesSnapshot,
  getEmptyFavoritesSnapshot,
  clearFavorites,
} from "@/lib/favorites";
import { USER_NAME_EVENT, USER_NAME_STORAGE_KEY } from "@/components/onboarding-modal";

export function SettingsClient() {
  const { mode, setMode } = useTheme();
  const settings = useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    getEmptySettingsSnapshot
  );
  const recentTools = useSyncExternalStore(
    subscribeUsage,
    getRecentToolsSnapshot,
    getEmptyToolsSnapshot
  );
  const favorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getEmptyFavoritesSnapshot
  );

  const [userName, setUserName] = useState("");
  const [nameSaved, setNameSaved] = useState(false);
  const [storageBytes, setStorageBytes] = useState<number>(0);
  const [clearedBanner, setClearedBanner] = useState(false);

  useEffect(() => {
    const sync = () => {
      try {
        setUserName(window.localStorage.getItem(USER_NAME_STORAGE_KEY) || "");
        setStorageBytes(getLocalStorageBytes());
      } catch {
        // Ignore storage errors
      }
    };
    queueMicrotask(sync);
    window.addEventListener(USER_NAME_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(USER_NAME_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [recentTools.length, favorites.length, settings.sidebarCollapsed, settings.rememberRecentFiles, mode]);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = userName.trim();
    try {
      if (trimmed) {
        window.localStorage.setItem(USER_NAME_STORAGE_KEY, trimmed);
      } else {
        window.localStorage.removeItem(USER_NAME_STORAGE_KEY);
      }
      window.dispatchEvent(new Event(USER_NAME_EVENT));
      setStorageBytes(getLocalStorageBytes());
      setNameSaved(true);
      setTimeout(() => setNameSaved(false), 1800);
    } catch {
      // Ignore storage errors
    }
  };

  const handleClearAllData = () => {
    clearUsageHistory();
    clearFavorites();
    clearRecentFiles();
    try {
      window.localStorage.removeItem(USER_NAME_STORAGE_KEY);
      window.dispatchEvent(new Event(USER_NAME_EVENT));
      setUserName("");
    } catch {
      // Ignore storage errors
    }
    setSidebarCollapsed(false);
    setRememberRecentFiles(true);
    setMode("light");
    setStorageBytes(getLocalStorageBytes());
    setClearedBanner(true);
    setTimeout(() => setClearedBanner(false), 2500);
  };

  const initial = userName.trim() ? userName.trim().charAt(0).toUpperCase() : "G";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Breadcrumb */}
      <nav
        className="flex items-center gap-2 text-xs font-medium text-text-tertiary mb-4"
        aria-label="Breadcrumb"
      >
        <Link href="/" className="hover:text-accent transition-colors">
          Home
        </Link>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true">
          <polyline points="9 18 15 12 9 6" />
        </svg>
        <span className="text-text-secondary">Settings</span>
      </nav>

      {/* Header */}
      <header className="pb-6 mb-7 border-b-2 border-border-strong">
        <div className="inline-flex items-center gap-2 px-2 py-0.5 mb-3 rounded-xs bg-bg-warm border border-border-strong font-mono text-[11px] font-bold uppercase text-text-primary">
          <span>PREFERENCES // LOCAL BROWSER</span>
        </div>
        <h1 className="text-[clamp(1.75rem,3.5vw,2.4rem)] font-bold tracking-[-0.03em] text-text-primary">
          Profile &amp; Settings
        </h1>
        <p className="text-[14.5px] text-text-secondary mt-1 max-w-xl">
          Manage your appearance, sidebar layout, recent history, and local browser storage.
        </p>
      </header>

      {clearedBanner && (
        <div className="mb-6 px-4 py-3 rounded-xs bg-bg-surface border-2 border-border-strong shadow-[3px_3px_0px_var(--shadow-color)] font-mono text-[12.5px] font-bold text-success">
          ALL LOCAL DATA &amp; PREFERENCES RESET.
        </div>
      )}

      <div className="space-y-5">
        {/* ─── Profile ─────────────────────────────────────────── */}
        <section className="rounded-xs bg-bg-surface border-2 border-border-strong shadow-[3px_3px_0px_var(--shadow-color)] p-5 sm:p-6">
          <div className="flex items-center gap-3.5 mb-4">
            <span className="w-11 h-11 rounded-xs bg-accent text-text-on-accent border-2 border-border-strong flex items-center justify-center font-mono text-[18px] font-bold shrink-0">
              {initial}
            </span>
            <div>
              <h2 className="text-[16px] font-bold text-text-primary">Profile</h2>
              <p className="text-[13px] text-text-secondary">
                Display name shown in your workspace header and sidebar. Stored only on this device.
              </p>
            </div>
          </div>
          <form onSubmit={handleSaveName} className="flex flex-col sm:flex-row gap-2.5 max-w-md">
            <input
              type="text"
              maxLength={32}
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Enter your name"
              aria-label="Display name"
              className="input flex-1"
            />
            <button type="submit" className="btn-primary shrink-0">
              {nameSaved ? "Saved ✓" : "Save name"}
            </button>
          </form>
        </section>

        {/* ─── Theme ───────────────────────────────────────────── */}
        <section className="rounded-xs bg-bg-surface border-2 border-border-strong shadow-[3px_3px_0px_var(--shadow-color)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-[16px] font-bold text-text-primary">Theme</h2>
            <p className="text-[13px] text-text-secondary mt-0.5 max-w-lg">
              Light is the default. Dark keeps the same bold borders and colors. System follows your device.
            </p>
          </div>
          <div
            className="inline-flex p-1 rounded-xs bg-bg-warm border-2 border-border-strong shrink-0 self-start sm:self-center"
            role="group"
            aria-label="Theme mode"
          >
            {(["light", "dark", "system"] as ThemeMode[]).map((opt) => {
              const active = mode === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={active}
                  onClick={(e) => setMode(opt, { x: e.clientX, y: e.clientY })}
                  className={`px-3.5 py-1.5 rounded-xs font-mono text-[12px] font-bold uppercase transition-colors cursor-pointer ${
                    active
                      ? "bg-text-primary text-bg-surface"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </section>

        {/* ─── Recent files ────────────────────────────────────── */}
        <section className="rounded-xs bg-bg-surface border-2 border-border-strong shadow-[3px_3px_0px_var(--shadow-color)] p-5 sm:p-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-[16px] font-bold text-text-primary">Recent files</h2>
            <p className="text-[13px] text-text-secondary mt-0.5 max-w-lg">
              Remember the names, sizes and small thumbnails of files you open so they appear on the dashboard and in Recent.
            </p>
          </div>
          <ToggleSwitch
            checked={settings.rememberRecentFiles}
            onChange={setRememberRecentFiles}
            label="Remember recent files"
          />
        </section>

        {/* ─── Sidebar ─────────────────────────────────────────── */}
        <section className="rounded-xs bg-bg-surface border-2 border-border-strong shadow-[3px_3px_0px_var(--shadow-color)] p-5 sm:p-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-[16px] font-bold text-text-primary">Sidebar</h2>
            <p className="text-[13px] text-text-secondary mt-0.5 max-w-lg">
              Collapse the sidebar to icons for more room. You can also toggle it from the sidebar itself.
            </p>
          </div>
          <ToggleSwitch
            checked={settings.sidebarCollapsed}
            onChange={setSidebarCollapsed}
            label="Collapse sidebar to icons"
          />
        </section>

        {/* ─── Recently used tools ─────────────────────────────── */}
        <section className="rounded-xs bg-bg-surface border-2 border-border-strong shadow-[3px_3px_0px_var(--shadow-color)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[16px] font-bold text-text-primary">Recently used tools</h2>
              <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 bg-bg-warm border border-border-strong text-text-primary">
                {recentTools.length}
              </span>
            </div>
            <p className="text-[13px] text-text-secondary mt-0.5 max-w-lg">
              The list of tools you opened, used to order search results and the dashboard.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link href="/recent" className="btn-secondary !min-h-9 px-3.5 py-1.5 text-[12.5px]">
              View Recent
            </Link>
            {recentTools.length > 0 && (
              <button
                type="button"
                onClick={clearUsageHistory}
                className="btn-secondary !min-h-9 px-3.5 py-1.5 text-[12.5px] text-accent"
              >
                Clear
              </button>
            )}
          </div>
        </section>

        {/* ─── Local data ──────────────────────────────────────── */}
        <section className="rounded-xs bg-bg-surface border-2 border-border-strong shadow-[3px_3px_0px_var(--shadow-color)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-[16px] font-bold text-text-primary">Local data</h2>
            <p className="text-[13px] text-text-secondary mt-0.5 max-w-lg">
              <strong className="font-mono text-text-primary">{formatStorageSize(storageBytes)}</strong>{" "}
              stored by this app in this browser. Includes saved projects, favorites ({favorites.length}), history and preferences.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClearAllData}
            className="btn-primary !min-h-9 px-4 py-1.5 text-[12.5px] shrink-0 self-start sm:self-auto"
          >
            Clear all data
          </button>
        </section>
      </div>
    </div>
  );
}

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex items-center w-12 h-7 rounded-xs border-2 border-border-strong transition-colors cursor-pointer shrink-0 ${
        checked ? "bg-accent" : "bg-bg-warm"
      }`}
    >
      <span
        className={`inline-block w-4 h-4 rounded-xs bg-bg-surface border-2 border-border-strong transition-transform duration-150 ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}
