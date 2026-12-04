"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

type BillLayout =
  | "classic-band"
  | "thermal-bill"
  | "left-stripe"
  | "double-border"
  | "split-banner"
  | "minimal-swiss";

type BillSize = "a4" | "pos";
type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;

interface BillItem {
  description: string;
  qty: number;
  rate: number;
}

interface BillTemplate {
  id: string;
  name: string;
  category:
    | "Retail & Shop"
    | "Cafe & Restaurant"
    | "Services & Repair"
    | "Wholesale & Trade"
    | "Freelance & Studio"
    | "Minimalist & Clean";
  bg: string;
  primary: string;
  accent: string;
  tint: string;
  layout: BillLayout;
  defaultHeading: string;
}

const BILL_TEMPLATES: BillTemplate[] = [
  // Retail & Shop (4)
  { id: "ret-navy", name: "Retail Store Navy", category: "Retail & Shop", bg: "#ffffff", primary: "#101A30", accent: "#087CF5", tint: "#f1f5f9", layout: "classic-band", defaultHeading: "CUSTOMER BILL" },
  { id: "ret-pos", name: "Shop Thermal POS", category: "Retail & Shop", bg: "#ffffff", primary: "#0f172a", accent: "#18181b", tint: "#f4f4f5", layout: "thermal-bill", defaultHeading: "CASH MEMO" },
  { id: "ret-coral", name: "Boutique Shop Coral", category: "Retail & Shop", bg: "#fffbfc", primary: "#be123c", accent: "#fb7185", tint: "#fff1f2", layout: "split-banner", defaultHeading: "RETAIL BILL" },
  { id: "ret-green", name: "Supermarket Fresh Green", category: "Retail & Shop", bg: "#ffffff", primary: "#15803d", accent: "#65a30d", tint: "#f0fdf4", layout: "left-stripe", defaultHeading: "STORE BILL" },

  // Cafe & Restaurant (4)
  { id: "cafe-amber", name: "Cafe & Bistro Amber", category: "Cafe & Restaurant", bg: "#fffcf5", primary: "#78350f", accent: "#d97706", tint: "#fef3c7", layout: "thermal-bill", defaultHeading: "TABLE BILL" },
  { id: "cafe-burgundy", name: "Fine Dining Burgundy", category: "Cafe & Restaurant", bg: "#ffffff", primary: "#7f1d1d", accent: "#d4af37", tint: "#fff1f2", layout: "double-border", defaultHeading: "RESTAURANT BILL" },
  { id: "cafe-espresso", name: "Espresso Bar Dark", category: "Cafe & Restaurant", bg: "#ffffff", primary: "#292524", accent: "#a88b4a", tint: "#f5f5f4", layout: "classic-band", defaultHeading: "ORDER BILL" },
  { id: "cafe-mint", name: "Bakery & Tea Mint", category: "Cafe & Restaurant", bg: "#f8fcfb", primary: "#0f766e", accent: "#14b8a6", tint: "#f0fdfa", layout: "split-banner", defaultHeading: "BAKERY BILL" },

  // Services & Repair (4)
  { id: "srv-cobalt", name: "Auto & Tech Repair", category: "Services & Repair", bg: "#ffffff", primary: "#1e3a8a", accent: "#0284c7", tint: "#eff6ff", layout: "classic-band", defaultHeading: "SERVICE BILL" },
  { id: "srv-slate", name: "Home & Electrical Pro", category: "Services & Repair", bg: "#ffffff", primary: "#334155", accent: "#f59e0b", tint: "#f8fafc", layout: "left-stripe", defaultHeading: "WORK & SERVICE BILL" },
  { id: "srv-teal", name: "Salon & Wellness", category: "Services & Repair", bg: "#ffffff", primary: "#0d9488", accent: "#2dd4bf", tint: "#f0fdfa", layout: "split-banner", defaultHeading: "SERVICE BILL" },
  { id: "srv-mono", name: "IT Support Clean", category: "Services & Repair", bg: "#ffffff", primary: "#18181b", accent: "#087CF5", tint: "#f4f4f5", layout: "minimal-swiss", defaultHeading: "SERVICE BILL" },

  // Wholesale & Trade (4)
  { id: "whl-emerald", name: "Wholesale Cash Memo", category: "Wholesale & Trade", bg: "#ffffff", primary: "#064e3b", accent: "#10b981", tint: "#ecfdf5", layout: "double-border", defaultHeading: "CASH MEMO / BILL" },
  { id: "whl-indigo", name: "Distributor Indigo", category: "Wholesale & Trade", bg: "#ffffff", primary: "#312e81", accent: "#4f46e5", tint: "#eef2ff", layout: "classic-band", defaultHeading: "SUPPLY BILL" },
  { id: "whl-rust", name: "Hardware & Timber", category: "Wholesale & Trade", bg: "#fffdf9", primary: "#7c2d12", accent: "#ea580c", tint: "#fff7ed", layout: "double-border", defaultHeading: "GOODS BILL" },
  { id: "whl-blue", name: "Logistics & Freight", category: "Wholesale & Trade", bg: "#f8fbff", primary: "#0369a1", accent: "#38bdf8", tint: "#f0f9ff", layout: "left-stripe", defaultHeading: "DELIVERY BILL" },

  // Freelance & Studio (4)
  { id: "frl-violet", name: "Creative Studio Violet", category: "Freelance & Studio", bg: "#ffffff", primary: "#6d28d9", accent: "#20B7FF", tint: "#f5f3ff", layout: "left-stripe", defaultHeading: "PROJECT BILL" },
  { id: "frl-blue", name: "Consultant Electric", category: "Freelance & Studio", bg: "#ffffff", primary: "#087CF5", accent: "#713BFA", tint: "#f0f7ff", layout: "split-banner", defaultHeading: "CONSULTING BILL" },
  { id: "frl-gold", name: "Executive Advisory Gold", category: "Freelance & Studio", bg: "#fcfaf3", primary: "#1e293b", accent: "#c59b27", tint: "#fefce8", layout: "double-border", defaultHeading: "STATEMENT / BILL" },
  { id: "frl-pink", name: "Design Agency Magenta", category: "Freelance & Studio", bg: "#ffffff", primary: "#9d174d", accent: "#ec4899", tint: "#fdf2f8", layout: "classic-band", defaultHeading: "STUDIO BILL" },

  // Minimalist & Clean (4)
  { id: "min-swiss", name: "Swiss Clean White", category: "Minimalist & Clean", bg: "#ffffff", primary: "#0f172a", accent: "#087CF5", tint: "#f8fafc", layout: "minimal-swiss", defaultHeading: "BILL" },
  { id: "min-ink", name: "Monochrome Ink", category: "Minimalist & Clean", bg: "#ffffff", primary: "#18181b", accent: "#52525b", tint: "#f4f4f5", layout: "minimal-swiss", defaultHeading: "CUSTOMER BILL" },
  { id: "min-ivory", name: "Warm Ivory Minimal", category: "Minimalist & Clean", bg: "#fcfaf5", primary: "#44403c", accent: "#a88b4a", tint: "#f5f5f4", layout: "left-stripe", defaultHeading: "BILL" },
  { id: "min-sage", name: "Botanical Sage", category: "Minimalist & Clean", bg: "#f9fbf8", primary: "#365314", accent: "#65a30d", tint: "#f4f7f2", layout: "minimal-swiss", defaultHeading: "CUSTOMER BILL" },
];

