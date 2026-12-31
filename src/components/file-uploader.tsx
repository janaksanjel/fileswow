"use client";

import { PdfDrawerPreview } from "./pdf-drawer-preview";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  recordRecentFile,
  loadRecentFileBlob,
  removeRecentFile,
  subscribeRecentFiles,
  getRecentFilesSnapshot,
  getEmptyRecentFilesSnapshot,
} from "@/lib/recent-files";
import {
  subscribeSettings,
  getSettingsSnapshot,
  getEmptySettingsSnapshot,
} from "@/lib/settings";

/**
 * Renders a crisp page-1 thumbnail for PDFs, an image preview for images,
 * or a clean file-type badge for other formats.
 */
function FileThumbPreview({ file, ext }: { file: File; ext: string }) {
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let objUrl: string | null = null;

    if (file.type.startsWith("image/")) {
      objUrl = URL.createObjectURL(file);
      queueMicrotask(() => {
        if (!cancelled) setThumbUrl(objUrl);
      });
      return () => {
        cancelled = true;
        if (objUrl) URL.revokeObjectURL(objUrl);
      };
    }

    if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
      void (async () => {
        try {
          const pdfjsLib = await import("pdfjs-dist");
          pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
          const buf = await file.arrayBuffer();
          const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
          const page = await pdf.getPage(1);
          const vp = page.getViewport({ scale: 0.45 });
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(vp.width));
          canvas.height = Math.max(1, Math.round(vp.height));
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            await page.render({ canvas, canvasContext: ctx, viewport: vp }).promise;
            const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
            canvas.width = 0;
            canvas.height = 0;
            if (!cancelled) setThumbUrl(dataUrl);
          }
        } catch {
          // Fallback to PDF badge
        }
      })();
      return () => {
        cancelled = true;
      };
    }

    return undefined;
  }, [file]);

  if (thumbUrl) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element -- local generated preview data/object URL */
      <img
        src={thumbUrl}
        alt=""
        className="w-full h-[116px] object-contain rounded-lg bg-white border border-border-base/70 shadow-2xs"
      />
    );
  }

  return (
    <div className="w-full h-[116px] rounded-lg bg-bg-elevated border border-border-base flex items-center justify-center">
      <span
        className={`px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wide ${
          EXT_STYLES[ext] || "bg-bg-surface text-text-secondary"
        }`}
      >
        {ext}
      </span>
    </div>
  );
}

/* ─── Public types ─────────────────────────────────────────────── */

export interface UploadedFile {
  id: string;
  file: File;
  status: "uploading" | "done" | "error";
  progress: number;
}

interface FileUploaderProps {
  /** Comma-separated accept string, e.g. ".pdf" or "image/*" */
  accept?: string;
  multiple?: boolean;
  /** Max files allowed (single-file tools pass 1) */
  maxFiles?: number;
  /** Short label shown under the title, e.g. "PDF files up to 100 MB" */
  hint?: string;
  /** Files are managed internally; notify parent on any change */
  onFilesChanged?: (files: File[]) => void;
  /** Called when the parent should clear its result (files changed) */
  onInvalidated?: () => void;
  /** Auto-start "uploading" simulation when files are added */
  simulateUpload?: boolean;
  /** Pre-populated files when returning to Step 1 (avoids re-uploading) */
  initialFiles?: File[];
  /** When true, show a green checkmark tick on each card instead of numbers */
  completed?: boolean;
  /** Optional settings popover content rendered behind a top-right gear icon button */
  settingsSlot?: React.ReactNode;
}

/* ─── Helpers ──────────────────────────────────────────────────── */

