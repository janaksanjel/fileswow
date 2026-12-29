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
      <header className="pb-6 mb-7 border-b border-border-base">
        <div className="inline-flex items-center gap-2 px-3 py-1 mb-3 rounded-full bg-bg-elevated text-[11.5px] font-semibold text-text-secondary">
          <span>Preferences · Local Browser</span>
        </div>
        <h1 className="text-[clamp(1.75rem,3.5vw,2.4rem)] font-bold tracking-[-0.03em] text-text-primary">
          Profile &amp; Settings
        </h1>
        <p className="text-[14.5px] text-text-secondary mt-1 max-w-xl">
          Manage your appearance, sidebar layout, recent history, and local browser storage.
        </p>
      </header>

      {clearedBanner && (
        <div className="mb-6 px-4 py-3 rounded-2xl bg-bg-surface border border-border-base shadow-[var(--elevation-sm)] text-[13px] font-semibold text-success">
          All local data and preferences reset.
        </div>
      )}

      <div className="space-y-7">
        {/* ─── Profile Section ─────────────────────────────────── */}
        <div>
          <p className="px-4 pb-2 text-[12px] font-medium uppercase tracking-wide text-text-secondary">
            Profile
          </p>
          <section className="rounded-[22px] bg-bg-surface border border-border-base overflow-hidden">
            <div className="px-4 sm:px-5 py-4 flex items-center gap-3.5 border-b border-border-base">
              <span className="w-11 h-11 rounded-full bg-accent text-text-on-accent flex items-center justify-center text-[18px] font-semibold shrink-0">
                {initial}
              </span>
              <div className="min-w-0">
                <h2 className="text-[16px] font-semibold text-text-primary leading-tight">
                  {userName.trim() || "Guest"}
                </h2>
                <p className="text-[13px] text-text-secondary mt-0.5">
                  Shown in your workspace header and sidebar. Stored only on this device.
                </p>
              </div>
            </div>
            <form onSubmit={handleSaveName} className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                maxLength={32}
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter your name"
                aria-label="Display name"
                className="input flex-1 max-w-md"
              />
              <button type="submit" className="btn-primary shrink-0">
                {nameSaved ? "Saved ✓" : "Save Name"}
              </button>
            </form>
          </section>
        </div>

        {/* ─── Appearance & Layout Section ─────────────────────── */}
        <div>
          <p className="px-4 pb-2 text-[12px] font-medium uppercase tracking-wide text-text-secondary">
            Appearance &amp; Layout
          </p>
          <section className="rounded-[22px] bg-bg-surface border border-border-base divide-y divide-border-base overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-[15.5px] font-medium text-text-primary">Theme</h2>
                <p className="text-[13px] text-text-secondary mt-0.5">
                  Light, dark, or match your device setting automatically.
                </p>
              </div>
              <div
                className="inline-flex p-0.5 rounded-[9px] bg-bg-elevated shrink-0 self-start sm:self-center gap-0.5"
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
                      className={`min-h-9 px-3.5 py-1.5 rounded-[7px] text-[13px] font-medium capitalize transition-all cursor-pointer ${
                        active
                          ? "bg-bg-surface text-text-primary shadow-[var(--elevation-sm)]"
                          : "text-text-secondary hover:text-text-primary"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-[15.5px] font-medium text-text-primary">Compact Sidebar</h2>
                <p className="text-[13px] text-text-secondary mt-0.5">
                  Collapse the sidebar to icons for extra workspace room.
                </p>
              </div>
              <ToggleSwitch
                checked={settings.sidebarCollapsed}
                onChange={setSidebarCollapsed}
                label="Collapse sidebar to icons"
              />
            </div>
          </section>
        </div>

        {/* ─── Privacy & Local Data Section ────────────────────── */}
        <div>
          <p className="px-4 pb-2 text-[12px] font-medium uppercase tracking-wide text-text-secondary">
            Privacy &amp; Local Storage
          </p>
          <section className="rounded-[22px] bg-bg-surface border border-border-base divide-y divide-border-base overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-[15.5px] font-medium text-text-primary">Remember Recent Files</h2>
                <p className="text-[13px] text-text-secondary mt-0.5">
                  Save file names, sizes, and small thumbnails locally for quick access.
                </p>
              </div>
              <ToggleSwitch
                checked={settings.rememberRecentFiles}
                onChange={setRememberRecentFiles}
                label="Remember recent files"
              />
            </div>

            <div className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-[15.5px] font-medium text-text-primary">Recently Used Tools</h2>
                  <span className="text-[11.5px] font-semibold px-2 py-0.5 rounded-full bg-bg-elevated text-text-secondary">
                    {recentTools.length}
                  </span>
                </div>
                <p className="text-[13px] text-text-secondary mt-0.5">
                  Used to surface your frequent tools first in search and home.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link href="/recent" className="btn-secondary !min-h-9 px-3.5 py-1.5 text-[13px]">
                  View Recent
                </Link>
                {recentTools.length > 0 && (
                  <button
                    type="button"
                    onClick={clearUsageHistory}
                    className="btn-secondary !min-h-9 px-3.5 py-1.5 text-[13px] text-accent-ink"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-[15.5px] font-medium text-text-primary">Local Browser Data</h2>
                <p className="text-[13px] text-text-secondary mt-0.5">
                  <strong className="font-mono text-text-primary">{formatStorageSize(storageBytes)}</strong>{" "}
                  stored locally ({favorites.length} favorite{favorites.length === 1 ? "" : "s"}, history, and preferences).
                </p>
              </div>
              <button
                type="button"
                onClick={handleClearAllData}
                className="inline-flex items-center justify-center min-h-9 px-4 py-1.5 rounded-full bg-[var(--danger)] text-white text-[13px] font-semibold hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shrink-0 self-start sm:self-auto"
              >
                Clear All Data
              </button>
            </div>
          </section>
        </div>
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
      className={`relative inline-flex items-center w-[51px] h-[31px] rounded-full transition-colors duration-200 cursor-pointer shrink-0 ${
        checked ? "bg-[var(--success)]" : "bg-bg-elevated"
      }`}
    >
      <span
        className={`inline-block w-[27px] h-[27px] rounded-full bg-white shadow-[0_2px_4px_rgba(0,0,0,0.2)] transition-transform duration-200 ${
          checked ? "translate-x-[22px]" : "translate-x-[2px]"
        }`}
      />
    </button>
  );
}