const DRAFT_KEY = "fileswow-bill-generator-draft-v1";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function BillMiniPreview({ tpl }: { tpl: BillTemplate }) {
  return (
    <div
      className="relative w-[132px] h-[176px] mx-auto rounded-md border border-black/15 shadow-xs overflow-hidden p-2 flex flex-col justify-between select-none"
      style={{ backgroundColor: tpl.bg }}
    >
      {tpl.layout === "left-stripe" && (
        <div
          className="absolute inset-y-0 left-0 w-2"
          style={{ background: `linear-gradient(180deg, ${tpl.primary}, ${tpl.accent})` }}
        />
      )}
      {tpl.layout === "double-border" && (
        <div className="absolute inset-1.5 border pointer-events-none" style={{ borderColor: tpl.primary }} />
      )}
      {(tpl.layout === "classic-band" || tpl.layout === "split-banner") && (
        <div
          className="w-full h-6 rounded-xs flex items-center justify-between px-1.5"
          style={{ backgroundColor: tpl.primary, borderBottom: `2px solid ${tpl.accent}` }}
        >
          <span className="w-8 h-1.5 rounded-full bg-white/85" />
          <span className="w-5 h-1.5 rounded-full" style={{ backgroundColor: tpl.accent }} />
        </div>
      )}
      {tpl.layout === "thermal-bill" && (
        <div className="text-center border-b border-dashed border-slate-400 pb-1">
          <div className="w-10 h-1.5 mx-auto rounded-full bg-slate-800" />
          <div className="w-6 h-1 mx-auto mt-1 rounded-full bg-slate-400" />
        </div>
      )}
      {tpl.layout === "minimal-swiss" && (
        <div className="w-full pb-1 border-b flex items-center justify-between" style={{ borderColor: tpl.primary }}>
          <span className="w-9 h-1.5 rounded-full" style={{ backgroundColor: tpl.primary }} />
          <span className="w-5 h-1.5 rounded-full" style={{ backgroundColor: tpl.accent }} />
        </div>
      )}

      <div className={`space-y-1.5 ${tpl.layout === "left-stripe" ? "pl-2" : ""}`}>
        <div className="h-4 rounded-xs p-1 flex items-center justify-between" style={{ backgroundColor: tpl.tint }}>
          <div className="w-12 h-1 rounded-full bg-slate-500/60" />
          <div className="w-5 h-1 rounded-full bg-slate-400/60" />
        </div>
        <div className="space-y-1 border border-slate-200 rounded-xs p-1.5">
          <div className="flex justify-between">
            <span className="w-10 h-1 rounded-full bg-slate-400" />
            <span className="w-4 h-1 rounded-full bg-slate-600" />
          </div>
          <div className="flex justify-between">
            <span className="w-12 h-1 rounded-full bg-slate-300" />
            <span className="w-4 h-1 rounded-full bg-slate-500" />
          </div>
          <div className="flex justify-between">
            <span className="w-8 h-1 rounded-full bg-slate-300" />
            <span className="w-4 h-1 rounded-full bg-slate-500" />
          </div>
        </div>
      </div>

      <div
        className={`rounded-xs p-1.5 flex items-center justify-between ${tpl.layout === "left-stripe" ? "ml-2" : ""}`}
        style={{ backgroundColor: tpl.primary }}
      >
        <span className="w-8 h-1.5 rounded-full bg-white/80" />
        <span className="w-6 h-2 rounded-full" style={{ backgroundColor: tpl.accent }} />
      </div>
    </div>
  );
}

