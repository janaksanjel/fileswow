"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

type LabelLayout =
  | "carrier-classic"
  | "thermal-bw"
  | "brand-header"
  | "priority-stripe"
  | "split-grid"
  | "minimal-modern";

type LabelSize = "600x400" | "4x6" | "4x4";
type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;

interface ShippingTemplate {
  id: string;
  name: string;
  category:
    | "Thermal & Carrier"
    | "E-Commerce Brand"
    | "Express & Priority"
    | "Fragile & Handling"
    | "Minimalist & Clean"
    | "International";
  bg: string;
  primary: string;
  accent: string;
  text: string;
  muted: string;
  layout: LabelLayout;
  defaultService: string;
  serviceCode: string;
}

const SHIPPING_TEMPLATES: ShippingTemplate[] = [
  // Thermal & Carrier (4)
  { id: "therm-classic", name: "Thermal Carrier Classic", category: "Thermal & Carrier", bg: "#ffffff", primary: "#0f172a", accent: "#0f172a", text: "#0f172a", muted: "#475569", layout: "thermal-bw", defaultService: "PRIORITY PARCEL", serviceCode: "P" },
  { id: "therm-ground", name: "Standard Ground B&W", category: "Thermal & Carrier", bg: "#ffffff", primary: "#18181b", accent: "#3f3f46", text: "#18181b", muted: "#52525b", layout: "carrier-classic", defaultService: "STANDARD GROUND", serviceCode: "G" },
  { id: "therm-box", name: "Warehouse Grid Thermal", category: "Thermal & Carrier", bg: "#ffffff", primary: "#090e1a", accent: "#1e293b", text: "#090e1a", muted: "#475569", layout: "split-grid", defaultService: "FULFILLMENT", serviceCode: "F" },
  { id: "therm-minimal", name: "Clean Postal Monochrome", category: "Thermal & Carrier", bg: "#ffffff", primary: "#1e293b", accent: "#64748b", text: "#0f172a", muted: "#64748b", layout: "minimal-modern", defaultService: "FIRST CLASS", serviceCode: "1" },

  // E-Commerce Brand (4)
  { id: "ecom-blue", name: "Shopify Electric Blue", category: "E-Commerce Brand", bg: "#ffffff", primary: "#101A30", accent: "#087CF5", text: "#0f172a", muted: "#475569", layout: "brand-header", defaultService: "TRACKED PARCEL", serviceCode: "T" },
  { id: "ecom-emerald", name: "Eco Boutique Emerald", category: "E-Commerce Brand", bg: "#f8fcf9", primary: "#064e3b", accent: "#10b981", text: "#022c22", muted: "#475569", layout: "brand-header", defaultService: "CARBON NEUTRAL", serviceCode: "E" },
  { id: "ecom-violet", name: "Studio D2C Violet", category: "E-Commerce Brand", bg: "#ffffff", primary: "#4f46e5", accent: "#713BFA", text: "#1e1b4b", muted: "#475569", layout: "carrier-classic", defaultService: "DIRECT DISPATCH", serviceCode: "D" },
  { id: "ecom-rose", name: "Boutique Rose Packaging", category: "E-Commerce Brand", bg: "#fffbfc", primary: "#9f1239", accent: "#fb7185", text: "#18181b", muted: "#52525b", layout: "brand-header", defaultService: "GIFT PARCEL", serviceCode: "G" },

  // Express & Priority (4)
  { id: "exp-red", name: "Overnight Express Red", category: "Express & Priority", bg: "#ffffff", primary: "#b91c1c", accent: "#ef4444", text: "#0f172a", muted: "#475569", layout: "priority-stripe", defaultService: "OVERNIGHT EXPRESS", serviceCode: "X" },
  { id: "exp-amber", name: "Same-Day Courier Amber", category: "#ffffff", bg: "#ffffff", primary: "#18181b", accent: "#f59e0b", text: "#18181b", muted: "#52525b", layout: "priority-stripe", defaultService: "SAME-DAY COURIER", serviceCode: "S" } as any,
  { id: "exp-cobalt", name: "Air Freight Cobalt", category: "Express & Priority", bg: "#ffffff", primary: "#1d4ed8", accent: "#38bdf8", text: "#0f172a", muted: "#475569", layout: "carrier-classic", defaultService: "PRIORITY AIR", serviceCode: "A" },
  { id: "exp-orange", name: "2-Day Rush Orange", category: "Express & Priority", bg: "#fffaf5", primary: "#ea580c", accent: "#fb923c", text: "#431407", muted: "#7c2d12", layout: "priority-stripe", defaultService: "2-DAY RUSH", serviceCode: "2" },

  // Fragile & Handling (4)
  { id: "frag-caution", name: "Fragile Glass Caution", category: "Fragile & Handling", bg: "#fffef5", primary: "#b91c1c", accent: "#eab308", text: "#18181b", muted: "#52525b", layout: "priority-stripe", defaultService: "FRAGILE • HANDLE WITH CARE", serviceCode: "!" },
  { id: "frag-cold", name: "Cold Chain / Perishable", category: "Fragile & Handling", bg: "#f4f9ff", primary: "#0369a1", accent: "#06b6d4", text: "#0c4a6e", muted: "#475569", layout: "brand-header", defaultService: "REFRIGERATED", serviceCode: "C" },
  { id: "frag-heavy", name: "Heavy Freight Pallet", category: "Fragile & Handling", bg: "#ffffff", primary: "#78350f", accent: "#d97706", text: "#291808", muted: "#57534e", layout: "split-grid", defaultService: "HEAVY FREIGHT", serviceCode: "H" },
  { id: "frag-med", name: "Medical & Lab Specimen", category: "Fragile & Handling", bg: "#ffffff", primary: "#0f766e", accent: "#14b8a6", text: "#042f2e", muted: "#475569", layout: "split-grid", defaultService: "MEDICAL PRIORITY", serviceCode: "M" },

  // Minimalist & Clean (4)
  { id: "min-swiss", name: "Swiss Clean Label", category: "Minimalist & Clean", bg: "#ffffff", primary: "#0f172a", accent: "#087CF5", text: "#0f172a", muted: "#64748b", layout: "minimal-modern", defaultService: "STANDARD", serviceCode: "S" },
  { id: "min-ivory", name: "Warm Kraft Ivory", category: "Minimalist & Clean", bg: "#fcfaf5", primary: "#44403c", accent: "#a88b4a", text: "#1c1917", muted: "#57534e", layout: "minimal-modern", defaultService: "STUDIO PARCEL", serviceCode: "P" },
  { id: "min-slate", name: "Slate Architectural", category: "Minimalist & Clean", bg: "#f8fafc", primary: "#334155", accent: "#0284c7", text: "#0f172a", muted: "#64748b", layout: "split-grid", defaultService: "DISPATCH", serviceCode: "D" },
  { id: "min-sage", name: "Botanical Sage Mailer", category: "Minimalist & Clean", bg: "#f4f7f2", primary: "#365314", accent: "#65a30d", text: "#1a2e05", muted: "#4d6b3c", layout: "brand-header", defaultService: "ECO MAIL", serviceCode: "E" },

  // International (4)
  { id: "intl-air", name: "International Air Mail", category: "International", bg: "#ffffff", primary: "#1e3a8a", accent: "#dc2626", text: "#0f172a", muted: "#475569", layout: "carrier-classic", defaultService: "INTL AIR PARCEL", serviceCode: "I" },
  { id: "intl-customs", name: "Global Customs Export", category: "International", bg: "#ffffff", primary: "#0f172a", accent: "#0284c7", text: "#0f172a", muted: "#475569", layout: "split-grid", defaultService: "CUSTOMS CLEARED", serviceCode: "X" },
  { id: "intl-dhl", name: "Global Express Gold", category: "International", bg: "#fffdf5", primary: "#b91c1c", accent: "#eab308", text: "#18181b", muted: "#52525b", layout: "brand-header", defaultService: "WORLDWIDE EXPRESS", serviceCode: "W" },
  { id: "intl-eu", name: "Eurozone Cross-Border", category: "International", bg: "#ffffff", primary: "#1d4ed8", accent: "#f59e0b", text: "#0f172a", muted: "#475569", layout: "carrier-classic", defaultService: "EU PARCEL", serviceCode: "E" },
];

