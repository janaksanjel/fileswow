"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

type AgreementLayout =
  | "legal-classic"
  | "corporate-band"
  | "left-stripe"
  | "double-frame"
  | "executive-gold"
  | "minimal-swiss";

type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;

interface FeeItem {
  description: string;
  qty: number;
  rate: number;
}

interface AgreementTemplate {
  id: string;
  name: string;
  category:
    | "Agency & Creative"
    | "Tech & Software"
    | "Consulting & Legal"
    | "Maintenance & Retainer"
    | "Home & Field Services"
    | "Minimalist & Clean";
  bg: string;
  primary: string;
  accent: string;
  tint: string;
  layout: AgreementLayout;
  defaultHeading: string;
  defaultScope: string;
}

const AGREEMENT_TEMPLATES: AgreementTemplate[] = [
  // Agency & Creative (4)
  { id: "agn-navy", name: "Agency Navy Contract", category: "Agency & Creative", bg: "#ffffff", primary: "#101A30", accent: "#087CF5", tint: "#f1f5f9", layout: "corporate-band", defaultHeading: "SERVICE AGREEMENT", defaultScope: "Provider agrees to deliver brand strategy, UI/UX design, and digital campaign assets as outlined in the fee schedule below." },
  { id: "agn-coral", name: "Creative Studio Coral", category: "Agency & Creative", bg: "#fffbfc", primary: "#be123c", accent: "#fb7185", tint: "#fff1f2", layout: "left-stripe", defaultHeading: "CLIENT SERVICE CONTRACT", defaultScope: "Provider shall execute creative direction, visual identity design, and production deliverables per agreed milestones." },
  { id: "agn-violet", name: "Media & Design Violet", category: "Agency & Creative", bg: "#ffffff", primary: "#6d28d9", accent: "#20B7FF", tint: "#f5f3ff", layout: "corporate-band", defaultHeading: "CREATIVE SERVICES AGREEMENT", defaultScope: "Scope includes discovery workshops, concept mockups, two rounds of revisions, and final print/digital exports." },
  { id: "agn-warm", name: "Editorial Studio Warm", category: "Agency & Creative", bg: "#fcfaf5", primary: "#44403c", accent: "#a88b4a", tint: "#f5f5f4", layout: "legal-classic", defaultHeading: "SERVICE AGREEMENT", defaultScope: "Provider will deliver content strategy, editorial copywriting, and brand messaging guidelines for Client." },

  // Tech & Software (4)
  { id: "tech-electric", name: "SaaS & Software Electric", category: "Tech & Software", bg: "#ffffff", primary: "#087CF5", accent: "#713BFA", tint: "#f0f7ff", layout: "left-stripe", defaultHeading: "SOFTWARE SERVICE AGREEMENT", defaultScope: "Provider shall architect, develop, test, and deploy the web application modules specified in the deliverables table." },
  { id: "tech-indigo", name: "Master Services Indigo", category: "Tech & Software", bg: "#ffffff", primary: "#4f46e5", accent: "#06b6d4", tint: "#eef2ff", layout: "corporate-band", defaultHeading: "MASTER SERVICES AGREEMENT", defaultScope: "Provider agrees to furnish engineering, API integration, and cloud deployment services on a milestone basis." },
  { id: "tech-cyan", name: "IT Managed Services", category: "Tech & Software", bg: "#f8fbff", primary: "#0369a1", accent: "#06b6d4", tint: "#f0f9ff", layout: "minimal-swiss", defaultHeading: "IT SERVICE AGREEMENT", defaultScope: "Provider shall supply ongoing infrastructure monitoring, security patching, and helpdesk support." },
  { id: "tech-emerald", name: "DevOps & Security", category: "Tech & Software", bg: "#ffffff", primary: "#064e3b", accent: "#10b981", tint: "#ecfdf5", layout: "left-stripe", defaultHeading: "TECHNICAL SERVICE CONTRACT", defaultScope: "Scope covers cloud migration, CI/CD automation, penetration testing, and compliance documentation." },

  // Consulting & Legal (4)
  { id: "con-gold", name: "Executive Navy & Gold", category: "Consulting & Legal", bg: "#ffffff", primary: "#0f172a", accent: "#c59b27", tint: "#fefce8", layout: "executive-gold", defaultHeading: "CONSULTING AGREEMENT", defaultScope: "Consultant shall provide strategic advisory, market analysis, and executive reporting throughout the engagement term." },
  { id: "con-ivory", name: "Law Firm Ivory & Bronze", category: "Consulting & Legal", bg: "#fcfaf3", primary: "#78350f", accent: "#d4af37", tint: "#fef9c3", layout: "legal-classic", defaultHeading: "SERVICE AGREEMENT", defaultScope: "Provider agrees to perform professional advisory and compliance review services with due diligence." },
  { id: "con-burgundy", name: "Advisory Burgundy", category: "Consulting & Legal", bg: "#ffffff", primary: "#7f1d1d", accent: "#d4af37", tint: "#fff1f2", layout: "double-frame", defaultHeading: "PROFESSIONAL SERVICES CONTRACT", defaultScope: "Engagement encompasses financial modeling, board presentation prep, and quarterly strategic reviews." },
  { id: "con-slate", name: "Corporate Slate Formal", category: "Consulting & Legal", bg: "#fffdf9", primary: "#334155", accent: "#0284c7", tint: "#f8fafc", layout: "double-frame", defaultHeading: "SERVICE AGREEMENT", defaultScope: "Provider shall furnish specialized consulting services and written deliverables as detailed below." },

  // Maintenance & Retainer (4)
  { id: "ret-royal", name: "Monthly Retainer Royal", category: "Maintenance & Retainer", bg: "#ffffff", primary: "#1e3a8a", accent: "#3b82f6", tint: "#eff6ff", layout: "corporate-band", defaultHeading: "RETAINER SERVICE AGREEMENT", defaultScope: "Provider will dedicate reserved monthly hours for ongoing updates, optimization, and priority support." },
  { id: "ret-teal", name: "Support & SLA Teal", category: "Maintenance & Retainer", bg: "#ffffff", primary: "#0f766e", accent: "#14b8a6", tint: "#f0fdfa", layout: "left-stripe", defaultHeading: "MAINTENANCE AGREEMENT", defaultScope: "Includes preventive maintenance, 24-hour SLA response, and monthly system health reporting." },
  { id: "ret-magenta", name: "Marketing Retainer", category: "Maintenance & Retainer", bg: "#ffffff", primary: "#9d174d", accent: "#713BFA", tint: "#fdf2f8", layout: "corporate-band", defaultHeading: "MARKETING RETAINER", defaultScope: "Ongoing SEO, paid acquisition management, creative refresh, and monthly ROI reporting." },
  { id: "ret-green", name: "Facility Care Green", category: "Maintenance & Retainer", bg: "#ffffff", primary: "#15803d", accent: "#65a30d", tint: "#f0fdf4", layout: "double-frame", defaultHeading: "ANNUAL SERVICE CONTRACT", defaultScope: "Scheduled quarterly inspections, preventive servicing, and emergency call-out coverage." },

  // Home & Field Services (4)
  { id: "fld-amber", name: "Contractor Amber Pro", category: "Home & Field Services", bg: "#fffcf7", primary: "#78350f", accent: "#d97706", tint: "#fef3c7", layout: "double-frame", defaultHeading: "WORK & SERVICE CONTRACT", defaultScope: "Contractor shall supply all labor, materials, and equipment required to complete the specified site work." },
  { id: "fld-rust", name: "Construction & Trade", category: "Home & Field Services", bg: "#ffffff", primary: "#7c2d12", accent: "#ea580c", tint: "#fff7ed", layout: "corporate-band", defaultHeading: "SERVICE AGREEMENT", defaultScope: "Scope covers site preparation, installation, safety compliance, and final walkthrough inspection." },
  { id: "fld-cobalt", name: "Installation & Logistics", category: "Home & Field Services", bg: "#ffffff", primary: "#1d4ed8", accent: "#38bdf8", tint: "#eff6ff", layout: "left-stripe", defaultHeading: "INSTALLATION CONTRACT", defaultScope: "Provider will deliver, install, calibrate, and test all listed equipment at Client's premises." },
  { id: "fld-sky", name: "Cleaning & Property", category: "Home & Field Services", bg: "#f8fbff", primary: "#0369a1", accent: "#06b6d4", tint: "#f0f9ff", layout: "minimal-swiss", defaultHeading: "SERVICE AGREEMENT", defaultScope: "Scheduled commercial property maintenance and sanitation services per agreed checklist." },

  // Minimalist & Clean (4)
  { id: "min-swiss", name: "Swiss Clean White", category: "Minimalist & Clean", bg: "#ffffff", primary: "#0f172a", accent: "#087CF5", tint: "#f8fafc", layout: "minimal-swiss", defaultHeading: "SERVICE AGREEMENT", defaultScope: "Provider agrees to perform the services described below in a timely and professional manner." },
  { id: "min-ink", name: "Monochrome Ink", category: "Minimalist & Clean", bg: "#ffffff", primary: "#18181b", accent: "#52525b", tint: "#f4f4f5", layout: "minimal-swiss", defaultHeading: "CLIENT CONTRACT", defaultScope: "This agreement outlines the deliverables, fee schedule, and terms between Provider and Client." },
  { id: "min-ivory", name: "Warm Ivory Minimal", category: "Minimalist & Clean", bg: "#fcfaf5", primary: "#44403c", accent: "#a88b4a", tint: "#f5f5f4", layout: "legal-classic", defaultHeading: "SERVICE AGREEMENT", defaultScope: "Provider shall deliver the agreed scope of work subject to the payment and confidentiality terms herein." },
  { id: "min-sage", name: "Botanical Sage", category: "Minimalist & Clean", bg: "#f9fbf8", primary: "#365314", accent: "#65a30d", tint: "#f4f7f2", layout: "minimal-swiss", defaultHeading: "SERVICE AGREEMENT", defaultScope: "Scope includes full planning, coordination, and execution of the contracted services." },
];