export default function BillGeneratorTool({ onProcessing, onError }: ToolUIProps) {
  const [templateId, setTemplateId] = useState<string>(BILL_TEMPLATES[0].id);
  const [billSize, setBillSize] = useState<BillSize>("a4");

  const [heading, setHeading] = useState(BILL_TEMPLATES[0].defaultHeading);
  const [businessName, setBusinessName] = useState("Acme General Store & Services");
  const [businessInfo, setBusinessInfo] = useState("128 Main Street, Downtown\n+1 (555) 234-9900 • billing@acmestore.com");
  const [customerName, setCustomerName] = useState("Walk-In Customer / Alex Morgan");
  const [customerInfo, setCustomerInfo] = useState("+1 (555) 890-1122");

  const [billNo, setBillNo] = useState("BILL-2026-1042");
  const [billDate, setBillDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentMode, setPaymentMode] = useState("Cash / Card");
  const [currency, setCurrency] = useState("$");

  const [items, setItems] = useState<BillItem[]>([
    { description: "Wireless Ergonomic Mouse", qty: 2, rate: 35 },
    { description: "USB-C Multiport Hub", qty: 1, rate: 48 },
    { description: "Express Setup & Support", qty: 1, rate: 25 },
  ]);
  const [taxRate, setTaxRate] = useState<number>(5);
  const [discount, setDiscount] = useState<number>(0);

  const [signatoryName, setSignatoryName] = useState("Store Manager");
  const [footerNote, setFooterNote] = useState("Thank you for your business! Goods once sold are exchangeable within 7 days with this bill.");
  const [showQr, setShowQr] = useState(true);
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [sigSrc, setSigSrc] = useState<string | null>(null);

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
    () => BILL_TEMPLATES.find((t) => t.id === templateId) || BILL_TEMPLATES[0],
    [templateId]
  );

  const subtotal = useMemo(
    () => items.reduce((acc, it) => acc + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0),
    [items]
  );
  const taxAmount = useMemo(() => (subtotal * (Number(taxRate) || 0)) / 100, [subtotal, taxRate]);
  const grandTotal = Math.max(0, subtotal + taxAmount - (Number(discount) || 0));

  const fmt = useCallback(
    (v: number) =>
      `${currency}${v.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
    [currency]
  );

  // Hydrate draft
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p.templateId) setTemplateId(p.templateId);
        if (p.billSize) setBillSize(p.billSize);
        if (typeof p.heading === "string") setHeading(p.heading);
        if (typeof p.businessName === "string") setBusinessName(p.businessName);
        if (typeof p.businessInfo === "string") setBusinessInfo(p.businessInfo);
        if (typeof p.customerName === "string") setCustomerName(p.customerName);
        if (typeof p.customerInfo === "string") setCustomerInfo(p.customerInfo);
        if (typeof p.billNo === "string") setBillNo(p.billNo);
        if (typeof p.billDate === "string") setBillDate(p.billDate);
        if (typeof p.paymentMode === "string") setPaymentMode(p.paymentMode);
        if (typeof p.currency === "string") setCurrency(p.currency);
        if (Array.isArray(p.items)) setItems(p.items);
        if (typeof p.taxRate === "number") setTaxRate(p.taxRate);
        if (typeof p.discount === "number") setDiscount(p.discount);
        if (typeof p.signatoryName === "string") setSignatoryName(p.signatoryName);
        if (typeof p.footerNote === "string") setFooterNote(p.footerNote);
        if (typeof p.showQr === "boolean") setShowQr(p.showQr);
        if (typeof p.logoSrc === "string") setLogoSrc(p.logoSrc);
        if (typeof p.sigSrc === "string") setSigSrc(p.sigSrc);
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
            billSize,
            heading,
            businessName,
            businessInfo,
            customerName,
            customerInfo,
            billNo,
            billDate,
            paymentMode,
            currency,
            items,
            taxRate,
            discount,
            signatoryName,
            footerNote,
            showQr,
            logoSrc,
            sigSrc,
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
    billSize,
    heading,
    businessName,
    businessInfo,
    customerName,
    customerInfo,
    billNo,
    billDate,
    paymentMode,
    currency,
    items,
    taxRate,
    discount,
    signatoryName,
    footerNote,
    showQr,
    logoSrc,
    sigSrc,
  ]);

  const applyTemplate = (tpl: BillTemplate) => {
    setTemplateId(tpl.id);
    setHeading(tpl.defaultHeading);
    if (tpl.layout === "thermal-bill") setBillSize("pos");
    setShowTemplateModal(false);
  };

  const handleReset = () => {
    const def = BILL_TEMPLATES[0];
    setTemplateId(def.id);
    setBillSize("a4");
    setHeading(def.defaultHeading);
    setBusinessName("Acme General Store & Services");
    setBusinessInfo("128 Main Street, Downtown\n+1 (555) 234-9900 • billing@acmestore.com");
    setCustomerName("Walk-In Customer / Alex Morgan");
    setCustomerInfo("+1 (555) 890-1122");
    setBillNo("BILL-2026-1042");
    setBillDate(new Date().toISOString().slice(0, 10));
    setPaymentMode("Cash / Card");
    setCurrency("$");
    setItems([
      { description: "Wireless Ergonomic Mouse", qty: 2, rate: 35 },
      { description: "USB-C Multiport Hub", qty: 1, rate: 48 },
      { description: "Express Setup & Support", qty: 1, rate: 25 },
    ]);
    setTaxRate(5);
    setDiscount(0);
    setSignatoryName("Store Manager");
    setFooterNote("Thank you for your business! Goods once sold are exchangeable within 7 days with this bill.");
    setShowQr(true);
    setLogoSrc(null);
    setSigSrc(null);
    setSavedAt(null);
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
  };

  const generateBillNo = () => {
    const num = Math.floor(1000 + Math.random() * 9000);
    setBillNo(`BILL-${new Date().getFullYear()}-${num}`);
  };

  const handleImageUpload = (file: File | null, setter: (v: string | null) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const drawBill = useCallback(
    async (canvas: HTMLCanvasElement, scale: number) => {
      const tpl = activeTemplate;
      const isPos = billSize === "pos";
      const W = isPos ? 460 : 794;
      const H = isPos ? 820 : 1123;
      canvas.width = W * scale;
      canvas.height = H * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.scale(scale, scale);

      ctx.fillStyle = tpl.bg;
      ctx.fillRect(0, 0, W, H);

      let logoImg: HTMLImageElement | null = null;
      if (logoSrc) {
        try {
          logoImg = await loadImage(logoSrc);
        } catch {
          logoImg = null;
        }
      }

      let sigImg: HTMLImageElement | null = null;
      if (sigSrc) {
        try {
          sigImg = await loadImage(sigSrc);
        } catch {
          sigImg = null;
        }
      }

      let qrCanvas: HTMLCanvasElement | null = null;
      if (showQr) {
        try {
          const QRCode = (await import("qrcode")).default;
          qrCanvas = document.createElement("canvas");
          await QRCode.toCanvas(
            qrCanvas,
            `BILL:${billNo}|DATE:${billDate}|TOTAL:${fmt(grandTotal)}`,
            {
              width: isPos ? 84 : 90,
              margin: 1,
              color: { dark: "#0f172a", light: "#ffffff" },
            }
          );
        } catch {
          qrCanvas = null;
        }
      }

      if (isPos) {
        const pad = 28;
        let y = 30;
        if (logoImg) {
          const r = Math.min(44 / logoImg.height, 120 / logoImg.width);
          ctx.drawImage(logoImg, W / 2 - (logoImg.width * r) / 2, y, logoImg.width * r, logoImg.height * r);
          y += logoImg.height * r + 12;
        }
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 18px monospace";
        ctx.fillText(businessName || "STORE NAME", W / 2, y, W - pad * 2);
        y += 24;
        ctx.fillStyle = "#475569";
        ctx.font = "500 11px monospace";
        for (const line of businessInfo.split("\n").slice(0, 2)) {
          ctx.fillText(line, W / 2, y, W - pad * 2);
          y += 15;
        }

        y += 8;
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = "#94a3b8";
        ctx.beginPath();
        ctx.moveTo(pad, y);
        ctx.lineTo(W - pad, y);
        ctx.stroke();
        ctx.setLineDash([]);

        y += 12;
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 15px monospace";
        ctx.fillText(heading || "CUSTOMER BILL", W / 2, y);
        y += 22;

        ctx.textAlign = "left";
        ctx.fillStyle = "#334155";
        ctx.font = "500 11px monospace";
        ctx.fillText(`Bill #: ${billNo}`, pad, y);
        ctx.textAlign = "right";
        ctx.fillText(`Date: ${billDate}`, W - pad, y);
        y += 16;
        ctx.textAlign = "left";
        ctx.fillText(`Customer: ${customerName}`, pad, y, W - pad * 2);
        y += 16;
        ctx.fillText(`Payment: ${paymentMode}`, pad, y, W - pad * 2);
        y += 18;

        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(pad, y);
        ctx.lineTo(W - pad, y);
        ctx.stroke();
        ctx.setLineDash([]);
        y += 12;

        for (const it of items.slice(0, 9)) {
          const amt = (Number(it.qty) || 0) * (Number(it.rate) || 0);
          ctx.textAlign = "left";
          ctx.fillStyle = "#0f172a";
          ctx.font = "bold 11.5px monospace";
          ctx.fillText(`${it.qty}x ${it.description}`, pad, y, W - pad * 2 - 90);
          ctx.textAlign = "right";
          ctx.fillText(fmt(amt), W - pad, y);
          y += 22;
        }

        y += 6;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(pad, y);
        ctx.lineTo(W - pad, y);
        ctx.stroke();
        ctx.setLineDash([]);
        y += 14;

        const sumRows: [string, string][] = [
          ["Subtotal", fmt(subtotal)],
          [`Tax (${taxRate}%)`, fmt(taxAmount)],
          ...(discount > 0 ? [["Discount", `-${fmt(discount)}`] as [string, string]] : []),
        ];
        ctx.font = "500 12px monospace";
        for (const [k, v] of sumRows) {
          ctx.textAlign = "left";
          ctx.fillStyle = "#475569";
          ctx.fillText(k, pad, y);
          ctx.textAlign = "right";
          ctx.fillStyle = "#0f172a";
          ctx.fillText(v, W - pad, y);
          y += 18;
        }

        y += 6;
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(pad, y, W - pad * 2, 38);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 14px monospace";
        ctx.textAlign = "left";
        ctx.fillText("GRAND TOTAL", pad + 12, y + 12);
        ctx.textAlign = "right";
        ctx.fillText(fmt(grandTotal), W - pad - 12, y + 12);

        y += 54;
        if (qrCanvas) {
          ctx.drawImage(qrCanvas, W / 2 - 42, y, 84, 84);
          y += 94;
        }
        ctx.textAlign = "center";
        ctx.fillStyle = "#64748b";
        ctx.font = "500 10.5px monospace";
        ctx.fillText(footerNote || "Thank you!", W / 2, y, W - pad * 2);

        ctx.restore();
        return;
      }

      // A4 Bill Layout
      const pad = tpl.layout === "left-stripe" ? 56 : 48;

      if (tpl.layout === "left-stripe") {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, tpl.primary);
        g.addColorStop(1, tpl.accent);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 20, H);
      } else if (tpl.layout === "double-border") {
        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(20, 20, W - 40, H - 40);
        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 1;
        ctx.strokeRect(27, 27, W - 54, H - 54);
      } else if (tpl.layout === "classic-band" || tpl.layout === "split-banner") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 126);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 126, W, 5);
      } else {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(pad, 118, W - pad * 2, 2.5);
      }

      const darkHdr = tpl.layout === "classic-band" || tpl.layout === "split-banner";

      let textX = pad;
      if (logoImg) {
        const r = Math.min(54 / logoImg.height, 96 / logoImg.width);
        ctx.drawImage(logoImg, pad, 36, logoImg.width * r, logoImg.height * r);
        textX = pad + logoImg.width * r + 16;
      }

      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = darkHdr ? "#ffffff" : tpl.primary;
      ctx.font = "bold 22px system-ui, sans-serif";
      ctx.fillText(businessName || "Business Name", textX, 34, W - textX - 240);

      ctx.fillStyle = darkHdr ? "rgba(255,255,255,0.8)" : "#64748b";
      ctx.font = "500 12px system-ui, sans-serif";
      let by = 66;
      for (const line of businessInfo.split("\n").slice(0, 2)) {
        ctx.fillText(line, textX, by, W - textX - 240);
        by += 17;
      }

      ctx.textAlign = "right";
      ctx.fillStyle = tpl.accent;
      ctx.font = "bold 13px monospace";
      ctx.fillText(heading || "CUSTOMER BILL", W - pad, 34);
      ctx.fillStyle = darkHdr ? "#ffffff" : tpl.primary;
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillText(billNo, W - pad, 56);
      ctx.fillStyle = darkHdr ? "rgba(255,255,255,0.78)" : "#64748b";
      ctx.font = "500 12px system-ui, sans-serif";
      ctx.fillText(`Date: ${billDate}`, W - pad, 84);

      // Customer & Bill Info Box
      let y = 158;
      ctx.fillStyle = tpl.tint;
      ctx.fillRect(pad, y, W - pad * 2, 92);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(pad, y, W - pad * 2, 92);

      ctx.textAlign = "left";
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.fillText("BILLED TO", pad + 18, y + 16);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 16px system-ui, sans-serif";
      ctx.fillText(customerName || "Customer", pad + 18, y + 36, 320);
      ctx.fillStyle = "#475569";
      ctx.font = "500 12px system-ui, sans-serif";
      ctx.fillText(customerInfo || "", pad + 18, y + 62, 320);

      const rightX = W / 2 + 30;
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.fillText("BILL SUMMARY", rightX, y + 16);
      ctx.fillStyle = "#0f172a";
      ctx.font = "600 12.5px system-ui, sans-serif";
      ctx.fillText(`Bill No: ${billNo}`, rightX, y + 38);
      ctx.fillText(`Payment: ${paymentMode}`, rightX, y + 60);

      // Itemized Table
      y += 120;
      const tableW = W - pad * 2;
      ctx.fillStyle = tpl.primary;
      ctx.fillRect(pad, y, tableW, 38);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("ITEM / DESCRIPTION", pad + 16, y + 13);
      ctx.textAlign = "right";
      ctx.fillText("QTY", W - pad - 210, y + 13);
      ctx.fillText("RATE", W - pad - 115, y + 13);
      ctx.fillText("TOTAL", W - pad - 16, y + 13);

      y += 38;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const amt = (Number(it.qty) || 0) * (Number(it.rate) || 0);
        if (i % 2 === 1) {
          ctx.fillStyle = "#f8fafc";
          ctx.fillRect(pad, y, tableW, 38);
        }
        ctx.fillStyle = "#0f172a";
        ctx.font = "500 13px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(it.description || "-", pad + 16, y + 12, tableW - 270);
        ctx.textAlign = "right";
        ctx.fillText(String(it.qty), W - pad - 210, y + 12);
        ctx.fillText(fmt(Number(it.rate) || 0), W - pad - 115, y + 12);
        ctx.font = "bold 13px system-ui, sans-serif";
        ctx.fillText(fmt(amt), W - pad - 16, y + 12);

        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad, y + 38);
        ctx.lineTo(W - pad, y + 38);
        ctx.stroke();
        y += 38;
      }

      // Totals
      y += 22;
      const totX = W - pad - 260;
      const totRows: [string, string][] = [
        ["Subtotal", fmt(subtotal)],
        [`Tax (${taxRate}%)`, fmt(taxAmount)],
        ...(discount > 0 ? [["Discount", `-${fmt(discount)}`] as [string, string]] : []),
      ];
      for (const [k, v] of totRows) {
        ctx.textAlign = "left";
        ctx.fillStyle = "#64748b";
        ctx.font = "600 13px system-ui, sans-serif";
        ctx.fillText(k, totX, y);
        ctx.textAlign = "right";
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 13px system-ui, sans-serif";
        ctx.fillText(v, W - pad - 12, y);
        y += 24;
      }

      y += 6;
      ctx.fillStyle = tpl.primary;
      ctx.fillRect(totX - 14, y, 274, 48);
      ctx.fillStyle = tpl.accent;
      ctx.fillRect(totX - 14, y, 6, 48);
      ctx.textAlign = "left";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 13px system-ui, sans-serif";
      ctx.fillText("GRAND TOTAL", totX, y + 17);
      ctx.textAlign = "right";
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.fillText(fmt(grandTotal), W - pad - 12, y + 13);

      // Signature & QR
      const sigY = H - 175;
      if (sigImg) {
        const r = Math.min(44 / sigImg.height, 140 / sigImg.width);
        ctx.drawImage(sigImg, pad, sigY - sigImg.height * r - 6, sigImg.width * r, sigImg.height * r);
      }
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(pad, sigY);
      ctx.lineTo(pad + 220, sigY);
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 13px system-ui, sans-serif";
      ctx.fillText(signatoryName || "Authorized Signatory", pad, sigY + 10);
      ctx.fillStyle = "#64748b";
      ctx.font = "500 11.5px system-ui, sans-serif";
      ctx.fillText("For " + (businessName || "Business"), pad, sigY + 28);

      if (qrCanvas) {
        ctx.drawImage(qrCanvas, W - pad - 90, sigY - 40, 90, 90);
      }

      ctx.textAlign = "center";
      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(footerNote || "", W / 2, H - 56, W - pad * 2);

      ctx.restore();
    },
    [
      activeTemplate,
      billSize,
      heading,
      businessName,
      businessInfo,
      customerName,
      customerInfo,
      billNo,
      billDate,
      paymentMode,
      items,
      subtotal,
      taxRate,
      taxAmount,
      discount,
      grandTotal,
      signatoryName,
      footerNote,
      showQr,
      logoSrc,
      sigSrc,
      fmt,
    ]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    (async () => {
      if (!cancelled) await drawBill(canvas, 1);
    })();
    return () => {
      cancelled = true;
    };
  }, [drawBill]);

  const handleExportImage = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const off = document.createElement("canvas");
      await drawBill(off, quality);
      const mime =
        imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
      off.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `bill-${(billNo || "customer").toLowerCase()}-${quality}x.${
            imageFormat === "jpeg" ? "jpg" : imageFormat
          }`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        },
        mime,
        0.96
      );
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export image");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const handleExportPdf = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const { jsPDF } = await import("jspdf");
      const off = document.createElement("canvas");
      await drawBill(off, quality);
      const imgData = off.toDataURL("image/png");
      if (billSize === "pos") {
        const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: [80, 142] });
        doc.addImage(imgData, "PNG", 0, 0, 80, 142, undefined, "FAST");
        doc.save(`bill-pos-${(billNo || "customer").toLowerCase()}.pdf`);
      } else {
        const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        doc.addImage(imgData, "PNG", 0, 0, 210, 297, undefined, "FAST");
        doc.save(`bill-${(billNo || "customer").toLowerCase()}.pdf`);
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
    "Retail & Shop",
    "Cafe & Restaurant",
    "Services & Repair",
    "Wholesale & Trade",
    "Freelance & Studio",
    "Minimalist & Clean",
  ];

  const filteredModalTemplates = useMemo(() => {
    return BILL_TEMPLATES.filter((t) => {
      const matchCat = modalCategory === "All" || t.category === modalCategory;
      const q = modalSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.defaultHeading.toLowerCase().includes(q);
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
              Active Bill Template ·{" "}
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
            Choose Template ({BILL_TEMPLATES.length} Designs)
          </button>
        </div>
      </div>

      {/* Main Two-Column Editor + Sticky Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Scrollable Left Editor */}
        <div className="lg:col-span-5 lg:max-h-[750px] lg:overflow-y-auto lg:pr-1.5 space-y-4">
          {/* Format & Business */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-text-primary">Format & Store Info</h3>
              <div className="flex gap-1.5">
                {(
                  [
                    ["a4", "A4 Bill"],
                    ["pos", "80mm POS"],
                  ] as [BillSize, string][]
                ).map(([s, lbl]) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setBillSize(s)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer ${
                      billSize === s
                        ? "bg-[#087CF5] text-white border-[#087CF5]"
                        : "bg-bg-base text-text-secondary border-border-base"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                placeholder="Bill Title"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs font-semibold text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <input
                type="text"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                placeholder="Currency (e.g. $, €, ₹, NPR )"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
            </div>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Shop / Business Name"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <textarea
              rows={2}
              value={businessInfo}
              onChange={(e) => setBusinessInfo(e.target.value)}
              placeholder="Address, Phone, Email"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5] resize-none"
            />
            <div className="flex items-center gap-2">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e.target.files?.[0] || null, setLogoSrc)}
                className="text-xs text-text-secondary file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#087CF5]/10 file:text-[#087CF5] cursor-pointer"
              />
              {logoSrc && (
                <button
                  type="button"
                  onClick={() => setLogoSrc(null)}
                  className="text-xs text-danger font-semibold cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          {/* Customer & Bill Details */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Customer & Bill Details</h3>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Customer Name"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <input
              type="text"
              value={customerInfo}
              onChange={(e) => setCustomerInfo(e.target.value)}
              placeholder="Customer Phone / Address"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-medium text-text-secondary">Bill #</label>
                  <button
                    type="button"
                    onClick={generateBillNo}
                    className="text-[11px] font-semibold text-[#087CF5] hover:underline cursor-pointer"
                  >
                    Generate
                  </button>
                </div>
                <input
                  type="text"
                  value={billNo}
                  onChange={(e) => setBillNo(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-text-secondary mb-1">Bill Date</label>
                <input
                  type="date"
                  value={billDate}
                  onChange={(e) => setBillDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
            </div>
            <input
              type="text"
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value)}
              placeholder="Payment Mode (e.g. Cash / Card / UPI)"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
          </div>

          {/* Items */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-text-primary">Items ({items.length})</h3>
              <button
                type="button"
                onClick={() => setItems((p) => [...p, { description: "Item / Service", qty: 1, rate: 25 }])}
                className="text-xs font-semibold text-[#087CF5] hover:underline cursor-pointer"
              >
                + Add Item
              </button>
            </div>
            {items.map((it, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                <input
                  type="text"
                  value={it.description}
                  onChange={(e) =>
                    setItems((p) => p.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)))
                  }
                  className="col-span-6 px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
                <input
                  type="number"
                  value={it.qty}
                  onChange={(e) =>
                    setItems((p) => p.map((x, i) => (i === idx ? { ...x, qty: Number(e.target.value) } : x)))
                  }
                  className="col-span-2 px-2 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-right text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
                <input
                  type="number"
                  value={it.rate}
                  onChange={(e) =>
                    setItems((p) => p.map((x, i) => (i === idx ? { ...x, rate: Number(e.target.value) } : x)))
                  }
                  className="col-span-3 px-2 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-right text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
                <button
                  type="button"
                  onClick={() => setItems((p) => p.filter((_, i) => i !== idx))}
                  className="col-span-1 text-xs text-danger font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>
            ))}
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <div>
                <label className="block text-[11px] text-text-secondary mb-1">Tax (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={taxRate}
                  onChange={(e) => setTaxRate(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-text-secondary mb-1">Discount ({currency})</label>
                <input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
            </div>
          </div>

          {/* Signature & Footer */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Signature, QR & Note</h3>
            <input
              type="text"
              value={signatoryName}
              onChange={(e) => setSignatoryName(e.target.value)}
              placeholder="Authorized Signatory"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <div className="flex items-center gap-2">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e.target.files?.[0] || null, setSigSrc)}
                className="text-xs text-text-secondary file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#087CF5]/10 file:text-[#087CF5] cursor-pointer"
              />
              {sigSrc && (
                <button
                  type="button"
                  onClick={() => setSigSrc(null)}
                  className="text-xs text-danger font-semibold cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
            <input
              type="text"
              value={footerNote}
              onChange={(e) => setFooterNote(e.target.value)}
              placeholder="Footer Thank-You Note"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <label className="flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
              <input
                type="checkbox"
                checked={showQr}
                onChange={(e) => setShowQr(e.target.checked)}
                className="rounded border-border-base accent-[#087CF5]"
              />
              Include Bill QR Code
            </label>
          </div>
        </div>

        {/* Sticky Right Live Preview & Export */}
        <div className="lg:col-span-7 lg:sticky lg:top-6 space-y-4">
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-text-tertiary">
                Live Bill Preview ({billSize === "pos" ? "80mm POS" : "A4 Portrait"})
              </span>
              <span className="text-sm font-extrabold text-success">Total: {fmt(grandTotal)}</span>
            </div>

            <div className="w-full bg-bg-base rounded-lg border border-border-base p-3 flex items-center justify-center overflow-hidden">
              <canvas ref={canvasRef} className="max-h-[580px] w-auto rounded shadow-md" />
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
                  <option value={1}>1× Standard</option>
                  <option value={2}>2× Print HD</option>
                  <option value={3}>3× Ultra HD</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExportImage}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-primary hover:border-[#087CF5] transition-colors cursor-pointer disabled:opacity-50"
                >
                  Download {imageFormat.toUpperCase()}
                </button>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExportPdf}
                  className="btn-primary px-4 py-2 text-xs cursor-pointer disabled:opacity-50"
                >
                  {exporting ? "Generating..." : billSize === "pos" ? "Download POS PDF" : "Download A4 PDF"}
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
                    Choose Bill Template ({BILL_TEMPLATES.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Retail, Cafe & Restaurant, Service & Repair, Wholesale, and Minimalist bills.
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
                      <BillMiniPreview tpl={tpl} />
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
