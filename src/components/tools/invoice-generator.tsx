"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

type InvoiceLayout =
  | "corporate-band"
  | "left-stripe"
  | "double-frame"
  | "split-banner"
  | "executive-gold"
  | "minimal-swiss";

type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;

interface InvoiceItem {
  description: string;
  qty: number;
  rate: number;
}

interface InvoiceTemplate {
  id: string;
  name: string;
  category:
    | "Corporate & Agency"
    | "Tech & SaaS"
    | "Freelance & Studio"
    | "Retail & E-Commerce"
    | "Consulting & Legal"
    | "Minimalist & Clean";
  bg: string;
  primary: string;
  accent: string;
  tint: string;
  layout: InvoiceLayout;
  defaultHeading: string;
}

const INVOICE_TEMPLATES: InvoiceTemplate[] = [
  // Corporate & Agency (4)
  { id: "corp-navy", name: "Corporate Navy Pro", category: "Corporate & Agency", bg: "#ffffff", primary: "#101A30", accent: "#087CF5", tint: "#f1f5f9", layout: "corporate-band", defaultHeading: "INVOICE" },
  { id: "corp-royal", name: "Enterprise Royal Blue", category: "Corporate & Agency", bg: "#ffffff", primary: "#1e3a8a", accent: "#3b82f6", tint: "#eff6ff", layout: "split-banner", defaultHeading: "TAX INVOICE" },
  { id: "corp-emerald", name: "Enterprise Emerald", category: "Corporate & Agency", bg: "#ffffff", primary: "#064e3b", accent: "#10b981", tint: "#ecfdf5", layout: "left-stripe", defaultHeading: "INVOICE" },
  { id: "corp-slate", name: "Slate Official Frame", category: "Corporate & Agency", bg: "#fffdf9", primary: "#334155", accent: "#0284c7", tint: "#f8fafc", layout: "double-frame", defaultHeading: "TAX INVOICE" },

  // Tech & SaaS (4)
  { id: "tech-electric", name: "SaaS Electric Blue", category: "Tech & SaaS", bg: "#ffffff", primary: "#087CF5", accent: "#713BFA", tint: "#f0f7ff", layout: "left-stripe", defaultHeading: "INVOICE" },
  { id: "tech-indigo", name: "Cloud Billing Indigo", category: "Tech & SaaS", bg: "#ffffff", primary: "#4f46e5", accent: "#06b6d4", tint: "#eef2ff", layout: "split-banner", defaultHeading: "INVOICE" },
  { id: "tech-violet", name: "Product Lab Violet", category: "Tech & SaaS", bg: "#ffffff", primary: "#6d28d9", accent: "#20B7FF", tint: "#f5f3ff", layout: "corporate-band", defaultHeading: "SUBSCRIPTION INVOICE" },
  { id: "tech-cyan", name: "DevOps Cyan Clean", category: "Tech & SaaS", bg: "#f8fbff", primary: "#0369a1", accent: "#06b6d4", tint: "#f0f9ff", layout: "minimal-swiss", defaultHeading: "INVOICE" },

  // Freelance & Studio (4)
  { id: "frl-coral", name: "Creative Studio Coral", category: "Freelance & Studio", bg: "#fffbfc", primary: "#be123c", accent: "#fb7185", tint: "#fff1f2", layout: "split-banner", defaultHeading: "INVOICE" },
  { id: "frl-magenta", name: "Design Agency Magenta", category: "Freelance & Studio", bg: "#ffffff", primary: "#9d174d", accent: "#713BFA", tint: "#fdf2f8", layout: "left-stripe", defaultHeading: "INVOICE" },
  { id: "frl-amber", name: "Warm Studio Amber", category: "Freelance & Studio", bg: "#fffcf7", primary: "#78350f", accent: "#d97706", tint: "#fef3c7", layout: "corporate-band", defaultHeading: "FREELANCE INVOICE" },
  { id: "frl-teal", name: "Digital Freelance Teal", category: "Freelance & Studio", bg: "#ffffff", primary: "#0d9488", accent: "#2dd4bf", tint: "#f0fdfa", layout: "left-stripe", defaultHeading: "INVOICE" },

  // Retail & E-Commerce (4)
  { id: "ret-cobalt", name: "Commercial Cobalt", category: "Retail & E-Commerce", bg: "#ffffff", primary: "#1d4ed8", accent: "#38bdf8", tint: "#eff6ff", layout: "corporate-band", defaultHeading: "COMMERCIAL INVOICE" },
  { id: "ret-green", name: "Wholesale Supply Green", category: "Retail & E-Commerce", bg: "#ffffff", primary: "#15803d", accent: "#65a30d", tint: "#f0fdf4", layout: "double-frame", defaultHeading: "TAX INVOICE" },
  { id: "ret-rust", name: "Logistics & Freight", category: "Retail & E-Commerce", bg: "#ffffff", primary: "#7c2d12", accent: "#ea580c", tint: "#fff7ed", layout: "split-banner", defaultHeading: "PROFORMA INVOICE" },
  { id: "ret-rose", name: "Boutique D2C Rose", category: "Retail & E-Commerce", bg: "#fffbfc", primary: "#9f1239", accent: "#fb7185", tint: "#fff1f2", layout: "minimal-swiss", defaultHeading: "INVOICE" },

  // Consulting & Legal (4)
  { id: "con-gold", name: "Executive Navy & Gold", category: "Consulting & Legal", bg: "#ffffff", primary: "#0f172a", accent: "#c59b27", tint: "#fefce8", layout: "executive-gold", defaultHeading: "INVOICE" },
  { id: "con-ivory", name: "Ivory & Bronze Law", category: "Consulting & Legal", bg: "#fcfaf3", primary: "#78350f", accent: "#d4af37", tint: "#fef9c3", layout: "executive-gold", defaultHeading: "LEGAL INVOICE" },
  { id: "con-burgundy", name: "Advisory Burgundy", category: "Consulting & Legal", bg: "#ffffff", primary: "#7f1d1d", accent: "#d4af37", tint: "#fff1f2", layout: "double-frame", defaultHeading: "RETAINER INVOICE" },
  { id: "con-teal", name: "Accounting Teal Trust", category: "Consulting & Legal", bg: "#ffffff", primary: "#0f766e", accent: "#14b8a6", tint: "#f0fdfa", layout: "double-frame", defaultHeading: "TAX INVOICE" },

  // Minimalist & Clean (4)
  { id: "min-swiss", name: "Swiss Architectural", category: "Minimalist & Clean", bg: "#ffffff", primary: "#0f172a", accent: "#087CF5", tint: "#f8fafc", layout: "minimal-swiss", defaultHeading: "INVOICE" },
  { id: "min-ink", name: "Monochrome Ink", category: "Minimalist & Clean", bg: "#ffffff", primary: "#18181b", accent: "#52525b", tint: "#f4f4f5", layout: "minimal-swiss", defaultHeading: "INVOICE" },
  { id: "min-ice", name: "Nordic Ice Clean", category: "Minimalist & Clean", bg: "#f8fbff", primary: "#1e3a8a", accent: "#38bdf8", tint: "#eff6ff", layout: "left-stripe", defaultHeading: "INVOICE" },
  { id: "min-sage", name: "Botanical Sage", category: "Minimalist & Clean", bg: "#f9fbf8", primary: "#365314", accent: "#65a30d", tint: "#f4f7f2", layout: "minimal-swiss", defaultHeading: "INVOICE" },
];