let uid = 0;
function nextId() {
  return `f${++uid}-${Date.now()}`;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function extLabel(name: string): string {
  const ext = name.split(".").pop();
  if (!ext) return "FILE";
  return ext.slice(0, 4).toUpperCase();
}

/* Extension → tinted-chip palette (keeps category colors from the theme) */
const EXT_STYLES: Record<string, string> = {
  PDF: "bg-danger/10 text-danger",
  DOC: "bg-accent-start/10 text-accent-end",
  DOCX: "bg-accent-start/10 text-accent-end",
  XLS: "bg-success/10 text-success",
  XLSX: "bg-success/10 text-success",
  PPT: "bg-warning/10 text-warning",
  PPTX: "bg-warning/10 text-warning",
  JPG: "bg-accent-blue/10 text-accent-blue",
  JPEG: "bg-accent-blue/10 text-accent-blue",
  PNG: "bg-accent-blue/10 text-accent-blue",
  WEBP: "bg-accent-blue/10 text-accent-blue",
  SVG: "bg-accent-blue/10 text-accent-blue",
  GIF: "bg-accent-blue/10 text-accent-blue",
  TXT: "bg-text-tertiary/10 text-text-secondary",
  MD: "bg-text-tertiary/10 text-text-secondary",
  EPUB: "bg-warning/10 text-warning",
  RTF: "bg-text-tertiary/10 text-text-secondary",
  CSV: "bg-success/10 text-success",
};


function isPreviewableFile(file: File) {
  const type = file.type?.toLowerCase() || "";
  const name = file.name.toLowerCase();
  return (
    type === "application/pdf" ||
    name.endsWith(".pdf") ||
    type.startsWith("image/") ||
    /\.(png|jpe?g|webp|svg|gif|bmp|ico|avif)$/i.test(name)
  );
}

/* ─── Component ────────────────────────────────────────────────── */

export function FileUploader({
  accept = ".pdf",
  multiple = false,
  maxFiles,
  hint,
  onFilesChanged,
  onInvalidated,
  simulateUpload = true,
  initialFiles,
  completed = false,
  settingsSlot,
}: FileUploaderProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [items, setItems] = useState<UploadedFile[]>(() =>
    (initialFiles || []).map((file) => ({
      id: nextId(),
      file,
      status: "done" as const,
      progress: 100,
    }))
  );
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const itemsRef = useRef<UploadedFile[]>(items);
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const timers = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map());

  /* Simulated per-file upload: thin progress bar 0→100 in ~0.7 s */
  const startSimulation = useCallback((id: string) => {
    const timer = setInterval(() => {
      setItems((prev) => {
        const next = prev.map((it) => {
          if (it.id !== id) return it;
          const p = Math.min(100, it.progress + 12 + Math.random() * 18);
          return p >= 100 ? { ...it, progress: 100, status: "done" as const } : { ...it, progress: p };
        });
        return next;
      });
    }, 90);
    timers.current.set(id, timer);
  }, []);

  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach((t) => clearInterval(t));
      map.clear();
    };
  }, []);

  // Mirror state into the ref after render (never during render) so event
  // handlers always read the latest list.
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  /* Add files — append (never replace) */
  const addFiles = useCallback(
    (incoming: File[], isRestore = false) => {
      if (incoming.length === 0) return;

      const prev = itemsRef.current;
      const capacity = maxFiles ? maxFiles - prev.length : Infinity;
      if (capacity <= 0) return;
      const accepted = incoming.slice(0, capacity);
      const shouldSim = simulateUpload && !isRestore;
      const fresh: UploadedFile[] = accepted.map((file) => ({
        id: nextId(),
        file,
        status: shouldSim ? "uploading" : "done",
        progress: shouldSim ? 0 : 100,
      }));
      if (shouldSim) {
        setTimeout(() => fresh.forEach((f) => startSimulation(f.id)), 0);
      }
      const merged = [...prev, ...fresh];
      itemsRef.current = merged;
      setItems(merged);

      // Notify parent safely outside state updater to avoid setState-in-render errors
      queueMicrotask(() => {
        if (!isRestore) {
          fresh.forEach((f) => {
            void recordRecentFile(f.file);
          });
        }
        onFilesChanged?.(merged.map((m) => m.file));
        onInvalidated?.();
      });
    },
    [maxFiles, onFilesChanged, onInvalidated, simulateUpload, startSimulation]
  );

  /* Remove a single file with exit animation */
  const [removing, setRemoving] = useState<Set<string>>(new Set());
  const removeFile = useCallback(
    (id: string) => {
      setRemoving((prev) => new Set(prev).add(id));
      setTimeout(() => {
        const merged = itemsRef.current.filter((it) => it.id !== id);
        itemsRef.current = merged;
        setItems(merged);
        queueMicrotask(() => {
          onFilesChanged?.(merged.map((m) => m.file));
        });
        setRemoving((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }, 190);
      const t = timers.current.get(id);
      if (t) {
        clearInterval(t);
        timers.current.delete(id);
      }
    },
    [onFilesChanged]
  );

  /* Reorder files (drag & drop or arrow buttons) */
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  const moveItem = useCallback(
    (from: number, to: number) => {
      if (from === to || from < 0 || to < 0) return;
      const list = [...itemsRef.current];
      if (from >= list.length || to >= list.length) return;
      const [moved] = list.splice(from, 1);
      list.splice(to, 0, moved);
      itemsRef.current = list;
      setItems(list);
      queueMicrotask(() => {
        onFilesChanged?.(list.map((m) => m.file));
      });
    },
    [onFilesChanged]
  );

  const clearAll = useCallback(() => {
    timers.current.forEach((t) => clearInterval(t));
    timers.current.clear();
    itemsRef.current = [];
    setItems([]);
    queueMicrotask(() => {
      onFilesChanged?.([]);
      onInvalidated?.();
    });
  }, [onFilesChanged, onInvalidated]);

  /* Drag & drop */
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepth.current++;
    setDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepth.current--;
    if (dragDepth.current <= 0) {
      dragDepth.current = 0;
      setDragging(false);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dragDepth.current = 0;
      setDragging(false);
      const files = Array.from(e.dataTransfer.files);
      addFiles(files);
    },
    [addFiles]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      addFiles(Array.from(e.target.files || []));
      if (inputRef.current) inputRef.current.value = "";
    },
    [addFiles]
  );

  /* Enhanced paste support (files, screenshots, images, text) */
  const handlePasteFromClipboard = useCallback(async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      if (navigator.clipboard && navigator.clipboard.read) {
        const items = await navigator.clipboard.read();
        const newFiles: File[] = [];
        for (const item of items) {
          for (const type of item.types) {
            if (type.startsWith("image/") || type.startsWith("application/pdf") || type.startsWith("text/")) {
              const blob = await item.getType(type);
              const ext = type.split("/")[1]?.replace("+xml", "") || "png";
              const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
              newFiles.push(new File([blob], `pasted-file-${timestamp}.${ext}`, { type, lastModified: Date.now() }));
            }
          }
        }
        if (newFiles.length > 0) {
          addFiles(newFiles);
          return;
        }
      }

      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = (await navigator.clipboard.readText()).trim();
        if (text) {
          const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
          addFiles([new File([new Blob([text], { type: "text/plain" })], `pasted-text-${timestamp}.txt`, { type: "text/plain" })]);
        }
      }
    } catch {
      /* clipboard read permission denied */
    }
  }, [addFiles]);

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      const files = Array.from(e.clipboardData?.files ?? []);
      const items = e.clipboardData?.items;
      const newFiles: File[] = [...files];

      if (items) {
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (item.kind === "file") {
            const file = item.getAsFile();
            if (file && !newFiles.some(f => f.name === file.name && f.size === file.size)) {
              newFiles.push(file);
            }
          }
        }
      }

      if (newFiles.length === 0) {
        const text = e.clipboardData?.getData("text/plain")?.trim();
        if (text && (accept.includes("text") || accept.includes(".txt"))) {
          const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
          newFiles.push(new File([new Blob([text], { type: "text/plain" })], `pasted-text-${timestamp}.txt`, { type: "text/plain" }));
        }
      }

      if (newFiles.length === 0) return;
      e.preventDefault();
      addFiles(newFiles);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [addFiles, accept]);

  const hasFiles = items.length > 0;
  const allDone = items.every((it) => it.status === "done");
  const isAnyFile = accept === "*/*" || accept === "*";
  const acceptLabel = isAnyFile
    ? "ANY"
    : accept
        .split(",")
        .map((s) => s.trim().replace(".", "").replace("/*", "").replace("*", "ANY"))
        .filter(Boolean)
        .join(" / ")
        .toUpperCase();

  /* Contextual label for the solid select button (iLovePDF-style CTA) */
  const extList = accept.split(",").map((s) => s.trim()).filter((s) => s.startsWith("."));
  const selectLabel = isAnyFile
    ? multiple
      ? "Select files"
      : "Select a file"
    : accept.includes("image/")
      ? multiple
        ? "Select images"
        : "Select an image"
      : extList.length === 1
        ? `Select ${extList[0].slice(1).toUpperCase()} file${multiple ? "s" : ""}`
        : `Select file${multiple ? "s" : ""}`;

  /* Hidden shared <input> used by both the big zone and "Add more" */
  const settings = useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    getEmptySettingsSnapshot
  );
  const recentFiles = useSyncExternalStore(
    subscribeRecentFiles,
    getRecentFilesSnapshot,
    getEmptyRecentFilesSnapshot
  );
  const restoredParamRef = useRef(false);

  useEffect(() => {
    if (restoredParamRef.current || typeof window === "undefined") return;
    const id = new URLSearchParams(window.location.search).get("recentFileId");
    if (!id) return;
    restoredParamRef.current = true;
    loadRecentFileBlob(id).then((f) => {
      if (f) addFiles([f], true);
    });
  }, [addFiles]);

  const currentSlug =
    typeof window !== "undefined" && window.location.pathname.startsWith("/tools/")
      ? window.location.pathname.slice("/tools/".length).split("/")[0]
      : "";

  const compatibleRecentFiles = recentFiles.filter((rf) =>
    currentSlug ? rf.toolSlug === currentSlug : true
  );

  const hiddenInput = (
    <input
      ref={inputRef}
      type="file"
      accept={isAnyFile ? undefined : accept}
      multiple={multiple}
      onChange={handleInputChange}
      className="sr-only"
      tabIndex={-1}
      aria-hidden="true"
    />
  );

  return (
    <div>
      {hiddenInput}

      {/* ── Upload area (hidden once files are added, replaced by clean card workspace + "+" button) ── */}
      {!hasFiles && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Add files"
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={`group w-full flex flex-col items-center justify-center text-center rounded-[22px] bg-bg-surface tool-card-glass border-2 border-dashed cursor-pointer select-none p-10 sm:p-16 shadow-[var(--elevation-md)] transition-colors duration-200 ${
            dragging
              ? "border-accent bg-accent/[0.04]"
              : "border-border-strong hover:border-accent hover:bg-bg-warm/60"
          }`}
        >
          <span
            className={`w-12 h-12 mx-auto mb-4 rounded-xl flex items-center justify-center border transition-all duration-200 ${
              dragging
                ? "bg-gradient-to-b from-[#1673ef] to-[#0b5ed7] text-white border-transparent scale-105 shadow-[0_10px_28px_rgba(11,94,215,0.42)]"
                : "bg-bg-warm/80 dark:bg-white/[0.07] border-border-base text-text-primary shadow-[var(--elevation-sm)] group-hover:scale-105"
            }`}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="18" x2="12" y2="12" />
              <line x1="9" y1="15" x2="15" y2="15" />
            </svg>
          </span>

          <p className="text-[20px] font-bold text-text-primary tracking-[-0.02em] mb-1.5">
            {dragging ? "Drop files to add" : selectLabel}
          </p>

          <p className="text-[13.5px] text-text-secondary max-w-md mx-auto mb-6">
            {dragging ? (
              "Release to load files on your device"
            ) : (
              <>
                <span className="hidden sm:inline">
                  Drag and drop here, browse your device, or paste with <kbd>⌘V</kbd>
                </span>
                <span className="sm:hidden">
                  Tap to choose files from your device
                </span>
              </>
            )}
          </p>

          <div className="flex items-center justify-center">
            <span className="btn-primary px-6 pointer-events-none">
              {dragging ? "Release to drop" : selectLabel}
            </span>
          </div>

          {!dragging && (
            <p className="mt-5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
              Runs in this browser · nothing uploaded
            </p>
          )}
        </div>
      )}

      {!hasFiles && settings.rememberRecentFiles && compatibleRecentFiles.length > 0 && (
        <div className="mt-3 p-3 rounded-2xl border border-border-base bg-bg-surface">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-text-tertiary">
              Restore from Recent Files
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                compatibleRecentFiles.forEach((rf) => removeRecentFile(rf.id));
              }}
              className="font-mono text-[10.5px] font-bold uppercase text-text-tertiary hover:text-danger cursor-pointer"
            >
              Clear
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {compatibleRecentFiles.slice(0, 5).map((rf) => (
              <div
                key={rf.id}
                className="inline-flex items-center rounded-full border border-border-base bg-bg-elevated hover:border-accent text-[12px] font-semibold text-text-primary transition-colors max-w-[240px]"
              >
                <button
                  type="button"
                  onClick={async (e) => {
                    e.stopPropagation();
                    const f = await loadRecentFileBlob(rf.id);
                    if (f) addFiles([f], true);
                  }}
                  className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 hover:text-accent cursor-pointer min-w-0"
                  title={`Restore ${rf.name}`}
                >
                  <span className="font-mono text-[10px] font-bold uppercase text-accent shrink-0">↺</span>
                  <span className="truncate">{rf.name}</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeRecentFile(rf.id);
                  }}
                  aria-label={`Remove ${rf.name} from recent files`}
                  title="Remove"
                  className="px-1.5 py-1 text-[11px] font-bold text-text-tertiary hover:text-danger border-l border-border-base cursor-pointer shrink-0"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Clean iLovePDF-style Uploaded Cards + Floating "+" Add Button ── */}
      {hasFiles && (
        <div
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={`relative rounded-2xl border p-4 sm:p-5 transition-colors ${
            dragging
              ? "border-accent bg-accent/[0.04]"
              : "border-border-base bg-bg-elevated/45"
          }`}
        >
          {/* Floating "+" button with count badge in top-right corner */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
            {items.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  clearAll();
                }}
                className="px-2.5 py-1 rounded-full bg-bg-surface border border-border-base text-[11px] font-semibold text-text-tertiary hover:text-danger transition-colors cursor-pointer"
              >
                Clear all
              </button>
            )}
            {settingsSlot && (
              <div className="relative">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSettingsOpen((v) => !v);
                  }}
                  title="Settings"
                  aria-label="Conversion settings"
                  aria-expanded={settingsOpen}
                  className={`w-10 h-10 rounded-full border shadow-[var(--elevation-sm)] hover:scale-105 transition-all flex items-center justify-center cursor-pointer ${
                    settingsOpen
                      ? "bg-accent-subtle border-accent/40 text-accent-ink"
                      : "bg-bg-surface border-border-base text-text-primary hover:border-accent/50 hover:text-accent-ink"
                  }`}
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                </button>
                {settingsOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 top-12 z-30 w-64 p-3.5 rounded-[18px] apple-glass border border-[var(--glass-border)] shadow-[var(--elevation-xl)] text-left animate-fade-in-up"
                  >
                    {settingsSlot}
                  </div>
                )}
              </div>
            )}
            {(!maxFiles || items.length < maxFiles) && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  inputRef.current?.click();
                }}
                title="Add more files"
                aria-label="Add more files"
                className="relative w-10 h-10 rounded-full bg-accent text-white shadow-md hover:scale-105 transition-transform flex items-center justify-center cursor-pointer"
              >
                <span className="absolute -top-1.5 -left-1.5 min-w-[20px] h-5 px-1 rounded-full bg-text-primary text-bg-base text-[10.5px] font-bold flex items-center justify-center tabular-nums shadow-xs">
                  {items.length}
                </span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
            )}
          </div>

          {/* Friendly order hint when multiple files are loaded */}
          {items.length > 1 && (
            <p className="mb-2 text-center text-[12px] font-medium text-text-secondary">
              Drag any file or tap <span className="font-semibold text-text-primary">←</span> / <span className="font-semibold text-text-primary">→</span> to set order
            </p>
          )}

          {/* Centered thumbnail card grid */}
          <div className="flex flex-wrap items-center justify-center gap-3.5 max-h-[clamp(220px,38dvh,340px)] overflow-y-auto py-2 pr-8">
            {items.map((item, idx) => {
              const ext = extLabel(item.file.name);
              const isRemoving = removing.has(item.id);
              const isUploading = item.status === "uploading";
              return (
                <div
                  key={item.id}
                  draggable={items.length > 1}
                  onDragStart={(e) => {
                    if (items.length <= 1) return;
                    setDragIdx(idx);
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", String(idx));
                  }}
                  onDragOver={(e) => {
                    if (dragIdx === null || dragIdx === idx) return;
                    e.preventDefault();
                    e.stopPropagation();
                    e.dataTransfer.dropEffect = "move";
                    if (dragOverIdx !== idx) setDragOverIdx(idx);
                  }}
                  onDragLeave={() => {
                    if (dragOverIdx === idx) setDragOverIdx(null);
                  }}
                  onDrop={(e) => {
                    if (dragIdx === null) return;
                    e.preventDefault();
                    e.stopPropagation();
                    moveItem(dragIdx, idx);
                    setDragIdx(null);
                    setDragOverIdx(null);
                  }}
                  onDragEnd={() => {
                    setDragIdx(null);
                    setDragOverIdx(null);
                  }}
                  className={`group relative w-[132px] sm:w-[146px] rounded-[16px] bg-bg-surface border tool-card-glass shadow-[var(--elevation-sm)] p-2.5 flex flex-col items-center text-center transition-all hover:border-accent/50 hover:-translate-y-0.5 ${
                    items.length > 1 ? "cursor-grab active:cursor-grabbing" : ""
                  } ${dragIdx === idx ? "opacity-50 scale-95" : ""} ${
                    dragOverIdx === idx ? "border-accent ring-2 ring-accent/30 scale-[1.03]" : "border-border-base"
                  } ${isRemoving ? "opacity-40 scale-95" : ""}`}
                >
                  {/* Order badge (blue 1, 2, 3) or green checkmark tick when merged */}
                  {completed ? (
                    <span
                      className="absolute top-2 left-2 z-10 w-6 h-6 rounded-full bg-[var(--success)] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(36,138,61,0.38)] ring-2 ring-[var(--success)]/25"
                      aria-label="Done"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                  ) : items.length > 1 ? (
                    <span className="absolute top-2 left-2 z-10 w-5 h-5 rounded-full bg-gradient-to-b from-[#1673ef] to-[#0b5ed7] text-white text-[10px] font-bold flex items-center justify-center tabular-nums shadow-xs">
                      {idx + 1}
                    </span>
                  ) : null}
                  {/* Card action pills (Preview + Remove) */}
                  <div className="absolute top-1.5 right-1.5 z-10 flex items-center gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    {isPreviewableFile(item.file) && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewFile(item.file);
                        }}
                        title={`Preview ${item.file.name}`}
                        aria-label={`Preview ${item.file.name}`}
                        className="w-6 h-6 rounded-full bg-bg-surface/95 border border-border-base text-text-secondary hover:text-accent shadow-xs flex items-center justify-center cursor-pointer"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFile(item.id);
                      }}
                      title={`Remove ${item.file.name}`}
                      aria-label={`Remove ${item.file.name}`}
                      className="w-6 h-6 rounded-full bg-bg-surface/95 border border-border-base text-text-secondary hover:text-danger shadow-xs flex items-center justify-center cursor-pointer"
                    >
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>

                  <FileThumbPreview file={item.file} ext={ext} />

                  <p className="mt-2 w-full text-[11.5px] font-semibold text-text-primary truncate" title={item.file.name}>
                    {item.file.name}
                  </p>
                  {isUploading ? (
                    <div className="mt-1 w-full flex items-center gap-1.5">
                      <div className="flow-progress h-[3px] rounded-full flex-1" />
                      <span className="text-[10px] font-medium text-accent tabular-nums">
                        {Math.round(item.progress)}%
                      </span>
                    </div>
                  ) : (
                    <>
                      <p className="text-[10.5px] text-text-tertiary mt-0.5 tabular-nums">
                        {formatSize(item.file.size)}
                      </p>
                      {items.length > 1 && (
                        <div className="mt-2 w-full grid grid-cols-2 gap-1.5 pt-2 border-t border-border-base/60">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              moveItem(idx, idx - 1);
                            }}
                            title="Move earlier"
                            aria-label={`Move ${item.file.name} earlier`}
                            className="h-7 rounded-[9px] bg-bg-elevated hover:bg-accent-subtle text-text-primary hover:text-accent-ink disabled:opacity-25 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <line x1="19" y1="12" x2="5" y2="12" />
                              <polyline points="12 19 5 12 12 5" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            disabled={idx === items.length - 1}
                            onClick={(e) => {
                              e.stopPropagation();
                              moveItem(idx, idx + 1);
                            }}
                            title="Move later"
                            aria-label={`Move ${item.file.name} later`}
                            className="h-7 rounded-[9px] bg-bg-elevated hover:bg-accent-subtle text-text-primary hover:text-accent-ink disabled:opacity-25 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <line x1="5" y1="12" x2="19" y2="12" />
                              <polyline points="12 5 19 12 12 19" />
                            </svg>
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Subtle status line */}
          <p className="mt-2.5 text-center text-[11.5px] text-text-tertiary">
            {items.length} file{items.length !== 1 ? "s" : ""} {allDone ? "ready" : "loading…"} · Click × to remove{(!maxFiles || items.length < maxFiles) ? " or + to add more" : ""}
          </p>
        </div>
      )}
      {/* Right Drawer Preview for uploaded file */}
      <PdfDrawerPreview
        open={previewFile !== null}
        onClose={() => setPreviewFile(null)}
        fileOrBlob={previewFile}
        title={previewFile?.name ?? "Preview"}
      />
    </div>
  );
}
