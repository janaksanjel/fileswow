// lib/settings.ts — App preferences stored in localStorage with useSyncExternalStore

const SIDEBAR_COLLAPSED_KEY = "fileswow-sidebar-collapsed";
const REMEMBER_RECENT_FILES_KEY = "fileswow-remember-recent-files";
const WINTER_SNOW_KEY = "fileswow-winter-snow";

export interface AppSettings {
  sidebarCollapsed: boolean;
  rememberRecentFiles: boolean;
  winterSnow: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  sidebarCollapsed: false,
  rememberRecentFiles: true,
  winterSnow: true,
};

const listeners = new Set<() => void>();
let cachedSettings: AppSettings | null = null;

function notify(): void {
  cachedSettings = null;
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (
      e.key === SIDEBAR_COLLAPSED_KEY ||
      e.key === REMEMBER_RECENT_FILES_KEY ||
      e.key === WINTER_SNOW_KEY
    ) {
      notify();
    }
  });
}

export function subscribeSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSettingsSnapshot(): AppSettings {
  if (cachedSettings !== null) return cachedSettings;
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const collapsed = window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "true";
    const rememberRaw = window.localStorage.getItem(REMEMBER_RECENT_FILES_KEY);
    const rememberRecentFiles = rememberRaw === null ? true : rememberRaw !== "false";
    const snowRaw = window.localStorage.getItem(WINTER_SNOW_KEY);
    const winterSnow = snowRaw === null ? true : snowRaw !== "false";
    cachedSettings = { sidebarCollapsed: collapsed, rememberRecentFiles, winterSnow };
    return cachedSettings;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function getEmptySettingsSnapshot(): AppSettings {
  return DEFAULT_SETTINGS;
}

export function setSidebarCollapsed(collapsed: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(collapsed));
  } catch {
    // Ignore storage errors
  }
  notify();
}

export function setRememberRecentFiles(remember: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REMEMBER_RECENT_FILES_KEY, String(remember));
  } catch {
    // Ignore storage errors
  }
  notify();
}

export function setWinterSnow(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WINTER_SNOW_KEY, String(enabled));
  } catch {
    // Ignore storage errors
  }
  notify();
}

export function getLocalStorageBytes(): number {
  if (typeof window === "undefined") return 0;
  try {
    let total = 0;
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key) continue;
      const val = window.localStorage.getItem(key) ?? "";
      total += (key.length + val.length) * 2; // UTF-16 bytes
    }
    return total;
  } catch {
    return 0;
  }
}

export function formatStorageSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}
