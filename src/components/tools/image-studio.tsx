"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";
import { useToolStep } from "@/components/tool-step-context";
import { loadRecentFileBlob, recordRecentFile } from "@/lib/recent-files";

type RailTool =
  | "select"
  | "crop"
  | "adjust"
  | "filters"
  | "bg"
  | "text"
  | "rect"
  | "circle"
  | "arrow"
  | "line"
  | "brush"
  | "eyedropper"
  | "eraser"
  | "redact"
  | "frame";

type ExportFormat = "png" | "jpeg" | "webp" | "pdf";
type CropRatio = "free" | "1:1" | "4:5" | "16:9" | "9:16" | "4:3" | "3:2";

interface AdjustState {
  exposure: number;    // -100..100
  brightness: number;  // -100..100
  contrast: number;    // -100..100
  highlights: number;  // -100..100
  shadows: number;     // -100..100
  whites: number;      // -100..100
  blacks: number;      // -100..100
  saturation: number;  // -100..100
  vibrance: number;    // -100..100
  temperature: number; // -100..100
  tint: number;        // -100..100
  hue: number;         // -180..180
  clarity: number;     // 0..100
  sharpness: number;   // 0..100
  blur: number;        // 0..20
  vignette: number;    // 0..100
  grain: number;       // 0..100
  sepia: number;       // 0..100
  fade: number;        // 0..100
  invert: boolean;
}

interface DrawStroke {
  id: string;
  tool: "brush" | "line" | "arrow" | "rect" | "circle" | "redact";
  color: string;
  size: number;
  opacity: number;
  fillShape?: boolean;
  points: { x: number; y: number }[];
}

interface TextLayer {
  id: string;
  text: string;
  x: number;
  y: number;
  size: number;
  color: string;
  font: "system-ui, sans-serif" | "Georgia, serif" | "monospace";
  bold: boolean;
  bgPill: boolean;
  shadow: boolean;
  opacity: number;
}

interface ImageLayer {
  id: string;
  name: string;
  img: HTMLImageElement;
  x: number;
  y: number;
  widthRatio: number;
  rotation: number;
  opacity: number;
  cornerRadius: number;
  flipH: boolean;
  shadow: boolean;
}

interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const DEFAULT_ADJUST: AdjustState = {
  exposure: 0,
  brightness: 0,
  contrast: 0,
  highlights: 0,
  shadows: 0,
  whites: 0,
  blacks: 0,
  saturation: 0,
  vibrance: 0,
  temperature: 0,
  tint: 0,
  hue: 0,
  clarity: 0,
  sharpness: 0,
  blur: 0,
  vignette: 0,
  grain: 0,
  sepia: 0,
  fade: 0,
  invert: false,
};

const PRESETS: { id: string; name: string; adj: Partial<AdjustState> }[] = [
  { id: "orig", name: "Original", adj: {} },
  { id: "vivid", name: "Vivid Pro", adj: { contrast: 18, saturation: 28, vibrance: 26, clarity: 20, sharpness: 18 } },
  { id: "noir", name: "B&W Noir", adj: { saturation: -100, contrast: 38, blacks: -15, vignette: 35 } },
  { id: "warm", name: "Warm Vintage", adj: { temperature: 32, sepia: 28, contrast: 10, fade: 15 } },
  { id: "cinema", name: "Teal & Orange", adj: { temperature: -22, tint: 10, contrast: 24, vibrance: 20, vignette: 25 } },
  { id: "hdr", name: "Crisp HDR", adj: { contrast: 28, highlights: -20, shadows: 24, clarity: 35, sharpness: 45 } },
  { id: "fade", name: "Matte Film", adj: { contrast: -15, fade: 35, blacks: 15, saturation: -18, grain: 18 } },
  { id: "sepia", name: "Sepia Gold", adj: { sepia: 80, contrast: 12, temperature: 20 } },
  { id: "dramatic", name: "Dramatic", adj: { exposure: -10, contrast: 45, clarity: 30, saturation: -25, vignette: 50 } },
  { id: "pastel", name: "Soft Pastel", adj: { brightness: 15, contrast: -15, fade: 20, vibrance: 22 } },
  { id: "retro", name: "Retro 90s", adj: { temperature: 18, hue: -10, contrast: 15, grain: 25 } },
  { id: "invert", name: "Negative", adj: { invert: true } },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const STUDIO_IDB_NAME = "fileswow-image-studio-db";
const STUDIO_IDB_STORE = "session";
const STUDIO_IDB_KEY = "current";

function openStudioDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      resolve(null);
      return;
    }
    try {
      const req = window.indexedDB.open(STUDIO_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STUDIO_IDB_STORE)) {
          db.createObjectStore(STUDIO_IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function saveStudioSession(payload: unknown): Promise<void> {
  const db = await openStudioDb();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STUDIO_IDB_STORE, "readwrite");
      tx.objectStore(STUDIO_IDB_STORE).put(payload, STUDIO_IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    });
  } catch {
    // Ignore IndexedDB quota errors
  }
}

async function loadStudioSession(): Promise<Record<string, unknown> | null> {
  const db = await openStudioDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STUDIO_IDB_STORE, "readonly");
      const req = tx.objectStore(STUDIO_IDB_STORE).get(STUDIO_IDB_KEY);
      req.onsuccess = () => resolve((req.result as Record<string, unknown>) || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function clearStudioSession(): Promise<void> {
  const db = await openStudioDb();
  if (!db) return;
  try {
    const tx = db.transaction(STUDIO_IDB_STORE, "readwrite");
    tx.objectStore(STUDIO_IDB_STORE).delete(STUDIO_IDB_KEY);
  } catch {
    // Ignore
  }
}

function imgToDataUrl(img: HTMLImageElement): string {
  if (img.src.startsWith("data:")) return img.src;
  const c = document.createElement("canvas");
  c.width = img.naturalWidth || img.width;
  c.height = img.naturalHeight || img.height;
  c.getContext("2d")?.drawImage(img, 0, 0);
  return c.toDataURL("image/png");
}

function dataUrlToImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image load failed"));
    img.src = src;
  });
}

function ToolSvg({ tool }: { tool: RailTool }) {
  const props = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (tool) {
    case "select":
      return <svg {...props}><path d="M5 3l14 9-6 2-3 6z" /></svg>;
    case "crop":
      return <svg {...props}><path d="M6 2v14a2 2 0 0 0 2 2h14" /><path d="M18 22V8a2 2 0 0 0-2-2H2" /></svg>;
    case "adjust":
      return <svg {...props}><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="2" y1="14" x2="6" y2="14" /><line x1="10" y1="8" x2="14" y2="8" /><line x1="18" y1="16" x2="22" y2="16" /></svg>;
    case "filters":
      return <svg {...props}><path d="M12 3l1.9 5.8L20 10.7l-6.1 1.9L12 18.5l-1.9-5.9L4 10.7l6.1-1.9z" /><path d="M19 3v4M21 5h-4" /></svg>;
    case "bg":
      return <svg {...props}><circle cx="12" cy="8" r="3.5" /><path d="M5.5 20a6.5 6.5 0 0 1 13 0" /><path d="M3 3h4M3 3v4M21 3h-4M21 3v4" /></svg>;
    case "text":
      return <svg {...props}><polyline points="4 7 4 4 20 4 20 7" /><line x1="9" y1="20" x2="15" y2="20" /><line x1="12" y1="4" x2="12" y2="20" /></svg>;
    case "rect":
      return <svg {...props}><rect x="4" y="4" width="16" height="16" rx="2" /></svg>;
    case "circle":
      return <svg {...props}><circle cx="12" cy="12" r="8.5" /></svg>;
    case "arrow":
      return <svg {...props}><line x1="5" y1="19" x2="19" y2="5" /><polyline points="9 5 19 5 19 15" /></svg>;
    case "line":
      return <svg {...props}><line x1="4" y1="20" x2="20" y2="4" /></svg>;
    case "brush":
      return <svg {...props}><path d="M18.37 2.63L14 7l-1.59-1.59a2 2 0 0 0-2.82 0L8 7l9 9 1.59-1.59a2 2 0 0 0 0-2.82L17 10l4.37-4.37a2.12 2.12 0 1 0-3-3z" /><path d="M9 8c-2 3-4 3.5-7 4l8 10c2-1 6-5 6-7" /></svg>;
    case "eyedropper":
      return <svg {...props}><path d="M2 22l5-1 11-11-4-4L3 17l-1 5z" /><path d="M14.5 5.5l4 4" /><path d="M17 3a2.12 2.12 0 0 1 3 3l-1.5 1.5-3-3L17 3z" /></svg>;
    case "eraser":
      return <svg {...props}><path d="M20 20H7L3 16c-.8-.8-.8-2 0-2.8l9.9-9.9c.8-.8 2-.8 2.8 0l5 5c.8.8.8 2 0 2.8L12 20" /><path d="M6 11l7 7" /></svg>;
    case "redact":
      return <svg {...props}><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></svg>;
    case "frame":
      return <svg {...props}><rect x="3" y="3" width="18" height="18" rx="3" /><rect x="7" y="7" width="10" height="10" rx="1" /></svg>;
  }
}

