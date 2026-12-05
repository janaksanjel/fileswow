"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { PDFDocument, degrees, rgb, StandardFonts } from "pdf-lib";
import { loadPdfJs } from "@/lib/engines/pdf";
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
import type { ToolUIProps } from "../tool-registry";

interface SourceDoc {
  id: string;
  name: string;
  size: number;
  kind: "pdf" | "image";
  pageCount: number;
  bytes: Uint8Array;
  mime?: string;
}

interface StudioPage {
  id: string;
  docId: string | null; // null = inserted blank page
  sourcePageIndex: number; // 0-based
  docName: string;
  thumbUrl: string;
  rotation: number; // 0, 90, 180, 270
  annotationDataUrl?: string;
}

function fmtSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const PDF_IDB_NAME = "fileswow-pdf-studio-db";
const PDF_IDB_STORE = "session";
const PDF_IDB_KEY = "current";

function openPdfStudioDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      resolve(null);
      return;
    }
    try {
      const req = window.indexedDB.open(PDF_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(PDF_IDB_STORE)) {
          db.createObjectStore(PDF_IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function savePdfSession(payload: unknown): Promise<void> {
  const db = await openPdfStudioDb();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(PDF_IDB_STORE, "readwrite");
      tx.objectStore(PDF_IDB_STORE).put(payload, PDF_IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    });
  } catch {
    // Ignore quota errors
  }
}

async function loadPdfSession(): Promise<Record<string, unknown> | null> {
  const db = await openPdfStudioDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(PDF_IDB_STORE, "readonly");
      const req = tx.objectStore(PDF_IDB_STORE).get(PDF_IDB_KEY);
      req.onsuccess = () => resolve((req.result as Record<string, unknown>) || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function clearPdfSession(): Promise<void> {
  const db = await openPdfStudioDb();
  if (!db) return;
  try {
    const tx = db.transaction(PDF_IDB_STORE, "readwrite");
    tx.objectStore(PDF_IDB_STORE).delete(PDF_IDB_KEY);
  } catch {
    // Ignore
  }
}

function hexToRgbNorm(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 0.82, g: 0.19, b: 0.19 };
  return {
    r: ((num >> 16) & 255) / 255,
    g: ((num >> 8) & 255) / 255,
    b: (num & 255) / 255,
  };
}

export default function PdfStudioTool({ onProcessing, onError }: ToolUIProps) {
  const [docs, setDocs] = useState<SourceDoc[]>([]);
  const [pages, setPages] = useState<StudioPage[]>([]);
  const [history, setHistory] = useState<StudioPage[][]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [zoom, setZoom] = useState<"sm" | "md" | "lg">("md");
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Export Modal
  const [exportOpen, setExportOpen] = useState(false);
  const [exportFileName, setExportFileName] = useState("pdf-studio-export");
  const [exportScope, setExportScope] = useState<"all" | "selected">("all");
  const [exportCompact, setExportCompact] = useState(true);
  const [exportEstimatedBytes, setExportEstimatedBytes] = useState<number | null>(null);
  const [estimatingExport, setEstimatingExport] = useState(false);

  // Watermark controls
  const [wmOpen, setWmOpen] = useState(true);
  const [wmEnabled, setWmEnabled] = useState(false);
  const [wmScope, setWmScope] = useState<"selected" | "all">("selected");
  const [wmText, setWmText] = useState("CONFIDENTIAL");
  const [wmColor, setWmColor] = useState("#D03030");
  const [wmSize, setWmSize] = useState(64);
  const [wmOpacity, setWmOpacity] = useState(0.24);
  const [wmAngle, setWmAngle] = useState(35);

  // Annotation / Sign modal
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [drawTool, setDrawTool] = useState<"pen" | "highlight" | "text">("pen");
  const [drawColor, setDrawColor] = useState("#111111");
  const [drawWidth, setDrawWidth] = useState(3);
  const [stampText, setStampText] = useState("");
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const docsRef = useRef<SourceDoc[]>([]);
  docsRef.current = docs;
  const restoredRef = useRef(false);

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

  const commitPages = useCallback((updater: (prev: StudioPage[]) => StudioPage[]) => {
    setPages((prev) => {
      const next = updater(prev);
      setHistory((h) => [...h.slice(-14), prev]);
      return next;
    });
  }, []);

  const undoPages = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setPages(previous);
      setSelectedIds((sel) => new Set(Array.from(sel).filter((id) => previous.some((p) => p.id === id))));
      return h.slice(0, -1);
    });
  }, []);

  const ingestFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      if (files.length === 0) return;
      setBusy(true);
      onProcessing?.(true);
      setStatusMsg("Rendering pages locally...");
      try {
        const newDocs: SourceDoc[] = [];
        const newPages: StudioPage[] = [];

        for (const file of files) {
          const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
          const isImg = file.type.startsWith("image/") || /\.(png|jpe?g|webp)$/i.test(file.name);
          if (!isPdf && !isImg) continue;
          void recordRecentFile(file, "pdf-studio");

          const buf = new Uint8Array(await file.arrayBuffer());
          const docId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

          if (isPdf) {
            const pdfJsDoc = await loadPdfJs(file);
            const count = pdfJsDoc.numPages;
            newDocs.push({ id: docId, name: file.name, size: file.size, kind: "pdf", pageCount: count, bytes: buf });
            for (let p = 1; p <= count; p++) {
              const page = await pdfJsDoc.getPage(p);
              const vp = page.getViewport({ scale: 0.55 });
              const canvas = document.createElement("canvas");
              canvas.width = Math.max(1, Math.floor(vp.width));
              canvas.height = Math.max(1, Math.floor(vp.height));
              const ctx = canvas.getContext("2d");
              if (ctx) {
                await page.render({ canvasContext: ctx, viewport: vp, canvas }).promise;
              }
              newPages.push({
                id: `${docId}-p${p}-${Math.random().toString(36).slice(2, 6)}`,
                docId,
                sourcePageIndex: p - 1,
                docName: file.name,
                thumbUrl: canvas.toDataURL("image/jpeg", 0.85),
                rotation: 0,
              });
            }
          } else {
            const url = URL.createObjectURL(file);
            newDocs.push({ id: docId, name: file.name, size: file.size, kind: "image", pageCount: 1, bytes: buf, mime: file.type });
            newPages.push({
              id: `${docId}-img-${Math.random().toString(36).slice(2, 6)}`,
              docId,
              sourcePageIndex: 0,
              docName: file.name,
              thumbUrl: url,
              rotation: 0,
            });
          }
        }

        if (newPages.length > 0) {
          setDocs((prev) => [...prev, ...newDocs]);
          setPages((prev) => {
            if (prev.length === 0 && newPages[0]) {
              setSelectedIds(new Set([newPages[0].id]));
            }
            return [...prev, ...newPages];
          });
        }
        setStatusMsg("");
      } catch (err) {
        onError?.(err instanceof Error ? err.message : "Failed to load one or more files.");
      } finally {
        setBusy(false);
        onProcessing?.(false);
      }
    },
    [onError, onProcessing]
  );

  const toggleSelect = (id: string, multi: boolean) => {
    setSelectedIds((prev) => {
      if (!multi) {
        if (prev.size === 1 && prev.has(id)) return new Set();
        return new Set([id]);
      }
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const rotateOne = (id: string, delta: number) => {
    commitPages((prev) =>
      prev.map((p) => (p.id === id ? { ...p, rotation: (((p.rotation + delta) % 360) + 360) % 360 } : p))
    );
  };

  const deleteOne = (id: string) => {
    commitPages((prev) => prev.filter((p) => p.id !== id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const rotateSelected = (delta: number) => {
    if (selectedIds.size === 0) return;
    commitPages((prev) =>
      prev.map((p) =>
        selectedIds.has(p.id) ? { ...p, rotation: (((p.rotation + delta) % 360) + 360) % 360 } : p
      )
    );
  };

  const duplicateSelected = () => {
    if (selectedIds.size === 0) return;
    commitPages((prev) => {
      const out: StudioPage[] = [];
      for (const p of prev) {
        out.push(p);
        if (selectedIds.has(p.id)) {
          out.push({ ...p, id: `${p.id}-copy-${Math.random().toString(36).slice(2, 6)}` });
        }
      }
      return out;
    });
  };

  const deleteSelected = useCallback(() => {
    if (selectedIds.size === 0) return;
    commitPages((prev) => prev.filter((p) => !selectedIds.has(p.id)));
    setSelectedIds(new Set());
  }, [commitPages, selectedIds]);

  const moveSelected = (toEnd: boolean) => {
    if (selectedIds.size === 0) return;
    commitPages((prev) => {
      const picked = prev.filter((p) => selectedIds.has(p.id));
      const rest = prev.filter((p) => !selectedIds.has(p.id));
      return toEnd ? [...rest, ...picked] : [...picked, ...rest];
    });
  };

  const reversePages = () => commitPages((prev) => [...prev].reverse());

  const insertBlankPage = () => {
    const blank: StudioPage = {
      id: `blank-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      docId: null,
      sourcePageIndex: 0,
      docName: "Blank Page",
      thumbUrl: "",
      rotation: 0,
    };
    commitPages((prev) => [...prev, blank]);
    setSelectedIds(new Set([blank.id]));
  };

  const buildPdfBytes = async (targetPages: StudioPage[], useObjectStreams = true): Promise<Uint8Array> => {
    const outPdf = await PDFDocument.create();
    const loadedSourcePdfs = new Map<string, PDFDocument>();
    const font = await outPdf.embedFont(StandardFonts.HelveticaBold);
    const wmRgb = hexToRgbNorm(wmColor);

    for (const p of targetPages) {
      let addedPage;
      if (p.docId === null) {
        addedPage = outPdf.addPage([595.28, 841.89]);
      } else {
        const srcDoc = docsRef.current.find((d) => d.id === p.docId);
        if (!srcDoc) continue;

        if (srcDoc.kind === "pdf") {
          let pdfDoc = loadedSourcePdfs.get(srcDoc.id);
          if (!pdfDoc) {
            pdfDoc = await PDFDocument.load(srcDoc.bytes);
            loadedSourcePdfs.set(srcDoc.id, pdfDoc);
          }
          const [copied] = await outPdf.copyPages(pdfDoc, [p.sourcePageIndex]);
          addedPage = outPdf.addPage(copied);
        } else {
          let embedded;
          if (srcDoc.mime === "image/jpeg" || /\.jpe?g$/i.test(srcDoc.name)) {
            embedded = await outPdf.embedJpg(srcDoc.bytes);
          } else if (srcDoc.mime === "image/png" || /\.png$/i.test(srcDoc.name)) {
            embedded = await outPdf.embedPng(srcDoc.bytes);
          } else {
            const imgEl = new Image();
            imgEl.src = p.thumbUrl;
            await new Promise<void>((res) => {
              imgEl.onload = () => res();
              imgEl.onerror = () => res();
            });
            const c = document.createElement("canvas");
            c.width = imgEl.naturalWidth || 800;
            c.height = imgEl.naturalHeight || 600;
            c.getContext("2d")?.drawImage(imgEl, 0, 0);
            const pngBytes = await (await fetch(c.toDataURL("image/png"))).arrayBuffer();
            embedded = await outPdf.embedPng(pngBytes);
          }
          addedPage = outPdf.addPage([embedded.width, embedded.height]);
          addedPage.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
        }
      }

      if (p.rotation !== 0) {
        const cur = addedPage.getRotation().angle;
        addedPage.setRotation(degrees((cur + p.rotation) % 360));
      }

      const { width, height } = addedPage.getSize();

      if (p.annotationDataUrl) {
        const pngArr = await (await fetch(p.annotationDataUrl)).arrayBuffer();
        const annImg = await outPdf.embedPng(pngArr);
        addedPage.drawImage(annImg, { x: 0, y: 0, width, height });
      }

      const applyWm = wmEnabled && wmText.trim() && (wmScope === "all" || selectedIds.has(p.id));
      if (applyWm) {
        const text = wmText.trim();
        const textWidth = font.widthOfTextAtSize(text, wmSize);
        addedPage.drawText(text, {
          x: Math.max(20, (width - textWidth * 0.7) / 2),
          y: height / 2,
          size: wmSize,
          font,
          color: rgb(wmRgb.r, wmRgb.g, wmRgb.b),
          opacity: wmOpacity,
          rotate: degrees(wmAngle),
        });
      }
    }

    return outPdf.save({ useObjectStreams });
  };

  const downloadPdf = async (targetPages: StudioPage[], filename: string, useObjectStreams = true) => {
    if (targetPages.length === 0) return;
    setBusy(true);
    onProcessing?.(true);
    setStatusMsg("Assembling PDF in your browser...");
    try {
      const bytes = await buildPdfBytes(targetPages, useObjectStreams);
      const safeName = filename.toLowerCase().endsWith(".pdf") ? filename : `${filename}.pdf`;
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
      void recordRecentFile(new File([blob], safeName, { type: "application/pdf" }), "pdf-studio");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = safeName;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg("");
      setExportOpen(false);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to build PDF.");
    } finally {
      setBusy(false);
      onProcessing?.(false);
    }
  };

  const editingPage = pages.find((p) => p.id === editingPageId) ?? null;

  // Estimate live PDF size when Export modal is open
  useEffect(() => {
    if (!exportOpen || pages.length === 0) return;
    let cancelled = false;
    setEstimatingExport(true);
    const target = exportScope === "selected" && selectedIds.size > 0
      ? pages.filter((p) => selectedIds.has(p.id))
      : pages;
    const timer = setTimeout(async () => {
      try {
        const bytes = await buildPdfBytes(target, exportCompact);
        if (!cancelled) {
          setExportEstimatedBytes(bytes.byteLength);
          setEstimatingExport(false);
        }
      } catch {
        if (!cancelled) {
          setExportEstimatedBytes(null);
          setEstimatingExport(false);
        }
      }
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [exportOpen, exportScope, exportCompact, pages, selectedIds, wmEnabled, wmScope, wmText, wmColor, wmSize, wmOpacity, wmAngle]);

  // Lock body scroll in fullscreen and support Escape to close modals / exit fullscreen
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (exportOpen) setExportOpen(false);
        else if (editingPageId) setEditingPageId(null);
        else setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onEsc);
    };
  }, [isFullscreen, exportOpen, editingPageId]);

  useEffect(() => {
    if (restoredRef.current || typeof window === "undefined") return;
    restoredRef.current = true;
    const id = new URLSearchParams(window.location.search).get("recentFileId");
    if (id) {
      loadRecentFileBlob(id).then((f) => {
        if (f) void ingestFiles([f]);
      });
      return;
    }
    loadPdfSession().then((s) => {
      if (!s || !Array.isArray(s.docs) || !Array.isArray(s.pages) || s.pages.length === 0) return;
      setDocs(s.docs as SourceDoc[]);
      setPages(s.pages as StudioPage[]);
      if (typeof s.zoom === "string") setZoom(s.zoom as "sm" | "md" | "lg");
      if (typeof s.exportFileName === "string") setExportFileName(s.exportFileName);
      if (typeof s.wmEnabled === "boolean") setWmEnabled(s.wmEnabled);
      if (typeof s.wmScope === "string") setWmScope(s.wmScope as "selected" | "all");
      if (typeof s.wmText === "string") setWmText(s.wmText);
      if (typeof s.wmColor === "string") setWmColor(s.wmColor);
      if (typeof s.wmSize === "number") setWmSize(s.wmSize);
      if (typeof s.wmOpacity === "number") setWmOpacity(s.wmOpacity);
      if (typeof s.wmAngle === "number") setWmAngle(s.wmAngle);
    });
  }, [ingestFiles]);

  // Auto-save PDF Studio session locally in IndexedDB so page reload preserves all work
  useEffect(() => {
    if (pages.length === 0) return;
    const timer = setTimeout(() => {
      void savePdfSession({
        docs,
        pages,
        zoom,
        exportFileName,
        wmEnabled,
        wmScope,
        wmText,
        wmColor,
        wmSize,
        wmOpacity,
        wmAngle,
        savedAt: Date.now(),
      });
    }, 450);
    return () => clearTimeout(timer);
  }, [docs, pages, zoom, exportFileName, wmEnabled, wmScope, wmText, wmColor, wmSize, wmOpacity, wmAngle]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (editingPageId) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undoPages();
        return;
      }
      if (selectedIds.size > 0 && (e.key === "Delete" || e.key === "Backspace")) {
        e.preventDefault();
        deleteSelected();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteSelected, editingPageId, selectedIds, undoPages]);

  useEffect(() => {
    if (!editingPage || !drawCanvasRef.current) return;
    const canvas = drawCanvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (editingPage.annotationDataUrl) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      img.src = editingPage.annotationDataUrl;
    }
  }, [editingPage]);

  const getCanvasPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const pt = getCanvasPt(e);
    if (drawTool === "text" || stampText.trim()) {
      const label = stampText.trim() || "Approved";
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.fillStyle = drawColor;
      ctx.font = `bold ${Math.max(18, drawWidth * 6)}px sans-serif`;
      ctx.fillText(label, pt.x, pt.y);
      ctx.restore();
      setStampText("");
      return;
    }
    isDrawingRef.current = true;
    lastPtRef.current = pt;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !drawCanvasRef.current || !lastPtRef.current) return;
    const ctx = drawCanvasRef.current.getContext("2d");
    if (!ctx) return;
    const pt = getCanvasPt(e);
    ctx.save();
    if (drawTool === "highlight") {
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = Math.max(16, drawWidth * 5);
    } else {
      ctx.globalAlpha = 1;
      ctx.strokeStyle = drawColor;
      ctx.lineWidth = drawWidth;
    }
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();
    lastPtRef.current = pt;
  };

  const onPointerUp = () => {
    isDrawingRef.current = false;
    lastPtRef.current = null;
  };

  const saveAnnotation = () => {
    if (!editingPageId || !drawCanvasRef.current) return;
    const dataUrl = drawCanvasRef.current.toDataURL("image/png");
    commitPages((prev) =>
      prev.map((p) => (p.id === editingPageId ? { ...p, annotationDataUrl: dataUrl } : p))
    );
    setEditingPageId(null);
  };

  const gridColsClass =
    zoom === "sm"
      ? "grid-cols-3 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6"
      : zoom === "lg"
        ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3"
        : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4";

  return (
    <div
      className={
        isFullscreen && pages.length > 0
          ? "fixed inset-0 z-[9990] w-screen max-w-full box-border bg-bg-base p-2 sm:p-3 flex flex-col gap-2 overflow-hidden"
          : "space-y-4"
      }
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,application/pdf,image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          if (e.target.files) ingestFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {pages.length === 0 && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files) ingestFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-border-strong rounded-xs bg-bg-surface hover:bg-bg-warm transition-colors p-10 sm:p-16 text-center cursor-pointer shadow-[4px_4px_0px_var(--shadow-color)]"
        >
          <div className="w-12 h-12 mx-auto mb-4 rounded-xs border-2 border-border-strong bg-bg-warm flex items-center justify-center">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="18" x2="12" y2="12" />
              <line x1="9" y1="15" x2="15" y2="15" />
            </svg>
          </div>
          <p className="text-[20px] font-bold text-text-primary mb-1.5">
            Drop PDFs or images
          </p>
          <p className="text-[13.5px] text-text-secondary max-w-md mx-auto mb-6">
            Reorder, rotate, delete, merge, annotate, sign and watermark, all in this browser
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            className="btn-primary"
          >
            Add PDFs or images
          </button>
          <p className="mt-5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
            Runs in this browser · nothing uploaded
          </p>
        </div>
      )}
      {pages.length === 0 && settings.rememberRecentFiles && recentFiles.some((rf) => rf.toolSlug === "pdf-studio") && (
        <div className="p-3 rounded-xs border border-border-base bg-bg-surface">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-text-tertiary">
              Restore from Recent Files
            </span>
            <button
              type="button"
              onClick={() => {
                recentFiles
                  .filter((rf) => rf.toolSlug === "pdf-studio")
                  .forEach((rf) => removeRecentFile(rf.id));
              }}
              className="font-mono text-[10.5px] font-bold uppercase text-text-tertiary hover:text-danger cursor-pointer"
            >
              Clear
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentFiles.filter((rf) => rf.toolSlug === "pdf-studio").slice(0, 5).map((rf) => (
              <div
                key={rf.id}
                className="inline-flex items-center rounded-xs border border-border-strong bg-bg-warm hover:border-accent text-[12px] font-semibold text-text-primary max-w-[240px]"
              >
                <button
                  type="button"
                  onClick={async () => {
                    const f = await loadRecentFileBlob(rf.id);
                    if (f) void ingestFiles([f]);
                  }}
                  className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 hover:text-accent cursor-pointer min-w-0"
                >
                  <span className="font-mono text-[10px] font-bold uppercase text-accent shrink-0">↺</span>
                  <span className="truncate">{rf.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => removeRecentFile(rf.id)}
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
      {pages.length > 0 && (
        <div
          className={`w-full min-w-0 rounded-xs border-2 border-border-strong bg-bg-surface overflow-hidden shadow-[4px_4px_0px_var(--shadow-color)] flex flex-col ${
            isFullscreen ? "flex-1 min-h-0" : ""
          }`}
        >
          {/* Pro Studio Top Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2.5 bg-bg-warm border-b-2 border-border-strong">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="px-2 sm:px-2.5 py-1 rounded-xs border border-border-strong bg-bg-surface font-mono text-[11px] font-bold uppercase text-text-primary">
                {pages.length} {pages.length === 1 ? "Page" : "Pages"} · {docs.length} {docs.length === 1 ? "Doc" : "Docs"}
              </span>
              <div className="inline-flex border-2 border-border-strong rounded-xs overflow-hidden" role="group" aria-label="Thumbnail size">
                {(["sm", "md", "lg"] as const).map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setZoom(z)}
                    className={`px-2 py-1 font-mono text-[11px] font-bold uppercase cursor-pointer ${
                      zoom === z ? "bg-text-primary text-bg-surface" : "bg-bg-surface text-text-secondary hover:bg-bg-elevated"
                    }`}
                  >
                    {z}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={history.length === 0}
                onClick={undoPages}
                title="Undo (Ctrl+Z)"
                className="px-2 sm:px-2.5 py-1 rounded-xs border-2 border-border-strong bg-bg-surface hover:bg-bg-elevated font-mono text-[11px] font-bold uppercase cursor-pointer disabled:opacity-40"
              >
                ↶ Undo
              </button>
              <button
                type="button"
                onClick={() => {
                  setDocs([]);
                  setPages([]);
                  setHistory([]);
                  setSelectedIds(new Set());
                  setIsFullscreen(false);
                  void clearPdfSession();
                }}
                className="px-2 sm:px-2.5 py-1 rounded-xs border-2 border-border-strong bg-bg-surface hover:bg-bg-elevated font-mono text-[11px] font-bold uppercase cursor-pointer text-text-secondary hover:text-danger"
              >
                Clear
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 sm:px-3 py-1.5 rounded-xs border-2 border-border-strong bg-bg-surface hover:bg-bg-elevated font-mono text-[11px] font-bold uppercase cursor-pointer"
              >
                + Add Files
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen((v) => !v)}
                title={isFullscreen ? "Exit Fullscreen (Esc)" : "Fullscreen Workspace"}
                className={`px-2.5 py-1.5 rounded-xs border-2 border-border-strong font-mono text-[11px] font-bold uppercase cursor-pointer inline-flex items-center gap-1.5 ${
                  isFullscreen
                    ? "bg-text-primary text-bg-surface"
                    : "bg-bg-surface text-text-primary hover:bg-bg-elevated"
                }`}
              >
                {isFullscreen ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                    <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
                  </svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                  </svg>
                )}
                <span>{isFullscreen ? "Exit" : "Fullscreen"}</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (exportFileName === "pdf-studio-export" && docs[0]?.name) {
                    setExportFileName(docs[0].name.replace(/\.[^.]+$/, "") + "-studio");
                  }
                  setExportScope(selectedIds.size > 0 ? "selected" : "all");
                  setExportOpen(true);
                }}
                className="btn-primary text-[12px]"
              >
                {busy ? "Exporting..." : `Export PDF (${pages.length}p)`}
              </button>
            </div>
          </div>

          <div
            className={`grid grid-cols-1 lg:grid-cols-[1fr_310px] items-start min-w-0 ${
              isFullscreen ? "flex-1 min-h-0 overflow-hidden items-stretch" : ""
            }`}
          >
            {/* Studio Desk Canvas */}
            <div
              className={`p-3 sm:p-5 bg-bg-warm/50 min-w-0 ${
                isFullscreen ? "h-full overflow-y-auto" : "min-h-[300px] sm:min-h-[420px]"
              }`}
              onDragOver={(e) => {
                if (e.dataTransfer.types.includes("Files")) e.preventDefault();
              }}
              onDrop={(e) => {
                if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                  e.preventDefault();
                  ingestFiles(e.dataTransfer.files);
                }
              }}
            >
              {statusMsg && (
                <p className="mb-3 font-mono text-[12px] font-bold text-accent">{statusMsg}</p>
              )}

              <div className={`grid ${gridColsClass} gap-3.5`}>
                {pages.map((p, idx) => {
                  const isSel = selectedIds.has(p.id);
                  const showWm = wmEnabled && wmText.trim() && (wmScope === "all" || isSel);
                  return (
                    <div
                      key={p.id}
                      draggable
                      onDragStart={() => setDragIdx(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                          e.preventDefault();
                          e.stopPropagation();
                          ingestFiles(e.dataTransfer.files);
                          setDragIdx(null);
                          return;
                        }
                        if (dragIdx === null || dragIdx === idx) return;
                        commitPages((prev) => {
                          const copy = [...prev];
                          const [moved] = copy.splice(dragIdx, 1);
                          copy.splice(idx, 0, moved);
                          return copy;
                        });
                        setDragIdx(null);
                      }}
                      onClick={(e) => toggleSelect(p.id, e.ctrlKey || e.metaKey || e.shiftKey)}
                      onDoubleClick={() => setEditingPageId(p.id)}
                      className={`group relative rounded-xs border-2 p-2 bg-bg-surface cursor-pointer transition-all select-none ${
                        isSel
                          ? "border-accent shadow-[3px_3px_0px_var(--shadow-color)]"
                          : "border-border-strong hover:shadow-[2px_2px_0px_var(--shadow-color)]"
                      }`}
                    >
                      {/* Hover Quick Actions */}
                      <div
                        className="absolute top-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex gap-1">
                          <button type="button" onClick={() => rotateOne(p.id, -90)} title="Rotate left" className="w-6 h-6 rounded-xs bg-bg-surface/95 border border-border-strong text-[11px] font-bold hover:bg-bg-warm cursor-pointer">↺</button>
                          <button type="button" onClick={() => rotateOne(p.id, 90)} title="Rotate right" className="w-6 h-6 rounded-xs bg-bg-surface/95 border border-border-strong text-[11px] font-bold hover:bg-bg-warm cursor-pointer">↻</button>
                          <button type="button" onClick={() => setEditingPageId(p.id)} title="Annotate / Sign" className="px-1.5 h-6 rounded-xs bg-bg-surface/95 border border-border-strong text-[10px] font-mono font-bold hover:bg-bg-warm cursor-pointer">✎</button>
                        </div>
                        <button type="button" onClick={() => deleteOne(p.id)} title="Delete page" className="w-6 h-6 rounded-xs bg-bg-surface/95 border border-border-strong text-[11px] font-bold text-accent hover:bg-bg-warm cursor-pointer">✕</button>
                      </div>

                      <div className="aspect-[3/4] w-full bg-white border border-border-default flex items-center justify-center overflow-hidden relative shadow-inner">
                        {p.thumbUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.thumbUrl}
                            alt={`Page ${idx + 1}`}
                            className="max-w-full max-h-full object-contain transition-transform"
                            style={{ transform: `rotate(${p.rotation}deg)` }}
                          />
                        ) : (
                          <span className="font-mono text-[11px] uppercase text-text-tertiary">
                            Blank Page
                          </span>
                        )}
                        {p.annotationDataUrl && (
                          <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={p.annotationDataUrl}
                              alt=""
                              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                            />
                            <span className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-accent text-text-on-accent font-mono text-[9px] font-bold uppercase">
                              Signed
                            </span>
                          </>
                        )}
                        {showWm && (
                          <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
                            <span
                              className="font-bold uppercase tracking-wider whitespace-nowrap select-none"
                              style={{
                                color: wmColor,
                                opacity: wmOpacity,
                                fontSize: `${Math.max(10, Math.round(wmSize * 0.28))}px`,
                                transform: `rotate(${-wmAngle}deg)`,
                              }}
                            >
                              {wmText.trim()}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="mt-1.5 flex items-center justify-between gap-1 text-[11px] font-mono">
                        <span className="font-bold text-text-primary">
                          #{idx + 1}
                          {p.rotation !== 0 ? ` · ${p.rotation}°` : ""}
                        </span>
                        <span className="truncate text-text-tertiary">{p.docName}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Studio Inspector Sidebar */}
            <aside
              className={`min-w-0 border-t-2 lg:border-t-0 lg:border-l-2 border-border-strong bg-bg-surface p-3.5 sm:p-4 space-y-4 ${
                isFullscreen ? "max-h-[42vh] lg:max-h-none lg:h-full overflow-y-auto" : ""
              }`}
            >
              {/* Page Actions */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-text-secondary">
                    {selectedIds.size} {selectedIds.size === 1 ? "PAGE" : "PAGES"} SELECTED
                  </span>
                  <span className="font-mono text-[10px] text-text-tertiary">Del to remove</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => rotateSelected(-90)} className="px-2.5 py-1.5 rounded-xs border-2 border-border-strong bg-bg-surface hover:bg-bg-warm text-[12px] font-semibold cursor-pointer shadow-[2px_2px_0px_var(--shadow-color)]">
                    ↺ Rotate left
                  </button>
                  <button type="button" onClick={() => rotateSelected(90)} className="px-2.5 py-1.5 rounded-xs border-2 border-border-strong bg-bg-surface hover:bg-bg-warm text-[12px] font-semibold cursor-pointer shadow-[2px_2px_0px_var(--shadow-color)]">
                    ↻ Rotate right
                  </button>
                  <button type="button" onClick={duplicateSelected} className="px-2.5 py-1.5 rounded-xs border-2 border-border-strong bg-bg-surface hover:bg-bg-warm text-[12px] font-semibold cursor-pointer shadow-[2px_2px_0px_var(--shadow-color)]">
                    Duplicate
                  </button>
                  <button type="button" onClick={deleteSelected} className="px-2.5 py-1.5 rounded-xs border-2 border-border-strong bg-bg-surface hover:bg-bg-warm text-[12px] font-semibold cursor-pointer shadow-[2px_2px_0px_var(--shadow-color)]">
                    Delete
                  </button>
                  <button type="button" onClick={() => moveSelected(false)} className="px-2.5 py-1.5 rounded-xs border-2 border-border-strong bg-bg-surface hover:bg-bg-warm text-[12px] font-semibold cursor-pointer shadow-[2px_2px_0px_var(--shadow-color)]">
                    ↑ Move to start
                  </button>
                  <button type="button" onClick={() => moveSelected(true)} className="px-2.5 py-1.5 rounded-xs border-2 border-border-strong bg-bg-surface hover:bg-bg-warm text-[12px] font-semibold cursor-pointer shadow-[2px_2px_0px_var(--shadow-color)]">
                    ↓ Move to end
                  </button>
                  <button type="button" onClick={reversePages} className="px-2.5 py-1.5 rounded-xs border-2 border-border-strong bg-bg-surface hover:bg-bg-warm text-[12px] font-semibold cursor-pointer shadow-[2px_2px_0px_var(--shadow-color)]">
                    ⇅ Reverse
                  </button>
                  <button type="button" onClick={insertBlankPage} className="px-2.5 py-1.5 rounded-xs border-2 border-border-strong bg-bg-surface hover:bg-bg-warm text-[12px] font-semibold cursor-pointer shadow-[2px_2px_0px_var(--shadow-color)]">
                    Blank page
                  </button>
                </div>

                <button
                  type="button"
                  disabled={selectedIds.size === 0 || busy}
                  onClick={() => downloadPdf(pages.filter((p) => selectedIds.has(p.id)), "extracted-pages.pdf")}
                  className="w-full px-3 py-2 rounded-xs border-2 border-border-strong bg-bg-surface hover:bg-bg-warm text-[12.5px] font-semibold cursor-pointer shadow-[2px_2px_0px_var(--shadow-color)] disabled:opacity-50"
                >
                  ✂ Extract selected to new PDF
                </button>

                {selectedIds.size === 1 && (
                  <button
                    type="button"
                    onClick={() => setEditingPageId(Array.from(selectedIds)[0])}
                    className="w-full px-3 py-1.5 rounded-xs border-2 border-border-strong bg-bg-warm hover:bg-bg-elevated text-[12px] font-bold uppercase font-mono cursor-pointer"
                  >
                    ✎ Annotate / Sign selected page
                  </button>
                )}

                <div className="flex items-center gap-2 text-[12px]">
                  <button type="button" onClick={() => setSelectedIds(new Set(pages.map((p) => p.id)))} className="text-accent-blue hover:underline cursor-pointer">
                    Select all
                  </button>
                  <span>·</span>
                  <button type="button" onClick={() => setSelectedIds(new Set())} className="text-accent-blue hover:underline cursor-pointer">
                    Select none
                  </button>
                </div>

                <p className="text-[11.5px] text-text-tertiary leading-snug">
                  Drag pages to reorder or drop new files anywhere. Double-click a page to annotate or sign it.
                </p>
              </div>

              {/* Watermark Section */}
              <div className="pt-3 border-t-2 border-border-strong space-y-3">
                <button
                  type="button"
                  onClick={() => setWmOpen((o) => !o)}
                  className="w-full flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-text-primary cursor-pointer"
                >
                  <span>{wmOpen ? "⌄" : "›"}</span>
                  <span>WATERMARK</span>
                </button>

                {wmOpen && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-[13px]">
                      <span id="wm-toggle-label">Add text watermark</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={wmEnabled}
                        aria-labelledby="wm-toggle-label"
                        onClick={() => setWmEnabled((v) => !v)}
                        className={`relative w-11 h-6 rounded-xs border-2 border-border-strong transition-colors cursor-pointer ${
                          wmEnabled ? "bg-accent/80" : "bg-bg-elevated"
                        }`}
                      >
                        <span
                          className={`block w-4 h-4 bg-text-primary rounded-[2px] transition-transform ${
                            wmEnabled ? "translate-x-5" : "translate-x-0.5"
                          }`}
                        />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
                      <button
                        type="button"
                        onClick={() => setWmScope("selected")}
                        className={`px-2 py-1 rounded-xs border-2 border-border-strong font-bold uppercase cursor-pointer ${
                          wmScope === "selected" ? "bg-text-primary text-bg-surface" : "bg-bg-warm text-text-secondary"
                        }`}
                      >
                        Selected ({selectedIds.size})
                      </button>
                      <button
                        type="button"
                        onClick={() => setWmScope("all")}
                        className={`px-2 py-1 rounded-xs border-2 border-border-strong font-bold uppercase cursor-pointer ${
                          wmScope === "all" ? "bg-text-primary text-bg-surface" : "bg-bg-warm text-text-secondary"
                        }`}
                      >
                        All pages
                      </button>
                    </div>
                    <div>
                      <label className="block text-[11.5px] font-semibold mb-1">Text</label>
                      <input className="input font-mono" value={wmText} onChange={(e) => setWmText(e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-[11.5px] font-semibold mb-1">Color</label>
                      <div className="flex items-center gap-2">
                        <input type="color" value={wmColor} onChange={(e) => setWmColor(e.target.value)} className="h-9 w-10 border-2 border-border-strong cursor-pointer" />
                        <input className="input font-mono" value={wmColor} onChange={(e) => setWmColor(e.target.value)} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11.5px] font-mono mb-1">
                        <span>Size</span>
                        <span>{wmSize}pt</span>
                      </div>
                      <input type="range" min={16} max={110} value={wmSize} onChange={(e) => setWmSize(Number(e.target.value))} className="w-full" />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <div className="flex justify-between text-[11px] font-mono mb-1">
                          <span>Opacity</span>
                          <span>{Math.round(wmOpacity * 100)}%</span>
                        </div>
                        <input type="range" min={0.05} max={0.8} step={0.05} value={wmOpacity} onChange={(e) => setWmOpacity(Number(e.target.value))} className="w-full" />
                      </div>
                      <div>
                        <div className="flex justify-between text-[11px] font-mono mb-1">
                          <span>Angle</span>
                          <span>{wmAngle}°</span>
                        </div>
                        <input type="range" min={-60} max={60} step={5} value={wmAngle} onChange={(e) => setWmAngle(Number(e.target.value))} className="w-full" />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Documents Section */}
              <div className="pt-3 border-t-2 border-border-strong space-y-2.5">
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-text-secondary">
                  DOCUMENTS
                </div>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {docs.map((d) => (
                    <div key={d.id} className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="truncate text-text-primary">{d.name}</span>
                      <span className="shrink-0 font-mono text-[11px] text-text-tertiary">
                        {d.pageCount} p · {fmtSize(d.size)}
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full px-3 py-2 rounded-xs border-2 border-border-strong bg-bg-surface hover:bg-bg-warm text-[12.5px] font-semibold cursor-pointer shadow-[2px_2px_0px_var(--shadow-color)]"
                >
                  + Add PDFs or images
                </button>
              </div>

              <p className="pt-2 border-t border-border-base text-center font-mono text-[11px] text-text-tertiary">
                Auto-saved locally · nothing uploaded
              </p>
            </aside>
          </div>
        </div>
      )}

      {/* Export PDF Modal with File Name, Scope, Compression & Live Size */}
      {exportOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[9999] bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
            <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-xs border-2 border-border-strong bg-bg-surface shadow-[6px_6px_0px_var(--shadow-color)]">
              <div className="p-4 border-b-2 border-border-strong bg-bg-warm flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-text-primary">Export PDF</h3>
                  <p className="text-xs text-text-secondary">Rename file, choose pages, and preview output size.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setExportOpen(false)}
                  className="px-2.5 py-1 rounded-xs text-xs font-mono font-bold border-2 border-border-strong bg-bg-surface cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <div className="p-4 space-y-4">
                <div>
                  <label className="block text-xs font-mono font-bold uppercase text-text-secondary mb-1">
                    File Name
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={exportFileName}
                      onChange={(e) => setExportFileName(e.target.value)}
                      className="input flex-1 text-sm"
                      placeholder="pdf-studio-export"
                    />
                    <span className="font-mono text-xs font-bold text-text-tertiary">.pdf</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold uppercase text-text-secondary mb-1.5">
                    Pages to Export
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setExportScope("all")}
                      className={`py-2 px-3 rounded-xs border-2 border-border-strong text-xs font-bold cursor-pointer ${
                        exportScope === "all" ? "bg-text-primary text-bg-surface" : "bg-bg-base text-text-primary"
                      }`}
                    >
                      All Pages ({pages.length})
                    </button>
                    <button
                      type="button"
                      disabled={selectedIds.size === 0}
                      onClick={() => setExportScope("selected")}
                      className={`py-2 px-3 rounded-xs border-2 border-border-strong text-xs font-bold cursor-pointer disabled:opacity-40 ${
                        exportScope === "selected" ? "bg-text-primary text-bg-surface" : "bg-bg-base text-text-primary"
                      }`}
                    >
                      Selected ({selectedIds.size})
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold uppercase text-text-secondary mb-1.5">
                    Optimization
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setExportCompact(true)}
                      className={`py-2 px-3 rounded-xs border-2 border-border-strong text-xs font-bold cursor-pointer ${
                        exportCompact ? "bg-text-primary text-bg-surface" : "bg-bg-base text-text-primary"
                      }`}
                    >
                      Compact (Smaller)
                    </button>
                    <button
                      type="button"
                      onClick={() => setExportCompact(false)}
                      className={`py-2 px-3 rounded-xs border-2 border-border-strong text-xs font-bold cursor-pointer ${
                        !exportCompact ? "bg-text-primary text-bg-surface" : "bg-bg-base text-text-primary"
                      }`}
                    >
                      Standard PDF
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-xs bg-bg-warm border-2 border-border-strong flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-mono uppercase text-text-tertiary">Output Pages &amp; File Size</div>
                    <div className="text-sm font-bold text-text-primary mt-0.5">
                      {exportScope === "selected" && selectedIds.size > 0 ? selectedIds.size : pages.length} Page(s)
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-extrabold text-accent font-mono">
                      {estimatingExport ? "Calculating..." : exportEstimatedBytes !== null ? fmtSize(exportEstimatedBytes) : "—"}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    const target = exportScope === "selected" && selectedIds.size > 0
                      ? pages.filter((p) => selectedIds.has(p.id))
                      : pages;
                    void downloadPdf(target, exportFileName.trim() || "pdf-studio-export", exportCompact);
                  }}
                  className="btn-primary w-full py-2.5 text-sm cursor-pointer"
                >
                  {busy ? "Building PDF..." : `Download PDF${exportEstimatedBytes !== null && !estimatingExport ? ` (${fmtSize(exportEstimatedBytes)})` : ""}`}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Pro Annotate & Sign Modal */}
      {editingPage && (
        <div className="fixed inset-0 z-[9999] bg-black/65 flex items-center justify-center p-3 sm:p-4">
          <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-xs border-2 border-border-strong bg-bg-surface p-3.5 sm:p-4 space-y-3 shadow-[6px_6px_0px_var(--shadow-color)]">
            <div className="flex items-center justify-between border-b border-border-base pb-2">
              <h3 className="font-bold text-[15px]">Annotate &amp; Sign — {editingPage.docName}</h3>
              <button type="button" onClick={() => setEditingPageId(null)} className="px-2.5 py-1 font-mono text-[12px] border-2 border-border-strong rounded-xs cursor-pointer">
                Close
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              {(["pen", "highlight", "text"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDrawTool(t)}
                  className={`px-2.5 py-1 rounded-xs border-2 border-border-strong font-mono uppercase font-bold cursor-pointer ${
                    drawTool === t ? "bg-text-primary text-bg-surface" : "bg-bg-warm text-text-secondary"
                  }`}
                >
                  {t === "pen" ? "✎ Pen / Sign" : t === "highlight" ? "🖍 Highlight" : "T Text"}
                </button>
              ))}
              <input type="color" value={drawColor} onChange={(e) => setDrawColor(e.target.value)} className="h-8 w-9 border-2 border-border-strong cursor-pointer" title="Ink color" />
              <input type="range" min={1} max={10} value={drawWidth} onChange={(e) => setDrawWidth(Number(e.target.value))} title="Stroke size" className="w-24" />
              {drawTool === "text" && (
                <input
                  className="input max-w-[180px] h-8 text-[12px]"
                  value={stampText}
                  onChange={(e) => setStampText(e.target.value)}
                  placeholder="Text, then click page"
                />
              )}
              <button
                type="button"
                onClick={() => {
                  const ctx = drawCanvasRef.current?.getContext("2d");
                  if (ctx && drawCanvasRef.current) {
                    ctx.clearRect(0, 0, drawCanvasRef.current.width, drawCanvasRef.current.height);
                  }
                }}
                className="px-2.5 py-1 border-2 border-border-strong rounded-xs font-mono uppercase cursor-pointer ml-auto"
              >
                Clear
              </button>
            </div>
            <div className="relative mx-auto max-h-[60vh] aspect-[3/4] bg-white border-2 border-border-strong overflow-hidden">
              {editingPage.thumbUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={editingPage.thumbUrl} alt="Page" className="absolute inset-0 w-full h-full object-contain pointer-events-none" />
              )}
              <canvas
                ref={drawCanvasRef}
                width={600}
                height={800}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerLeave={onPointerUp}
                className="absolute inset-0 w-full h-full touch-none cursor-crosshair"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingPageId(null)} className="px-3 py-1.5 border-2 border-border-strong rounded-xs text-[12px] font-mono uppercase cursor-pointer">
                Cancel
              </button>
              <button type="button" onClick={saveAnnotation} className="btn-primary text-[12px]">
                Save Annotations
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
