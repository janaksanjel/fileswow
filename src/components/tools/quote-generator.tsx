"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

type QuoteLayout =
  | "corporate-band"
  | "left-stripe"
  | "double-frame"
  | "split-banner"
  | "executive-gold"
  | "minimal-swiss";

type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;

interface QuoteItem {
  description: string;
  qty: number;
  rate: number;
}

interface QuoteTemplate {
  id: string;
  name: string;
  category:
    | "Agency & Consulting"
    | "Tech & SaaS"
    | "Construction & Trades"
    | "Creative & Design"
    | "Corporate B2B"
    | "Minimalist & Clean";
  bg: string;
  primary: string;
  accent: string;
  tint: string;
  layout: QuoteLayout;
  defaultHeading: string;
  defaultProject: string;
}

const QUOTE_TEMPLATES: QuoteTemplate[] = [
  // Agency & Consulting (4)
  { id: "agn-navy", name: "Consulting Navy Pro", category: "Agency & Consulting", bg: "#ffffff", primary: "#101A30", accent: "#087CF5", tint: "#f1f5f9", layout: "corporate-band", defaultHeading: "PRICE QUOTE", defaultProject: "Brand Strategy & Digital Retainer" },
  { id: "agn-royal", name: "Advisory Royal Split", category: "Agency & Consulting", bg: "#ffffff", primary: "#1e3a8a", accent: "#3b82f6", tint: "#eff6ff", layout: "split-banner", defaultHeading: "PROJECT ESTIMATE", defaultProject: "Growth Marketing Campaign" },
  { id: "agn-emerald", name: "Management Emerald", category: "Agency & Consulting", bg: "#ffffff", primary: "#064e3b", accent: "#10b981", tint: "#ecfdf5", layout: "left-stripe", defaultHeading: "COST PROPOSAL", defaultProject: "Operations Transformation" },
  { id: "agn-slate", name: "Legal & Tax Estimate", category: "Agency & Consulting", bg: "#fffdf9", primary: "#334155", accent: "#b45309", tint: "#f8fafc", layout: "double-frame", defaultHeading: "FEE ESTIMATE", defaultProject: "Annual Compliance & Advisory" },

  // Tech & SaaS (4)
  { id: "tech-electric", name: "SaaS Electric Blue", category: "Tech & SaaS", bg: "#ffffff", primary: "#087CF5", accent: "#713BFA", tint: "#f0f7ff", layout: "left-stripe", defaultHeading: "PRICE QUOTE", defaultProject: "Enterprise Cloud Deployment" },
  { id: "tech-indigo", name: "Software Dev Indigo", category: "Tech & SaaS", bg: "#ffffff", primary: "#4f46e5", accent: "#06b6d4", tint: "#eef2ff", layout: "split-banner", defaultHeading: "DEVELOPMENT ESTIMATE", defaultProject: "Custom Web & Mobile App" },
  { id: "tech-violet", name: "AI & Data Lab Violet", category: "Tech & SaaS", bg: "#ffffff", primary: "#6d28d9", accent: "#20B7FF", tint: "#f5f3ff", layout: "corporate-band", defaultHeading: "TECHNICAL QUOTE", defaultProject: "AI Integration & API Setup" },
  { id: "tech-cyan", name: "IT Managed Services", category: "Tech & SaaS", bg: "#f8fbff", primary: "#0369a1", accent: "#06b6d4", tint: "#f0f9ff", layout: "minimal-swiss", defaultHeading: "SERVICE QUOTE", defaultProject: "IT Infrastructure & Support" },

  // Construction & Trades (4)
  { id: "con-amber", name: "Contractor Amber Pro", category: "Construction & Trades", bg: "#fffcf7", primary: "#78350f", accent: "#d97706", tint: "#fef3c7", layout: "corporate-band", defaultHeading: "JOB ESTIMATE", defaultProject: "Commercial Interior Renovation" },
  { id: "con-rust", name: "Architecture & Build", category: "Construction & Trades", bg: "#ffffff", primary: "#7c2d12", accent: "#ea580c", tint: "#fff7ed", layout: "double-frame", defaultHeading: "CONSTRUCTION QUOTE", defaultProject: "Site Engineering & Materials" },
  { id: "con-forest", name: "Landscaping & Solar", category: "Construction & Trades", bg: "#ffffff", primary: "#15803d", accent: "#65a30d", tint: "#f0fdf4", layout: "left-stripe", defaultHeading: "PROJECT ESTIMATE", defaultProject: "Solar Panel Installation" },
  { id: "con-steel", name: "Industrial Steel", category: "Construction & Trades", bg: "#ffffff", primary: "#1e293b", accent: "#0284c7", tint: "#f8fafc", layout: "split-banner", defaultHeading: "WORK ESTIMATE", defaultProject: "HVAC & Mechanical Systems" },

  // Creative & Design (4)
  { id: "cre-coral", name: "Creative Studio Coral", category: "Creative & Design", bg: "#fffbfc", primary: "#be123c", accent: "#fb7185", tint: "#fff1f2", layout: "split-banner", defaultHeading: "CREATIVE QUOTE", defaultProject: "Visual Identity & Packaging" },
  { id: "cre-magenta", name: "Media & Video Prod", category: "Creative & Design", bg: "#ffffff", primary: "#9d174d", accent: "#713BFA", tint: "#fdf2f8", layout: "left-stripe", defaultHeading: "PRODUCTION ESTIMATE", defaultProject: "Brand Film & Photography" },
  { id: "cre-teal", name: "UI/UX Product Studio", category: "Creative & Design", bg: "#ffffff", primary: "#0d9488", accent: "#2dd4bf", tint: "#f0fdfa", layout: "corporate-band", defaultHeading: "DESIGN QUOTE", defaultProject: "Design System & Prototype" },
  { id: "cre-warm", name: "Editorial & Print", category: "Creative & Design", bg: "#fcfaf5", primary: "#44403c", accent: "#a88b4a", tint: "#f5f5f4", layout: "minimal-swiss", defaultHeading: "ESTIMATE", defaultProject: "Editorial Campaign & Print" },

  // Corporate B2B (4)
  { id: "b2b-gold", name: "Executive Navy & Gold", category: "Corporate B2B", bg: "#ffffff", primary: "#0f172a", accent: "#c59b27", tint: "#fefce8", layout: "executive-gold", defaultHeading: "OFFICIAL QUOTATION", defaultProject: "Annual Enterprise Licensing" },
  { id: "b2b-ivory", name: "Boardroom Ivory Gold", category: "Corporate B2B", bg: "#fcfaf3", primary: "#78350f", accent: "#d4af37", tint: "#fef9c3", layout: "executive-gold", defaultHeading: "COMMERCIAL QUOTE", defaultProject: "Strategic Partnership Scope" },
  { id: "b2b-burgundy", name: "Enterprise Burgundy", category: "Corporate B2B", bg: "#ffffff", primary: "#7f1d1d", accent: "#d4af37", tint: "#fff1f2", layout: "double-frame", defaultHeading: "QUOTATION", defaultProject: "Global Supply & Fulfillment" },
  { id: "b2b-teal", name: "Corporate Teal Trust", category: "Corporate B2B", bg: "#ffffff", primary: "#0f766e", accent: "#14b8a6", tint: "#f0fdfa", layout: "corporate-band", defaultHeading: "PRICE QUOTATION", defaultProject: "B2B Logistics Contract" },

  // Minimalist & Clean (4)
  { id: "min-swiss", name: "Swiss Clean White", category: "Minimalist & Clean", bg: "#ffffff", primary: "#0f172a", accent: "#087CF5", tint: "#f8fafc", layout: "minimal-swiss", defaultHeading: "ESTIMATE", defaultProject: "Website Redesign & SEO" },
  { id: "min-ink", name: "Monochrome Ink", category: "Minimalist & Clean", bg: "#ffffff", primary: "#18181b", accent: "#52525b", tint: "#f4f4f5", layout: "minimal-swiss", defaultHeading: "QUOTE", defaultProject: "Consulting Services" },
  { id: "min-ice", name: "Nordic Ice Minimal", category: "Minimalist & Clean", bg: "#f8fbff", primary: "#1e3a8a", accent: "#38bdf8", tint: "#eff6ff", layout: "left-stripe", defaultHeading: "PRICE ESTIMATE", defaultProject: "Product Advisory" },
  { id: "min-sage", name: "Botanical Sage", category: "Minimalist & Clean", bg: "#f9fbf8", primary: "#365314", accent: "#65a30d", tint: "#f4f7f2", layout: "minimal-swiss", defaultHeading: "ESTIMATE", defaultProject: "Event Floral & Styling" },
];

