"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

type ReceiptLayout =
  | "corporate-band"
  | "thermal-pos"
  | "left-stripe"
  | "double-frame"
  | "split-summary"
  | "minimal-swiss";

type ReceiptSize = "a4" | "pos";
type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;

interface ReceiptItem {
  description: string;
  qty: number;
  rate: number;
}

interface ReceiptTemplate {
  id: string;
  name: string;
  category:
    | "Business & Agency"
    | "Retail & POS"
    | "Freelance & SaaS"
    | "Medical & Clinic"
    | "Hospitality & Rent"
    | "Minimalist & Clean";
  bg: string;
  primary: string;
  accent: string;
  tint: string;
  layout: ReceiptLayout;
  defaultHeading: string;
}

const RECEIPT_TEMPLATES: ReceiptTemplate[] = [
  // Business & Agency (4)
  { id: "biz-navy", name: "Corporate Navy Receipt", category: "Business & Agency", bg: "#ffffff", primary: "#101A30", accent: "#087CF5", tint: "#f1f5f9", layout: "corporate-band", defaultHeading: "PAYMENT RECEIPT" },
  { id: "biz-royal", name: "Agency Royal Split", category: "Business & Agency", bg: "#ffffff", primary: "#1e3a8a", accent: "#3b82f6", tint: "#eff6ff", layout: "split-summary", defaultHeading: "OFFICIAL RECEIPT" },
  { id: "biz-emerald", name: "Enterprise Emerald", category: "Business & Agency", bg: "#ffffff", primary: "#064e3b", accent: "#10b981", tint: "#ecfdf5", layout: "left-stripe", defaultHeading: "PAYMENT RECEIPT" },
  { id: "biz-voucher", name: "Formal Voucher Frame", category: "Business & Agency", bg: "#fffdf9", primary: "#334155", accent: "#b45309", tint: "#f8fafc", layout: "double-frame", defaultHeading: "CASH / PAYMENT RECEIPT" },

  // Retail & POS (4)
  { id: "pos-classic", name: "Thermal POS Classic", category: "Retail & POS", bg: "#ffffff", primary: "#0f172a", accent: "#18181b", tint: "#f4f4f5", layout: "thermal-pos", defaultHeading: "SALES RECEIPT" },
  { id: "pos-boutique", name: "Boutique Retail Coral", category: "Retail & POS", bg: "#fffbfc", primary: "#be123c", accent: "#fb7185", tint: "#fff1f2", layout: "corporate-band", defaultHeading: "STORE RECEIPT" },
  { id: "pos-amber", name: "Cafe & Bakery POS", category: "Retail & POS", bg: "#fffcf5", primary: "#78350f", accent: "#d97706", tint: "#fef3c7", layout: "thermal-pos", defaultHeading: "ORDER RECEIPT" },
  { id: "pos-green", name: "Organic Market Receipt", category: "Retail & POS", bg: "#ffffff", primary: "#15803d", accent: "#65a30d", tint: "#f0fdf4", layout: "split-summary", defaultHeading: "PURCHASE RECEIPT" },

  // Freelance & SaaS (4)
  { id: "saas-electric", name: "SaaS Electric Blue", category: "Freelance & SaaS", bg: "#ffffff", primary: "#087CF5", accent: "#713BFA", tint: "#f0f7ff", layout: "left-stripe", defaultHeading: "SUBSCRIPTION RECEIPT" },
  { id: "saas-indigo", name: "Digital Studio Indigo", category: "Freelance & SaaS", bg: "#ffffff", primary: "#4f46e5", accent: "#06b6d4", tint: "#eef2ff", layout: "split-summary", defaultHeading: "PAYMENT RECEIPT" },
  { id: "saas-violet", name: "Creative Freelance", category: "Freelance & SaaS", bg: "#ffffff", primary: "#6d28d9", accent: "#20B7FF", tint: "#f5f3ff", layout: "corporate-band", defaultHeading: "PROJECT RECEIPT" },
  { id: "saas-slate", name: "Developer Clean Mono", category: "Freelance & SaaS", bg: "#ffffff", primary: "#18181b", accent: "#0284c7", tint: "#f8fafc", layout: "minimal-swiss", defaultHeading: "PAYMENT RECEIPT" },

  // Medical & Clinic (4)
  { id: "med-teal", name: "Medical Clinic Teal", category: "Medical & Clinic", bg: "#ffffff", primary: "#0d9488", accent: "#2dd4bf", tint: "#f0fdfa", layout: "corporate-band", defaultHeading: "MEDICAL RECEIPT" },
  { id: "med-sky", name: "Dental & Care Sky", category: "Medical & Clinic", bg: "#f8fbff", primary: "#0369a1", accent: "#38bdf8", tint: "#f0f9ff", layout: "left-stripe", defaultHeading: "PATIENT PAYMENT RECEIPT" },
  { id: "med-rx", name: "Pharmacy & Lab Formal", category: "Medical & Clinic", bg: "#ffffff", primary: "#064e3b", accent: "#059669", tint: "#ecfdf5", layout: "double-frame", defaultHeading: "CLINICAL RECEIPT" },
  { id: "med-clean", name: "Healthcare Minimal", category: "Medical & Clinic", bg: "#ffffff", primary: "#1e293b", accent: "#0d9488", tint: "#f8fafc", layout: "minimal-swiss", defaultHeading: "PAYMENT RECEIPT" },

  // Hospitality & Rent (4)
  { id: "rent-gold", name: "Property & Rent Gold", category: "Hospitality & Rent", bg: "#fcfaf3", primary: "#78350f", accent: "#c59b27", tint: "#fef9c3", layout: "double-frame", defaultHeading: "RENT PAYMENT RECEIPT" },
  { id: "hotel-burgundy", name: "Hotel & Hospitality", category: "Hospitality & Rent", bg: "#ffffff", primary: "#7f1d1d", accent: "#d4af37", tint: "#fff1f2", layout: "corporate-band", defaultHeading: "GUEST FOLIO RECEIPT" },
  { id: "edu-tuition", name: "Academy & Tuition Fee", category: "Hospitality & Rent", bg: "#ffffff", primary: "#1e3a8a", accent: "#f59e0b", tint: "#eff6ff", layout: "double-frame", defaultHeading: "FEE PAYMENT RECEIPT" },
  { id: "don-charity", name: "Non-Profit Donation", category: "Hospitality & Rent", bg: "#ffffff", primary: "#0f766e", accent: "#14b8a6", tint: "#f0fdfa", layout: "split-summary", defaultHeading: "DONATION RECEIPT" },

  // Minimalist & Clean (4)
  { id: "min-swiss", name: "Swiss Architectural", category: "Minimalist & Clean", bg: "#ffffff", primary: "#0f172a", accent: "#087CF5", tint: "#f8fafc", layout: "minimal-swiss", defaultHeading: "PAYMENT RECEIPT" },
  { id: "min-ink", name: "Monochrome Ink", category: "Minimalist & Clean", bg: "#ffffff", primary: "#18181b", accent: "#52525b", tint: "#f4f4f5", layout: "minimal-swiss", defaultHeading: "RECEIPT" },
  { id: "min-ivory", name: "Warm Ivory Studio", category: "Minimalist & Clean", bg: "#fcfaf5", primary: "#44403c", accent: "#a88b4a", tint: "#f5f5f4", layout: "left-stripe", defaultHeading: "PAYMENT RECEIPT" },
  { id: "min-sage", name: "Botanical Sage Clean", category: "Minimalist & Clean", bg: "#f9fbf8", primary: "#365314", accent: "#65a30d", tint: "#f4f7f2", layout: "minimal-swiss", defaultHeading: "PAYMENT RECEIPT" },
];

