"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

type VoucherLayout =
  | "corporate-band"
  | "left-stripe"
  | "double-frame"
  | "split-banner"
  | "executive-gold"
  | "minimal-swiss";

type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;

interface VoucherItem {
  description: string;
  accountCode: string;
  amount: number;
}

interface VoucherTemplate {
  id: string;
  name: string;
  category:
    | "Corporate & Treasury"
    | "Petty Cash & Office"
    | "Vendor & Supplier"
    | "Payroll & Advance"
    | "Audit & Compliance"
    | "Minimalist & Clean";
  bg: string;
  primary: string;
  accent: string;
  tint: string;
  layout: VoucherLayout;
  defaultHeading: string;
}

const VOUCHER_TEMPLATES: VoucherTemplate[] = [
  // Corporate & Treasury (4)
  { id: "tr-navy", name: "Treasury Navy Official", category: "Corporate & Treasury", bg: "#ffffff", primary: "#101A30", accent: "#087CF5", tint: "#f1f5f9", layout: "corporate-band", defaultHeading: "PAYMENT VOUCHER" },
  { id: "tr-royal", name: "Bank Payment Royal", category: "Corporate & Treasury", bg: "#ffffff", primary: "#1e3a8a", accent: "#3b82f6", tint: "#eff6ff", layout: "split-banner", defaultHeading: "BANK PAYMENT VOUCHER" },
  { id: "tr-emerald", name: "Finance Emerald", category: "Corporate & Treasury", bg: "#ffffff", primary: "#064e3b", accent: "#10b981", tint: "#ecfdf5", layout: "left-stripe", defaultHeading: "PAYMENT VOUCHER" },
  { id: "tr-slate", name: "Disbursement Slate", category: "Corporate & Treasury", bg: "#fffdf9", primary: "#334155", accent: "#0284c7", tint: "#f8fafc", layout: "double-frame", defaultHeading: "DISBURSEMENT VOUCHER" },

  // Petty Cash & Office (4)
  { id: "pc-amber", name: "Petty Cash Amber", category: "Petty Cash & Office", bg: "#fffcf7", primary: "#78350f", accent: "#d97706", tint: "#fef3c7", layout: "double-frame", defaultHeading: "CASH PAYMENT VOUCHER" },
  { id: "pc-teal", name: "Office Admin Teal", category: "Petty Cash & Office", bg: "#ffffff", primary: "#0f766e", accent: "#14b8a6", tint: "#f0fdfa", layout: "corporate-band", defaultHeading: "OFFICE PAYMENT VOUCHER" },
  { id: "pc-green", name: "Cash Book Green", category: "Petty Cash & Office", bg: "#ffffff", primary: "#15803d", accent: "#65a30d", tint: "#f0fdf4", layout: "left-stripe", defaultHeading: "CASH VOUCHER" },
  { id: "pc-coral", name: "Branch Expense Coral", category: "Petty Cash & Office", bg: "#fffbfc", primary: "#be123c", accent: "#fb7185", tint: "#fff1f2", layout: "split-banner", defaultHeading: "PAYMENT VOUCHER" },

  // Vendor & Supplier (4)
  { id: "vnd-cobalt", name: "Supplier Settlement Cobalt", category: "Vendor & Supplier", bg: "#ffffff", primary: "#1d4ed8", accent: "#38bdf8", tint: "#eff6ff", layout: "corporate-band", defaultHeading: "VENDOR PAYMENT VOUCHER" },
  { id: "vnd-indigo", name: "Procurement Indigo", category: "Vendor & Supplier", bg: "#ffffff", primary: "#4f46e5", accent: "#06b6d4", tint: "#eef2ff", layout: "split-banner", defaultHeading: "SUPPLIER VOUCHER" },
  { id: "vnd-rust", name: "Supply Chain Rust", category: "Vendor & Supplier", bg: "#ffffff", primary: "#7c2d12", accent: "#ea580c", tint: "#fff7ed", layout: "double-frame", defaultHeading: "PAYMENT VOUCHER" },
  { id: "vnd-violet", name: "Agency Payout Violet", category: "Vendor & Supplier", bg: "#ffffff", primary: "#6d28d9", accent: "#20B7FF", tint: "#f5f3ff", layout: "left-stripe", defaultHeading: "VENDOR PAYOUT" },

  // Payroll & Advance (4)
  { id: "pay-electric", name: "Payroll Electric Blue", category: "Payroll & Advance", bg: "#ffffff", primary: "#087CF5", accent: "#713BFA", tint: "#f0f7ff", layout: "left-stripe", defaultHeading: "SALARY & ADVANCE VOUCHER" },
  { id: "pay-magenta", name: "Staff Advance Magenta", category: "Payroll & Advance", bg: "#ffffff", primary: "#9d174d", accent: "#713BFA", tint: "#fdf2f8", layout: "split-banner", defaultHeading: "ADVANCE VOUCHER" },
  { id: "pay-cyan", name: "Contractor Payout Cyan", category: "Payroll & Advance", bg: "#f8fbff", primary: "#0369a1", accent: "#06b6d4", tint: "#f0f9ff", layout: "minimal-swiss", defaultHeading: "PAYMENT VOUCHER" },
  { id: "pay-forest", name: "Bonus & Stipend Green", category: "Payroll & Advance", bg: "#ffffff", primary: "#064e3b", accent: "#059669", tint: "#ecfdf5", layout: "corporate-band", defaultHeading: "STIPEND VOUCHER" },

  // Audit & Compliance (4)
  { id: "aud-gold", name: "Executive Navy & Gold", category: "Audit & Compliance", bg: "#ffffff", primary: "#0f172a", accent: "#c59b27", tint: "#fefce8", layout: "executive-gold", defaultHeading: "OFFICIAL PAYMENT VOUCHER" },
  { id: "aud-ivory", name: "Boardroom Ivory Gold", category: "Audit & Compliance", bg: "#fcfaf3", primary: "#78350f", accent: "#d4af37", tint: "#fef9c3", layout: "executive-gold", defaultHeading: "PAYMENT VOUCHER" },
  { id: "aud-burgundy", name: "Statutory Burgundy", category: "Audit & Compliance", bg: "#ffffff", primary: "#7f1d1d", accent: "#d4af37", tint: "#fff1f2", layout: "double-frame", defaultHeading: "AUDIT PAYMENT VOUCHER" },
  { id: "aud-charcoal", name: "Compliance Charcoal", category: "Audit & Compliance", bg: "#ffffff", primary: "#18181b", accent: "#a88b4a", tint: "#f4f4f5", layout: "double-frame", defaultHeading: "PAYMENT VOUCHER" },

  // Minimalist & Clean (4)
  { id: "min-swiss", name: "Swiss Clean White", category: "Minimalist & Clean", bg: "#ffffff", primary: "#0f172a", accent: "#087CF5", tint: "#f8fafc", layout: "minimal-swiss", defaultHeading: "PAYMENT VOUCHER" },
  { id: "min-ink", name: "Monochrome Ink", category: "Minimalist & Clean", bg: "#ffffff", primary: "#18181b", accent: "#52525b", tint: "#f4f4f5", layout: "minimal-swiss", defaultHeading: "PAYMENT VOUCHER" },
  { id: "min-ivory", name: "Warm Ivory Minimal", category: "Minimalist & Clean", bg: "#fcfaf5", primary: "#44403c", accent: "#a88b4a", tint: "#f5f5f4", layout: "left-stripe", defaultHeading: "PAYMENT VOUCHER" },
  { id: "min-sage", name: "Botanical Sage", category: "Minimalist & Clean", bg: "#f9fbf8", primary: "#365314", accent: "#65a30d", tint: "#f4f7f2", layout: "minimal-swiss", defaultHeading: "PAYMENT VOUCHER" },
];