const DRAFT_KEY = "fileswow-shipping-label-draft-v1";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawFakeBarcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seedStr: string,
  color: string
) {
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  ctx.fillStyle = color;
  let cx = x;
  while (cx < x + w - 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const barW = (seed % 3) + 1.5;
    const gapW = ((seed >> 4) % 3) + 1.5;
    if (cx + barW <= x + w) {
      ctx.fillRect(cx, y, barW, h);
    }
    cx += barW + gapW;
  }
}

function ShippingMiniPreview({ tpl }: { tpl: ShippingTemplate }) {
  return (
    <div
      className="relative w-[164px] h-[108px] mx-auto rounded-md border border-black/15 shadow-xs overflow-hidden p-2 flex flex-col justify-between select-none"
      style={{ backgroundColor: tpl.bg, color: tpl.text }}
    >
      {tpl.layout === "brand-header" && (
        <div className="w-full h-5 rounded-xs flex items-center justify-between px-1.5" style={{ backgroundColor: tpl.primary }}>
          <span className="w-12 h-1.5 rounded-full bg-white/85" />
          <span className="text-[7px] font-extrabold text-white">{tpl.serviceCode}</span>
        </div>
      )}
      {tpl.layout === "priority-stripe" && (
        <div
          className="w-full h-4 rounded-xs flex items-center justify-center text-[6px] font-extrabold text-white tracking-wider"
          style={{ backgroundColor: tpl.accent }}
        >
          {tpl.defaultService}
        </div>
      )}
      {(tpl.layout === "thermal-bw" || tpl.layout === "carrier-classic") && (
        <div className="flex items-center justify-between border-b pb-1" style={{ borderColor: tpl.primary }}>
          <div
            className="w-6 h-6 flex items-center justify-center text-xs font-black border"
            style={{ borderColor: tpl.primary, color: tpl.primary }}
          >
            {tpl.serviceCode}
          </div>
          <div className="text-[6px] font-bold uppercase" style={{ color: tpl.primary }}>
            {tpl.defaultService}
          </div>
        </div>
      )}
      {(tpl.layout === "split-grid" || tpl.layout === "minimal-modern") && (
        <div className="flex items-center justify-between border-b pb-1" style={{ borderColor: tpl.accent }}>
          <span className="w-14 h-1.5 rounded-full" style={{ backgroundColor: tpl.primary }} />
          <span className="text-[6px] font-bold" style={{ color: tpl.accent }}>{tpl.defaultService}</span>
        </div>
      )}

      <div className="space-y-1 my-auto py-1">
        <div className="text-[5px] uppercase font-bold opacity-60">SHIP TO:</div>
        <div className="w-24 h-1.5 rounded-full bg-slate-800/80" />
        <div className="w-20 h-1 rounded-full bg-slate-500/60" />
      </div>

      <div className="flex items-center justify-between border-t pt-1 border-black/15">
        <div className="w-24 h-3 bg-slate-900/80 rounded-xs" />
        <div className="w-4 h-4 bg-slate-800/20 rounded-xs" />
      </div>
    </div>
  );
}