const DRAFT_KEY = "fileswow-receipt-generator-draft-v1";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function ReceiptMiniPreview({ tpl }: { tpl: ReceiptTemplate }) {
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
      {tpl.layout === "double-frame" && (
        <div className="absolute inset-1.5 border pointer-events-none" style={{ borderColor: tpl.primary }} />
      )}
      {(tpl.layout === "corporate-band" || tpl.layout === "split-summary") && (
        <div
          className="w-full h-6 rounded-xs flex items-center justify-between px-1.5"
          style={{ backgroundColor: tpl.primary, borderBottom: `2px solid ${tpl.accent}` }}
        >
          <span className="w-8 h-1.5 rounded-full bg-white/85" />
          <span className="w-5 h-1.5 rounded-full" style={{ backgroundColor: tpl.accent }} />
        </div>
      )}
      {tpl.layout === "thermal-pos" && (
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
          <div className="px-1 py-0.5 rounded-xs text-[5px] font-bold text-white" style={{ backgroundColor: "#10b981" }}>
            PAID
          </div>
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

export default function ReceiptGeneratorTool({ onProcessing, onError }: ToolUIProps) {
  const [templateId, setTemplateId] = useState<string>(RECEIPT_TEMPLATES[0].id);
  const [receiptSize, setReceiptSize] = useState<ReceiptSize>("a4");

  const [heading, setHeading] = useState(RECEIPT_TEMPLATES[0].defaultHeading);
  const [businessName, setBusinessName] = useState("Acme Studio & Consulting LLC");
  const [businessInfo, setBusinessInfo] = useState("450 Market Street, San Francisco, CA\nbilling@acmestudio.com • +1 (415) 555-0192");
  const [customerName, setCustomerName] = useState("Northstar Retail Group");
  const [customerInfo, setCustomerInfo] = useState("Attn: Jordan Blake\njordan@northstar.co");

  const [receiptNo, setReceiptNo] = useState("REC-2026-4812");
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState("Credit Card (Visa •••• 4242)");
  const [txnRef, setTxnRef] = useState("TXN-98234109");
  const [statusBadge, setStatusBadge] = useState("PAID IN FULL");
  const [currency, setCurrency] = useState("$");

  const [items, setItems] = useState<ReceiptItem[]>([
    { description: "UI/UX Design & Prototyping Sprint", qty: 1, rate: 1200 },
    { description: "Frontend Next.js Implementation", qty: 1, rate: 1800 },
    { description: "Cloud Hosting & Setup (Annual)", qty: 1, rate: 250 },
  ]);
  const [taxRate, setTaxRate] = useState<number>(8.5);
  const [discount, setDiscount] = useState<number>(0);

  const [signatoryName, setSignatoryName] = useState("Elena Vance");
  const [footerNote, setFooterNote] = useState(
    "Thank you for your payment! Please retain this receipt for your accounting and tax records."
  );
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
    () => RECEIPT_TEMPLATES.find((t) => t.id === templateId) || RECEIPT_TEMPLATES[0],
    [templateId]
  );

  const subtotal = useMemo(
    () => items.reduce((acc, it) => acc + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0),
    [items]
  );
  const taxAmount = useMemo(() => (subtotal * (Number(taxRate) || 0)) / 100, [subtotal, taxRate]);
  const totalPaid = Math.max(0, subtotal + taxAmount - (Number(discount) || 0));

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
        if (p.receiptSize) setReceiptSize(p.receiptSize);
        if (typeof p.heading === "string") setHeading(p.heading);
        if (typeof p.businessName === "string") setBusinessName(p.businessName);
        if (typeof p.businessInfo === "string") setBusinessInfo(p.businessInfo);
        if (typeof p.customerName === "string") setCustomerName(p.customerName);
        if (typeof p.customerInfo === "string") setCustomerInfo(p.customerInfo);
        if (typeof p.receiptNo === "string") setReceiptNo(p.receiptNo);
        if (typeof p.paymentDate === "string") setPaymentDate(p.paymentDate);
        if (typeof p.paymentMethod === "string") setPaymentMethod(p.paymentMethod);
        if (typeof p.txnRef === "string") setTxnRef(p.txnRef);
        if (typeof p.statusBadge === "string") setStatusBadge(p.statusBadge);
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
            receiptSize,
            heading,
            businessName,
            businessInfo,
            customerName,
            customerInfo,
            receiptNo,
            paymentDate,
            paymentMethod,
            txnRef,
            statusBadge,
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
    receiptSize,
    heading,
    businessName,
    businessInfo,
    customerName,
    customerInfo,
    receiptNo,
    paymentDate,
    paymentMethod,
    txnRef,
    statusBadge,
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

  const applyTemplate = (tpl: ReceiptTemplate) => {
    setTemplateId(tpl.id);
    setHeading(tpl.defaultHeading);
    if (tpl.layout === "thermal-pos") setReceiptSize("pos");
    setShowTemplateModal(false);
  };

  const handleReset = () => {
    const def = RECEIPT_TEMPLATES[0];
    setTemplateId(def.id);
    setReceiptSize("a4");
    setHeading(def.defaultHeading);
    setBusinessName("Acme Studio & Consulting LLC");
    setBusinessInfo("450 Market Street, San Francisco, CA\nbilling@acmestudio.com • +1 (415) 555-0192");
    setCustomerName("Northstar Retail Group");
    setCustomerInfo("Attn: Jordan Blake\njordan@northstar.co");
    setReceiptNo("REC-2026-4812");
    setPaymentDate(new Date().toISOString().slice(0, 10));
    setPaymentMethod("Credit Card (Visa •••• 4242)");
    setTxnRef("TXN-98234109");
    setStatusBadge("PAID IN FULL");
    setCurrency("$");
    setItems([
      { description: "UI/UX Design & Prototyping Sprint", qty: 1, rate: 1200 },
      { description: "Frontend Next.js Implementation", qty: 1, rate: 1800 },
      { description: "Cloud Hosting & Setup (Annual)", qty: 1, rate: 250 },
    ]);
    setTaxRate(8.5);
    setDiscount(0);
    setSignatoryName("Elena Vance");
    setFooterNote("Thank you for your payment! Please retain this receipt for your accounting and tax records.");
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

  const generateReceiptNo = () => {
    const num = Math.floor(1000 + Math.random() * 9000);
    setReceiptNo(`REC-${new Date().getFullYear()}-${num}`);
    setTxnRef(`TXN-${Math.floor(10000000 + Math.random() * 90000000)}`);
  };

  const handleImageUpload = (file: File | null, setter: (v: string | null) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const drawReceipt = useCallback(
    async (canvas: HTMLCanvasElement, scale: number) => {
      const tpl = activeTemplate;
      const isPos = receiptSize === "pos";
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
            `RECEIPT:${receiptNo}|DATE:${paymentDate}|PAID:${fmt(totalPaid)}|REF:${txnRef}`,
            {
              width: isPos ? 84 : 92,
              margin: 1,
              color: { dark: "#0f172a", light: "#ffffff" },
            }
          );
        } catch {
          qrCanvas = null;
        }
      }

      if (isPos) {
        // Thermal POS Layout
        const pad = 28;
        let y = 32;
        if (logoImg) {
          const r = Math.min(44 / logoImg.height, 120 / logoImg.width);
          ctx.drawImage(logoImg, W / 2 - (logoImg.width * r) / 2, y, logoImg.width * r, logoImg.height * r);
          y += logoImg.height * r + 12;
        }
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 18px monospace";
        ctx.fillText(businessName || "BUSINESS NAME", W / 2, y, W - pad * 2);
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
        ctx.fillText(heading || "SALES RECEIPT", W / 2, y);
        y += 22;

        ctx.textAlign = "left";
        ctx.fillStyle = "#334155";
        ctx.font = "500 11px monospace";
        ctx.fillText(`Receipt: ${receiptNo}`, pad, y);
        ctx.textAlign = "right";
        ctx.fillText(`Date: ${paymentDate}`, W - pad, y);
        y += 16;
        ctx.textAlign = "left";
        ctx.fillText(`Customer: ${customerName}`, pad, y, W - pad * 2);
        y += 16;
        ctx.fillText(`Method: ${paymentMethod}`, pad, y, W - pad * 2);
        y += 18;

        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(pad, y);
        ctx.lineTo(W - pad, y);
        ctx.stroke();
        ctx.setLineDash([]);
        y += 12;

        // Items
        for (const it of items.slice(0, 8)) {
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
        ctx.fillText("TOTAL PAID", pad + 12, y + 12);
        ctx.textAlign = "right";
        ctx.fillText(fmt(totalPaid), W - pad - 12, y + 12);

        y += 54;
        if (qrCanvas) {
          ctx.drawImage(qrCanvas, W / 2 - 42, y, 84, 84);
          y += 94;
        }
        ctx.textAlign = "center";
        ctx.fillStyle = "#64748b";
        ctx.font = "500 10.5px monospace";
        ctx.fillText(statusBadge || "PAID IN FULL", W / 2, y);
        y += 18;
        ctx.fillText(footerNote || "Thank you!", W / 2, y, W - pad * 2);

        ctx.restore();
        return;
      }

      // A4 Official Receipt Layout
      const pad = tpl.layout === "left-stripe" ? 56 : 48;

      if (tpl.layout === "left-stripe") {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, tpl.primary);
        g.addColorStop(1, tpl.accent);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 20, H);
      } else if (tpl.layout === "double-frame") {
        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(20, 20, W - 40, H - 40);
        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 1;
        ctx.strokeRect(27, 27, W - 54, H - 54);
      } else if (tpl.layout === "corporate-band" || tpl.layout === "split-summary") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 128);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 128, W, 5);
      } else {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(pad, 118, W - pad * 2, 2.5);
      }

      const darkHdr = tpl.layout === "corporate-band" || tpl.layout === "split-summary";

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

      // Right Header: Heading & Receipt #
      ctx.textAlign = "right";
      ctx.fillStyle = darkHdr ? tpl.accent : tpl.accent;
      ctx.font = "bold 13px monospace";
      ctx.fillText(heading || "PAYMENT RECEIPT", W - pad, 34);
      ctx.fillStyle = darkHdr ? "#ffffff" : tpl.primary;
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillText(receiptNo, W - pad, 56);
      ctx.fillStyle = darkHdr ? "rgba(255,255,255,0.78)" : "#64748b";
      ctx.font = "500 12px system-ui, sans-serif";
      ctx.fillText(`Date: ${paymentDate}`, W - pad, 84);

      // Payer & Payment Details Card
      let y = 160;
      ctx.fillStyle = tpl.tint;
      ctx.fillRect(pad, y, W - pad * 2, 118);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(pad, y, W - pad * 2, 118);

      ctx.textAlign = "left";
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.fillText("RECEIVED FROM", pad + 18, y + 16);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 16px system-ui, sans-serif";
      ctx.fillText(customerName || "Customer Name", pad + 18, y + 36, 300);
      ctx.fillStyle = "#475569";
      ctx.font = "500 12px system-ui, sans-serif";
      let cy = y + 60;
      for (const line of customerInfo.split("\n").slice(0, 2)) {
        ctx.fillText(line, pad + 18, cy, 300);
        cy += 17;
      }

      const rightX = W / 2 + 20;
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.fillText("PAYMENT DETAILS", rightX, y + 16);
      ctx.fillStyle = "#0f172a";
      ctx.font = "600 12.5px system-ui, sans-serif";
      ctx.fillText(`Method: ${paymentMethod}`, rightX, y + 38, 280);
      ctx.fillText(`Ref ID: ${txnRef}`, rightX, y + 60, 280);

      // Status Pill
      const stW = 134;
      ctx.fillStyle = "#059669";
      ctx.beginPath();
      ctx.roundRect(rightX, y + 82, stW, 24, 12);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 10.5px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText((statusBadge || "PAID IN FULL").toUpperCase(), rightX + stW / 2, y + 89);

      // Itemized Table
      y += 144;
      const tableW = W - pad * 2;
      ctx.fillStyle = tpl.primary;
      ctx.fillRect(pad, y, tableW, 38);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("DESCRIPTION", pad + 16, y + 13);
      ctx.textAlign = "right";
      ctx.fillText("QTY", W - pad - 210, y + 13);
      ctx.fillText("RATE", W - pad - 115, y + 13);
      ctx.fillText("AMOUNT", W - pad - 16, y + 13);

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

      // Totals Block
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
      ctx.fillText("TOTAL PAID", totX, y + 17);
      ctx.textAlign = "right";
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.fillText(fmt(totalPaid), W - pad - 12, y + 13);

      // Signature & QR Footer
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
      ctx.fillText("Authorized Receiver", pad, sigY + 28);

      if (qrCanvas) {
        ctx.drawImage(qrCanvas, W - pad - 92, sigY - 40, 92, 92);
      }

      // Footer note
      ctx.textAlign = "center";
      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(footerNote || "", W / 2, H - 56, W - pad * 2);

      ctx.restore();
    },
    [
      activeTemplate,
      receiptSize,
      heading,
      businessName,
      businessInfo,
      customerName,
      customerInfo,
      receiptNo,
      paymentDate,
      paymentMethod,
      txnRef,
      statusBadge,
      items,
      subtotal,
      taxRate,
      taxAmount,
      discount,
      totalPaid,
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
      if (!cancelled) await drawReceipt(canvas, 1);
    })();
    return () => {
      cancelled = true;
    };
  }, [drawReceipt]);

  const handleExportImage = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const off = document.createElement("canvas");
      await drawReceipt(off, quality);
      const mime =
        imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
      off.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `receipt-${(receiptNo || "payment").toLowerCase()}-${quality}x.${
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
      await drawReceipt(off, quality);
      const imgData = off.toDataURL("image/png");
      if (receiptSize === "pos") {
        const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: [80, 142] });
        doc.addImage(imgData, "PNG", 0, 0, 80, 142, undefined, "FAST");
        doc.save(`receipt-pos-${(receiptNo || "payment").toLowerCase()}.pdf`);
      } else {
        const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        doc.addImage(imgData, "PNG", 0, 0, 210, 297, undefined, "FAST");
        doc.save(`receipt-${(receiptNo || "payment").toLowerCase()}.pdf`);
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
    "Business & Agency",
    "Retail & POS",
    "Freelance & SaaS",
    "Medical & Clinic",
    "Hospitality & Rent",
    "Minimalist & Clean",
  ];

  const filteredModalTemplates = useMemo(() => {
    return RECEIPT_TEMPLATES.filter((t) => {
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
              Active Receipt Template ·{" "}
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
            Choose Template ({RECEIPT_TEMPLATES.length} Designs)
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
              <h3 className="text-sm font-bold text-text-primary">Format & Issuer</h3>
              <div className="flex gap-1.5">
                {(
                  [
                    ["a4", "A4 Official"],
                    ["pos", "80mm POS"],
                  ] as [ReceiptSize, string][]
                ).map(([s, lbl]) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setReceiptSize(s)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer ${
                      receiptSize === s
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
                placeholder="Receipt Title"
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
              placeholder="Business / Issuer Name"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <textarea
              rows={2}
              value={businessInfo}
              onChange={(e) => setBusinessInfo(e.target.value)}
              placeholder="Address, Email, Phone"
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

          {/* Payer & Payment Details */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Payer & Payment Details</h3>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Received From (Customer / Company)"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <textarea
              rows={2}
              value={customerInfo}
              onChange={(e) => setCustomerInfo(e.target.value)}
              placeholder="Customer Contact / Note"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5] resize-none"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-medium text-text-secondary">Receipt #</label>
                  <button
                    type="button"
                    onClick={generateReceiptNo}
                    className="text-[11px] font-semibold text-[#087CF5] hover:underline cursor-pointer"
                  >
                    Generate
                  </button>
                </div>
                <input
                  type="text"
                  value={receiptNo}
                  onChange={(e) => setReceiptNo(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-text-secondary mb-1">Payment Date</label>
                <input
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <input
                type="text"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                placeholder="Payment Method"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <input
                type="text"
                value={txnRef}
                onChange={(e) => setTxnRef(e.target.value)}
                placeholder="Transaction Ref #"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
            </div>
            <input
              type="text"
              value={statusBadge}
              onChange={(e) => setStatusBadge(e.target.value)}
              placeholder="Status Stamp (e.g. PAID IN FULL)"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs font-semibold text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
          </div>

          {/* Line Items */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-text-primary">Items & Totals</h3>
              <button
                type="button"
                onClick={() => setItems((p) => [...p, { description: "Service / Item", qty: 1, rate: 100 }])}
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
              placeholder="Authorized Signatory Name"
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
              placeholder="Footer Note"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <label className="flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
              <input
                type="checkbox"
                checked={showQr}
                onChange={(e) => setShowQr(e.target.checked)}
                className="rounded border-border-base accent-[#087CF5]"
              />
              Include Verification QR Code
            </label>
          </div>
        </div>

        {/* Sticky Right Live Preview & Export */}
        <div className="lg:col-span-7 lg:sticky lg:top-6 space-y-4">
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-text-tertiary">
                Live Receipt Preview ({receiptSize === "pos" ? "80mm POS" : "A4 Portrait"})
              </span>
              <span className="text-sm font-extrabold text-success">Total Paid: {fmt(totalPaid)}</span>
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
                  {exporting ? "Generating..." : receiptSize === "pos" ? "Download POS PDF" : "Download A4 PDF"}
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
                    Choose Receipt Template ({RECEIPT_TEMPLATES.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Business, POS thermal, SaaS, medical, rent, and minimalist receipt layouts.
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
                      <ReceiptMiniPreview tpl={tpl} />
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
