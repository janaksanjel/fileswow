// lib/favorites.ts — Favorite tools store backed by localStorage
// Uses useSyncExternalStore-compatible cached snapshots so any component
// (Sidebar, ToolCard, ToolShell) stays in sync immediately.

import { getToolBySlug, type ToolDef } from "./catalog";

const FAVORITES_STORAGE_KEY = "fileswow-favorite-tools";

const listeners = new Set<() => void>();
const EMPTY_FAVORITES: ToolDef[] = [];
let favoritesCache: ToolDef[] | null = null;

function invalidateCache(): void {
  favoritesCache = null;
}

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === FAVORITES_STORAGE_KEY) {
      invalidateCache();
      notifyListeners();
    }
  });
}

function readFavoriteSlugs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((s): s is string => typeof s === "string");
  } catch {
    return [];
  }
}

function writeFavoriteSlugs(slugs: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(slugs));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  invalidateCache();
  notifyListeners();
}

export function subscribeFavorites(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getFavoritesSnapshot(): ToolDef[] {
  if (favoritesCache !== null) return favoritesCache;
  const slugs = readFavoriteSlugs();
  const seen = new Set<string>();
  const tools: ToolDef[] = [];
  for (const slug of slugs) {
    if (seen.has(slug)) continue;
    const tool = getToolBySlug(slug);
    if (tool) {
      seen.add(slug);
      tools.push(tool);
    }
  }
  favoritesCache = tools;
  return favoritesCache;
}

export function getEmptyFavoritesSnapshot(): ToolDef[] {
  return EMPTY_FAVORITES;
}

export function isFavorite(slug: string): boolean {
  return readFavoriteSlugs().includes(slug);
}

export function toggleFavorite(slug: string): boolean {
  const current = readFavoriteSlugs();
  const exists = current.includes(slug);
  const next = exists ? current.filter((s) => s !== slug) : [slug, ...current];
  writeFavoriteSlugs(next);
  return !exists;
}

export function clearFavorites(): void {
  writeFavoriteSlugs([]);
}