const DRAFT_KEY = "fileswow-payment-voucher-draft-v1";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function VoucherMiniPreview({ tpl }: { tpl: VoucherTemplate }) {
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
      {(tpl.layout === "corporate-band" || tpl.layout === "split-banner" || tpl.layout === "executive-gold") && (
        <div
          className="w-full h-6 rounded-xs flex items-center justify-between px-1.5"
          style={{ backgroundColor: tpl.primary, borderBottom: `2px solid ${tpl.accent}` }}
        >
          <span className="w-8 h-1.5 rounded-full bg-white/85" />
          <span className="w-5 h-1.5 rounded-full" style={{ backgroundColor: tpl.accent }} />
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

      <div className={`grid grid-cols-3 gap-1 ${tpl.layout === "left-stripe" ? "pl-2" : ""}`}>
        <div className="h-1 bg-slate-300 rounded-full" />
        <div className="h-1 bg-slate-300 rounded-full" />
        <div className="h-1 bg-slate-300 rounded-full" />
      </div>
    </div>
  );
}

export default function PaymentVoucherTool({ onProcessing, onError }: ToolUIProps) {
  const [templateId, setTemplateId] = useState<string>(VOUCHER_TEMPLATES[0].id);

  const [heading, setHeading] = useState(VOUCHER_TEMPLATES[0].defaultHeading);
  const [companyName, setCompanyName] = useState("Acme Technologies Pvt. Ltd.");
  const [companyInfo, setCompanyInfo] = useState("Suite 400, Enterprise Tower • Accounts Payable");
  const [payeeName, setPayeeName] = useState("Northstar Logistics & Courier");
  const [payeeInfo, setPayeeInfo] = useState("Vendor ID: VND-2094 • Bank Acct: •••• 7731");

  const [voucherNo, setVoucherNo] = useState("PV-2026-0714");
  const [voucherDate, setVoucherDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState("Bank Transfer (ACH / Wire)");
  const [refNumber, setRefNumber] = useState("UTR-88492014");
  const [costCenter, setCostCenter] = useState("Operations & Logistics");
  const [currency, setCurrency] = useState("$");

  const [items, setItems] = useState<VoucherItem[]>([
    { description: "Monthly Freight & Express Parcel Dispatch", accountCode: "5100-OPS", amount: 850 },
    { description: "Warehouse Packaging & Pallet Handling", accountCode: "5120-WH", amount: 320 },
    { description: "Priority Same-Day Courier Surcharge", accountCode: "5105-EXP", amount: 145 },
  ]);
  const [taxWithheld, setTaxWithheld] = useState<number>(0);

  const [preparedBy, setPreparedBy] = useState("Alex Morgan (Accounts)");
  const [approvedBy, setApprovedBy] = useState("Sarah Jenkins (Finance Director)");
  const [receivedBy, setReceivedBy] = useState("Payee / Authorized Receiver");
  const [notes, setNotes] = useState(
    "Payment authorized against verified vendor invoices. Retain signed copy for statutory audit."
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
    () => VOUCHER_TEMPLATES.find((t) => t.id === templateId) || VOUCHER_TEMPLATES[0],
    [templateId]
  );

  const grossTotal = useMemo(
    () => items.reduce((acc, it) => acc + (Number(it.amount) || 0), 0),
    [items]
  );
  const netPayable = Math.max(0, grossTotal - (Number(taxWithheld) || 0));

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
        if (typeof p.heading === "string") setHeading(p.heading);
        if (typeof p.companyName === "string") setCompanyName(p.companyName);
        if (typeof p.companyInfo === "string") setCompanyInfo(p.companyInfo);
        if (typeof p.payeeName === "string") setPayeeName(p.payeeName);
        if (typeof p.payeeInfo === "string") setPayeeInfo(p.payeeInfo);
        if (typeof p.voucherNo === "string") setVoucherNo(p.voucherNo);
        if (typeof p.voucherDate === "string") setVoucherDate(p.voucherDate);
        if (typeof p.paymentMethod === "string") setPaymentMethod(p.paymentMethod);
        if (typeof p.refNumber === "string") setRefNumber(p.refNumber);
        if (typeof p.costCenter === "string") setCostCenter(p.costCenter);
        if (typeof p.currency === "string") setCurrency(p.currency);
        if (Array.isArray(p.items)) setItems(p.items);
        if (typeof p.taxWithheld === "number") setTaxWithheld(p.taxWithheld);
        if (typeof p.preparedBy === "string") setPreparedBy(p.preparedBy);
        if (typeof p.approvedBy === "string") setApprovedBy(p.approvedBy);
        if (typeof p.receivedBy === "string") setReceivedBy(p.receivedBy);
        if (typeof p.notes === "string") setNotes(p.notes);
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
            heading,
            companyName,
            companyInfo,
            payeeName,
            payeeInfo,
            voucherNo,
            voucherDate,
            paymentMethod,
            refNumber,
            costCenter,
            currency,
            items,
            taxWithheld,
            preparedBy,
            approvedBy,
            receivedBy,
            notes,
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
    heading,
    companyName,
    companyInfo,
    payeeName,
    payeeInfo,
    voucherNo,
    voucherDate,
    paymentMethod,
    refNumber,
    costCenter,
    currency,
    items,
    taxWithheld,
    preparedBy,
    approvedBy,
    receivedBy,
    notes,
    showQr,
    logoSrc,
    sigSrc,
  ]);

  const applyTemplate = (tpl: VoucherTemplate) => {
    setTemplateId(tpl.id);
    setHeading(tpl.defaultHeading);
    setShowTemplateModal(false);
  };

  const handleReset = () => {
    const def = VOUCHER_TEMPLATES[0];
    setTemplateId(def.id);
    setHeading(def.defaultHeading);
    setCompanyName("Acme Technologies Pvt. Ltd.");
    setCompanyInfo("Suite 400, Enterprise Tower • Accounts Payable");
    setPayeeName("Northstar Logistics & Courier");
    setPayeeInfo("Vendor ID: VND-2094 • Bank Acct: •••• 7731");
    setVoucherNo("PV-2026-0714");
    setVoucherDate(new Date().toISOString().slice(0, 10));
    setPaymentMethod("Bank Transfer (ACH / Wire)");
    setRefNumber("UTR-88492014");
    setCostCenter("Operations & Logistics");
    setCurrency("$");
    setItems([
      { description: "Monthly Freight & Express Parcel Dispatch", accountCode: "5100-OPS", amount: 850 },
      { description: "Warehouse Packaging & Pallet Handling", accountCode: "5120-WH", amount: 320 },
      { description: "Priority Same-Day Courier Surcharge", accountCode: "5105-EXP", amount: 145 },
    ]);
    setTaxWithheld(0);
    setPreparedBy("Alex Morgan (Accounts)");
    setApprovedBy("Sarah Jenkins (Finance Director)");
    setReceivedBy("Payee / Authorized Receiver");
    setNotes("Payment authorized against verified vendor invoices. Retain signed copy for statutory audit.");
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

  const generateVoucherNo = () => {
    const num = Math.floor(1000 + Math.random() * 9000);
    setVoucherNo(`PV-${new Date().getFullYear()}-${num}`);
  };

  const handleImageUpload = (file: File | null, setter: (v: string | null) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const drawVoucher = useCallback(
    async (canvas: HTMLCanvasElement, scale: number) => {
      const tpl = activeTemplate;
      const W = 794;
      const H = 1123;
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
            `VOUCHER:${voucherNo}|PAYEE:${payeeName}|NET:${fmt(netPayable)}`,
            {
              width: 82,
              margin: 1,
              color: { dark: "#0f172a", light: "#ffffff" },
            }
          );
        } catch {
          qrCanvas = null;
        }
      }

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
      } else if (
        tpl.layout === "corporate-band" ||
        tpl.layout === "split-banner" ||
        tpl.layout === "executive-gold"
      ) {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 124);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 124, W, 5);
      } else {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(pad, 114, W - pad * 2, 2.5);
      }

      const darkHdr =
        tpl.layout === "corporate-band" ||
        tpl.layout === "split-banner" ||
        tpl.layout === "executive-gold";

      let textX = pad;
      if (logoImg) {
        const r = Math.min(52 / logoImg.height, 96 / logoImg.width);
        ctx.drawImage(logoImg, pad, 36, logoImg.width * r, logoImg.height * r);
        textX = pad + logoImg.width * r + 16;
      }

      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = darkHdr ? "#ffffff" : tpl.primary;
      ctx.font = "bold 21px system-ui, sans-serif";
      ctx.fillText(companyName || "Organization Name", textX, 34, W - textX - 240);

      ctx.fillStyle = darkHdr ? "rgba(255,255,255,0.8)" : "#64748b";
      ctx.font = "500 12px system-ui, sans-serif";
      ctx.fillText(companyInfo || "", textX, 66, W - textX - 240);

      ctx.textAlign = "right";
      ctx.fillStyle = tpl.accent;
      ctx.font = "bold 13px monospace";
      ctx.fillText(heading || "PAYMENT VOUCHER", W - pad, 32);
      ctx.fillStyle = darkHdr ? "#ffffff" : tpl.primary;
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillText(voucherNo, W - pad, 54);
      ctx.fillStyle = darkHdr ? "rgba(255,255,255,0.8)" : "#64748b";
      ctx.font = "500 11.5px system-ui, sans-serif";
      ctx.fillText(`Date: ${voucherDate}`, W - pad, 82);

      // Payee & Voucher Metadata Box
      let y = 152;
      ctx.fillStyle = tpl.tint;
      ctx.fillRect(pad, y, W - pad * 2, 108);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(pad, y, W - pad * 2, 108);

      ctx.textAlign = "left";
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.fillText("PAID TO (PAYEE)", pad + 18, y + 16);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 16px system-ui, sans-serif";
      ctx.fillText(payeeName || "Payee Name", pad + 18, y + 36, 320);
      ctx.fillStyle = "#475569";
      ctx.font = "500 12px system-ui, sans-serif";
      ctx.fillText(payeeInfo || "", pad + 18, y + 64, 320);

      const rightX = W / 2 + 24;
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.fillText("DISBURSEMENT DETAILS", rightX, y + 16);
      ctx.fillStyle = "#0f172a";
      ctx.font = "600 12px system-ui, sans-serif";
      ctx.fillText(`Method: ${paymentMethod}`, rightX, y + 38, 285);
      ctx.fillText(`Ref / Chq: ${refNumber}`, rightX, y + 58, 285);
      ctx.fillText(`Cost Center: ${costCenter}`, rightX, y + 78, 285);

      // Line Items Table
      y += 134;
      const tableW = W - pad * 2;
      ctx.fillStyle = tpl.primary;
      ctx.fillRect(pad, y, tableW, 38);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("PARTICULARS / DESCRIPTION", pad + 16, y + 13);
      ctx.fillText("GL / ACCT CODE", W - pad - 245, y + 13);
      ctx.textAlign = "right";
      ctx.fillText("AMOUNT", W - pad - 16, y + 13);

      y += 38;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (i % 2 === 1) {
          ctx.fillStyle = "#f8fafc";
          ctx.fillRect(pad, y, tableW, 38);
        }
        ctx.fillStyle = "#0f172a";
        ctx.font = "500 13px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(it.description || "-", pad + 16, y + 12, tableW - 280);

        ctx.fillStyle = "#475569";
        ctx.font = "600 12px monospace";
        ctx.fillText(it.accountCode || "-", W - pad - 245, y + 12, 110);

        ctx.textAlign = "right";
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 13px system-ui, sans-serif";
        ctx.fillText(fmt(Number(it.amount) || 0), W - pad - 16, y + 12);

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
      const totX = W - pad - 280;
      ctx.textAlign = "left";
      ctx.fillStyle = "#64748b";
      ctx.font = "600 13px system-ui, sans-serif";
      ctx.fillText("Gross Amount", totX, y);
      ctx.textAlign = "right";
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 13px system-ui, sans-serif";
      ctx.fillText(fmt(grossTotal), W - pad - 12, y);
      y += 22;

      if (taxWithheld > 0) {
        ctx.textAlign = "left";
        ctx.fillStyle = "#64748b";
        ctx.font = "600 13px system-ui, sans-serif";
        ctx.fillText("Less: Tax / TDS Withheld", totX, y);
        ctx.textAlign = "right";
        ctx.fillStyle = "#dc2626";
        ctx.font = "bold 13px system-ui, sans-serif";
        ctx.fillText(`-${fmt(taxWithheld)}`, W - pad - 12, y);
        y += 22;
      }

      y += 6;
      ctx.fillStyle = tpl.primary;
      ctx.fillRect(totX - 14, y, 294, 48);
      ctx.fillStyle = tpl.accent;
      ctx.fillRect(totX - 14, y, 6, 48);
      ctx.textAlign = "left";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 12.5px system-ui, sans-serif";
      ctx.fillText("NET PAID AMOUNT", totX, y + 17);
      ctx.textAlign = "right";
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.fillText(fmt(netPayable), W - pad - 12, y + 13);

      // 3-Tier Approval Sign-Off + QR
      const sigY = H - 175;
      const sigBoxW = qrCanvas ? 168 : 205;
      const gap = 20;

      if (sigImg) {
        const r = Math.min(40 / sigImg.height, 120 / sigImg.width);
        ctx.drawImage(sigImg, pad + sigBoxW + gap, sigY - sigImg.height * r - 6, sigImg.width * r, sigImg.height * r);
      }

      const sigs: [string, string][] = [
        ["Prepared By", preparedBy],
        ["Approved By", approvedBy],
        ["Received By", receivedBy],
      ];

      sigs.forEach(([role, person], idx) => {
        const sx = pad + idx * (sigBoxW + gap);
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(sx, sigY);
        ctx.lineTo(sx + sigBoxW, sigY);
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 11.5px system-ui, sans-serif";
        ctx.fillText(role, sx, sigY + 10);
        ctx.fillStyle = "#64748b";
        ctx.font = "500 10.5px system-ui, sans-serif";
        ctx.fillText(person || "-", sx, sigY + 26, sigBoxW);
      });

      if (qrCanvas) {
        ctx.drawImage(qrCanvas, W - pad - 82, sigY - 36, 82, 82);
      }

      ctx.textAlign = "center";
      ctx.fillStyle = "#64748b";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(notes || "", W / 2, H - 56, W - pad * 2);

      ctx.restore();
    },
    [
      activeTemplate,
      heading,
      companyName,
      companyInfo,
      payeeName,
      payeeInfo,
      voucherNo,
      voucherDate,
      paymentMethod,
      refNumber,
      costCenter,
      items,
      grossTotal,
      taxWithheld,
      netPayable,
      preparedBy,
      approvedBy,
      receivedBy,
      notes,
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
      if (!cancelled) await drawVoucher(canvas, 1);
    })();
    return () => {
      cancelled = true;
    };
  }, [drawVoucher]);

  const handleExportImage = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const off = document.createElement("canvas");
      await drawVoucher(off, quality);
      const mime =
        imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
      off.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `payment-voucher-${(voucherNo || "pv").toLowerCase()}-${quality}x.${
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
      await drawVoucher(off, quality);
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.addImage(off.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
      doc.save(`payment-voucher-${(voucherNo || "pv").toLowerCase()}.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const categories = [
    "All",
    "Corporate & Treasury",
    "Petty Cash & Office",
    "Vendor & Supplier",
    "Payroll & Advance",
    "Audit & Compliance",
    "Minimalist & Clean",
  ];

  const filteredModalTemplates = useMemo(() => {
    return VOUCHER_TEMPLATES.filter((t) => {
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
              Active Voucher Template ·{" "}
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
            Choose Template ({VOUCHER_TEMPLATES.length} Designs)
          </button>
        </div>
      </div>

      {/* Main Two-Column Editor + Sticky Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Scrollable Left Editor */}
        <div className="lg:col-span-5 lg:max-h-[750px] lg:overflow-y-auto lg:pr-1.5 space-y-4">
          {/* Header & Organization */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h3 className="text-sm font-bold text-text-primary">Voucher Header & Payer</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                placeholder="Voucher Title"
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
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Organization Name"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <input
              type="text"
              value={companyInfo}
              onChange={(e) => setCompanyInfo(e.target.value)}
              placeholder="Department / Address"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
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

          {/* Payee & Disbursement */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Payee & Payment Details</h3>
            <input
              type="text"
              value={payeeName}
              onChange={(e) => setPayeeName(e.target.value)}
              placeholder="Payee Name / Vendor"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <input
              type="text"
              value={payeeInfo}
              onChange={(e) => setPayeeInfo(e.target.value)}
              placeholder="Payee Account / Vendor ID"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-medium text-text-secondary">Voucher #</label>
                  <button
                    type="button"
                    onClick={generateVoucherNo}
                    className="text-[10px] font-semibold text-[#087CF5] hover:underline cursor-pointer"
                  >
                    Generate
                  </button>
                </div>
                <input
                  type="text"
                  value={voucherNo}
                  onChange={(e) => setVoucherNo(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-text-secondary mb-1">Voucher Date</label>
                <input
                  type="date"
                  value={voucherDate}
                  onChange={(e) => setVoucherDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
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
                value={refNumber}
                onChange={(e) => setRefNumber(e.target.value)}
                placeholder="Ref / Check #"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
            </div>
            <input
              type="text"
              value={costCenter}
              onChange={(e) => setCostCenter(e.target.value)}
              placeholder="Cost Center / Department"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
          </div>

          {/* Line Items */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-text-primary">Line Items</h3>
              <button
                type="button"
                onClick={() => setItems((p) => [...p, { description: "Expense / Payment", accountCode: "5000", amount: 100 }])}
                className="text-xs font-semibold text-[#087CF5] hover:underline cursor-pointer"
              >
                + Add Line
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
                  placeholder="Particulars"
                  className="col-span-6 px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
                <input
                  type="text"
                  value={it.accountCode}
                  onChange={(e) =>
                    setItems((p) => p.map((x, i) => (i === idx ? { ...x, accountCode: e.target.value } : x)))
                  }
                  placeholder="GL Code"
                  className="col-span-2 px-2 py-1.5 rounded-lg bg-bg-base border border-border-base text-[11px] font-mono text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
                <input
                  type="number"
                  value={it.amount}
                  onChange={(e) =>
                    setItems((p) => p.map((x, i) => (i === idx ? { ...x, amount: Number(e.target.value) } : x)))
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
            <div className="pt-1">
              <label className="block text-[11px] text-text-secondary mb-1">Tax / TDS Withheld ({currency})</label>
              <input
                type="number"
                value={taxWithheld}
                onChange={(e) => setTaxWithheld(Number(e.target.value))}
                className="w-full px-3 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
            </div>
          </div>

          {/* 3-Tier Sign-Off & Notes */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Approval Sign-Off & Audit</h3>
            <div className="grid grid-cols-1 gap-2">
              <input
                type="text"
                value={preparedBy}
                onChange={(e) => setPreparedBy(e.target.value)}
                placeholder="Prepared By"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <input
                type="text"
                value={approvedBy}
                onChange={(e) => setApprovedBy(e.target.value)}
                placeholder="Approved By"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <input
                type="text"
                value={receivedBy}
                onChange={(e) => setReceivedBy(e.target.value)}
                placeholder="Received By"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
            </div>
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
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Audit / Authorization Note"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <label className="flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
              <input
                type="checkbox"
                checked={showQr}
                onChange={(e) => setShowQr(e.target.checked)}
                className="rounded border-border-base accent-[#087CF5]"
              />
              Include Audit QR Code
            </label>
          </div>
        </div>

        {/* Sticky Right Live Preview & Export */}
        <div className="lg:col-span-7 lg:sticky lg:top-6 space-y-4">
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-text-tertiary">
                Live Payment Voucher Preview (A4 Portrait)
              </span>
              <span className="text-sm font-extrabold text-[#087CF5]">Net Paid: {fmt(netPayable)}</span>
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
                  {exporting ? "Generating..." : "Download A4 PDF"}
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
                    Choose Payment Voucher Template ({VOUCHER_TEMPLATES.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Treasury, petty cash, vendor payout, payroll advance, and audit voucher styles.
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
                      <VoucherMiniPreview tpl={tpl} />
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