export default function ImageStudioTool({ onError }: ToolUIProps) {
  const toolStep = useToolStep();
  useEffect(() => {
    toolStep?.setHasStepFlow(true);
    return () => toolStep?.setHasStepFlow(false);
  }, [toolStep]);

  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState("edited-image");
  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);
  const [origFileSize, setOrigFileSize] = useState(0);

  const [activeTool, setActiveTool] = useState<RailTool>("adjust");
  const [adj, setAdj] = useState<AdjustState>(DEFAULT_ADJUST);
  const [activePreset, setActivePreset] = useState("orig");

  // Transform & Crop
  const [rot90, setRot90] = useState(0);
  const [fineRot, setFineRot] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [cropRatio, setCropRatio] = useState<CropRatio>("free");
  const [cropRect, setCropRect] = useState<CropRect>({ x: 0.08, y: 0.08, w: 0.84, h: 0.84 });
  const [appliedCrop, setAppliedCrop] = useState<CropRect>({ x: 0, y: 0, w: 1, h: 1 });

  // Resize
  const [outW, setOutW] = useState(1200);
  const [outH, setOutH] = useState(800);
  const [lockRatio, setLockRatio] = useState(true);

  // Frame & Screenshot Mockup
  const [cornerRadius, setCornerRadius] = useState(0);
  const [borderWidth, setBorderWidth] = useState(0);
  const [borderColor, setBorderColor] = useState("#ffffff");
  const [padding, setPadding] = useState(0);
  const [bgColor, setBgColor] = useState("#f8fafc");
  const [macFrame, setMacFrame] = useState(false);
  const [dropShadow, setDropShadow] = useState(false);

  // Draw, Eyedropper & Text
  const [drawColor, setDrawColor] = useState("#ef4444");
  const [drawSize, setDrawSize] = useState(6);
  const [drawOpacity, setDrawOpacity] = useState(1);
  const [fillShape, setFillShape] = useState(false);
  const [strokes, setStrokes] = useState<DrawStroke[]>([]);
  const [redoStrokes, setRedoStrokes] = useState<DrawStroke[]>([]);
  const [activeStroke, setActiveStroke] = useState<DrawStroke | null>(null);
  const [pickedHex, setPickedHex] = useState<string | null>(null);

  const [texts, setTexts] = useState<TextLayer[]>([]);
  const [newText, setNewText] = useState("FILESWOW");
  const [textSize, setTextSize] = useState(42);
  const [textColor, setTextColor] = useState("#ffffff");
  const [textFont, setTextFont] = useState<TextLayer["font"]>("system-ui, sans-serif");
  const [textBold, setTextBold] = useState(true);
  const [textBgPill, setTextBgPill] = useState(true);
  const [textShadow, setTextShadow] = useState(true);
  const [textOpacity, setTextOpacity] = useState(1);
  const [imageLayers, setImageLayers] = useState<ImageLayer[]>([]);
  const [selectedLayer, setSelectedLayer] = useState<{ kind: "text" | "image" | "stroke"; id: string } | null>(null);
  const [baseX, setBaseX] = useState(0);
  const [baseY, setBaseY] = useState(0);
  const [baseScale, setBaseScale] = useState(1);
  const [spacePan, setSpacePan] = useState(false);

  // Background Remove & Add Background
  const [origImgEl, setOrigImgEl] = useState<HTMLImageElement | null>(null);
  const [removingBg, setRemovingBg] = useState(false);
  const [bgKeyTol, setBgKeyTol] = useState(32);
  const [bgMode, setBgMode] = useState<"none" | "solid" | "gradient" | "image">("none");
  const [bgSolidColor, setBgSolidColor] = useState("#ffffff");
  const [bgGradStart, setBgGradStart] = useState("#0ea5e9");
  const [bgGradEnd, setBgGradEnd] = useState("#6366f1");
  const [bgGradAngle, setBgGradAngle] = useState(135);
  const [bgImageEl, setBgImageEl] = useState<HTMLImageElement | null>(null);
  const [bgBlur, setBgBlur] = useState(0);

  // Zoom & Compare
  const [zoomPct, setZoomPct] = useState<number>(100);
  const [fitMode, setFitMode] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Export Popup
  const [exportOpen, setExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>("png");
  const [exportQuality, setExportQuality] = useState(90);
  const [exportScale, setExportScale] = useState<0.5 | 1 | 2 | 3>(1);
  const [estimatedSize, setEstimatedSize] = useState<number | null>(null);
  const [estimating, setEstimating] = useState(false);
  const [copiedPng, setCopiedPng] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const histCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const dragActionRef = useRef<
    | { kind: "base"; startPt: { x: number; y: number }; origX: number; origY: number }
    | { kind: "text"; id: string; offsetX: number; offsetY: number }
    | { kind: "image"; id: string; offsetX: number; offsetY: number }
    | { kind: "stroke"; id: string; lastPt: { x: number; y: number } }
    | { kind: "pan"; startClientX: number; startClientY: number; scrollLeft: number; scrollTop: number }
    | null
  >(null);
  const restoredRef = useRef(false);

  const loadImageFromFile = useCallback(
    (file: File | null, skipRecord = false) => {
      if (!file) return;
      const isImage =
        file.type.startsWith("image/") ||
        /\.(png|jpe?g|webp|avif|gif|bmp|svg)$/i.test(file.name);
      if (!isImage) {
        onError?.("Please select or paste a valid image file.");
        return;
      }
      setOrigFileSize(file.size);
      setFileName(file.name.replace(/\.[^.]+$/, "") || "pasted-image");
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          setImgEl(img);
          setOrigImgEl(img);
          setOrigW(img.width);
          setOrigH(img.height);
          setOutW(img.width);
          setOutH(img.height);
          setAppliedCrop({ x: 0, y: 0, w: 1, h: 1 });
          setCropRect({ x: 0.08, y: 0.08, w: 0.84, h: 0.84 });
          setRot90(0);
          setFineRot(0);
          setFlipH(false);
          setFlipV(false);
          setStrokes([]);
          setRedoStrokes([]);
          setTexts([]);
          setImageLayers([]);
          setSelectedLayer(null);
          setBaseX(0);
          setBaseY(0);
          setBaseScale(1);
          setBgMode("none");
          setBgImageEl(null);
          setBgBlur(0);
          setAdj(DEFAULT_ADJUST);
          setActivePreset("orig");
          setFitMode(true);
          if (!skipRecord) {
            void recordRecentFile(file, "image-studio");
          }
        };
        if (typeof reader.result === "string") img.src = reader.result;
      };
      reader.readAsDataURL(file);
    },
    [onError]
  );

  const addImageLayerFromFile = useCallback(
    (file: File | null) => {
      if (!file) return;
      const isImage =
        file.type.startsWith("image/") ||
        /\.(png|jpe?g|webp|avif|gif|bmp|svg)$/i.test(file.name);
      if (!isImage) {
        onError?.("Please select or drop a valid image file.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const id = `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          setImageLayers((prev) => [
            ...prev,
            {
              id,
              name: file.name.replace(/\.[^.]+$/, "") || "Layer",
              img,
              x: 0.5,
              y: 0.5,
              widthRatio: 0.38,
              rotation: 0,
              opacity: 1,
              cornerRadius: 0,
              flipH: false,
              shadow: false,
            },
          ]);
          setSelectedLayer({ kind: "image", id });
          setActiveTool("select");
        };
        if (typeof reader.result === "string") img.src = reader.result;
      };
      reader.readAsDataURL(file);
    },
    [onError]
  );

  const duplicateLayer = useCallback((kind: "text" | "image" | "stroke", id: string) => {
    const newId = `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    if (kind === "text") {
      setTexts((prev) => {
        const src = prev.find((t) => t.id === id);
        if (!src) return prev;
        return [...prev, { ...src, id: newId, x: Math.min(0.95, src.x + 0.03), y: Math.min(0.95, src.y + 0.03) }];
      });
    } else if (kind === "image") {
      setImageLayers((prev) => {
        const src = prev.find((l) => l.id === id);
        if (!src) return prev;
        return [
          ...prev,
          {
            ...src,
            id: newId,
            name: `${src.name} copy`,
            x: Math.min(0.95, src.x + 0.04),
            y: Math.min(0.95, src.y + 0.04),
          },
        ];
      });
    } else {
      setStrokes((prev) => {
        const src = prev.find((s) => s.id === id);
        if (!src) return prev;
        return [
          ...prev,
          {
            ...src,
            id: newId,
            points: src.points.map((p) => ({
              x: Math.min(0.98, p.x + 0.03),
              y: Math.min(0.98, p.y + 0.03),
            })),
          },
        ];
      });
    }
    setSelectedLayer({ kind, id: newId });
  }, []);

  const duplicateBaseAsLayer = useCallback(() => {
    if (!imgEl) return;
    const id = `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setImageLayers((prev) => [
      ...prev,
      {
        id,
        name: `${fileName || "Photo"} copy`,
        img: imgEl,
        x: 0.54,
        y: 0.54,
        widthRatio: 0.45,
        rotation: 0,
        opacity: 1,
        cornerRadius: 0,
        flipH: false,
        shadow: true,
      },
    ]);
    setSelectedLayer({ kind: "image", id });
    setActiveTool("select");
  }, [imgEl, fileName]);

  const deleteLayer = useCallback((kind: "text" | "image" | "stroke", id: string) => {
    if (kind === "text") setTexts((p) => p.filter((t) => t.id !== id));
    else if (kind === "image") setImageLayers((p) => p.filter((l) => l.id !== id));
    else setStrokes((p) => p.filter((s) => s.id !== id));
    setSelectedLayer((cur) => (cur && cur.id === id ? null : cur));
  }, []);

  // Restore image from ?recentFileId=... OR auto-saved local session on reload
  useEffect(() => {
    if (restoredRef.current || typeof window === "undefined") return;
    restoredRef.current = true;
    const id = new URLSearchParams(window.location.search).get("recentFileId");
    if (id) {
      loadRecentFileBlob(id).then((f) => {
        if (f) loadImageFromFile(f, true);
      });
      return;
    }
    loadStudioSession().then(async (s) => {
      if (!s || typeof s.imgDataUrl !== "string") return;
      try {
        const curImg = await dataUrlToImg(s.imgDataUrl);
        const origImg =
          typeof s.origDataUrl === "string" && s.origDataUrl !== s.imgDataUrl
            ? await dataUrlToImg(s.origDataUrl)
            : curImg;
        const bgImg = typeof s.bgImageDataUrl === "string" ? await dataUrlToImg(s.bgImageDataUrl) : null;
        const rawLayers = Array.isArray(s.imageLayers) ? s.imageLayers : [];
        const hydratedLayers: ImageLayer[] = [];
        for (const item of rawLayers as Array<Record<string, unknown>>) {
          if (typeof item.dataUrl === "string") {
            const lImg = await dataUrlToImg(item.dataUrl);
            hydratedLayers.push({
              id: String(item.id || Date.now()),
              name: String(item.name || "Layer"),
              img: lImg,
              x: Number(item.x ?? 0.5),
              y: Number(item.y ?? 0.5),
              widthRatio: Number(item.widthRatio ?? 0.38),
              rotation: Number(item.rotation ?? 0),
              opacity: Number(item.opacity ?? 1),
              cornerRadius: Number(item.cornerRadius ?? 0),
              flipH: Boolean(item.flipH),
              shadow: Boolean(item.shadow),
            });
          }
        }
        setImgEl(curImg);
        setOrigImgEl(origImg);
        setBgImageEl(bgImg);
        setImageLayers(hydratedLayers);
        if (typeof s.fileName === "string") setFileName(s.fileName);
        if (typeof s.origFileSize === "number") setOrigFileSize(s.origFileSize);
        setOrigW(origImg.width);
        setOrigH(origImg.height);
        setOutW(typeof s.outW === "number" ? s.outW : curImg.width);
        setOutH(typeof s.outH === "number" ? s.outH : curImg.height);
        if (s.adj && typeof s.adj === "object") setAdj({ ...DEFAULT_ADJUST, ...(s.adj as Partial<AdjustState>) });
        if (typeof s.activePreset === "string") setActivePreset(s.activePreset);
        if (typeof s.rot90 === "number") setRot90(s.rot90);
        if (typeof s.fineRot === "number") setFineRot(s.fineRot);
        if (typeof s.flipH === "boolean") setFlipH(s.flipH);
        if (typeof s.flipV === "boolean") setFlipV(s.flipV);
        if (s.appliedCrop && typeof s.appliedCrop === "object") setAppliedCrop(s.appliedCrop as CropRect);
        if (typeof s.baseX === "number") setBaseX(s.baseX);
        if (typeof s.baseY === "number") setBaseY(s.baseY);
        if (typeof s.baseScale === "number") setBaseScale(s.baseScale);
        if (typeof s.bgMode === "string") setBgMode(s.bgMode as "none" | "solid" | "gradient" | "image");
        if (typeof s.bgSolidColor === "string") setBgSolidColor(s.bgSolidColor);
        if (typeof s.bgGradStart === "string") setBgGradStart(s.bgGradStart);
        if (typeof s.bgGradEnd === "string") setBgGradEnd(s.bgGradEnd);
        if (typeof s.bgGradAngle === "number") setBgGradAngle(s.bgGradAngle);
        if (typeof s.bgBlur === "number") setBgBlur(s.bgBlur);
        if (typeof s.cornerRadius === "number") setCornerRadius(s.cornerRadius);
        if (typeof s.borderWidth === "number") setBorderWidth(s.borderWidth);
        if (typeof s.borderColor === "string") setBorderColor(s.borderColor);
        if (typeof s.padding === "number") setPadding(s.padding);
        if (typeof s.bgColor === "string") setBgColor(s.bgColor);
        if (typeof s.macFrame === "boolean") setMacFrame(s.macFrame);
        if (typeof s.dropShadow === "boolean") setDropShadow(s.dropShadow);
        if (Array.isArray(s.strokes)) setStrokes(s.strokes as DrawStroke[]);
        if (Array.isArray(s.texts)) setTexts(s.texts as TextLayer[]);
        if (typeof s.activeTool === "string") setActiveTool(s.activeTool as RailTool);
        setFitMode(true);
      } catch {
        // Ignore corrupted saved session
      }
    });
  }, [loadImageFromFile]);

  // Auto-save full studio session locally in IndexedDB so page reload preserves all work
  useEffect(() => {
    if (!imgEl) return;
    const timer = setTimeout(() => {
      try {
        const imgDataUrl = imgToDataUrl(imgEl);
        const origDataUrl = origImgEl && origImgEl !== imgEl ? imgToDataUrl(origImgEl) : imgDataUrl;
        const bgImageDataUrl = bgImageEl ? imgToDataUrl(bgImageEl) : null;
        const serializedLayers = imageLayers.map((l) => ({
          id: l.id,
          name: l.name,
          dataUrl: imgToDataUrl(l.img),
          x: l.x,
          y: l.y,
          widthRatio: l.widthRatio,
          rotation: l.rotation,
          opacity: l.opacity,
          cornerRadius: l.cornerRadius,
          flipH: l.flipH,
          shadow: l.shadow,
        }));
        void saveStudioSession({
          imgDataUrl,
          origDataUrl,
          bgImageDataUrl,
          imageLayers: serializedLayers,
          fileName,
          origFileSize,
          outW,
          outH,
          adj,
          activePreset,
          rot90,
          fineRot,
          flipH,
          flipV,
          appliedCrop,
          baseX,
          baseY,
          baseScale,
          bgMode,
          bgSolidColor,
          bgGradStart,
          bgGradEnd,
          bgGradAngle,
          bgBlur,
          cornerRadius,
          borderWidth,
          borderColor,
          padding,
          bgColor,
          macFrame,
          dropShadow,
          strokes,
          texts,
          activeTool,
          savedAt: Date.now(),
        });
      } catch {
        // Ignore serialization errors
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [
    imgEl, origImgEl, bgImageEl, imageLayers, fileName, origFileSize, outW, outH,
    adj, activePreset, rot90, fineRot, flipH, flipV, appliedCrop, baseX, baseY, baseScale,
    bgMode, bgSolidColor, bgGradStart, bgGradEnd, bgGradAngle, bgBlur,
    cornerRadius, borderWidth, borderColor, padding, bgColor, macFrame, dropShadow,
    strokes, texts, activeTool,
  ]);

  // Lock body scroll in fullscreen and support Escape to exit
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (exportOpen) {
          setExportOpen(false);
        } else {
          setIsFullscreen(false);
        }
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onEsc);
    };
  }, [isFullscreen, exportOpen]);

  // Global Ctrl+V Paste & Ctrl+Z Undo
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            loadImageFromFile(file);
            break;
          }
        }
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (e.code === "Space" && !isTyping && imgEl) {
        e.preventDefault();
        setSpacePan(true);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d" && selectedLayer && !isTyping) {
        e.preventDefault();
        duplicateLayer(selectedLayer.kind, selectedLayer.id);
        return;
      }
      if ((e.key === "Delete" || e.key === "Backspace") && selectedLayer && !isTyping) {
        e.preventDefault();
        deleteLayer(selectedLayer.kind, selectedLayer.id);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        setStrokes((prev) => {
          if (prev.length === 0) return prev;
          const last = prev[prev.length - 1];
          setRedoStrokes((r) => [...r, last]);
          return prev.slice(0, -1);
        });
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") setSpacePan(false);
    };
    window.addEventListener("paste", onPaste);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("paste", onPaste);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [loadImageFromFile, imgEl, selectedLayer, duplicateLayer, deleteLayer]);

  const renderToCanvas = useCallback(
    (target: HTMLCanvasElement, scaleMultiplier = 1, showCropOverlay = false) => {
      if (!imgEl) return;
      const w = Math.max(16, Math.round(outW * scaleMultiplier));
      const h = Math.max(16, Math.round(outH * scaleMultiplier));
      target.width = w;
      target.height = h;
      const ctx = target.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.clearRect(0, 0, w, h);

      if (comparing) {
        ctx.drawImage(imgEl, 0, 0, w, h);
        ctx.restore();
        return;
      }

      const pad = padding * scaleMultiplier;
      if (pad > 0) {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, w, h);
      }

      const innerW = Math.max(10, w - pad * 2);
      const innerH = Math.max(10, h - pad * 2);
      const macBarH = macFrame ? Math.max(24, Math.round(28 * scaleMultiplier)) : 0;
      const cr = cornerRadius * scaleMultiplier;

      if (dropShadow && pad > 0) {
        ctx.save();
        ctx.shadowColor = "rgba(15,23,42,0.35)";
        ctx.shadowBlur = 28 * scaleMultiplier;
        ctx.shadowOffsetY = 12 * scaleMultiplier;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.roundRect(pad, pad, innerW, innerH, cr);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.beginPath();
      if (cr > 0) ctx.roundRect(pad, pad, innerW, innerH, cr);
      else ctx.rect(pad, pad, innerW, innerH);
      ctx.clip();

      if (macFrame) {
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(pad, pad, innerW, macBarH);
        const dotR = 5 * scaleMultiplier;
        const dotY = pad + macBarH / 2;
        ["#ef4444", "#f59e0b", "#10b981"].forEach((col, i) => {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(pad + 16 * scaleMultiplier + i * 16 * scaleMultiplier, dotY, dotR, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      const bright = Math.max(
        10,
        100 +
          adj.brightness +
          adj.exposure * 0.65 +
          (adj.shadows - adj.highlights) * 0.15 +
          (adj.whites + adj.blacks) * 0.12 +
          adj.fade * 0.12
      );
      const cont = Math.max(
        10,
        100 +
          adj.contrast +
          adj.clarity * 0.35 +
          (adj.highlights - adj.shadows) * 0.2 +
          (adj.whites - adj.blacks) * 0.15 -
          adj.fade * 0.28
      );
      const sat = Math.max(0, 100 + adj.saturation + adj.vibrance * 0.7);
      const sepiaVal = Math.max(adj.sepia, adj.temperature > 0 ? adj.temperature * 0.45 : 0);
      const hueVal = adj.hue + (adj.temperature < 0 ? adj.temperature * 0.25 : 0) + adj.tint * 0.45;

      ctx.filter = [
        `brightness(${bright}%)`,
        `contrast(${cont}%)`,
        `saturate(${sat}%)`,
        `sepia(${sepiaVal}%)`,
        `hue-rotate(${hueVal}deg)`,
        adj.blur > 0 ? `blur(${adj.blur * scaleMultiplier}px)` : "",
        adj.invert ? "invert(100%)" : "",
      ]
        .filter(Boolean)
        .join(" ");

      const sx = appliedCrop.x * imgEl.width;
      const sy = appliedCrop.y * imgEl.height;
      const sw = Math.max(1, appliedCrop.w * imgEl.width);
      const sh = Math.max(1, appliedCrop.h * imgEl.height);

      const contentH = innerH - macBarH;

      // Optional Add Background (solid, gradient, or custom photo) behind subject
      if (bgMode === "solid") {
        ctx.fillStyle = bgSolidColor;
        ctx.fillRect(pad, pad + macBarH, innerW, contentH);
      } else if (bgMode === "gradient") {
        const rad = (bgGradAngle * Math.PI) / 180;
        const cx = pad + innerW / 2;
        const cy = pad + macBarH + contentH / 2;
        const r = Math.hypot(innerW, contentH) / 2;
        const grad = ctx.createLinearGradient(
          cx - Math.cos(rad) * r,
          cy - Math.sin(rad) * r,
          cx + Math.cos(rad) * r,
          cy + Math.sin(rad) * r
        );
        grad.addColorStop(0, bgGradStart);
        grad.addColorStop(1, bgGradEnd);
        ctx.fillStyle = grad;
        ctx.fillRect(pad, pad + macBarH, innerW, contentH);
      } else if (bgMode === "image" && bgImageEl) {
        ctx.save();
        if (bgBlur > 0) ctx.filter = `blur(${bgBlur * scaleMultiplier}px)`;
        const bgAspect = bgImageEl.width / Math.max(1, bgImageEl.height);
        const boxAspect = innerW / Math.max(1, contentH);
        let bw = innerW;
        let bh = contentH;
        if (bgAspect > boxAspect) {
          bh = contentH;
          bw = bh * bgAspect;
        } else {
          bw = innerW;
          bh = bw / bgAspect;
        }
        ctx.drawImage(
          bgImageEl,
          pad + (innerW - bw) / 2,
          pad + macBarH + (contentH - bh) / 2,
          bw,
          bh
        );
        ctx.restore();
      }

      ctx.translate(pad + innerW / 2 + baseX * innerW, pad + macBarH + contentH / 2 + baseY * contentH);
      ctx.rotate(((rot90 + fineRot) * Math.PI) / 180);
      ctx.scale((flipH ? -1 : 1) * baseScale, (flipV ? -1 : 1) * baseScale);

      const isOddRot = rot90 % 180 !== 0;
      const drawW = isOddRot ? contentH : innerW;
      const drawH = isOddRot ? innerW : contentH;
      ctx.drawImage(imgEl, sx, sy, sw, sh, -drawW / 2, -drawH / 2, drawW, drawH);

      ctx.filter = "none";
      ctx.restore();

      // Sharpness / Clarity pass
      const sharpAmt = adj.sharpness + adj.clarity * 0.4;
      if (sharpAmt > 0 && scaleMultiplier <= 1) {
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        const copy = new Uint8ClampedArray(d);
        const amt = (sharpAmt / 100) * 0.65;
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const i = (y * w + x) * 4;
            for (let c = 0; c < 3; c++) {
              const lap =
                5 * copy[i + c] -
                copy[((y - 1) * w + x) * 4 + c] -
                copy[((y + 1) * w + x) * 4 + c] -
                copy[(y * w + (x - 1)) * 4 + c] -
                copy[(y * w + (x + 1)) * 4 + c];
              d[i + c] = Math.min(255, Math.max(0, copy[i + c] + (lap - copy[i + c]) * amt));
            }
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }

      // Film Grain
      if (adj.grain > 0 && scaleMultiplier <= 1) {
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        const strength = (adj.grain / 100) * 42;
        for (let i = 0; i < d.length; i += 4) {
          const n = (Math.random() - 0.5) * strength;
          d[i] = Math.min(255, Math.max(0, d[i] + n));
          d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + n));
          d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + n));
        }
        ctx.putImageData(imgData, 0, 0);
      }

      // Vignette
      if (adj.vignette > 0) {
        const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.28, w / 2, h / 2, Math.max(w, h) * 0.72);
        vg.addColorStop(0, "rgba(0,0,0,0)");
        vg.addColorStop(1, `rgba(0,0,0,${(adj.vignette / 100) * 0.78})`);
        ctx.fillStyle = vg;
        ctx.fillRect(pad, pad, innerW, innerH);
      }

      // Strokes, Shapes & Pixelate Redactions
      const allStrokes = activeStroke ? [...strokes, activeStroke] : strokes;
      for (const st of allStrokes) {
        if (st.points.length === 0) continue;
        ctx.save();
        ctx.globalAlpha = st.opacity;
        ctx.strokeStyle = st.color;
        ctx.fillStyle = st.color;
        ctx.lineWidth = st.size * scaleMultiplier;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        const p0 = { x: st.points[0].x * w, y: st.points[0].y * h };
        const p1 = { x: st.points[st.points.length - 1].x * w, y: st.points[st.points.length - 1].y * h };

        if (st.tool === "brush") {
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          for (let i = 1; i < st.points.length; i++) ctx.lineTo(st.points[i].x * w, st.points[i].y * h);
          ctx.stroke();
        } else if (st.tool === "line") {
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        } else if (st.tool === "arrow") {
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
          const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
          const head = Math.max(12, st.size * 3) * scaleMultiplier;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p1.x - head * Math.cos(ang - Math.PI / 6), p1.y - head * Math.sin(ang - Math.PI / 6));
          ctx.lineTo(p1.x - head * Math.cos(ang + Math.PI / 6), p1.y - head * Math.sin(ang + Math.PI / 6));
          ctx.closePath();
          ctx.fill();
        } else if (st.tool === "rect") {
          if (st.fillShape) ctx.fillRect(p0.x, p0.y, p1.x - p0.x, p1.y - p0.y);
          else ctx.strokeRect(p0.x, p0.y, p1.x - p0.x, p1.y - p0.y);
        } else if (st.tool === "circle") {
          const rx = Math.abs(p1.x - p0.x) / 2;
          const ry = Math.abs(p1.y - p0.y) / 2;
          ctx.beginPath();
          ctx.ellipse((p0.x + p1.x) / 2, (p0.y + p1.y) / 2, Math.max(2, rx), Math.max(2, ry), 0, 0, Math.PI * 2);
          if (st.fillShape) ctx.fill();
          else ctx.stroke();
        } else if (st.tool === "redact") {
          const rx = Math.max(0, Math.min(p0.x, p1.x));
          const ry = Math.max(0, Math.min(p0.y, p1.y));
          const rw = Math.max(4, Math.abs(p1.x - p0.x));
          const rh = Math.max(4, Math.abs(p1.y - p0.y));
          const block = Math.max(8, Math.round(st.size * 2 * scaleMultiplier));
          const imgD = ctx.getImageData(rx, ry, Math.min(rw, w - rx), Math.min(rh, h - ry));
          for (let by = 0; by < imgD.height; by += block) {
            for (let bx = 0; bx < imgD.width; bx += block) {
              const idx = (by * imgD.width + bx) * 4;
              ctx.fillStyle = `rgb(${imgD.data[idx]},${imgD.data[idx + 1]},${imgD.data[idx + 2]})`;
              ctx.fillRect(rx + bx, ry + by, block, block);
            }
          }
        }
        ctx.restore();
      }

      // Image Overlay Layers
      for (const layer of imageLayers) {
        const lw = Math.max(12, w * layer.widthRatio);
        const lh = (lw * layer.img.height) / Math.max(1, layer.img.width);
        const lx = layer.x * w;
        const ly = layer.y * h;
        ctx.save();
        ctx.globalAlpha = layer.opacity;
        ctx.translate(lx, ly);
        if (layer.rotation) ctx.rotate((layer.rotation * Math.PI) / 180);
        if (layer.flipH) ctx.scale(-1, 1);
        if (layer.shadow) {
          ctx.shadowColor = "rgba(15,23,42,0.35)";
          ctx.shadowBlur = 16 * scaleMultiplier;
          ctx.shadowOffsetY = 6 * scaleMultiplier;
        }
        const lcr = layer.cornerRadius * scaleMultiplier;
        if (lcr > 0) {
          ctx.beginPath();
          ctx.roundRect(-lw / 2, -lh / 2, lw, lh, lcr);
          ctx.clip();
        }
        ctx.drawImage(layer.img, -lw / 2, -lh / 2, lw, lh);
        ctx.restore();
      }

      // Text Layers
      for (const tl of texts) {
        ctx.save();
        ctx.globalAlpha = tl.opacity;
        const fs = tl.size * scaleMultiplier;
        ctx.font = `${tl.bold ? "bold " : ""}${fs}px ${tl.font}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const tx = tl.x * w;
        const ty = tl.y * h;
        if (tl.shadow) {
          ctx.shadowColor = "rgba(0,0,0,0.45)";
          ctx.shadowBlur = 8 * scaleMultiplier;
          ctx.shadowOffsetY = 3 * scaleMultiplier;
        }
        if (tl.bgPill) {
          const tw = ctx.measureText(tl.text).width + fs * 0.9;
          const th = fs * 1.45;
          ctx.fillStyle = "rgba(15,23,42,0.72)";
          ctx.beginPath();
          ctx.roundRect(tx - tw / 2, ty - th / 2, tw, th, th / 2);
          ctx.fill();
        }
        ctx.fillStyle = tl.color;
        ctx.fillText(tl.text, tx, ty);
        ctx.restore();
      }

      // Border
      if (borderWidth > 0) {
        const bw = borderWidth * scaleMultiplier;
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = bw;
        if (cr > 0) {
          ctx.beginPath();
          ctx.roundRect(pad + bw / 2, pad + bw / 2, innerW - bw, innerH - bw, cr);
          ctx.stroke();
        } else {
          ctx.strokeRect(pad + bw / 2, pad + bw / 2, innerW - bw, innerH - bw);
        }
      }

      // Selection box for active layer in live preview
      if (showCropOverlay && selectedLayer && activeTool === "select") {
        ctx.save();
        ctx.strokeStyle = "#087CF5";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        if (selectedLayer.kind === "image") {
          const l = imageLayers.find((x) => x.id === selectedLayer.id);
          if (l) {
            const lw = Math.max(12, w * l.widthRatio);
            const lh = (lw * l.img.height) / Math.max(1, l.img.width);
            ctx.translate(l.x * w, l.y * h);
            if (l.rotation) ctx.rotate((l.rotation * Math.PI) / 180);
            ctx.strokeRect(-lw / 2 - 4, -lh / 2 - 4, lw + 8, lh + 8);
          }
        } else if (selectedLayer.kind === "text") {
          const tl = texts.find((x) => x.id === selectedLayer.id);
          if (tl) {
            const fs = tl.size * scaleMultiplier;
            ctx.font = `${tl.bold ? "bold " : ""}${fs}px ${tl.font}`;
            const tw = Math.max(40, ctx.measureText(tl.text).width + fs * 0.9);
            const th = fs * 1.45;
            ctx.strokeRect(tl.x * w - tw / 2 - 4, tl.y * h - th / 2 - 4, tw + 8, th + 8);
          }
        } else if (selectedLayer.kind === "stroke") {
          const st = strokes.find((x) => x.id === selectedLayer.id);
          if (st && st.points.length > 0) {
            const xs = st.points.map((p) => p.x * w);
            const ys = st.points.map((p) => p.y * h);
            const minX = Math.min(...xs) - 8;
            const minY = Math.min(...ys) - 8;
            const maxX = Math.max(...xs) + 8;
            const maxY = Math.max(...ys) + 8;
            ctx.strokeRect(minX, minY, Math.max(16, maxX - minX), Math.max(16, maxY - minY));
          }
        }
        ctx.restore();
      }

      // Crop overlay
      if (showCropOverlay && activeTool === "crop") {
        const cx = cropRect.x * w;
        const cy = cropRect.y * h;
        const cw = cropRect.w * w;
        const ch = cropRect.h * h;
        ctx.fillStyle = "rgba(0,0,0,0.52)";
        ctx.fillRect(0, 0, w, cy);
        ctx.fillRect(0, cy + ch, w, h - (cy + ch));
        ctx.fillRect(0, cy, cx, ch);
        ctx.fillRect(cx + cw, cy, w - (cx + cw), ch);
        ctx.strokeStyle = "#087CF5";
        ctx.lineWidth = 3;
        ctx.strokeRect(cx, cy, cw, ch);
      }

      ctx.restore();
    },
    [
      imgEl, outW, outH, comparing, padding, bgColor, cornerRadius, macFrame, dropShadow, adj,
      appliedCrop, rot90, fineRot, flipH, flipV, baseX, baseY, baseScale,
      bgMode, bgSolidColor, bgGradStart, bgGradEnd, bgGradAngle, bgImageEl, bgBlur,
      strokes, activeStroke, texts, imageLayers, selectedLayer, borderWidth, borderColor, activeTool, cropRect,
    ]
  );

  // Draw Live Canvas + Live RGB Histogram
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imgEl) return;
    renderToCanvas(canvas, 1, true);

    const hCanvas = histCanvasRef.current;
    if (hCanvas) {
      const hCtx = hCanvas.getContext("2d");
      const sCtx = canvas.getContext("2d");
      if (hCtx && sCtx) {
        const binsR = new Uint32Array(64);
        const binsG = new Uint32Array(64);
        const binsB = new Uint32Array(64);
        const data = sCtx.getImageData(0, 0, canvas.width, canvas.height).data;
        const step = Math.max(4, Math.floor(data.length / 40000) * 4);
        for (let i = 0; i < data.length; i += step) {
          binsR[data[i] >> 2]++;
          binsG[data[i + 1] >> 2]++;
          binsB[data[i + 2] >> 2]++;
        }
        const maxV = Math.max(1, ...binsR, ...binsG, ...binsB);
        hCtx.clearRect(0, 0, hCanvas.width, hCanvas.height);
        const drawChannel = (bins: Uint32Array, col: string) => {
          hCtx.fillStyle = col;
          hCtx.beginPath();
          hCtx.moveTo(0, hCanvas.height);
          for (let i = 0; i < 64; i++) {
            const x = (i / 63) * hCanvas.width;
            const y = hCanvas.height - (bins[i] / maxV) * (hCanvas.height - 4);
            hCtx.lineTo(x, y);
          }
          hCtx.lineTo(hCanvas.width, hCanvas.height);
          hCtx.closePath();
          hCtx.fill();
        };
        drawChannel(binsR, "rgba(239,68,68,0.45)");
        drawChannel(binsG, "rgba(34,197,94,0.45)");
        drawChannel(binsB, "rgba(59,130,246,0.45)");
      }
    }
  }, [renderToCanvas, imgEl, activeTool]);

  useEffect(() => {
    if (!exportOpen || !imgEl) return;
    let cancelled = false;
    setEstimating(true);
    const timer = setTimeout(() => {
      const off = document.createElement("canvas");
      renderToCanvas(off, exportScale, false);
      if (exportFormat === "pdf") {
        const pngUrl = off.toDataURL("image/png");
        if (!cancelled) {
          setEstimatedSize(Math.round(pngUrl.length * 0.75 + 2400));
          setEstimating(false);
        }
        return;
      }
      const mime = exportFormat === "png" ? "image/png" : exportFormat === "jpeg" ? "image/jpeg" : "image/webp";
      off.toBlob(
        (blob) => {
          if (!cancelled) {
            setEstimatedSize(blob ? blob.size : null);
            setEstimating(false);
          }
        },
        mime,
        exportQuality / 100
      );
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [exportOpen, imgEl, exportFormat, exportQuality, exportScale, renderToCanvas]);

  const getNormCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  };

  const isShapeOrBrush =
    activeTool === "brush" ||
    activeTool === "line" ||
    activeTool === "arrow" ||
    activeTool === "rect" ||
    activeTool === "circle" ||
    activeTool === "redact";

  const handleCanvasDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors
    }
    if (spacePan || e.button === 1) {
      if (workspaceRef.current) {
        dragActionRef.current = {
          kind: "pan",
          startClientX: e.clientX,
          startClientY: e.clientY,
          scrollLeft: workspaceRef.current.scrollLeft,
          scrollTop: workspaceRef.current.scrollTop,
        };
      }
      return;
    }
    const pt = getNormCoords(e);
    if (activeTool === "eyedropper" && canvasRef.current) {
      const ctx = canvasRef.current.getContext("2d");
      if (ctx) {
        const px = Math.min(canvasRef.current.width - 1, Math.floor(pt.x * canvasRef.current.width));
        const py = Math.min(canvasRef.current.height - 1, Math.floor(pt.y * canvasRef.current.height));
        const d = ctx.getImageData(px, py, 1, 1).data;
        const hex = `#${[d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
        setPickedHex(hex);
        setDrawColor(hex);
      }
      return;
    }
    if (activeTool === "crop") {
      dragStartRef.current = pt;
      setCropRect({ x: pt.x, y: pt.y, w: 0.01, h: 0.01 });
      return;
    }
    if (activeTool === "eraser") {
      setStrokes((prev) =>
        prev.filter((st) => !st.points.some((p) => Math.hypot(p.x - pt.x, p.y - pt.y) < 0.04))
      );
      return;
    }
    if (isShapeOrBrush) {
      setRedoStrokes([]);
      setActiveStroke({
        id: String(Date.now()),
        tool: activeTool as DrawStroke["tool"],
        color: drawColor,
        size: drawSize,
        opacity: drawOpacity,
        fillShape,
        points: [pt],
      });
      return;
    }
    // Hit-test topmost text layer
    const hitText = [...texts].reverse().find((t) => Math.abs(t.x - pt.x) < 0.16 && Math.abs(t.y - pt.y) < 0.08);
    if (hitText) {
      setSelectedLayer({ kind: "text", id: hitText.id });
      dragActionRef.current = { kind: "text", id: hitText.id, offsetX: hitText.x - pt.x, offsetY: hitText.y - pt.y };
      return;
    }
    // Hit-test topmost image layer
    const hitImg = [...imageLayers].reverse().find((l) => {
      const halfW = l.widthRatio / 2;
      const aspect = (l.img.height / Math.max(1, l.img.width)) * (outW / Math.max(1, outH));
      const halfH = (l.widthRatio * aspect) / 2;
      return Math.abs(l.x - pt.x) <= halfW + 0.02 && Math.abs(l.y - pt.y) <= halfH + 0.02;
    });
    if (hitImg) {
      setSelectedLayer({ kind: "image", id: hitImg.id });
      dragActionRef.current = { kind: "image", id: hitImg.id, offsetX: hitImg.x - pt.x, offsetY: hitImg.y - pt.y };
      return;
    }
    // Hit-test topmost shape/brush stroke
    const hitStroke = [...strokes].reverse().find((st) => {
      if (st.points.length === 0) return false;
      const xs = st.points.map((p) => p.x);
      const ys = st.points.map((p) => p.y);
      const minX = Math.min(...xs) - 0.03;
      const maxX = Math.max(...xs) + 0.03;
      const minY = Math.min(...ys) - 0.03;
      const maxY = Math.max(...ys) + 0.03;
      return pt.x >= minX && pt.x <= maxX && pt.y >= minY && pt.y <= maxY;
    });
    if (hitStroke) {
      setSelectedLayer({ kind: "stroke", id: hitStroke.id });
      dragActionRef.current = { kind: "stroke", id: hitStroke.id, lastPt: pt };
      return;
    }
    setSelectedLayer(null);
    // Dragging on empty canvas in Move mode moves the base photo itself
    if (activeTool === "select") {
      dragActionRef.current = {
        kind: "base",
        startPt: pt,
        origX: baseX,
        origY: baseY,
      };
    }
  };

  const handleCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const action = dragActionRef.current;
    if (action?.kind === "pan" && workspaceRef.current) {
      workspaceRef.current.scrollLeft = action.scrollLeft - (e.clientX - action.startClientX);
      workspaceRef.current.scrollTop = action.scrollTop - (e.clientY - action.startClientY);
      return;
    }
    const pt = getNormCoords(e);
    if (activeTool === "crop" && dragStartRef.current) {
      const sx = dragStartRef.current.x;
      const sy = dragStartRef.current.y;
      let w = Math.abs(pt.x - sx);
      let h = Math.abs(pt.y - sy);
      if (cropRatio !== "free") {
        const [rw, rh] = cropRatio.split(":").map(Number);
        const targetAspect = (rw / rh) * (outH / outW);
        h = w / targetAspect;
      }
      const x = Math.min(sx, pt.x);
      const y = Math.min(sy, pt.y);
      setCropRect({ x, y, w: Math.min(1 - x, w), h: Math.min(1 - y, h) });
      return;
    }
    if (activeStroke) {
      setActiveStroke((prev) => (prev ? { ...prev, points: [...prev.points, pt] } : null));
      return;
    }
    if (action?.kind === "base") {
      setBaseX(action.origX + (pt.x - action.startPt.x));
      setBaseY(action.origY + (pt.y - action.startPt.y));
    } else if (action?.kind === "text") {
      setTexts((prev) =>
        prev.map((t) => (t.id === action.id ? { ...t, x: pt.x + action.offsetX, y: pt.y + action.offsetY } : t))
      );
    } else if (action?.kind === "image") {
      setImageLayers((prev) =>
        prev.map((l) => (l.id === action.id ? { ...l, x: pt.x + action.offsetX, y: pt.y + action.offsetY } : l))
      );
    } else if (action?.kind === "stroke") {
      const dx = pt.x - action.lastPt.x;
      const dy = pt.y - action.lastPt.y;
      action.lastPt = pt;
      setStrokes((prev) =>
        prev.map((s) =>
          s.id === action.id
            ? { ...s, points: s.points.map((p) => ({ x: p.x + dx, y: p.y + dy })) }
            : s
        )
      );
    }
  };

  const handleCanvasUp = (e?: React.PointerEvent<HTMLCanvasElement>) => {
    if (e) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
    }
    if (activeTool === "crop" && dragStartRef.current) {
      dragStartRef.current = null;
      return;
    }
    if (activeStroke) {
      setStrokes((prev) => [...prev, activeStroke]);
      setSelectedLayer({ kind: "stroke", id: activeStroke.id });
      setActiveStroke(null);
    }
    dragActionRef.current = null;
  };

  const applyCropSelection = () => {
    if (cropRect.w < 0.04 || cropRect.h < 0.04) return;
    setOutW(Math.round(outW * cropRect.w));
    setOutH(Math.round(outH * cropRect.h));
    setAppliedCrop((prev) => ({
      x: prev.x + cropRect.x * prev.w,
      y: prev.y + cropRect.y * prev.h,
      w: prev.w * cropRect.w,
      h: prev.h * cropRect.h,
    }));
    setCropRect({ x: 0.08, y: 0.08, w: 0.84, h: 0.84 });
    setActiveTool("adjust");
  };

  const handleCopyPng = () => {
    if (!imgEl || !navigator.clipboard) return;
    const off = document.createElement("canvas");
    renderToCanvas(off, 1, false);
    off.toBlob(async (blob) => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setCopiedPng(true);
        setTimeout(() => setCopiedPng(false), 1800);
      } catch {
        onError?.("Clipboard write failed in this browser.");
      }
    }, "image/png");
  };

  const handleDownloadExport = async () => {
    if (!imgEl) return;
    const off = document.createElement("canvas");
    renderToCanvas(off, exportScale, false);
    if (exportFormat === "pdf") {
      const { jsPDF } = await import("jspdf");
      const wMm = 210;
      const hMm = (off.height * wMm) / off.width;
      const doc = new jsPDF({
        orientation: off.width >= off.height ? "landscape" : "portrait",
        unit: "mm",
        format: [wMm, hMm],
      });
      doc.addImage(off.toDataURL("image/png"), "PNG", 0, 0, wMm, hMm, undefined, "FAST");
      const pdfName = `${fileName}-studio.pdf`;
      const pdfBlob = doc.output("blob");
      void recordRecentFile(new File([pdfBlob], pdfName, { type: "application/pdf" }), "pdf-studio");
      doc.save(pdfName);
      setExportOpen(false);
      return;
    }
    const mime = exportFormat === "png" ? "image/png" : exportFormat === "jpeg" ? "image/jpeg" : "image/webp";
    const outName = `${fileName}-studio.${exportFormat === "jpeg" ? "jpg" : exportFormat}`;
    off.toBlob(
      (blob) => {
        if (!blob) return;
        void recordRecentFile(new File([blob], outName, { type: mime }), "image-studio");
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = outName;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setExportOpen(false);
      },
      mime,
      exportQuality / 100
    );
  };

  const resetAllEdits = () => {
    setAdj(DEFAULT_ADJUST);
    setActivePreset("orig");
    setRot90(0);
    setFineRot(0);
    setFlipH(false);
    setFlipV(false);
    setAppliedCrop({ x: 0, y: 0, w: 1, h: 1 });
    setCropRect({ x: 0.08, y: 0.08, w: 0.84, h: 0.84 });
    setStrokes([]);
    setRedoStrokes([]);
    setTexts([]);
    setImageLayers([]);
    setSelectedLayer(null);
    setBaseX(0);
    setBaseY(0);
    setBaseScale(1);
    setBgMode("none");
    setBgImageEl(null);
    setBgBlur(0);
    setCornerRadius(0);
    setBorderWidth(0);
    setPadding(0);
    setMacFrame(false);
    setDropShadow(false);
    if (origImgEl) {
      setImgEl(origImgEl);
      setOutW(origImgEl.width);
      setOutH(origImgEl.height);
    } else if (imgEl) {
      setOutW(imgEl.width);
      setOutH(imgEl.height);
    }
  };

  const handleRemoveBgAI = async () => {
    const src = origImgEl || imgEl;
    if (!src || removingBg) return;
    setRemovingBg(true);
    try {
      const tmp = document.createElement("canvas");
      tmp.width = src.width;
      tmp.height = src.height;
      tmp.getContext("2d")?.drawImage(src, 0, 0);
      const srcBlob = await new Promise<Blob>((res, rej) =>
        tmp.toBlob((b) => (b ? res(b) : rej(new Error("Canvas failed"))), "image/png")
      );
      const { removeBackground } = await import("@imgly/background-removal");
      const outBlob = await removeBackground(srcBlob);
      const url = URL.createObjectURL(outBlob);
      const nextImg = new Image();
      nextImg.onload = () => {
        URL.revokeObjectURL(url);
        setImgEl(nextImg);
        setRemovingBg(false);
      };
      nextImg.onerror = () => {
        URL.revokeObjectURL(url);
        setRemovingBg(false);
        onError?.("Failed to load background-removed image.");
      };
      nextImg.src = url;
    } catch {
      setRemovingBg(false);
      onError?.("AI background removal failed. Try Quick Backdrop Remove below.");
    }
  };

  const handleQuickRemoveBackdrop = () => {
    const src = origImgEl || imgEl;
    if (!src) return;
    const c = document.createElement("canvas");
    c.width = src.width;
    c.height = src.height;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(src, 0, 0);
    const imgData = ctx.getImageData(0, 0, c.width, c.height);
    const d = imgData.data;
    const corners = [
      0,
      (c.width - 1) * 4,
      (c.height - 1) * c.width * 4,
      ((c.height - 1) * c.width + (c.width - 1)) * 4,
    ];
    let rSum = 0;
    let gSum = 0;
    let bSum = 0;
    corners.forEach((idx) => {
      rSum += d[idx];
      gSum += d[idx + 1];
      bSum += d[idx + 2];
    });
    const br = rSum / 4;
    const bg = gSum / 4;
    const bb = bSum / 4;
    const tol = bgKeyTol * 2.2;
    for (let i = 0; i < d.length; i += 4) {
      const dist = Math.hypot(d[i] - br, d[i + 1] - bg, d[i + 2] - bb);
      if (dist < tol) {
        d[i + 3] = 0;
      } else if (dist < tol + 22) {
        d[i + 3] = Math.round(((dist - tol) / 22) * d[i + 3]);
      }
    }
    ctx.putImageData(imgData, 0, 0);
    const nextImg = new Image();
    nextImg.onload = () => setImgEl(nextImg);
    nextImg.src = c.toDataURL("image/png");
  };

  const handleLoadBgImage = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        setBgImageEl(img);
        setBgMode("image");
      };
      if (typeof reader.result === "string") img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const renderSlider = (key: keyof AdjustState, label: string, min: number, max: number) => (
    <div key={key}>
      <div
        className="flex justify-between text-xs mb-1 select-none cursor-pointer"
        title="Double-click to reset"
        onDoubleClick={() => {
          setActivePreset("custom");
          setAdj((p) => ({ ...p, [key]: 0 }));
        }}
      >
        <span className="font-medium text-text-primary">{label}</span>
        <span className="font-mono text-text-secondary">{String(adj[key])}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={Number(adj[key])}
        onChange={(e) => {
          setActivePreset("custom");
          setAdj((p) => ({ ...p, [key]: Number(e.target.value) }));
        }}
        className="w-full accent-[#087CF5] cursor-pointer"
      />
    </div>
  );

  const RAIL_ITEMS: { id: RailTool; label: string }[] = [
    { id: "select", label: "Move, Drag & Layers" },
    { id: "crop", label: "Crop & Resize" },
    { id: "adjust", label: "Light & Color" },
    { id: "filters", label: "Presets & LUTs" },
    { id: "bg", label: "Remove & Add Background" },
    { id: "text", label: "Text & Watermark" },
    { id: "rect", label: "Rectangle" },
    { id: "circle", label: "Circle / Ellipse" },
    { id: "arrow", label: "Arrow" },
    { id: "line", label: "Line" },
    { id: "brush", label: "Brush" },
    { id: "eyedropper", label: "Eyedropper" },
    { id: "eraser", label: "Eraser" },
    { id: "redact", label: "Pixelate / Redact" },
    { id: "frame", label: "Frame & Mockup" },
  ];

  const savingsPct = useMemo(() => {
    if (!origFileSize || !estimatedSize) return null;
    return Math.round(((origFileSize - estimatedSize) / origFileSize) * 100);
  }, [origFileSize, estimatedSize]);

  return (
    <div
      className={
        isFullscreen && imgEl
          ? "fixed inset-0 z-[9990] w-screen max-w-full box-border bg-bg-base p-2 sm:p-3 flex flex-col gap-2 overflow-hidden"
          : "space-y-3"
      }
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingFile(true);
      }}
      onDragLeave={() => setIsDraggingFile(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingFile(false);
        const f = e.dataTransfer.files?.[0];
        if (!f) return;
        if (imgEl) {
          addImageLayerFromFile(f);
        } else {
          loadImageFromFile(f);
        }
      }}
    >
      {/* Top Action Bar */}
      {imgEl && (
        <div className="w-full min-w-0 px-2.5 py-2 rounded-xl bg-bg-surface border border-border-base flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 shrink-0">
            <label className="btn-primary px-2.5 py-1.5 text-xs whitespace-nowrap cursor-pointer">
              + Open Photo
              <input
                type="file"
                accept="image/*"
                onChange={(e) => loadImageFromFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setImgEl(null);
                setOrigImgEl(null);
                setIsFullscreen(false);
                void clearStudioSession();
              }}
              title="Close current photo and clear auto-saved session"
              className="px-2 py-1.5 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-secondary hover:text-danger whitespace-nowrap cursor-pointer"
            >
              ✕ Close
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={strokes.length === 0}
              onClick={() => {
                const last = strokes[strokes.length - 1];
                setRedoStrokes((r) => [...r, last]);
                setStrokes((s) => s.slice(0, -1));
              }}
              className="px-2 py-1.5 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-secondary disabled:opacity-40 whitespace-nowrap cursor-pointer"
            >
              ↺ Undo
            </button>
            <button
              type="button"
              disabled={redoStrokes.length === 0}
              onClick={() => {
                const last = redoStrokes[redoStrokes.length - 1];
                setStrokes((s) => [...s, last]);
                setRedoStrokes((r) => r.slice(0, -1));
              }}
              className="px-2 py-1.5 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-secondary disabled:opacity-40 whitespace-nowrap cursor-pointer"
            >
              ↻ Redo
            </button>
            <button
              type="button"
              onMouseDown={() => setComparing(true)}
              onMouseUp={() => setComparing(false)}
              onMouseLeave={() => setComparing(false)}
              onClick={() => setComparing((v) => !v)}
              className={`px-2 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap cursor-pointer ${
                comparing ? "bg-[#087CF5] text-white border-[#087CF5]" : "bg-bg-base text-text-secondary border-border-base"
              }`}
            >
              {comparing ? "Original" : "Compare"}
            </button>
            <button
              type="button"
              onClick={resetAllEdits}
              className="px-2 py-1.5 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-secondary hover:text-danger whitespace-nowrap cursor-pointer"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => {
                if (selectedLayer) {
                  duplicateLayer(selectedLayer.kind, selectedLayer.id);
                } else {
                  duplicateBaseAsLayer();
                }
              }}
              title="Duplicate selected layer or base photo (Ctrl+D)"
              className="px-2 py-1.5 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-primary hover:border-[#087CF5] whitespace-nowrap cursor-pointer"
            >
              ⧉ Duplicate
            </button>
            <button
              type="button"
              onClick={handleCopyPng}
              className="px-2 py-1.5 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-primary hover:border-[#087CF5] whitespace-nowrap cursor-pointer"
            >
              {copiedPng ? "Copied ✓" : "Copy PNG"}
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen((v) => !v)}
              title={isFullscreen ? "Exit Fullscreen (Esc)" : "Fullscreen Workspace"}
              className={`px-2 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap cursor-pointer inline-flex items-center gap-1 ${
                isFullscreen
                  ? "bg-[#087CF5] text-white border-[#087CF5]"
                  : "bg-bg-base text-text-primary border-border-base hover:border-[#087CF5]"
              }`}
            >
              {isFullscreen ? (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
                </svg>
              ) : (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                </svg>
              )}
              <span>{isFullscreen ? "Exit" : "Fullscreen"}</span>
            </button>
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="btn-primary px-3 py-1.5 text-xs whitespace-nowrap cursor-pointer"
            >
              Export...
            </button>
          </div>
        </div>
      )}

      {!imgEl ? (
        <label
          className={`block border-2 border-dashed border-border-strong rounded-xs transition-colors p-10 sm:p-16 text-center cursor-pointer shadow-[4px_4px_0px_var(--shadow-color)] ${
            isDraggingFile ? "bg-bg-warm" : "bg-bg-surface hover:bg-bg-warm"
          }`}
        >
          <div className="w-12 h-12 mx-auto mb-4 rounded-xs border-2 border-border-strong bg-bg-warm flex items-center justify-center text-text-primary">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
          </div>
          <h2 className="text-[20px] font-bold text-text-primary mb-1.5">
            Drop a photo to edit
          </h2>
          <p className="text-[13.5px] text-text-secondary max-w-md mx-auto mb-6">
            JPEG, PNG, WebP, AVIF, GIF, or paste a screenshot (Ctrl + V)
          </p>
          <span className="btn-primary inline-flex items-center justify-center">
            Select Photo
          </span>
          <p className="mt-5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
            Runs in this browser · nothing uploaded
          </p>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => loadImageFromFile(e.target.files?.[0] || null)}
            className="hidden"
          />
        </label>
      ) : (
        <div
          className={`w-full min-w-0 rounded-xl border border-border-base bg-bg-surface overflow-hidden flex flex-col ${
            isFullscreen ? "flex-1 min-h-0" : ""
          }`}
        >
          {/* 3-Pane Studio Body */}
          <div className={`w-full min-w-0 flex flex-col lg:flex-row ${isFullscreen ? "flex-1 min-h-0" : "min-h-[620px]"}`}>
            {/* 1. Left Vertical Crisp SVG Tool Rail */}
            <div className="lg:w-12 border-b lg:border-b-0 lg:border-r border-border-base bg-bg-base/70 p-1 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-y-auto shrink-0">
              {RAIL_ITEMS.map((item) => {
                const active = activeTool === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    onClick={() => setActiveTool(item.id)}
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 cursor-pointer transition-all ${
                      active
                        ? "bg-[#087CF5] text-white shadow-sm"
                        : "text-text-secondary hover:bg-bg-surface hover:text-text-primary"
                    }`}
                  >
                    <ToolSvg tool={item.id} />
                  </button>
                );
              })}
            </div>

            {/* 2. Center Canvas Workspace + Floating Zoom Pill */}
            <div
              ref={workspaceRef}
              className={`relative flex-1 min-w-0 flex items-center justify-center p-2.5 sm:p-4 overflow-auto ${
                isFullscreen ? "min-h-0 h-full" : "min-h-[300px] sm:min-h-[440px] max-h-[55vh] lg:max-h-[640px]"
              }`}
              style={{
                backgroundImage:
                  "linear-gradient(45deg, rgba(148,163,184,0.08) 25%, transparent 25%), linear-gradient(-45deg, rgba(148,163,184,0.08) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(148,163,184,0.08) 75%), linear-gradient(-45deg, transparent 75%, rgba(148,163,184,0.08) 75%)",
                backgroundSize: "20px 20px",
                backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0",
              }}
            >
              <canvas
                ref={canvasRef}
                onPointerDown={handleCanvasDown}
                onPointerMove={handleCanvasMove}
                onPointerUp={handleCanvasUp}
                onPointerCancel={handleCanvasUp}
                style={
                  fitMode
                    ? { maxWidth: "100%", maxHeight: isFullscreen ? "100%" : "50vh", width: "auto", height: "auto" }
                    : { width: `${Math.round((outW * zoomPct) / 100)}px`, height: "auto" }
                }
                className={`rounded border border-border-base/70 shadow-sm touch-none ${
                  spacePan
                    ? "cursor-grab active:cursor-grabbing"
                    : activeTool === "select"
                    ? "cursor-move"
                    : activeTool === "crop" || isShapeOrBrush || activeTool === "eraser" || activeTool === "eyedropper"
                    ? "cursor-crosshair"
                    : "cursor-default"
                }`}
              />

              {/* Floating Bottom Zoom Pill */}
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl bg-bg-surface border border-border-strong shadow-lg flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-semibold max-w-[95%]">
                <button
                  type="button"
                  onClick={() => {
                    setFitMode(false);
                    setZoomPct((z) => Math.max(25, z - 25));
                  }}
                  className="px-1.5 py-0.5 rounded hover:bg-bg-base cursor-pointer"
                >
                  −
                </button>
                {[25, 50, 100, 200].map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => {
                      setFitMode(false);
                      setZoomPct(z);
                    }}
                    className={`px-1.5 py-0.5 rounded cursor-pointer ${
                      z < 100 ? "hidden sm:inline-block" : ""
                    } ${
                      !fitMode && zoomPct === z ? "bg-[#087CF5] text-white" : "text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    {z}%
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setFitMode(false);
                    setZoomPct((z) => Math.min(300, z + 25));
                  }}
                  className="px-1.5 py-0.5 rounded hover:bg-bg-base cursor-pointer"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => setFitMode(true)}
                  className={`px-2 py-0.5 rounded cursor-pointer ${
                    fitMode ? "bg-[#087CF5] text-white" : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  Fit
                </button>
                <span className="w-px h-3.5 bg-border-base mx-0.5" />
                <button
                  type="button"
                  onClick={() => setIsFullscreen((v) => !v)}
                  title={isFullscreen ? "Exit Fullscreen (Esc)" : "Fullscreen"}
                  className={`p-1 rounded cursor-pointer ${
                    isFullscreen ? "bg-[#087CF5] text-white" : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {isFullscreen ? (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
                    </svg>
                  ) : (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* 3. Right Inspector Panel */}
            <div
              className={`w-full lg:w-72 xl:w-80 min-w-0 border-t lg:border-t-0 lg:border-l border-border-base bg-bg-surface p-3.5 overflow-y-auto space-y-4 shrink-0 ${
                isFullscreen ? "max-h-[38vh] lg:max-h-none lg:h-full" : "max-h-[42vh] lg:max-h-[640px]"
              }`}
            >
              {activeTool === "adjust" && (
                <>
                  {/* Live RGB Histogram */}
                  <div className="p-2.5 rounded-lg bg-bg-base border border-border-base">
                    <div className="text-[10px] font-bold tracking-wider uppercase text-text-tertiary mb-1.5">RGB HISTOGRAM</div>
                    <canvas ref={histCanvasRef} width={260} height={64} className="w-full h-16 rounded-xs" />
                  </div>

                  <div className="space-y-2.5">
                    <div className="text-[11px] font-bold tracking-wider uppercase text-text-tertiary">LIGHT</div>
                    {renderSlider("exposure", "Exposure", -100, 100)}
                    {renderSlider("brightness", "Brightness", -100, 100)}
                    {renderSlider("contrast", "Contrast", -100, 100)}
                    {renderSlider("highlights", "Highlights", -100, 100)}
                    {renderSlider("shadows", "Shadows", -100, 100)}
                    {renderSlider("whites", "Whites", -100, 100)}
                    {renderSlider("blacks", "Blacks", -100, 100)}
                  </div>
                  <div className="pt-3 border-t border-border-base space-y-2.5">
                    <div className="text-[11px] font-bold tracking-wider uppercase text-text-tertiary">COLOR</div>
                    {renderSlider("saturation", "Saturation", -100, 100)}
                    {renderSlider("vibrance", "Vibrance", -100, 100)}
                    {renderSlider("temperature", "Temperature", -100, 100)}
                    {renderSlider("tint", "Tint", -100, 100)}
                    {renderSlider("hue", "Hue Rotate", -180, 180)}
                  </div>
                  <div className="pt-3 border-t border-border-base space-y-2.5">
                    <div className="text-[11px] font-bold tracking-wider uppercase text-text-tertiary">DETAIL</div>
                    {renderSlider("clarity", "Clarity", 0, 100)}
                    {renderSlider("sharpness", "Sharpness", 0, 100)}
                    {renderSlider("blur", "Blur", 0, 20)}
                  </div>
                  <div className="pt-3 border-t border-border-base space-y-2.5">
                    <div className="text-[11px] font-bold tracking-wider uppercase text-text-tertiary">EFFECTS</div>
                    {renderSlider("vignette", "Vignette", 0, 100)}
                    {renderSlider("grain", "Grain", 0, 100)}
                    {renderSlider("fade", "Matte Fade", 0, 100)}
                  </div>
                  <p className="text-[11px] text-text-tertiary pt-1">
                    Double-click a label to reset it. Edits are non-destructive.
                  </p>
                </>
              )}

              {activeTool === "filters" && (
                <div className="space-y-3">
                  <div className="text-[11px] font-bold tracking-wider uppercase text-text-tertiary">ADOBE-STYLE PRESETS</div>
                  <div className="grid grid-cols-2 gap-2">
                    {PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setActivePreset(p.id);
                          setAdj({ ...DEFAULT_ADJUST, ...p.adj });
                        }}
                        className={`py-2 px-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                          activePreset === p.id ? "bg-[#087CF5] text-white border-[#087CF5]" : "bg-bg-base border-border-base text-text-primary"
                        }`}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                  <div className="pt-3 border-t border-border-base space-y-2.5">
                    {renderSlider("sepia", "Sepia", 0, 100)}
                    <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={adj.invert}
                        onChange={(e) => setAdj((p) => ({ ...p, invert: e.target.checked }))}
                        className="accent-[#087CF5]"
                      />
                      Invert Colors
                    </label>
                  </div>
                </div>
              )}

              {activeTool === "bg" && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold tracking-wider uppercase text-text-tertiary">
                      REMOVE BACKGROUND
                    </div>
                    <button
                      type="button"
                      disabled={removingBg}
                      onClick={handleRemoveBgAI}
                      className="btn-primary w-full py-2 text-xs cursor-pointer disabled:opacity-60"
                    >
                      {removingBg ? "Removing Background..." : "✨ AI Remove Background"}
                    </button>
                    <div className="p-2.5 rounded-lg bg-bg-base border border-border-base space-y-2">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-text-secondary">Quick Backdrop Tolerance</span>
                        <span className="font-mono font-bold">{bgKeyTol}</span>
                      </div>
                      <input
                        type="range"
                        min={5}
                        max={85}
                        value={bgKeyTol}
                        onChange={(e) => setBgKeyTol(Number(e.target.value))}
                        className="w-full accent-[#087CF5]"
                      />
                      <button
                        type="button"
                        onClick={handleQuickRemoveBackdrop}
                        className="w-full py-1.5 rounded-lg border border-border-base bg-bg-surface text-xs font-semibold hover:border-[#087CF5] cursor-pointer"
                      >
                        Quick Remove Solid / White BG
                      </button>
                    </div>
                    {origImgEl && imgEl !== origImgEl && (
                      <button
                        type="button"
                        onClick={() => setImgEl(origImgEl)}
                        className="w-full py-1.5 rounded-lg border border-border-base bg-bg-base text-xs font-semibold text-text-secondary hover:text-text-primary cursor-pointer"
                      >
                        ↺ Restore Original Photo
                      </button>
                    )}
                  </div>

                  <div className="pt-3 border-t border-border-base space-y-3">
                    <div className="text-[11px] font-bold tracking-wider uppercase text-text-tertiary">
                      ADD BACKGROUND
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {(
                        [
                          ["none", "None"],
                          ["solid", "Color"],
                          ["gradient", "Grad"],
                          ["image", "Photo"],
                        ] as const
                      ).map(([mode, lbl]) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setBgMode(mode)}
                          className={`py-1.5 rounded text-[11px] font-semibold border cursor-pointer ${
                            bgMode === mode
                              ? "bg-[#087CF5] text-white border-[#087CF5]"
                              : "bg-bg-base border-border-base text-text-secondary"
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>

                    {bgMode === "solid" && (
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap gap-1.5">
                          {["#ffffff", "#0f172a", "#e2e8f0", "#087cf5", "#fef3c7", "#fb7185", "#10b981", "#8b5cf6"].map((col) => (
                            <button
                              key={col}
                              type="button"
                              onClick={() => setBgSolidColor(col)}
                              className={`w-6 h-6 rounded border cursor-pointer ${
                                bgSolidColor === col ? "ring-2 ring-[#087CF5]" : "border-border-strong"
                              }`}
                              style={{ backgroundColor: col }}
                            />
                          ))}
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span>Custom Color</span>
                          <input
                            type="color"
                            value={bgSolidColor}
                            onChange={(e) => setBgSolidColor(e.target.value)}
                            className="w-12 h-7 rounded cursor-pointer"
                          />
                        </div>
                      </div>
                    )}

                    {bgMode === "gradient" && (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { name: "Ocean", a: "#0ea5e9", b: "#6366f1" },
                            { name: "Sunset", a: "#f97316", b: "#ec4899" },
                            { name: "Studio", a: "#1e293b", b: "#0f172a" },
                            { name: "Mint", a: "#10b981", b: "#06b6d4" },
                            { name: "Peach", a: "#fde68a", b: "#fda4af" },
                            { name: "Neon", a: "#a855f7", b: "#ec4899" },
                          ].map((g) => (
                            <button
                              key={g.name}
                              type="button"
                              onClick={() => {
                                setBgGradStart(g.a);
                                setBgGradEnd(g.b);
                              }}
                              className="py-1.5 rounded text-[11px] font-semibold text-white border border-black/10 cursor-pointer"
                              style={{ background: `linear-gradient(135deg, ${g.a}, ${g.b})` }}
                            >
                              {g.name}
                            </button>
                          ))}
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <label className="flex items-center justify-between">
                            <span>Start</span>
                            <input type="color" value={bgGradStart} onChange={(e) => setBgGradStart(e.target.value)} className="w-9 h-6 rounded cursor-pointer" />
                          </label>
                          <label className="flex items-center justify-between">
                            <span>End</span>
                            <input type="color" value={bgGradEnd} onChange={(e) => setBgGradEnd(e.target.value)} className="w-9 h-6 rounded cursor-pointer" />
                          </label>
                        </div>
                        <div>
                          <div className="flex justify-between text-[11px] mb-0.5">
                            <span>Angle</span>
                            <span className="font-mono">{bgGradAngle}°</span>
                          </div>
                          <input type="range" min={0} max={360} value={bgGradAngle} onChange={(e) => setBgGradAngle(Number(e.target.value))} className="w-full accent-[#087CF5]" />
                        </div>
                      </div>
                    )}

                    {bgMode === "image" && (
                      <div className="space-y-2.5">
                        <label className="btn-primary w-full py-2 text-xs text-center block cursor-pointer">
                          {bgImageEl ? "Change Background Photo" : "+ Choose Background Photo"}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleLoadBgImage(e.target.files?.[0] || null)}
                            className="hidden"
                          />
                        </label>
                        <div>
                          <div className="flex justify-between text-[11px] mb-0.5">
                            <span>Background Blur (Bokeh)</span>
                            <span className="font-mono">{bgBlur} px</span>
                          </div>
                          <input type="range" min={0} max={24} value={bgBlur} onChange={(e) => setBgBlur(Number(e.target.value))} className="w-full accent-[#087CF5]" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTool === "crop" && (
                <div className="space-y-4">
                  <div className="text-[11px] font-bold tracking-wider uppercase text-text-tertiary">CROP & TRANSFORM</div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(["free", "1:1", "4:5", "16:9", "9:16", "4:3", "3:2"] as CropRatio[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setCropRatio(r)}
                        className={`py-1.5 rounded text-[11px] font-semibold border cursor-pointer ${
                          cropRatio === r ? "bg-[#087CF5] text-white border-[#087CF5]" : "bg-bg-base border-border-base"
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                  <button type="button" onClick={applyCropSelection} className="btn-primary w-full py-2 text-xs cursor-pointer">
                    Apply Crop
                  </button>

                  <div className="pt-3 border-t border-border-base space-y-2">
                    <div className="text-[11px] font-bold tracking-wider uppercase text-text-tertiary">ROTATE & FLIP</div>
                    <div className="grid grid-cols-4 gap-1.5">
                      <button type="button" onClick={() => setRot90((r) => (r + 270) % 360)} className="py-2 rounded-lg border border-border-base bg-bg-base text-xs font-semibold cursor-pointer">↺ 90°</button>
                      <button type="button" onClick={() => setRot90((r) => (r + 90) % 360)} className="py-2 rounded-lg border border-border-base bg-bg-base text-xs font-semibold cursor-pointer">↻ 90°</button>
                      <button type="button" onClick={() => setFlipH((v) => !v)} className={`py-2 rounded-lg border text-xs font-semibold cursor-pointer ${flipH ? "bg-[#087CF5] text-white border-[#087CF5]" : "bg-bg-base border-border-base"}`}>Flip H</button>
                      <button type="button" onClick={() => setFlipV((v) => !v)} className={`py-2 rounded-lg border text-xs font-semibold cursor-pointer ${flipV ? "bg-[#087CF5] text-white border-[#087CF5]" : "bg-bg-base border-border-base"}`}>Flip V</button>
                    </div>
                    <div className="flex justify-between text-xs pt-1">
                      <span className="text-text-secondary">Straighten</span>
                      <span className="font-mono font-bold">{fineRot}°</span>
                    </div>
                    <input type="range" min={-45} max={45} value={fineRot} onChange={(e) => setFineRot(Number(e.target.value))} className="w-full accent-[#087CF5]" />
                  </div>

                  <div className="pt-3 border-t border-border-base space-y-2">
                    <div className="text-[11px] font-bold tracking-wider uppercase text-text-tertiary">RESIZE (PX)</div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        value={outW}
                        onChange={(e) => {
                          const nw = Math.max(16, Number(e.target.value));
                          if (lockRatio && outW > 0) setOutH(Math.max(16, Math.round((nw * outH) / outW)));
                          setOutW(nw);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs"
                      />
                      <input
                        type="number"
                        value={outH}
                        onChange={(e) => {
                          const nh = Math.max(16, Number(e.target.value));
                          if (lockRatio && outH > 0) setOutW(Math.max(16, Math.round((nh * outW) / outH)));
                          setOutH(nh);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs cursor-pointer">
                      <input type="checkbox" checked={lockRatio} onChange={(e) => setLockRatio(e.target.checked)} className="accent-[#087CF5]" />
                      Lock Aspect Ratio
                    </label>
                  </div>
                </div>
              )}

              {activeTool === "eyedropper" && (
                <div className="space-y-3">
                  <div className="text-[11px] font-bold tracking-wider uppercase text-text-tertiary">COLOR EYEDROPPER</div>
                  <p className="text-xs text-text-secondary">
                    Click anywhere on the image to sample its exact color. It automatically updates your Brush/Shape color.
                  </p>
                  {pickedHex && (
                    <div className="p-3 rounded-lg bg-bg-base border border-border-base flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-md border border-black/20" style={{ backgroundColor: pickedHex }} />
                        <span className="font-mono text-sm font-bold text-text-primary">{pickedHex.toUpperCase()}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigator.clipboard?.writeText(pickedHex.toUpperCase())}
                        className="text-xs font-semibold text-[#087CF5] cursor-pointer"
                      >
                        Copy HEX
                      </button>
                    </div>
                  )}
                </div>
              )}

              {(isShapeOrBrush || activeTool === "eraser") && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold tracking-wider uppercase text-text-tertiary">
                      {activeTool.toUpperCase()} TOOL
                    </span>
                    {strokes.length > 0 && (
                      <button type="button" onClick={() => setStrokes((s) => s.slice(0, -1))} className="text-xs font-semibold text-[#087CF5] cursor-pointer">
                        Undo Stroke
                      </button>
                    )}
                  </div>
                  {activeTool === "eraser" ? (
                    <p className="text-xs text-text-secondary">
                      Click on any drawn stroke, shape, or redaction on the canvas to erase it.
                    </p>
                  ) : (
                    <>
                      {activeTool !== "redact" && (
                        <div>
                          <label className="block text-xs text-text-secondary mb-1">Color</label>
                          <input type="color" value={drawColor} onChange={(e) => setDrawColor(e.target.value)} className="w-full h-9 rounded cursor-pointer" />
                        </div>
                      )}
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-text-secondary">{activeTool === "redact" ? "Pixel Block Size" : "Stroke Size"}</span>
                          <span className="font-mono font-bold">{drawSize} px</span>
                        </div>
                        <input type="range" min={2} max={40} value={drawSize} onChange={(e) => setDrawSize(Number(e.target.value))} className="w-full accent-[#087CF5]" />
                      </div>
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-text-secondary">Opacity</span>
                          <span className="font-mono font-bold">{Math.round(drawOpacity * 100)}%</span>
                        </div>
                        <input type="range" min={0.1} max={1} step={0.1} value={drawOpacity} onChange={(e) => setDrawOpacity(Number(e.target.value))} className="w-full accent-[#087CF5]" />
                      </div>
                      {(activeTool === "rect" || activeTool === "circle") && (
                        <label className="flex items-center gap-2 text-xs cursor-pointer">
                          <input type="checkbox" checked={fillShape} onChange={(e) => setFillShape(e.target.checked)} className="accent-[#087CF5]" />
                          Solid Fill Shape
                        </label>
                      )}
                    </>
                  )}
                </div>
              )}

              {activeTool === "select" && (
                <div className="space-y-3.5">
                  <div className="text-[11px] font-bold tracking-wider uppercase text-text-tertiary">
                    MOVE, DRAG & LAYERS
                  </div>
                  <p className="text-[11px] text-text-secondary">
                    Drag any image, text, or shape on the canvas. Drop a photo onto the canvas to add an overlay layer, or hold <kbd className="px-1 py-0.5 rounded border border-border-base bg-bg-base font-mono text-[10px]">Space</kbd> + drag to pan.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="btn-primary py-2 px-2 text-xs text-center cursor-pointer">
                      + Add Image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          addImageLayerFromFile(e.target.files?.[0] || null);
                          e.target.value = "";
                        }}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={duplicateBaseAsLayer}
                      className="py-2 px-2 rounded-lg border border-border-base bg-bg-base text-xs font-semibold text-text-primary hover:border-[#087CF5] cursor-pointer"
                    >
                      ⧉ Dup Photo
                    </button>
                  </div>

                  {selectedLayer?.kind === "image" && (() => {
                    const sel = imageLayers.find((l) => l.id === selectedLayer.id);
                    if (!sel) return null;
                    const updateSel = (patch: Partial<ImageLayer>) =>
                      setImageLayers((prev) => prev.map((l) => (l.id === sel.id ? { ...l, ...patch } : l)));
                    return (
                      <div className="p-3 rounded-lg bg-bg-base border border-[#087CF5]/40 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-text-primary truncate">{sel.name}</span>
                          <div className="flex items-center gap-1.5">
                            <button type="button" onClick={() => duplicateLayer("image", sel.id)} className="px-2 py-0.5 rounded border border-border-base text-[11px] font-semibold hover:border-[#087CF5] cursor-pointer">
                              ⧉ Dup
                            </button>
                            <button type="button" onClick={() => deleteLayer("image", sel.id)} className="px-2 py-0.5 rounded border border-border-base text-[11px] font-semibold text-danger cursor-pointer">
                              ✕
                            </button>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-[11px] mb-0.5"><span>Scale</span><span className="font-mono">{Math.round(sel.widthRatio * 100)}%</span></div>
                          <input type="range" min={0.08} max={1.5} step={0.02} value={sel.widthRatio} onChange={(e) => updateSel({ widthRatio: Number(e.target.value) })} className="w-full accent-[#087CF5]" />
                        </div>
                        <div>
                          <div className="flex justify-between text-[11px] mb-0.5"><span>Opacity</span><span className="font-mono">{Math.round(sel.opacity * 100)}%</span></div>
                          <input type="range" min={0.1} max={1} step={0.05} value={sel.opacity} onChange={(e) => updateSel({ opacity: Number(e.target.value) })} className="w-full accent-[#087CF5]" />
                        </div>
                        <div>
                          <div className="flex justify-between text-[11px] mb-0.5"><span>Rotation</span><span className="font-mono">{sel.rotation}°</span></div>
                          <input type="range" min={-180} max={180} value={sel.rotation} onChange={(e) => updateSel({ rotation: Number(e.target.value) })} className="w-full accent-[#087CF5]" />
                        </div>
                        <div>
                          <div className="flex justify-between text-[11px] mb-0.5"><span>Corner Radius</span><span className="font-mono">{sel.cornerRadius} px</span></div>
                          <input type="range" min={0} max={80} value={sel.cornerRadius} onChange={(e) => updateSel({ cornerRadius: Number(e.target.value) })} className="w-full accent-[#087CF5]" />
                        </div>
                        <div className="flex items-center gap-3 text-xs pt-0.5">
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input type="checkbox" checked={sel.flipH} onChange={(e) => updateSel({ flipH: e.target.checked })} className="accent-[#087CF5]" /> Flip H
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input type="checkbox" checked={sel.shadow} onChange={(e) => updateSel({ shadow: e.target.checked })} className="accent-[#087CF5]" /> Shadow
                          </label>
                        </div>
                      </div>
                    );
                  })()}

                  {!selectedLayer && (
                    <div className="p-3 rounded-lg bg-bg-base border border-border-base space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-text-tertiary">BASE PHOTO</span>
                        {(baseX !== 0 || baseY !== 0 || baseScale !== 1) && (
                          <button
                            type="button"
                            onClick={() => {
                              setBaseX(0);
                              setBaseY(0);
                              setBaseScale(1);
                            }}
                            className="text-[11px] font-semibold text-[#087CF5] cursor-pointer"
                          >
                            Center Photo
                          </button>
                        )}
                      </div>
                      <div>
                        <div className="flex justify-between text-[11px] mb-0.5"><span>Photo Scale</span><span className="font-mono">{Math.round(baseScale * 100)}%</span></div>
                        <input type="range" min={0.2} max={2.5} step={0.05} value={baseScale} onChange={(e) => setBaseScale(Number(e.target.value))} className="w-full accent-[#087CF5]" />
                      </div>
                    </div>
                  )}

                  {selectedLayer && selectedLayer.kind !== "image" && (
                    <div className="p-2.5 rounded-lg bg-bg-base border border-[#087CF5]/40 flex items-center justify-between text-xs">
                      <span className="font-semibold text-text-primary">
                        Selected {selectedLayer.kind === "text" ? "Text" : "Shape"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => duplicateLayer(selectedLayer.kind, selectedLayer.id)} className="px-2 py-1 rounded border border-border-base text-[11px] font-semibold hover:border-[#087CF5] cursor-pointer">
                          ⧉ Duplicate
                        </button>
                        <button type="button" onClick={() => deleteLayer(selectedLayer.kind, selectedLayer.id)} className="px-2 py-1 rounded border border-border-base text-[11px] font-semibold text-danger cursor-pointer">
                          Delete
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t border-border-base space-y-1.5">
                    <div className="text-[10px] font-bold tracking-wider uppercase text-text-tertiary">
                      LAYERS ({imageLayers.length + texts.length + strokes.length + 1})
                    </div>
                    {texts.map((t) => (
                      <div
                        key={t.id}
                        onClick={() => setSelectedLayer({ kind: "text", id: t.id })}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded border text-xs cursor-pointer ${
                          selectedLayer?.id === t.id ? "bg-[#087CF5]/10 border-[#087CF5]" : "bg-bg-base border-border-base"
                        }`}
                      >
                        <span className="truncate">T · {t.text}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <button type="button" title="Duplicate" onClick={(e) => { e.stopPropagation(); duplicateLayer("text", t.id); }} className="text-[#087CF5] font-bold cursor-pointer">⧉</button>
                          <button type="button" title="Delete" onClick={(e) => { e.stopPropagation(); deleteLayer("text", t.id); }} className="text-danger font-bold cursor-pointer">✕</button>
                        </div>
                      </div>
                    ))}
                    {imageLayers.map((l) => (
                      <div
                        key={l.id}
                        onClick={() => setSelectedLayer({ kind: "image", id: l.id })}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded border text-xs cursor-pointer ${
                          selectedLayer?.id === l.id ? "bg-[#087CF5]/10 border-[#087CF5]" : "bg-bg-base border-border-base"
                        }`}
                      >
                        <span className="truncate">🖼 {l.name}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <button type="button" title="Duplicate" onClick={(e) => { e.stopPropagation(); duplicateLayer("image", l.id); }} className="text-[#087CF5] font-bold cursor-pointer">⧉</button>
                          <button type="button" title="Delete" onClick={(e) => { e.stopPropagation(); deleteLayer("image", l.id); }} className="text-danger font-bold cursor-pointer">✕</button>
                        </div>
                      </div>
                    ))}
                    {strokes.map((st, idx) => (
                      <div
                        key={st.id}
                        onClick={() => setSelectedLayer({ kind: "stroke", id: st.id })}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded border text-xs cursor-pointer ${
                          selectedLayer?.id === st.id ? "bg-[#087CF5]/10 border-[#087CF5]" : "bg-bg-base border-border-base"
                        }`}
                      >
                        <span className="truncate capitalize">✎ {st.tool} #{idx + 1}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <button type="button" title="Duplicate" onClick={(e) => { e.stopPropagation(); duplicateLayer("stroke", st.id); }} className="text-[#087CF5] font-bold cursor-pointer">⧉</button>
                          <button type="button" title="Delete" onClick={(e) => { e.stopPropagation(); deleteLayer("stroke", st.id); }} className="text-danger font-bold cursor-pointer">✕</button>
                        </div>
                      </div>
                    ))}
                    <div className="flex items-center justify-between px-2.5 py-1.5 rounded bg-bg-base/60 border border-border-base text-xs text-text-secondary">
                      <span className="truncate">Base: {fileName}</span>
                      <button type="button" onClick={duplicateBaseAsLayer} className="text-[#087CF5] font-semibold cursor-pointer">⧉ Dup</button>
                    </div>
                  </div>
                </div>
              )}

              {activeTool === "text" && (
                <div className="space-y-3">
                  <div className="text-[11px] font-bold tracking-wider uppercase text-text-tertiary">TEXT & WATERMARK LAYERS</div>
                  <input type="text" value={newText} onChange={(e) => setNewText(e.target.value)} placeholder="Text..." className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs" />
                  <div className="grid grid-cols-3 gap-2 items-center">
                    <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-full h-8 rounded cursor-pointer" />
                    <input type="number" min={12} max={140} value={textSize} onChange={(e) => setTextSize(Number(e.target.value))} className="px-2 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs" />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newText.trim()) return;
                        setTexts((p) => [
                          ...p,
                          {
                            id: String(Date.now()),
                            text: newText.trim(),
                            x: 0.5,
                            y: 0.5,
                            size: textSize,
                            color: textColor,
                            font: textFont,
                            bold: textBold,
                            bgPill: textBgPill,
                            shadow: textShadow,
                            opacity: textOpacity,
                          },
                        ]);
                      }}
                      className="btn-primary py-1.5 text-xs cursor-pointer"
                    >
                      + Add
                    </button>
                  </div>
                  <select value={textFont} onChange={(e) => setTextFont(e.target.value as TextLayer["font"])} className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs">
                    <option value="system-ui, sans-serif">Modern Sans</option>
                    <option value="Georgia, serif">Classic Serif</option>
                    <option value="monospace">Tech Monospace</option>
                  </select>
                  <div className="flex flex-wrap gap-3 text-xs">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={textBold} onChange={(e) => setTextBold(e.target.checked)} className="accent-[#087CF5]" /> Bold
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={textBgPill} onChange={(e) => setTextBgPill(e.target.checked)} className="accent-[#087CF5]" /> Pill BG
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={textShadow} onChange={(e) => setTextShadow(e.target.checked)} className="accent-[#087CF5]" /> Shadow
                    </label>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-text-secondary">Opacity</span>
                      <span className="font-mono">{Math.round(textOpacity * 100)}%</span>
                    </div>
                    <input type="range" min={0.1} max={1} step={0.1} value={textOpacity} onChange={(e) => setTextOpacity(Number(e.target.value))} className="w-full accent-[#087CF5]" />
                  </div>
                  {texts.map((t) => (
                    <div key={t.id} className="flex items-center justify-between px-2.5 py-1.5 rounded bg-bg-base border border-border-base text-xs">
                      <span className="truncate">{t.text}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button type="button" title="Duplicate" onClick={() => duplicateLayer("text", t.id)} className="text-[#087CF5] font-bold cursor-pointer">⧉</button>
                        <button type="button" onClick={() => deleteLayer("text", t.id)} className="text-danger font-bold cursor-pointer">✕</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTool === "frame" && (
                <div className="space-y-3">
                  <div className="text-[11px] font-bold tracking-wider uppercase text-text-tertiary">FRAME & SCREENSHOT MOCKUP</div>
                  <div>
                    <div className="flex justify-between text-xs mb-1"><span>Corner Radius</span><span>{cornerRadius} px</span></div>
                    <input type="range" min={0} max={120} value={cornerRadius} onChange={(e) => setCornerRadius(Number(e.target.value))} className="w-full accent-[#087CF5]" />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1"><span>Border Width</span><span>{borderWidth} px</span></div>
                    <input type="range" min={0} max={40} value={borderWidth} onChange={(e) => setBorderWidth(Number(e.target.value))} className="w-full accent-[#087CF5]" />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span>Border Color</span>
                    <input type="color" value={borderColor} onChange={(e) => setBorderColor(e.target.value)} className="w-12 h-7 rounded cursor-pointer" />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1"><span>Mat Padding</span><span>{padding} px</span></div>
                    <input type="range" min={0} max={100} value={padding} onChange={(e) => setPadding(Number(e.target.value))} className="w-full accent-[#087CF5]" />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span>Mat Background</span>
                    <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-12 h-7 rounded cursor-pointer" />
                  </div>
                  <div className="pt-2 border-t border-border-base space-y-2 text-xs">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={macFrame} onChange={(e) => setMacFrame(e.target.checked)} className="accent-[#087CF5]" />
                      macOS Window Title Bar
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={dropShadow} onChange={(e) => setDropShadow(e.target.checked)} className="accent-[#087CF5]" />
                      Drop Shadow (with Mat Padding)
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 4. Bottom Status Bar */}
          <div className="px-4 py-2 border-t border-border-base bg-bg-base/70 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-text-secondary">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-success inline-block" />
              <span>
                {origW} × {origH} → {outW} × {outH}
                {origFileSize > 0 ? ` • ${formatBytes(origFileSize)}` : ""}
                {!fitMode ? ` • ${zoomPct}%` : " • Fit"}
              </span>
            </div>
            <div>Auto-saved locally • nothing uploaded</div>
          </div>
        </div>
      )}

      {/* Export Options Popup with Live File Size */}
      {exportOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-bg-surface border border-border-base shadow-2xl">
              <div className="p-4 border-b border-border-base flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-text-primary">Export Image</h3>
                  <p className="text-xs text-text-secondary">Choose format, quality, and scale with live size preview.</p>
                </div>
                <button type="button" onClick={() => setExportOpen(false)} className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-border-base cursor-pointer">
                  ✕
                </button>
              </div>
              <div className="p-4 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">File Name</label>
                  <input type="text" value={fileName} onChange={(e) => setFileName(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Format</label>
                  <div className="grid grid-cols-4 gap-2">
                    {(
                      [
                        ["png", "PNG"],
                        ["jpeg", "JPG"],
                        ["webp", "WebP"],
                        ["pdf", "PDF"],
                      ] as [ExportFormat, string][]
                    ).map(([k, lbl]) => (
                      <button key={k} type="button" onClick={() => setExportFormat(k)} className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${exportFormat === k ? "bg-[#087CF5] text-white border-[#087CF5]" : "bg-bg-base border-border-base"}`}>
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
                {(exportFormat === "jpeg" || exportFormat === "webp") && (
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-text-secondary">Quality</span>
                      <span className="font-bold text-[#087CF5]">{exportQuality}%</span>
                    </div>
                    <input type="range" min={10} max={100} value={exportQuality} onChange={(e) => setExportQuality(Number(e.target.value))} className="w-full accent-[#087CF5]" />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Resolution Scale</label>
                  <div className="grid grid-cols-4 gap-2">
                    {([0.5, 1, 2, 3] as const).map((sc) => (
                      <button key={sc} type="button" onClick={() => setExportScale(sc)} className={`py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${exportScale === sc ? "bg-[#087CF5] text-white border-[#087CF5]" : "bg-bg-base border-border-base"}`}>
                        {sc}×
                      </button>
                    ))}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-bg-base border border-border-base flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-text-tertiary">Output Dimensions & Estimated Size</div>
                    <div className="text-sm font-bold text-text-primary mt-0.5">
                      {Math.round(outW * exportScale)} × {Math.round(outH * exportScale)} px
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-extrabold text-[#087CF5]">
                      {estimating ? "Calculating..." : estimatedSize !== null ? formatBytes(estimatedSize) : "—"}
                    </div>
                    {savingsPct !== null && savingsPct > 0 && !estimating && (
                      <div className="text-[11px] font-semibold text-success">{savingsPct}% smaller</div>
                    )}
                  </div>
                </div>
                <button type="button" onClick={handleDownloadExport} className="btn-primary w-full py-2.5 text-sm cursor-pointer">
                  Download {exportFormat.toUpperCase()} ({estimatedSize !== null ? formatBytes(estimatedSize) : ""})
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