const DRAFT_KEY = "fileswow-invoice-generator-draft-v1";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function addDaysIso(days: number): string {
  return new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
}

function InvoiceMiniPreview({ tpl }: { tpl: InvoiceTemplate }) {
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

export default function InvoiceGeneratorTool({ onProcessing, onError }: ToolUIProps) {
  const [templateId, setTemplateId] = useState<string>(INVOICE_TEMPLATES[0].id);

  const [heading, setHeading] = useState(INVOICE_TEMPLATES[0].defaultHeading);
  const [businessName, setBusinessName] = useState("Acme Studio & Consulting LLC");
  const [businessInfo, setBusinessInfo] = useState("450 Market Street, San Francisco, CA\nbilling@acmestudio.com • Tax ID: US-94-382910");
  const [clientName, setClientName] = useState("Northstar Retail Group");
  const [clientInfo, setClientInfo] = useState("Attn: Jordan Blake\n1200 Broadway, New York, NY • jordan@northstar.co");

  const [invoiceNo, setInvoiceNo] = useState("INV-2026-1084");
  const [poNumber, setPoNumber] = useState("PO-8842");
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState(() => addDaysIso(15));
  const [currency, setCurrency] = useState("$");

  const [items, setItems] = useState<InvoiceItem[]>([
    { description: "Product UI/UX Architecture & Design System", qty: 1, rate: 1800 },
    { description: "Full-Stack Next.js Application Build", qty: 1, rate: 3200 },
    { description: "Cloud Deployment & Performance Audit", qty: 2, rate: 350 },
  ]);
  const [taxRate, setTaxRate] = useState<number>(8.5);
  const [discount, setDiscount] = useState<number>(0);
  const [amountPaid, setAmountPaid] = useState<number>(0);

  const [paymentInstructions, setPaymentInstructions] = useState(
    "Bank Transfer: Acme Bank • Routing: 121000358 • Acct: 4829-1920-44\nInclude Invoice # in payment memo."
  );
  const [signatoryName, setSignatoryName] = useState("Elena Vance");
  const [termsNote, setTermsNote] = useState("Thank you for your business! Payment is due within the specified terms.");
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
    () => INVOICE_TEMPLATES.find((t) => t.id === templateId) || INVOICE_TEMPLATES[0],
    [templateId]
  );

  const subtotal = useMemo(
    () => items.reduce((acc, it) => acc + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0),
    [items]
  );
  const taxAmount = useMemo(() => (subtotal * (Number(taxRate) || 0)) / 100, [subtotal, taxRate]);
  const grandTotal = Math.max(0, subtotal + taxAmount - (Number(discount) || 0));
  const balanceDue = Math.max(0, grandTotal - (Number(amountPaid) || 0));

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
        if (typeof p.businessName === "string") setBusinessName(p.businessName);
        if (typeof p.businessInfo === "string") setBusinessInfo(p.businessInfo);
        if (typeof p.clientName === "string") setClientName(p.clientName);
        if (typeof p.clientInfo === "string") setClientInfo(p.clientInfo);
        if (typeof p.invoiceNo === "string") setInvoiceNo(p.invoiceNo);
        if (typeof p.poNumber === "string") setPoNumber(p.poNumber);
        if (typeof p.issueDate === "string") setIssueDate(p.issueDate);
        if (typeof p.dueDate === "string") setDueDate(p.dueDate);
        if (typeof p.currency === "string") setCurrency(p.currency);
        if (Array.isArray(p.items)) setItems(p.items);
        if (typeof p.taxRate === "number") setTaxRate(p.taxRate);
        if (typeof p.discount === "number") setDiscount(p.discount);
        if (typeof p.amountPaid === "number") setAmountPaid(p.amountPaid);
        if (typeof p.paymentInstructions === "string") setPaymentInstructions(p.paymentInstructions);
        if (typeof p.signatoryName === "string") setSignatoryName(p.signatoryName);
        if (typeof p.termsNote === "string") setTermsNote(p.termsNote);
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
            businessName,
            businessInfo,
            clientName,
            clientInfo,
            invoiceNo,
            poNumber,
            issueDate,
            dueDate,
            currency,
            items,
            taxRate,
            discount,
            amountPaid,
            paymentInstructions,
            signatoryName,
            termsNote,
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
    businessName,
    businessInfo,
    clientName,
    clientInfo,
    invoiceNo,
    poNumber,
    issueDate,
    dueDate,
    currency,
    items,
    taxRate,
    discount,
    amountPaid,
    paymentInstructions,
    signatoryName,
    termsNote,
    showQr,
    logoSrc,
    sigSrc,
  ]);

  const applyTemplate = (tpl: InvoiceTemplate) => {
    setTemplateId(tpl.id);
    setHeading(tpl.defaultHeading);
    setShowTemplateModal(false);
  };

  const handleReset = () => {
    const def = INVOICE_TEMPLATES[0];
    setTemplateId(def.id);
    setHeading(def.defaultHeading);
    setBusinessName("Acme Studio & Consulting LLC");
    setBusinessInfo("450 Market Street, San Francisco, CA\nbilling@acmestudio.com • Tax ID: US-94-382910");
    setClientName("Northstar Retail Group");
    setClientInfo("Attn: Jordan Blake\n1200 Broadway, New York, NY • jordan@northstar.co");
    setInvoiceNo("INV-2026-1084");
    setPoNumber("PO-8842");
    setIssueDate(new Date().toISOString().slice(0, 10));
    setDueDate(addDaysIso(15));
    setCurrency("$");
    setItems([
      { description: "Product UI/UX Architecture & Design System", qty: 1, rate: 1800 },
      { description: "Full-Stack Next.js Application Build", qty: 1, rate: 3200 },
      { description: "Cloud Deployment & Performance Audit", qty: 2, rate: 350 },
    ]);
    setTaxRate(8.5);
    setDiscount(0);
    setAmountPaid(0);
    setPaymentInstructions("Bank Transfer: Acme Bank • Routing: 121000358 • Acct: 4829-1920-44\nInclude Invoice # in payment memo.");
    setSignatoryName("Elena Vance");
    setTermsNote("Thank you for your business! Payment is due within the specified terms.");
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

  const generateInvoiceNo = () => {
    const num = Math.floor(1000 + Math.random() * 9000);
    setInvoiceNo(`INV-${new Date().getFullYear()}-${num}`);
  };

  const handleImageUpload = (file: File | null, setter: (v: string | null) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const drawInvoice = useCallback(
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
            `INVOICE:${invoiceNo}|DUE:${dueDate}|BAL:${fmt(balanceDue)}`,
            {
              width: 88,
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
        ctx.fillRect(0, 0, W, 128);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 128, W, 5);
      } else {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(pad, 118, W - pad * 2, 2.5);
      }

      const darkHdr =
        tpl.layout === "corporate-band" ||
        tpl.layout === "split-banner" ||
        tpl.layout === "executive-gold";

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

      // Right Header: Heading & Invoice #
      ctx.textAlign = "right";
      ctx.fillStyle = tpl.accent;
      ctx.font = "bold 14px monospace";
      ctx.fillText(heading || "INVOICE", W - pad, 32);
      ctx.fillStyle = darkHdr ? "#ffffff" : tpl.primary;
      ctx.font = "bold 19px system-ui, sans-serif";
      ctx.fillText(invoiceNo, W - pad, 54);
      ctx.fillStyle = darkHdr ? "rgba(255,255,255,0.8)" : "#64748b";
      ctx.font = "500 11.5px system-ui, sans-serif";
      ctx.fillText(`Issued: ${issueDate}`, W - pad, 84);

      // Bill To & Invoice Metadata Card
      let y = 158;
      ctx.fillStyle = tpl.tint;
      ctx.fillRect(pad, y, W - pad * 2, 114);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(pad, y, W - pad * 2, 114);

      ctx.textAlign = "left";
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.fillText("BILL TO", pad + 18, y + 16);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 16px system-ui, sans-serif";
      ctx.fillText(clientName || "Client Name", pad + 18, y + 36, 320);
      ctx.fillStyle = "#475569";
      ctx.font = "500 12px system-ui, sans-serif";
      let cy = y + 60;
      for (const line of clientInfo.split("\n").slice(0, 2)) {
        ctx.fillText(line, pad + 18, cy, 320);
        cy += 17;
      }

      const rightX = W / 2 + 28;
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.fillText("INVOICE DETAILS", rightX, y + 16);
      ctx.fillStyle = "#0f172a";
      ctx.font = "600 12.5px system-ui, sans-serif";
      ctx.fillText(`Due Date: ${dueDate}`, rightX, y + 38);
      if (poNumber.trim()) {
        ctx.fillText(`PO / Ref: ${poNumber}`, rightX, y + 58);
      }

      ctx.fillStyle = tpl.primary;
      ctx.font = "bold 14px system-ui, sans-serif";
      ctx.fillText(`Balance Due: ${fmt(balanceDue)}`, rightX, y + 82);

      // Itemized Table
      y += 140;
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

      // Payment Instructions (left) + Totals (right)
      y += 22;
      if (paymentInstructions.trim()) {
        ctx.textAlign = "left";
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 11.5px system-ui, sans-serif";
        ctx.fillText("PAYMENT INSTRUCTIONS", pad, y);
        ctx.fillStyle = "#475569";
        ctx.font = "500 11.5px system-ui, sans-serif";
        let py = y + 18;
        for (const line of paymentInstructions.split("\n").slice(0, 3)) {
          ctx.fillText(line, pad, py, 340);
          py += 17;
        }
      }

      const totX = W - pad - 260;
      const totRows: [string, string][] = [
        ["Subtotal", fmt(subtotal)],
        [`Tax (${taxRate}%)`, fmt(taxAmount)],
        ...(discount > 0 ? [["Discount", `-${fmt(discount)}`] as [string, string]] : []),
        ...(amountPaid > 0 ? [["Amount Paid", `-${fmt(amountPaid)}`] as [string, string]] : []),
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
        y += 22;
      }

      y += 6;
      ctx.fillStyle = tpl.primary;
      ctx.fillRect(totX - 14, y, 274, 48);
      ctx.fillStyle = tpl.accent;
      ctx.fillRect(totX - 14, y, 6, 48);
      ctx.textAlign = "left";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 13px system-ui, sans-serif";
      ctx.fillText(amountPaid > 0 ? "BALANCE DUE" : "TOTAL DUE", totX, y + 17);
      ctx.textAlign = "right";
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.fillText(fmt(balanceDue), W - pad - 12, y + 13);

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
      ctx.fillText(businessName || "Issuer", pad, sigY + 28, 220);

      if (qrCanvas) {
        ctx.drawImage(qrCanvas, W - pad - 88, sigY - 38, 88, 88);
      }

      ctx.textAlign = "center";
      ctx.fillStyle = "#64748b";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(termsNote || "", W / 2, H - 56, W - pad * 2);

      ctx.restore();
    },
    [
      activeTemplate,
      heading,
      businessName,
      businessInfo,
      clientName,
      clientInfo,
      invoiceNo,
      poNumber,
      issueDate,
      dueDate,
      items,
      subtotal,
      taxRate,
      taxAmount,
      discount,
      amountPaid,
      balanceDue,
      paymentInstructions,
      signatoryName,
      termsNote,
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
      if (!cancelled) await drawInvoice(canvas, 1);
    })();
    return () => {
      cancelled = true;
    };
  }, [drawInvoice]);

  const handleExportImage = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const off = document.createElement("canvas");
      await drawInvoice(off, quality);
      const mime =
        imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
      off.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `invoice-${(invoiceNo || "doc").toLowerCase()}-${quality}x.${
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
      await drawInvoice(off, quality);
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.addImage(off.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
      doc.save(`invoice-${(invoiceNo || "doc").toLowerCase()}.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const categories = [
    "All",
    "Corporate & Agency",
    "Tech & SaaS",
    "Freelance & Studio",
    "Retail & E-Commerce",
    "Consulting & Legal",
    "Minimalist & Clean",
  ];

  const filteredModalTemplates = useMemo(() => {
    return INVOICE_TEMPLATES.filter((t) => {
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
              Active Invoice Template ·{" "}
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
            Choose Template ({INVOICE_TEMPLATES.length} Designs)
          </button>
        </div>
      </div>

      {/* Main Two-Column Editor + Sticky Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Scrollable Left Editor */}
        <div className="lg:col-span-5 lg:max-h-[750px] lg:overflow-y-auto lg:pr-1.5 space-y-4">
          {/* Header & Business */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h3 className="text-sm font-bold text-text-primary">Invoice Header & Business</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                placeholder="Invoice Title"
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
              placeholder="Your Business Name"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <textarea
              rows={2}
              value={businessInfo}
              onChange={(e) => setBusinessInfo(e.target.value)}
              placeholder="Address, Email, Tax ID"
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

          {/* Client & Dates */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Bill To & Dates</h3>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Client / Company Name"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <textarea
              rows={2}
              value={clientInfo}
              onChange={(e) => setClientInfo(e.target.value)}
              placeholder="Client Address / Email"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5] resize-none"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-medium text-text-secondary">Invoice #</label>
                  <button
                    type="button"
                    onClick={generateInvoiceNo}
                    className="text-[10px] font-semibold text-[#087CF5] hover:underline cursor-pointer"
                  >
                    Generate
                  </button>
                </div>
                <input
                  type="text"
                  value={invoiceNo}
                  onChange={(e) => setInvoiceNo(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-text-secondary mb-1">PO / Ref #</label>
                <input
                  type="text"
                  value={poNumber}
                  onChange={(e) => setPoNumber(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-text-secondary mb-1">Issue Date</label>
                <input
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-text-secondary mb-1">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                [0, "Due on Receipt"],
                [7, "Net 7"],
                [15, "Net 15"],
                [30, "Net 30"],
              ].map(([d, lbl]) => (
                <button
                  key={String(d)}
                  type="button"
                  onClick={() => setDueDate(addDaysIso(Number(d)))}
                  className="px-2 py-1 rounded-md text-[11px] font-semibold border border-border-base bg-bg-base text-text-secondary hover:border-[#087CF5] hover:text-[#087CF5] cursor-pointer"
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* Line Items */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-text-primary">Line Items</h3>
              <button
                type="button"
                onClick={() => setItems((p) => [...p, { description: "Service / Product", qty: 1, rate: 250 }])}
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
            <div className="grid grid-cols-3 gap-2 pt-2">
              <div>
                <label className="block text-[11px] text-text-secondary mb-1">Tax (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={taxRate}
                  onChange={(e) => setTaxRate(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-text-secondary mb-1">Discount ({currency})</label>
                <input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-text-secondary mb-1">Paid ({currency})</label>
                <input
                  type="number"
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
            </div>
          </div>

          {/* Payment Instructions & Signature */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Payment Info & Signature</h3>
            <textarea
              rows={2}
              value={paymentInstructions}
              onChange={(e) => setPaymentInstructions(e.target.value)}
              placeholder="Bank / UPI / PayPal Details"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5] resize-none"
            />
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
              value={termsNote}
              onChange={(e) => setTermsNote(e.target.value)}
              placeholder="Footer Terms"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <label className="flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
              <input
                type="checkbox"
                checked={showQr}
                onChange={(e) => setShowQr(e.target.checked)}
                className="rounded border-border-base accent-[#087CF5]"
              />
              Include Invoice QR Code
            </label>
          </div>
        </div>

        {/* Sticky Right Live Preview & Export */}
        <div className="lg:col-span-7 lg:sticky lg:top-6 space-y-4">
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-text-tertiary">
                Live Invoice Preview (A4 Portrait)
              </span>
              <span className="text-sm font-extrabold text-[#087CF5]">Balance Due: {fmt(balanceDue)}</span>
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
                    Choose Invoice Template ({INVOICE_TEMPLATES.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Corporate, Tech & SaaS, Freelance, Retail, Consulting, and Minimalist invoices.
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
                      <InvoiceMiniPreview tpl={tpl} />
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