const DRAFT_KEY = "fileswow-service-agreement-draft-v1";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const paras = text.split("\n");
  const lines: string[] = [];
  for (const p of paras) {
    const words = p.trim().split(/\s+/);
    if (!words[0]) {
      lines.push("");
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = `${current} ${words[i]}`;
      if (ctx.measureText(test).width <= maxW) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function AgreementMiniPreview({ tpl }: { tpl: AgreementTemplate }) {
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
      {(tpl.layout === "double-frame" || tpl.layout === "legal-classic") && (
        <div className="absolute inset-1.5 border pointer-events-none" style={{ borderColor: tpl.primary }} />
      )}
      {(tpl.layout === "corporate-band" || tpl.layout === "executive-gold") && (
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
        <div className="space-y-1">
          <div className="w-full h-1 rounded-full bg-slate-300" />
          <div className="w-11/12 h-1 rounded-full bg-slate-300" />
          <div className="w-4/5 h-1 rounded-full bg-slate-300" />
        </div>
        <div className="space-y-1 border border-slate-200 rounded-xs p-1">
          <div className="flex justify-between">
            <span className="w-10 h-1 rounded-full bg-slate-400" />
            <span className="w-4 h-1 rounded-full bg-slate-600" />
          </div>
          <div className="flex justify-between">
            <span className="w-8 h-1 rounded-full bg-slate-300" />
            <span className="w-4 h-1 rounded-full bg-slate-500" />
          </div>
        </div>
      </div>

      <div className={`grid grid-cols-2 gap-2 ${tpl.layout === "left-stripe" ? "pl-2" : ""}`}>
        <div className="h-1 bg-slate-400 rounded-full" />
        <div className="h-1 bg-slate-400 rounded-full" />
      </div>
    </div>
  );
}

export default function ServiceAgreementTool({ onProcessing, onError }: ToolUIProps) {
  const [templateId, setTemplateId] = useState<string>(AGREEMENT_TEMPLATES[0].id);

  const [heading, setHeading] = useState(AGREEMENT_TEMPLATES[0].defaultHeading);
  const [providerName, setProviderName] = useState("Acme Studio & Consulting LLC");
  const [providerInfo, setProviderInfo] = useState("450 Market Street, San Francisco, CA • legal@acmestudio.com");
  const [clientName, setClientName] = useState("Northstar Retail Group");
  const [clientInfo, setClientInfo] = useState("1200 Broadway, New York, NY • jordan@northstar.co");

  const [agreementNo, setAgreementNo] = useState("AGR-2026-0512");
  const [effectiveDate, setEffectiveDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(() => new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10));
  const [jurisdiction, setJurisdiction] = useState("State of California, USA");
  const [currency, setCurrency] = useState("$");

  const [scopeText, setScopeText] = useState(AGREEMENT_TEMPLATES[0].defaultScope);
  const [items, setItems] = useState<FeeItem[]>([
    { description: "Phase 1: Discovery & Strategy Blueprint", qty: 1, rate: 1500 },
    { description: "Phase 2: Implementation & Core Deliverables", qty: 1, rate: 3200 },
    { description: "Phase 3: Testing, Handover & Training", qty: 1, rate: 800 },
  ]);

  const [paymentTerms, setPaymentTerms] = useState(
    "50% non-refundable deposit upon signing; 50% balance due within 15 days of final delivery."
  );
  const [legalClauses, setLegalClauses] = useState(
    "1. Confidentiality: Both parties agree to keep proprietary information strictly confidential.\n2. IP Ownership: Upon full payment, all final deliverables transfer to Client.\n3. Termination: Either party may terminate with 14 days written notice."
  );

  const [providerSigName, setProviderSigName] = useState("Elena Vance");
  const [providerSigTitle, setProviderSigTitle] = useState("Managing Partner");
  const [clientSigName, setClientSigName] = useState("Jordan Blake");
  const [clientSigTitle, setClientSigTitle] = useState("Authorized Representative");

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
    () => AGREEMENT_TEMPLATES.find((t) => t.id === templateId) || AGREEMENT_TEMPLATES[0],
    [templateId]
  );

  const totalValue = useMemo(
    () => items.reduce((acc, it) => acc + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0),
    [items]
  );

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
        if (typeof p.providerName === "string") setProviderName(p.providerName);
        if (typeof p.providerInfo === "string") setProviderInfo(p.providerInfo);
        if (typeof p.clientName === "string") setClientName(p.clientName);
        if (typeof p.clientInfo === "string") setClientInfo(p.clientInfo);
        if (typeof p.agreementNo === "string") setAgreementNo(p.agreementNo);
        if (typeof p.effectiveDate === "string") setEffectiveDate(p.effectiveDate);
        if (typeof p.endDate === "string") setEndDate(p.endDate);
        if (typeof p.jurisdiction === "string") setJurisdiction(p.jurisdiction);
        if (typeof p.currency === "string") setCurrency(p.currency);
        if (typeof p.scopeText === "string") setScopeText(p.scopeText);
        if (Array.isArray(p.items)) setItems(p.items);
        if (typeof p.paymentTerms === "string") setPaymentTerms(p.paymentTerms);
        if (typeof p.legalClauses === "string") setLegalClauses(p.legalClauses);
        if (typeof p.providerSigName === "string") setProviderSigName(p.providerSigName);
        if (typeof p.providerSigTitle === "string") setProviderSigTitle(p.providerSigTitle);
        if (typeof p.clientSigName === "string") setClientSigName(p.clientSigName);
        if (typeof p.clientSigTitle === "string") setClientSigTitle(p.clientSigTitle);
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
            providerName,
            providerInfo,
            clientName,
            clientInfo,
            agreementNo,
            effectiveDate,
            endDate,
            jurisdiction,
            currency,
            scopeText,
            items,
            paymentTerms,
            legalClauses,
            providerSigName,
            providerSigTitle,
            clientSigName,
            clientSigTitle,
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
    providerName,
    providerInfo,
    clientName,
    clientInfo,
    agreementNo,
    effectiveDate,
    endDate,
    jurisdiction,
    currency,
    scopeText,
    items,
    paymentTerms,
    legalClauses,
    providerSigName,
    providerSigTitle,
    clientSigName,
    clientSigTitle,
    showQr,
    logoSrc,
    sigSrc,
  ]);

  const applyTemplate = (tpl: AgreementTemplate) => {
    setTemplateId(tpl.id);
    setHeading(tpl.defaultHeading);
    setScopeText(tpl.defaultScope);
    setShowTemplateModal(false);
  };

  const handleReset = () => {
    const def = AGREEMENT_TEMPLATES[0];
    setTemplateId(def.id);
    setHeading(def.defaultHeading);
    setProviderName("Acme Studio & Consulting LLC");
    setProviderInfo("450 Market Street, San Francisco, CA • legal@acmestudio.com");
    setClientName("Northstar Retail Group");
    setClientInfo("1200 Broadway, New York, NY • jordan@northstar.co");
    setAgreementNo("AGR-2026-0512");
    setEffectiveDate(new Date().toISOString().slice(0, 10));
    setEndDate(new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10));
    setJurisdiction("State of California, USA");
    setCurrency("$");
    setScopeText(def.defaultScope);
    setItems([
      { description: "Phase 1: Discovery & Strategy Blueprint", qty: 1, rate: 1500 },
      { description: "Phase 2: Implementation & Core Deliverables", qty: 1, rate: 3200 },
      { description: "Phase 3: Testing, Handover & Training", qty: 1, rate: 800 },
    ]);
    setPaymentTerms("50% non-refundable deposit upon signing; 50% balance due within 15 days of final delivery.");
    setLegalClauses(
      "1. Confidentiality: Both parties agree to keep proprietary information strictly confidential.\n2. IP Ownership: Upon full payment, all final deliverables transfer to Client.\n3. Termination: Either party may terminate with 14 days written notice."
    );
    setProviderSigName("Elena Vance");
    setProviderSigTitle("Managing Partner");
    setClientSigName("Jordan Blake");
    setClientSigTitle("Authorized Representative");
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

  const generateAgreementNo = () => {
    const num = Math.floor(1000 + Math.random() * 9000);
    setAgreementNo(`AGR-${new Date().getFullYear()}-${num}`);
  };

  const handleImageUpload = (file: File | null, setter: (v: string | null) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const drawAgreement = useCallback(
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
            `CONTRACT:${agreementNo}|EFF:${effectiveDate}|VAL:${fmt(totalValue)}`,
            {
              width: 78,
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
      } else if (tpl.layout === "double-frame" || tpl.layout === "legal-classic") {
        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(20, 20, W - 40, H - 40);
        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 1;
        ctx.strokeRect(27, 27, W - 54, H - 54);
      } else if (tpl.layout === "corporate-band" || tpl.layout === "executive-gold") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 118);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 118, W, 5);
      } else {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(pad, 108, W - pad * 2, 2.5);
      }

      const darkHdr = tpl.layout === "corporate-band" || tpl.layout === "executive-gold";

      let textX = pad;
      if (logoImg) {
        const r = Math.min(48 / logoImg.height, 92 / logoImg.width);
        ctx.drawImage(logoImg, pad, 34, logoImg.width * r, logoImg.height * r);
        textX = pad + logoImg.width * r + 14;
      }

      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = darkHdr ? "#ffffff" : tpl.primary;
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.fillText(heading || "SERVICE AGREEMENT", textX, 34, W - textX - 220);

      ctx.fillStyle = darkHdr ? "rgba(255,255,255,0.8)" : "#64748b";
      ctx.font = "500 11.5px system-ui, sans-serif";
      ctx.fillText(`Between ${providerName} & ${clientName}`, textX, 64, W - textX - 220);

      ctx.textAlign = "right";
      ctx.fillStyle = tpl.accent;
      ctx.font = "bold 12px monospace";
      ctx.fillText(agreementNo, W - pad, 34);
      ctx.fillStyle = darkHdr ? "rgba(255,255,255,0.82)" : "#64748b";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(`Effective: ${effectiveDate}`, W - pad, 56);
      ctx.fillText(`Term End: ${endDate}`, W - pad, 74);

      // Parties Card
      let y = 142;
      const boxW = W - pad * 2;
      ctx.fillStyle = tpl.tint;
      ctx.fillRect(pad, y, boxW, 86);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(pad, y, boxW, 86);

      ctx.textAlign = "left";
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 10px system-ui, sans-serif";
      ctx.fillText("SERVICE PROVIDER", pad + 16, y + 14);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 13.5px system-ui, sans-serif";
      ctx.fillText(providerName, pad + 16, y + 32, 320);
      ctx.fillStyle = "#475569";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(providerInfo, pad + 16, y + 54, 320);

      const rightX = W / 2 + 18;
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 10px system-ui, sans-serif";
      ctx.fillText("CLIENT", rightX, y + 14);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 13.5px system-ui, sans-serif";
      ctx.fillText(clientName, rightX, y + 32, 320);
      ctx.fillStyle = "#475569";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(clientInfo, rightX, y + 54, 320);

      // Section 1: Scope of Services
      y += 108;
      ctx.fillStyle = tpl.primary;
      ctx.font = "bold 12.5px system-ui, sans-serif";
      ctx.fillText("1. SCOPE OF SERVICES", pad, y);
      y += 20;
      ctx.fillStyle = "#334155";
      ctx.font = "400 12px system-ui, sans-serif";
      for (const line of wrapText(ctx, scopeText, boxW).slice(0, 4)) {
        ctx.fillText(line, pad, y);
        y += 17;
      }

      // Section 2: Fee Schedule
      y += 14;
      ctx.fillStyle = tpl.primary;
      ctx.font = "bold 12.5px system-ui, sans-serif";
      ctx.fillText("2. FEE SCHEDULE & DELIVERABLES", pad, y);
      y += 20;

      ctx.fillStyle = tpl.primary;
      ctx.fillRect(pad, y, boxW, 34);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 11.5px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("DELIVERABLE / PHASE", pad + 14, y + 11);
      ctx.textAlign = "right";
      ctx.fillText("QTY", W - pad - 190, y + 11);
      ctx.fillText("RATE", W - pad - 105, y + 11);
      ctx.fillText("TOTAL", W - pad - 14, y + 11);

      y += 34;
      for (let i = 0; i < items.slice(0, 5).length; i++) {
        const it = items[i];
        const amt = (Number(it.qty) || 0) * (Number(it.rate) || 0);
        if (i % 2 === 1) {
          ctx.fillStyle = "#f8fafc";
          ctx.fillRect(pad, y, boxW, 32);
        }
        ctx.fillStyle = "#0f172a";
        ctx.font = "500 12px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(it.description || "-", pad + 14, y + 10, boxW - 245);
        ctx.textAlign = "right";
        ctx.fillText(String(it.qty), W - pad - 190, y + 10);
        ctx.fillText(fmt(Number(it.rate) || 0), W - pad - 105, y + 10);
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.fillText(fmt(amt), W - pad - 14, y + 10);

        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad, y + 32);
        ctx.lineTo(W - pad, y + 32);
        ctx.stroke();
        y += 32;
      }

      // Total Contract Value Bar
      ctx.fillStyle = tpl.tint;
      ctx.fillRect(pad, y, boxW, 34);
      ctx.textAlign = "left";
      ctx.fillStyle = tpl.primary;
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.fillText("TOTAL CONTRACT VALUE", pad + 14, y + 11);
      ctx.textAlign = "right";
      ctx.font = "bold 14px system-ui, sans-serif";
      ctx.fillText(fmt(totalValue), W - pad - 14, y + 10);
      y += 50;

      // Section 3: Payment Terms
      ctx.textAlign = "left";
      ctx.fillStyle = tpl.primary;
      ctx.font = "bold 12.5px system-ui, sans-serif";
      ctx.fillText("3. PAYMENT TERMS", pad, y);
      y += 18;
      ctx.fillStyle = "#334155";
      ctx.font = "400 11.5px system-ui, sans-serif";
      for (const line of wrapText(ctx, paymentTerms, boxW).slice(0, 3)) {
        ctx.fillText(line, pad, y);
        y += 16;
      }

      // Section 4: General Terms & Governing Law
      y += 12;
      ctx.fillStyle = tpl.primary;
      ctx.font = "bold 12.5px system-ui, sans-serif";
      ctx.fillText(`4. TERMS & GOVERNING LAW (${jurisdiction})`, pad, y);
      y += 18;
      ctx.fillStyle = "#334155";
      ctx.font = "400 11px system-ui, sans-serif";
      for (const line of wrapText(ctx, legalClauses, boxW).slice(0, 6)) {
        ctx.fillText(line, pad, y);
        y += 15;
      }

      // Dual Signature Blocks + QR
      const sigY = H - 150;
      const sigW = qrCanvas ? 235 : 290;

      if (sigImg) {
        const r = Math.min(40 / sigImg.height, 130 / sigImg.width);
        ctx.drawImage(sigImg, pad, sigY - sigImg.height * r - 6, sigImg.width * r, sigImg.height * r);
      }

      // Provider Sig
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(pad, sigY);
      ctx.lineTo(pad + sigW, sigY);
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.fillText(`${providerSigName} — ${providerSigTitle}`, pad, sigY + 8, sigW);
      ctx.fillStyle = "#64748b";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(`For ${providerName}   |   Date: ${effectiveDate}`, pad, sigY + 25, sigW);

      // Client Sig
      const cSigX = pad + sigW + 32;
      ctx.strokeStyle = "#94a3b8";
      ctx.beginPath();
      ctx.moveTo(cSigX, sigY);
      ctx.lineTo(cSigX + sigW, sigY);
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.fillText(`${clientSigName} — ${clientSigTitle}`, cSigX, sigY + 8, sigW);
      ctx.fillStyle = "#64748b";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(`For ${clientName}   |   Date: _____________`, cSigX, sigY + 25, sigW);

      if (qrCanvas) {
        ctx.drawImage(qrCanvas, W - pad - 78, sigY - 32, 78, 78);
      }

      ctx.textAlign = "center";
      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 10px system-ui, sans-serif";
      ctx.fillText(
        `Agreement ${agreementNo} • Executed between ${providerName} and ${clientName}`,
        W / 2,
        H - 48,
        W - pad * 2
      );

      ctx.restore();
    },
    [
      activeTemplate,
      heading,
      providerName,
      providerInfo,
      clientName,
      clientInfo,
      agreementNo,
      effectiveDate,
      endDate,
      jurisdiction,
      scopeText,
      items,
      totalValue,
      paymentTerms,
      legalClauses,
      providerSigName,
      providerSigTitle,
      clientSigName,
      clientSigTitle,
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
      if (!cancelled) await drawAgreement(canvas, 1);
    })();
    return () => {
      cancelled = true;
    };
  }, [drawAgreement]);

  const handleExportImage = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const off = document.createElement("canvas");
      await drawAgreement(off, quality);
      const mime =
        imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
      off.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `service-agreement-${(agreementNo || "contract").toLowerCase()}-${quality}x.${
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
      await drawAgreement(off, quality);
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.addImage(off.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
      doc.save(`service-agreement-${(agreementNo || "contract").toLowerCase()}.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const categories = [
    "All",
    "Agency & Creative",
    "Tech & Software",
    "Consulting & Legal",
    "Maintenance & Retainer",
    "Home & Field Services",
    "Minimalist & Clean",
  ];

  const filteredModalTemplates = useMemo(() => {
    return AGREEMENT_TEMPLATES.filter((t) => {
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
              Active Agreement Template ·{" "}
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
            Choose Template ({AGREEMENT_TEMPLATES.length} Designs)
          </button>
        </div>
      </div>

      {/* Main Two-Column Editor + Sticky Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Scrollable Left Editor */}
        <div className="lg:col-span-5 lg:max-h-[750px] lg:overflow-y-auto lg:pr-1.5 space-y-4">
          {/* Header & Parties */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h3 className="text-sm font-bold text-text-primary">Contract Title & Parties</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                placeholder="Agreement Title"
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
              value={providerName}
              onChange={(e) => setProviderName(e.target.value)}
              placeholder="Service Provider Name"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <input
              type="text"
              value={providerInfo}
              onChange={(e) => setProviderInfo(e.target.value)}
              placeholder="Provider Address / Email"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Client Name / Company"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <input
              type="text"
              value={clientInfo}
              onChange={(e) => setClientInfo(e.target.value)}
              placeholder="Client Address / Email"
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

          {/* Dates & Jurisdiction */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Contract Dates & Jurisdiction</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-medium text-text-secondary">Agreement #</label>
                  <button
                    type="button"
                    onClick={generateAgreementNo}
                    className="text-[10px] font-semibold text-[#087CF5] hover:underline cursor-pointer"
                  >
                    Generate
                  </button>
                </div>
                <input
                  type="text"
                  value={agreementNo}
                  onChange={(e) => setAgreementNo(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-text-secondary mb-1">Governing Law</label>
                <input
                  type="text"
                  value={jurisdiction}
                  onChange={(e) => setJurisdiction(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-text-secondary mb-1">Effective Date</label>
                <input
                  type="date"
                  value={effectiveDate}
                  onChange={(e) => setEffectiveDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-text-secondary mb-1">Term End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
            </div>
          </div>

          {/* Scope & Fee Schedule */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Scope & Fee Schedule</h3>
            <textarea
              rows={3}
              value={scopeText}
              onChange={(e) => setScopeText(e.target.value)}
              placeholder="Scope of Services"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5] resize-none"
            />
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-bold text-text-primary">Deliverables ({fmt(totalValue)})</span>
              <button
                type="button"
                onClick={() => setItems((p) => [...p, { description: "Additional Deliverable", qty: 1, rate: 400 }])}
                className="text-xs font-semibold text-[#087CF5] hover:underline cursor-pointer"
              >
                + Add Phase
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
          </div>

          {/* Terms & Dual Signatures */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Legal Clauses & Signatures</h3>
            <textarea
              rows={2}
              value={paymentTerms}
              onChange={(e) => setPaymentTerms(e.target.value)}
              placeholder="Payment Terms"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5] resize-none"
            />
            <textarea
              rows={3}
              value={legalClauses}
              onChange={(e) => setLegalClauses(e.target.value)}
              placeholder="Confidentiality, IP & Termination Clauses"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5] resize-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={providerSigName}
                onChange={(e) => setProviderSigName(e.target.value)}
                placeholder="Provider Signatory"
                className="px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary"
              />
              <input
                type="text"
                value={providerSigTitle}
                onChange={(e) => setProviderSigTitle(e.target.value)}
                placeholder="Provider Title"
                className="px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary"
              />
              <input
                type="text"
                value={clientSigName}
                onChange={(e) => setClientSigName(e.target.value)}
                placeholder="Client Signatory"
                className="px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary"
              />
              <input
                type="text"
                value={clientSigTitle}
                onChange={(e) => setClientSigTitle(e.target.value)}
                placeholder="Client Title"
                className="px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary"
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
                Live Contract Preview (A4 Portrait)
              </span>
              <span className="text-sm font-extrabold text-[#087CF5]">Contract Value: {fmt(totalValue)}</span>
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
                    Choose Service Agreement Template ({AGREEMENT_TEMPLATES.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Agency, Software, Consulting & Legal, Retainer, Field Services, and Minimalist contracts.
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
                      <AgreementMiniPreview tpl={tpl} />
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