export default function ShippingLabelMakerTool({ onProcessing, onError }: ToolUIProps) {
  const [templateId, setTemplateId] = useState<string>(SHIPPING_TEMPLATES[0].id);
  const [labelSize, setLabelSize] = useState<LabelSize>("600x400");

  const [fromName, setFromName] = useState("Acme Fulfillment Center");
  const [fromAddress, setFromAddress] = useState("742 Evergreen Logistics Way\nAustin, TX 78701, USA");
  const [fromPhone, setFromPhone] = useState("+1 (555) 234-5678");

  const [toName, setToName] = useState("Jordan Blake");
  const [toCompany, setToCompany] = useState("Northstar Studio LLC");
  const [toAddress, setToAddress] = useState("1200 Market Street, Suite 450\nSan Francisco, CA 94102, USA");
  const [toPhone, setToPhone] = useState("+1 (415) 890-1122");

  const [orderRef, setOrderRef] = useState("ORD-2026-8841");
  const [trackingNo, setTrackingNo] = useState("FW-9482-1049-8821");
  const [serviceLabel, setServiceLabel] = useState(SHIPPING_TEMPLATES[0].defaultService);
  const [weightDims, setWeightDims] = useState("2.4 kg • 30×20×12 cm");
  const [shipDate, setShipDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [handlingNote, setHandlingNote] = useState("FRAGILE — HANDLE WITH CARE");
  const [showHandling, setShowHandling] = useState(true);
  const [showQr, setShowQr] = useState(true);
  const [logoSrc, setLogoSrc] = useState<string | null>(null);

  const [imageFormat, setImageFormat] = useState<ExportImageFormat>("png");
  const [quality, setQuality] = useState<QualityScale>(2);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [modalCategory, setModalCategory] = useState<string>("All");
  const [modalSearch, setModalSearch] = useState("");
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hydratedRef = useRef(false);

  const activeTemplate = useMemo(
    () => SHIPPING_TEMPLATES.find((t) => t.id === templateId) || SHIPPING_TEMPLATES[0],
    [templateId]
  );

  // Hydrate draft
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p.templateId) setTemplateId(p.templateId);
        if (p.labelSize) setLabelSize(p.labelSize);
        if (typeof p.fromName === "string") setFromName(p.fromName);
        if (typeof p.fromAddress === "string") setFromAddress(p.fromAddress);
        if (typeof p.fromPhone === "string") setFromPhone(p.fromPhone);
        if (typeof p.toName === "string") setToName(p.toName);
        if (typeof p.toCompany === "string") setToCompany(p.toCompany);
        if (typeof p.toAddress === "string") setToAddress(p.toAddress);
        if (typeof p.toPhone === "string") setToPhone(p.toPhone);
        if (typeof p.orderRef === "string") setOrderRef(p.orderRef);
        if (typeof p.trackingNo === "string") setTrackingNo(p.trackingNo);
        if (typeof p.serviceLabel === "string") setServiceLabel(p.serviceLabel);
        if (typeof p.weightDims === "string") setWeightDims(p.weightDims);
        if (typeof p.shipDate === "string") setShipDate(p.shipDate);
        if (typeof p.handlingNote === "string") setHandlingNote(p.handlingNote);
        if (typeof p.showHandling === "boolean") setShowHandling(p.showHandling);
        if (typeof p.showQr === "boolean") setShowQr(p.showQr);
        if (typeof p.logoSrc === "string") setLogoSrc(p.logoSrc);
        setSavedAt("Restored");
      }
    } catch {
      // ignore
    } finally {
      hydratedRef.current = true;
    }
  }, []);

  // Auto-save draft
  useEffect(() => {
    if (!hydratedRef.current) return;
    const timer = setTimeout(() => {
      try {
        window.localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({
            templateId,
            labelSize,
            fromName,
            fromAddress,
            fromPhone,
            toName,
            toCompany,
            toAddress,
            toPhone,
            orderRef,
            trackingNo,
            serviceLabel,
            weightDims,
            shipDate,
            handlingNote,
            showHandling,
            showQr,
            logoSrc,
          })
        );
        setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      } catch {
        // ignore
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [
    templateId,
    labelSize,
    fromName,
    fromAddress,
    fromPhone,
    toName,
    toCompany,
    toAddress,
    toPhone,
    orderRef,
    trackingNo,
    serviceLabel,
    weightDims,
    shipDate,
    handlingNote,
    showHandling,
    showQr,
    logoSrc,
  ]);

  const applyTemplate = (tpl: ShippingTemplate) => {
    setTemplateId(tpl.id);
    setServiceLabel(tpl.defaultService);
    setShowTemplateModal(false);
  };

  const handleReset = () => {
    const def = SHIPPING_TEMPLATES[0];
    setTemplateId(def.id);
    setLabelSize("600x400");
    setFromName("Acme Fulfillment Center");
    setFromAddress("742 Evergreen Logistics Way\nAustin, TX 78701, USA");
    setFromPhone("+1 (555) 234-5678");
    setToName("Jordan Blake");
    setToCompany("Northstar Studio LLC");
    setToAddress("1200 Market Street, Suite 450\nSan Francisco, CA 94102, USA");
    setToPhone("+1 (415) 890-1122");
    setOrderRef("ORD-2026-8841");
    setTrackingNo("FW-9482-1049-8821");
    setServiceLabel(def.defaultService);
    setWeightDims("2.4 kg • 30×20×12 cm");
    setShipDate(new Date().toISOString().slice(0, 10));
    setHandlingNote("FRAGILE — HANDLE WITH CARE");
    setShowHandling(true);
    setShowQr(true);
    setLogoSrc(null);
    setSavedAt(null);
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
  };

  const generateTracking = () => {
    const a = Math.floor(1000 + Math.random() * 9000);
    const b = Math.floor(1000 + Math.random() * 9000);
    const c = Math.floor(1000 + Math.random() * 9000);
    setTrackingNo(`FW-${a}-${b}-${c}`);
    setOrderRef(`ORD-${new Date().getFullYear()}-${a}`);
  };

  const handleLogoUpload = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setLogoSrc(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const getDims = useCallback(() => {
    if (labelSize === "4x6") return { W: 600, H: 900 };
    if (labelSize === "4x4") return { W: 640, H: 640 };
    return { W: 600, H: 400 };
  }, [labelSize]);

  const drawLabel = useCallback(
    async (canvas: HTMLCanvasElement, scale: number) => {
      const tpl = activeTemplate;
      const { W, H } = getDims();
      canvas.width = W * scale;
      canvas.height = H * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.scale(scale, scale);

      // Background
      ctx.fillStyle = tpl.bg;
      ctx.fillRect(0, 0, W, H);

      // Outer border
      ctx.strokeStyle = tpl.primary;
      ctx.lineWidth = 3;
      ctx.strokeRect(8, 8, W - 16, H - 16);

      let logoImg: HTMLImageElement | null = null;
      if (logoSrc) {
        try {
          logoImg = await loadImage(logoSrc);
        } catch {
          logoImg = null;
        }
      }

      let qrCanvas: HTMLCanvasElement | null = null;
      if (showQr) {
        try {
          const QRCode = (await import("qrcode")).default;
          qrCanvas = document.createElement("canvas");
          await QRCode.toCanvas(
            qrCanvas,
            `TRK:${trackingNo}|ORD:${orderRef}|TO:${toName}`,
            {
              width: 84,
              margin: 1,
              color: { dark: "#0f172a", light: "#ffffff" },
            }
          );
        } catch {
          qrCanvas = null;
        }
      }

      const pad = 22;
      let y = 14;

      // Top Header Zone
      if (tpl.layout === "brand-header" || tpl.layout === "priority-stripe") {
        const hdrH = 54;
        ctx.fillStyle = tpl.layout === "priority-stripe" ? tpl.accent : tpl.primary;
        ctx.fillRect(10, 10, W - 20, hdrH);

        if (logoImg) {
          const r = Math.min(34 / logoImg.height, 80 / logoImg.width);
          ctx.drawImage(logoImg, pad, 20, logoImg.width * r, logoImg.height * r);
        }

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 16px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(
          (serviceLabel || "PRIORITY PARCEL").toUpperCase(),
          logoImg ? pad + 60 : pad,
          37,
          W - 180
        );

        ctx.textAlign = "right";
        ctx.font = "bold 12px monospace";
        ctx.fillText(orderRef || "ORD-001", W - pad, 37);
        y = 74;
      } else {
        // Carrier classic / thermal / split-grid / minimal
        ctx.fillStyle = tpl.primary;
        ctx.font = "900 32px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 2;
        ctx.strokeRect(18, 16, 48, 48);
        ctx.fillText(tpl.serviceCode, 42, 41);

        ctx.textAlign = "left";
        ctx.font = "bold 15px system-ui, sans-serif";
        ctx.fillText((serviceLabel || "PRIORITY PARCEL").toUpperCase(), 78, 30, W - 220);

        ctx.fillStyle = tpl.muted;
        ctx.font = "600 11px monospace";
        ctx.fillText(`REF: ${orderRef}  •  ${shipDate}`, 78, 50, W - 220);

        if (logoImg) {
          const r = Math.min(40 / logoImg.height, 90 / logoImg.width);
          ctx.drawImage(logoImg, W - pad - logoImg.width * r, 20, logoImg.width * r, logoImg.height * r);
        }

        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(10, 72);
        ctx.lineTo(W - 10, 72);
        ctx.stroke();
        y = 82;
      }

      // FROM Row
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = tpl.muted;
      ctx.font = "bold 10px system-ui, sans-serif";
      ctx.fillText("FROM:", pad, y);

      ctx.fillStyle = tpl.text;
      ctx.font = "bold 12px system-ui, sans-serif";
      const fromLines = [
        fromName,
        ...fromAddress.split("\n"),
        fromPhone ? `Tel: ${fromPhone}` : "",
      ].filter(Boolean);
      ctx.fillText(fromLines.join(" · "), pad + 44, y, W - pad * 2 - 44);

      y += 24;
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(10, y);
      ctx.lineTo(W - 10, y);
      ctx.stroke();

      // SHIP TO (Prominent Main Block)
      y += 14;
      ctx.fillStyle = tpl.accent;
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.fillText("SHIP TO:", pad, y);

      y += 18;
      ctx.fillStyle = tpl.text;
      ctx.font = "bold 22px system-ui, sans-serif";
      ctx.fillText(toName || "Recipient Name", pad, y, W - pad * 2 - (qrCanvas ? 96 : 0));

      y += 28;
      if (toCompany.trim()) {
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 14px system-ui, sans-serif";
        ctx.fillText(toCompany, pad, y, W - pad * 2 - (qrCanvas ? 96 : 0));
        y += 20;
      }

      ctx.fillStyle = tpl.text;
      ctx.font = "500 14px system-ui, sans-serif";
      for (const line of toAddress.split("\n").slice(0, 3)) {
        ctx.fillText(line, pad, y, W - pad * 2 - (qrCanvas ? 96 : 0));
        y += 20;
      }
      if (toPhone.trim()) {
        ctx.fillStyle = tpl.muted;
        ctx.font = "600 12px system-ui, sans-serif";
        ctx.fillText(`Tel: ${toPhone}`, pad, y + 2);
      }

      // QR Code on right of Ship To
      if (qrCanvas) {
        const qSize = labelSize === "600x400" ? 78 : 96;
        ctx.drawImage(qrCanvas, W - pad - qSize, y - 62, qSize, qSize);
      }

      // Handling Badge + Package Info
      const metaY = H - 120;
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(10, metaY);
      ctx.lineTo(W - 10, metaY);
      ctx.stroke();

      if (showHandling && handlingNote.trim()) {
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(pad, metaY + 8, W - pad * 2, 22);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(handlingNote.toUpperCase(), W / 2, metaY + 13, W - pad * 2 - 12);
      }

      // Bottom Barcode + Tracking
      const barY = H - 78;
      ctx.textAlign = "left";
      ctx.fillStyle = tpl.muted;
      ctx.font = "600 10.5px system-ui, sans-serif";
      ctx.fillText(`WT / DIMS: ${weightDims}`, pad, barY - 12);
      ctx.textAlign = "right";
      ctx.fillText(`DATE: ${shipDate}`, W - pad, barY - 12);

      drawFakeBarcode(ctx, pad, barY + 4, W - pad * 2, 36, trackingNo || orderRef, tpl.text);

      ctx.textAlign = "center";
      ctx.fillStyle = tpl.text;
      ctx.font = "bold 12px monospace";
      ctx.fillText(trackingNo || "FW-0000-0000-0000", W / 2, H - 30);

      ctx.restore();
    },
    [
      activeTemplate,
      getDims,
      fromName,
      fromAddress,
      fromPhone,
      toName,
      toCompany,
      toAddress,
      toPhone,
      orderRef,
      trackingNo,
      serviceLabel,
      weightDims,
      shipDate,
      handlingNote,
      showHandling,
      showQr,
      logoSrc,
      labelSize,
    ]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    (async () => {
      if (!cancelled) await drawLabel(canvas, 1);
    })();
    return () => {
      cancelled = true;
    };
  }, [drawLabel]);

  const handleExportImage = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const off = document.createElement("canvas");
      await drawLabel(off, quality);
      const mime =
        imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
      off.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `shipping-label-${(orderRef || "parcel").toLowerCase()}-${quality}x.${
            imageFormat === "jpeg" ? "jpg" : imageFormat
          }`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        },
        mime,
        0.96
      );
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export label");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const handleExportPdf = async (mode: "single" | "a4-4up") => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const { jsPDF } = await import("jspdf");
      const off = document.createElement("canvas");
      await drawLabel(off, quality);
      const imgData = off.toDataURL("image/png");

      if (mode === "single") {
        const is4x6 = labelSize === "4x6";
        const is4x4 = labelSize === "4x4";
        const wMm = is4x6 ? 101.6 : is4x4 ? 101.6 : 150;
        const hMm = is4x6 ? 152.4 : is4x4 ? 101.6 : 100;
        const doc = new jsPDF({
          orientation: wMm >= hMm ? "landscape" : "portrait",
          unit: "mm",
          format: [wMm, hMm],
        });
        doc.addImage(imgData, "PNG", 0, 0, wMm, hMm, undefined, "FAST");
        doc.save(`shipping-label-${(orderRef || "parcel").toLowerCase()}.pdf`);
      } else {
        const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        const { W, H } = getDims();
        const wMm = 92;
        const hMm = (wMm * H) / W;
        const gapX = 10;
        const gapY = 12;
        const startX = (210 - (wMm * 2 + gapX)) / 2;
        const startY = (297 - (hMm * 2 + gapY)) / 2;
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 2; c++) {
            const x = startX + c * (wMm + gapX);
            const y = startY + r * (hMm + gapY);
            doc.addImage(imgData, "PNG", x, y, wMm, hMm, undefined, "FAST");
            doc.setDrawColor(180);
            doc.setLineWidth(0.2);
            doc.rect(x, y, wMm, hMm);
          }
        }
        doc.save(`shipping-labels-a4-4up-sheet.pdf`);
      }
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const categories = [
    "All",
    "Thermal & Carrier",
    "E-Commerce Brand",
    "Express & Priority",
    "Fragile & Handling",
    "Minimalist & Clean",
    "International",
  ];

  const filteredModalTemplates = useMemo(() => {
    return SHIPPING_TEMPLATES.filter((t) => {
      const matchCat = modalCategory === "All" || t.category === modalCategory;
      const q = modalSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.defaultService.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [modalCategory, modalSearch]);

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="p-3.5 rounded-xl bg-bg-surface border border-border-base flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1 shrink-0">
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.bg }} />
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.primary }} />
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.accent }} />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-text-tertiary font-medium">
              Active Shipping Label ·{" "}
              <span className="text-success font-semibold">
                {savedAt ? "Auto-saved locally ✓" : "Auto-save ready"}
              </span>
            </div>
            <div className="text-sm font-bold text-text-primary truncate">
              {activeTemplate.name}{" "}
              <span className="text-xs font-semibold text-text-tertiary">({activeTemplate.category})</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          >
            Reset Draft
          </button>
          <button
            type="button"
            onClick={() => setShowTemplateModal(true)}
            className="btn-primary px-4 py-2 text-xs shrink-0 cursor-pointer"
          >
            Choose Template ({SHIPPING_TEMPLATES.length} Designs)
          </button>
        </div>
      </div>

      {/* Main Two-Column Editor + Sticky Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Scrollable Left Editor */}
        <div
          className={`lg:col-span-5 ${
            labelSize === "600x400" ? "lg:max-h-[545px]" : "lg:max-h-[660px]"
          } lg:overflow-y-auto lg:pr-1.5 space-y-4`}
        >
          {/* Size & Service */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h3 className="text-sm font-bold text-text-primary">Label Size & Service</h3>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ["600x400", "600×400 (3:2)"],
                  ["4x6", "4×6 Thermal"],
                  ["4x4", "4×4 Square"],
                ] as [LabelSize, string][]
              ).map(([s, lbl]) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setLabelSize(s)}
                  className={`py-2 px-2 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                    labelSize === s
                      ? "bg-[#087CF5] text-white border-[#087CF5]"
                      : "bg-bg-base text-text-secondary border-border-base hover:text-text-primary"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Service Type</label>
                <input
                  type="text"
                  value={serviceLabel}
                  onChange={(e) => setServiceLabel(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Order Ref #</label>
                <input
                  type="text"
                  value={orderRef}
                  onChange={(e) => setOrderRef(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-text-secondary">Tracking / Barcode #</label>
                <button
                  type="button"
                  onClick={generateTracking}
                  className="text-[11px] font-semibold text-[#087CF5] hover:underline cursor-pointer"
                >
                  Generate
                </button>
              </div>
              <input
                type="text"
                value={trackingNo}
                onChange={(e) => setTrackingNo(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm font-mono text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
            </div>
          </div>

          {/* Sender (From) */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">From (Sender)</h3>
            <input
              type="text"
              value={fromName}
              onChange={(e) => setFromName(e.target.value)}
              placeholder="Sender / Business Name"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <textarea
              rows={2}
              value={fromAddress}
              onChange={(e) => setFromAddress(e.target.value)}
              placeholder="Sender Address"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5] resize-none"
            />
            <div className="grid grid-cols-2 gap-2.5 items-center">
              <input
                type="text"
                value={fromPhone}
                onChange={(e) => setFromPhone(e.target.value)}
                placeholder="Sender Phone"
                className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <div className="flex items-center gap-1.5">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleLogoUpload(e.target.files?.[0] || null)}
                  className="w-full text-[11px] text-text-secondary file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-[#087CF5]/10 file:text-[#087CF5] cursor-pointer"
                />
                {logoSrc && (
                  <button
                    type="button"
                    onClick={() => setLogoSrc(null)}
                    className="text-xs text-danger font-semibold cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Recipient (Ship To) */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Ship To (Recipient)</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={toName}
                onChange={(e) => setToName(e.target.value)}
                placeholder="Recipient Name"
                className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm font-semibold text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <input
                type="text"
                value={toCompany}
                onChange={(e) => setToCompany(e.target.value)}
                placeholder="Company (Optional)"
                className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
            </div>
            <textarea
              rows={2}
              value={toAddress}
              onChange={(e) => setToAddress(e.target.value)}
              placeholder="Delivery Street, City, State, ZIP, Country"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5] resize-none"
            />
            <input
              type="text"
              value={toPhone}
              onChange={(e) => setToPhone(e.target.value)}
              placeholder="Recipient Phone"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
          </div>

          {/* Package & Handling */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Package & Handling</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={weightDims}
                onChange={(e) => setWeightDims(e.target.value)}
                placeholder="Weight & Dims"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <input
                type="date"
                value={shipDate}
                onChange={(e) => setShipDate(e.target.value)}
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
              <input
                type="checkbox"
                checked={showHandling}
                onChange={(e) => setShowHandling(e.target.checked)}
                className="rounded border-border-base accent-[#087CF5]"
              />
              Show Handling Banner
            </label>
            {showHandling && (
              <input
                type="text"
                value={handlingNote}
                onChange={(e) => setHandlingNote(e.target.value)}
                placeholder="FRAGILE — HANDLE WITH CARE"
                className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
            )}
            <label className="flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
              <input
                type="checkbox"
                checked={showQr}
                onChange={(e) => setShowQr(e.target.checked)}
                className="rounded border-border-base accent-[#087CF5]"
              />
              Include Tracking QR Code
            </label>
          </div>
        </div>

        {/* Sticky Right Live Preview & Export */}
        <div className="lg:col-span-7 lg:sticky lg:top-6 space-y-4">
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-text-tertiary">
                Live Label Preview
              </span>
              <span className="text-xs text-text-tertiary">
                {getDims().W * quality} × {getDims().H * quality} px ({quality}×)
              </span>
            </div>

            <div className="w-full bg-bg-base rounded-lg border border-border-base p-4 flex items-center justify-center overflow-hidden">
              <canvas
                ref={canvasRef}
                className={`rounded shadow-md ${
                  labelSize === "600x400" ? "w-full max-w-[600px] h-auto" : "max-h-[540px] w-auto"
                }`}
              />
            </div>

            {/* Export Bar */}
            <div className="pt-2 border-t border-border-base flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <select
                  value={imageFormat}
                  onChange={(e) => setImageFormat(e.target.value as ExportImageFormat)}
                  className="px-2.5 py-2 rounded-lg bg-bg-base border border-border-base text-xs font-semibold text-text-primary"
                >
                  <option value="png">PNG</option>
                  <option value="jpeg">JPG</option>
                  <option value="webp">WebP</option>
                </select>
                <select
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value) as QualityScale)}
                  className="px-2.5 py-2 rounded-lg bg-bg-base border border-border-base text-xs font-semibold text-text-primary"
                >
                  <option value={1}>1× (600px)</option>
                  <option value={2}>2× Print HD</option>
                  <option value={3}>3× Ultra HD</option>
                </select>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExportImage}
                  className="btn-primary px-4 py-2 text-xs cursor-pointer disabled:opacity-50"
                >
                  Download {imageFormat.toUpperCase()}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => handleExportPdf("single")}
                  className="px-3 py-2 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-primary hover:border-[#087CF5] transition-colors cursor-pointer disabled:opacity-50"
                >
                  Single PDF
                </button>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => handleExportPdf("a4-4up")}
                  className="px-3 py-2 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-primary hover:border-[#087CF5] transition-colors cursor-pointer disabled:opacity-50"
                >
                  A4 4× Sheet PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Template Picker Portal Modal */}
      {showTemplateModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-5xl max-h-[88vh] rounded-2xl bg-bg-surface border border-border-base shadow-2xl flex flex-col overflow-hidden">
              <div className="p-4 border-b border-border-base flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-text-primary">
                    Choose Shipping Label Template ({SHIPPING_TEMPLATES.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Thermal carrier, e-commerce brand, express priority, fragile, and international labels.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTemplateModal(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-primary hover:bg-bg-surface cursor-pointer"
                >
                  Close ✕
                </button>
              </div>

              <div className="p-3 border-b border-border-base flex flex-wrap items-center justify-between gap-3 bg-bg-base/50">
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setModalCategory(cat)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        modalCategory === cat
                          ? "bg-[#087CF5] text-white"
                          : "bg-bg-surface text-text-secondary border border-border-base hover:text-text-primary"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={modalSearch}
                  onChange={(e) => setModalSearch(e.target.value)}
                  placeholder="Search templates..."
                  className="px-3 py-1.5 rounded-lg bg-bg-surface border border-border-base text-xs text-text-primary w-full sm:w-52 focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>

              <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {filteredModalTemplates.map((tpl) => {
                  const isActive = tpl.id === templateId;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => applyTemplate(tpl)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer hover:shadow-md ${
                        isActive
                          ? "border-[#087CF5] ring-2 ring-[#087CF5]/25 bg-[#087CF5]/5"
                          : "border-border-base bg-bg-base hover:border-[#087CF5]/50"
                      }`}
                    >
                      <ShippingMiniPreview tpl={tpl} />
                      <div className="mt-2.5">
                        <div className="text-xs font-bold text-text-primary truncate">{tpl.name}</div>
                        <div className="text-[11px] text-text-tertiary truncate">{tpl.category}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
