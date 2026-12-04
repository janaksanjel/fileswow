// lib/recent-files.ts — Recent opened files metadata (localStorage) + file blob cache (IndexedDB)

import { getToolBySlug } from "./catalog";
import { getSettingsSnapshot } from "./settings";

const STORAGE_KEY = "fileswow-recent-files";
const MAX_RECENT_FILES = 12;
const MAX_BLOB_BYTES = 25 * 1024 * 1024; // 25 MB max per cached file

const IDB_NAME = "fileswow-recent-files-db";
const IDB_STORE = "files";

export interface RecentFileEntry {
  id: string;
  name: string;
  size: number;
  type: string;
  ext: string;
  toolSlug: string;
  toolName: string;
  openedAt: number;
  thumbDataUrl?: string;
}

const listeners = new Set<() => void>();
const EMPTY_FILES: RecentFileEntry[] = [];
let cache: RecentFileEntry[] | null = null;

function notify(): void {
  cache = null;
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) notify();
  });
}

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      resolve(null);
      return;
    }
    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function saveBlobToDb(id: string, file: File): Promise<void> {
  if (file.size > MAX_BLOB_BYTES) return;
  const db = await openDb();
  if (!db) return;
  try {
    const buf = await file.arrayBuffer();
    const record = {
      blob: new Blob([buf], { type: file.type || "application/octet-stream" }),
      name: file.name,
      type: file.type,
    };
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(record, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    });
  } catch {
    // Ignore IndexedDB quota errors
  }
}

async function deleteBlobFromDb(id: string): Promise<void> {
  const db = await openDb();
  if (!db) return;
  try {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).delete(id);
  } catch {
    // Ignore
  }
}

async function clearDbBlobs(): Promise<void> {
  const db = await openDb();
  if (!db) return;
  try {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).clear();
  } catch {
    // Ignore
  }
}

export async function loadRecentFileBlob(id: string): Promise<File | null> {
  const entry = getRecentFilesSnapshot().find((f) => f.id === id);
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(id);
      req.onsuccess = () => {
        const res = req.result as
          | File
          | Blob
          | { blob: Blob; name?: string; type?: string }
          | undefined;
        if (res instanceof File) {
          resolve(res);
        } else if (res && typeof res === "object" && "blob" in res && res.blob instanceof Blob) {
          const name = res.name || entry?.name || "restored-file";
          const type = res.type || entry?.type || res.blob.type;
          resolve(new File([res.blob], name, { type }));
        } else if (res instanceof Blob && entry) {
          resolve(new File([res], entry.name, { type: entry.type || res.type }));
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export function subscribeRecentFiles(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getRecentFilesSnapshot(): RecentFileEntry[] {
  if (cache !== null) return cache;
  if (typeof window === "undefined") return EMPTY_FILES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cache = EMPTY_FILES;
      return cache;
    }
    const parsed = JSON.parse(raw) as RecentFileEntry[];
    if (!Array.isArray(parsed)) {
      cache = EMPTY_FILES;
      return cache;
    }
    cache = parsed.filter((x) => x && typeof x.name === "string" && typeof x.toolSlug === "string");
    return cache;
  } catch {
    return EMPTY_FILES;
  }
}

export function getEmptyRecentFilesSnapshot(): RecentFileEntry[] {
  return EMPTY_FILES;
}

function saveList(list: RecentFileEntry[]): void {
  if (typeof window === "undefined") return;
  const trimmed = list.slice(0, MAX_RECENT_FILES);
  const dropped = list.slice(MAX_RECENT_FILES);
  dropped.forEach((d) => void deleteBlobFromDb(d.id));
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    try {
      const stripped = trimmed.map((item) => ({ ...item, thumbDataUrl: undefined }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stripped));
    } catch {
      // Ignore storage errors
    }
  }
  notify();
}

export function clearRecentFiles(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  void clearDbBlobs();
  notify();
}

export function removeRecentFile(id: string): void {
  const cur = getRecentFilesSnapshot();
  void deleteBlobFromDb(id);
  saveList(cur.filter((f) => f.id !== id));
}

function makeImageThumb(file: File): Promise<string | undefined> {
  return new Promise((resolve) => {
    const isImg =
      file.type.startsWith("image/") ||
      /\.(png|jpe?g|webp|gif|bmp|avif|svg)$/i.test(file.name);
    if (!isImg) {
      resolve(undefined);
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const size = 64;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const scale = Math.max(size / img.width, size / img.height);
          const w = img.width * scale;
          const h = img.height * scale;
          ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
          resolve(canvas.toDataURL("image/jpeg", 0.65));
        } else {
          resolve(undefined);
        }
      } catch {
        resolve(undefined);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(undefined);
    };
    img.src = url;
  });
}

/**
 * Record an opened file in localStorage + IndexedDB if `rememberRecentFiles` is enabled in Settings.
 */
export async function recordRecentFile(file: File, explicitSlug?: string): Promise<void> {
  if (typeof window === "undefined") return;
  if (!getSettingsSnapshot().rememberRecentFiles) return;

  let slug = explicitSlug;
  if (!slug) {
    const path = window.location.pathname;
    if (path.startsWith("/tools/")) {
      slug = path.slice("/tools/".length).split("/")[0];
    } else if (path.startsWith("/transfer")) {
      slug = "transfer";
    }
  }
  if (!slug) return;

  const toolDef = getToolBySlug(slug);
  const toolName = toolDef ? toolDef.name : slug === "transfer" ? "P2P Transfer" : slug;
  const ext = (file.name.split(".").pop() || "").toUpperCase() || "FILE";
  const thumbDataUrl = await makeImageThumb(file);
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  await saveBlobToDb(id, file);

  const cur = getRecentFilesSnapshot();
  const duplicate = cur.find((f) => f.name === file.name && f.size === file.size && f.toolSlug === slug);
  if (duplicate) void deleteBlobFromDb(duplicate.id);
  const deduped = cur.filter((f) => !(f.name === file.name && f.size === file.size && f.toolSlug === slug));

  const next: RecentFileEntry[] = [
    {
      id,
      name: file.name,
      size: file.size,
      type: file.type,
      ext,
      toolSlug: slug,
      toolName,
      openedAt: Date.now(),
      thumbDataUrl,
    },
    ...deduped,
  ];
  saveList(next);
}