const DRAFT_KEY = "fileswow-quote-generator-draft-v1";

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

function QuoteMiniPreview({ tpl }: { tpl: QuoteTemplate }) {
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
          <div className="px-1 py-0.5 rounded-xs text-[5px] font-bold text-white" style={{ backgroundColor: tpl.accent }}>
            VALID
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

export default function QuoteGeneratorTool({ onProcessing, onError }: ToolUIProps) {
  const [templateId, setTemplateId] = useState<string>(QUOTE_TEMPLATES[0].id);

  const [heading, setHeading] = useState(QUOTE_TEMPLATES[0].defaultHeading);
  const [projectTitle, setProjectTitle] = useState(QUOTE_TEMPLATES[0].defaultProject);
  const [businessName, setBusinessName] = useState("Acme Studio & Consulting LLC");
  const [businessInfo, setBusinessInfo] = useState("450 Market Street, San Francisco, CA\nquotes@acmestudio.com • +1 (415) 555-0192");
  const [clientName, setClientName] = useState("Northstar Retail Group");
  const [clientInfo, setClientInfo] = useState("Attn: Jordan Blake\njordan@northstar.co");

  const [quoteNo, setQuoteNo] = useState("QT-2026-3094");
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [validUntil, setValidUntil] = useState(() => addDaysIso(14));
  const [currency, setCurrency] = useState("$");

  const [items, setItems] = useState<QuoteItem[]>([
    { description: "Discovery, UX Wireframes & Brand Direction", qty: 1, rate: 1500 },
    { description: "Full-Stack Web Development & CMS Setup", qty: 1, rate: 2800 },
    { description: "QA Testing, Launch & 30-Day Support", qty: 1, rate: 450 },
  ]);
  const [taxRate, setTaxRate] = useState<number>(8.5);
  const [discount, setDiscount] = useState<number>(0);

  const [showApprovalBlock, setShowApprovalBlock] = useState(true);
  const [signatoryName, setSignatoryName] = useState("Elena Vance");
  const [termsNote, setTermsNote] = useState(
    "This estimate is valid until the expiration date shown above. 50% deposit due upon approval."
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
    () => QUOTE_TEMPLATES.find((t) => t.id === templateId) || QUOTE_TEMPLATES[0],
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
        if (typeof p.heading === "string") setHeading(p.heading);
        if (typeof p.projectTitle === "string") setProjectTitle(p.projectTitle);
        if (typeof p.businessName === "string") setBusinessName(p.businessName);
        if (typeof p.businessInfo === "string") setBusinessInfo(p.businessInfo);
        if (typeof p.clientName === "string") setClientName(p.clientName);
        if (typeof p.clientInfo === "string") setClientInfo(p.clientInfo);
        if (typeof p.quoteNo === "string") setQuoteNo(p.quoteNo);
        if (typeof p.issueDate === "string") setIssueDate(p.issueDate);
        if (typeof p.validUntil === "string") setValidUntil(p.validUntil);
        if (typeof p.currency === "string") setCurrency(p.currency);
        if (Array.isArray(p.items)) setItems(p.items);
        if (typeof p.taxRate === "number") setTaxRate(p.taxRate);
        if (typeof p.discount === "number") setDiscount(p.discount);
        if (typeof p.showApprovalBlock === "boolean") setShowApprovalBlock(p.showApprovalBlock);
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
            projectTitle,
            businessName,
            businessInfo,
            clientName,
            clientInfo,
            quoteNo,
            issueDate,
            validUntil,
            currency,
            items,
            taxRate,
            discount,
            showApprovalBlock,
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
    projectTitle,
    businessName,
    businessInfo,
    clientName,
    clientInfo,
    quoteNo,
    issueDate,
    validUntil,
    currency,
    items,
    taxRate,
    discount,
    showApprovalBlock,
    signatoryName,
    termsNote,
    showQr,
    logoSrc,
    sigSrc,
  ]);

  const applyTemplate = (tpl: QuoteTemplate) => {
    setTemplateId(tpl.id);
    setHeading(tpl.defaultHeading);
    setProjectTitle(tpl.defaultProject);
    setShowTemplateModal(false);
  };

  const handleReset = () => {
    const def = QUOTE_TEMPLATES[0];
    setTemplateId(def.id);
    setHeading(def.defaultHeading);
    setProjectTitle(def.defaultProject);
    setBusinessName("Acme Studio & Consulting LLC");
    setBusinessInfo("450 Market Street, San Francisco, CA\nquotes@acmestudio.com • +1 (415) 555-0192");
    setClientName("Northstar Retail Group");
    setClientInfo("Attn: Jordan Blake\njordan@northstar.co");
    setQuoteNo("QT-2026-3094");
    setIssueDate(new Date().toISOString().slice(0, 10));
    setValidUntil(addDaysIso(14));
    setCurrency("$");
    setItems([
      { description: "Discovery, UX Wireframes & Brand Direction", qty: 1, rate: 1500 },
      { description: "Full-Stack Web Development & CMS Setup", qty: 1, rate: 2800 },
      { description: "QA Testing, Launch & 30-Day Support", qty: 1, rate: 450 },
    ]);
    setTaxRate(8.5);
    setDiscount(0);
    setShowApprovalBlock(true);
    setSignatoryName("Elena Vance");
    setTermsNote("This estimate is valid until the expiration date shown above. 50% deposit due upon approval.");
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

  const generateQuoteNo = () => {
    const num = Math.floor(1000 + Math.random() * 9000);
    setQuoteNo(`QT-${new Date().getFullYear()}-${num}`);
  };

  const handleImageUpload = (file: File | null, setter: (v: string | null) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const drawQuote = useCallback(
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
            `QUOTE:${quoteNo}|VALID:${validUntil}|TOTAL:${fmt(grandTotal)}`,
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

      // Right Header: Heading & Quote #
      ctx.textAlign = "right";
      ctx.fillStyle = tpl.accent;
      ctx.font = "bold 13px monospace";
      ctx.fillText(heading || "PRICE QUOTE", W - pad, 32);
      ctx.fillStyle = darkHdr ? "#ffffff" : tpl.primary;
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillText(quoteNo, W - pad, 54);
      ctx.fillStyle = darkHdr ? "rgba(255,255,255,0.8)" : "#64748b";
      ctx.font = "500 11.5px system-ui, sans-serif";
      ctx.fillText(`Issued: ${issueDate}`, W - pad, 82);

      // Client & Validity Box
      let y = 158;
      ctx.fillStyle = tpl.tint;
      ctx.fillRect(pad, y, W - pad * 2, 118);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(pad, y, W - pad * 2, 118);

      ctx.textAlign = "left";
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.fillText("PREPARED FOR", pad + 18, y + 16);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 16px system-ui, sans-serif";
      ctx.fillText(clientName || "Client Name", pad + 18, y + 36, 310);
      ctx.fillStyle = "#475569";
      ctx.font = "500 12px system-ui, sans-serif";
      let cy = y + 60;
      for (const line of clientInfo.split("\n").slice(0, 2)) {
        ctx.fillText(line, pad + 18, cy, 310);
        cy += 17;
      }

      const rightX = W / 2 + 20;
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.fillText("PROJECT / SCOPE", rightX, y + 16);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 13.5px system-ui, sans-serif";
      ctx.fillText(projectTitle || "Project Estimate", rightX, y + 36, 290);

      // Validity Pill
      const valText = `VALID UNTIL: ${validUntil}`;
      const pillW = 195;
      ctx.fillStyle = tpl.accent;
      ctx.beginPath();
      ctx.roundRect(rightX, y + 72, pillW, 26, 13);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(valText, rightX + pillW / 2, y + 79);

      // Itemized Table
      y += 144;
      const tableW = W - pad * 2;
      ctx.fillStyle = tpl.primary;
      ctx.fillRect(pad, y, tableW, 38);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("SCOPE / LINE ITEM", pad + 16, y + 13);
      ctx.textAlign = "right";
      ctx.fillText("QTY", W - pad - 210, y + 13);
      ctx.fillText("RATE", W - pad - 115, y + 13);
      ctx.fillText("ESTIMATE", W - pad - 16, y + 13);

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
      ctx.fillText("ESTIMATED TOTAL", totX, y + 17);
      ctx.textAlign = "right";
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.fillText(fmt(grandTotal), W - pad - 12, y + 13);

      // Terms + Signatures + QR
      const sigY = H - 175;
      if (sigImg) {
        const r = Math.min(44 / sigImg.height, 140 / sigImg.width);
        ctx.drawImage(sigImg, pad, sigY - sigImg.height * r - 6, sigImg.width * r, sigImg.height * r);
      }
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(pad, sigY);
      ctx.lineTo(pad + 210, sigY);
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 12.5px system-ui, sans-serif";
      ctx.fillText(signatoryName || "Prepared By", pad, sigY + 10);
      ctx.fillStyle = "#64748b";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(businessName || "Issuer", pad, sigY + 28, 210);

      if (showApprovalBlock) {
        const appX = pad + 245;
        ctx.strokeStyle = "#94a3b8";
        ctx.beginPath();
        ctx.moveTo(appX, sigY);
        ctx.lineTo(appX + 210, sigY);
        ctx.stroke();
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 12.5px system-ui, sans-serif";
        ctx.fillText("Client Acceptance Signature", appX, sigY + 10);
        ctx.fillStyle = "#64748b";
        ctx.font = "500 11px system-ui, sans-serif";
        ctx.fillText("Date: _______________", appX, sigY + 28);
      }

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
      projectTitle,
      businessName,
      businessInfo,
      clientName,
      clientInfo,
      quoteNo,
      issueDate,
      validUntil,
      items,
      subtotal,
      taxRate,
      taxAmount,
      discount,
      grandTotal,
      showApprovalBlock,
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
      if (!cancelled) await drawQuote(canvas, 1);
    })();
    return () => {
      cancelled = true;
    };
  }, [drawQuote]);

  const handleExportImage = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const off = document.createElement("canvas");
      await drawQuote(off, quality);
      const mime =
        imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
      off.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `quote-${(quoteNo || "estimate").toLowerCase()}-${quality}x.${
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
      await drawQuote(off, quality);
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.addImage(off.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
      doc.save(`quote-${(quoteNo || "estimate").toLowerCase()}.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const categories = [
    "All",
    "Agency & Consulting",
    "Tech & SaaS",
    "Construction & Trades",
    "Creative & Design",
    "Corporate B2B",
    "Minimalist & Clean",
  ];

  const filteredModalTemplates = useMemo(() => {
    return QUOTE_TEMPLATES.filter((t) => {
      const matchCat = modalCategory === "All" || t.category === modalCategory;
      const q = modalSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.defaultProject.toLowerCase().includes(q);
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
              Active Quote Template ·{" "}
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
            Choose Template ({QUOTE_TEMPLATES.length} Designs)
          </button>
        </div>
      </div>

      {/* Main Two-Column Editor + Sticky Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Scrollable Left Editor */}
        <div className="lg:col-span-5 lg:max-h-[750px] lg:overflow-y-auto lg:pr-1.5 space-y-4">
          {/* Quote Header & Business */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h3 className="text-sm font-bold text-text-primary">Quote Info & Issuer</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                placeholder="Quote Title"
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

          {/* Client & Validity */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Client & Validity Dates</h3>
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
              placeholder="Client Contact / Address"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5] resize-none"
            />
            <input
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="Project / Scope Title"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs font-semibold text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <div className="grid grid-cols-3 gap-2">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-medium text-text-secondary">Quote #</label>
                  <button
                    type="button"
                    onClick={generateQuoteNo}
                    className="text-[10px] font-semibold text-[#087CF5] hover:underline cursor-pointer"
                  >
                    New
                  </button>
                </div>
                <input
                  type="text"
                  value={quoteNo}
                  onChange={(e) => setQuoteNo(e.target.value)}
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
                <label className="block text-[11px] font-medium text-text-secondary mb-1">Valid Until</label>
                <input
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[7, 14, 30, 60].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setValidUntil(addDaysIso(d))}
                  className="px-2 py-1 rounded-md text-[11px] font-semibold border border-border-base bg-bg-base text-text-secondary hover:border-[#087CF5] hover:text-[#087CF5] cursor-pointer"
                >
                  +{d} Days Validity
                </button>
              ))}
            </div>
          </div>

          {/* Scope Items */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-text-primary">Estimated Items</h3>
              <button
                type="button"
                onClick={() => setItems((p) => [...p, { description: "Deliverable / Service", qty: 1, rate: 250 }])}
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

          {/* Approval & Terms */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Approval, Signature & Terms</h3>
            <input
              type="text"
              value={signatoryName}
              onChange={(e) => setSignatoryName(e.target.value)}
              placeholder="Prepared By (Signatory)"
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
            <textarea
              rows={2}
              value={termsNote}
              onChange={(e) => setTermsNote(e.target.value)}
              placeholder="Validity & Payment Terms"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5] resize-none"
            />
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
                <input
                  type="checkbox"
                  checked={showApprovalBlock}
                  onChange={(e) => setShowApprovalBlock(e.target.checked)}
                  className="rounded border-border-base accent-[#087CF5]"
                />
                Client Acceptance Block
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
                <input
                  type="checkbox"
                  checked={showQr}
                  onChange={(e) => setShowQr(e.target.checked)}
                  className="rounded border-border-base accent-[#087CF5]"
                />
                Include QR Code
              </label>
            </div>
          </div>
        </div>

        {/* Sticky Right Live Preview & Export */}
        <div className="lg:col-span-7 lg:sticky lg:top-6 space-y-4">
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-text-tertiary">
                Live Quote Preview (A4 Portrait)
              </span>
              <span className="text-sm font-extrabold text-[#087CF5]">Estimate: {fmt(grandTotal)}</span>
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
                    Choose Quote / Estimate Template ({QUOTE_TEMPLATES.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Agency, Tech & SaaS, Construction, Creative, Corporate B2B, and Minimalist estimates.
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
                      <QuoteMiniPreview tpl={tpl} />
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
