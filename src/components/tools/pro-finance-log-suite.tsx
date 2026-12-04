"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

export type FinanceLogKind = "pay-stub-generator" | "mileage-log" | "rent-receipt" | "donation-receipt";

type DocLayout =
  | "corporate-band"
  | "left-stripe"
  | "double-frame"
  | "split-banner"
  | "executive-gold"
  | "minimal-swiss";

type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;

interface DocTemplate {
  id: string;
  name: string;
  category: string;
  bg: string;
  primary: string;
  accent: string;
  tint: string;
  layout: DocLayout;
}

interface PayLine {
  label: string;
  amount: number;
}

interface TripRow {
  date: string;
  route: string;
  purpose: string;
  distance: number;
}

const PALETTES: Omit<DocTemplate, "id" | "name" | "category">[] = [
  { bg: "#ffffff", primary: "#101A30", accent: "#087CF5", tint: "#f1f5f9", layout: "corporate-band" },
  { bg: "#ffffff", primary: "#1e3a8a", accent: "#3b82f6", tint: "#eff6ff", layout: "split-banner" },
  { bg: "#ffffff", primary: "#064e3b", accent: "#10b981", tint: "#ecfdf5", layout: "left-stripe" },
  { bg: "#fffdf9", primary: "#334155", accent: "#0284c7", tint: "#f8fafc", layout: "double-frame" },
  { bg: "#ffffff", primary: "#087CF5", accent: "#713BFA", tint: "#f0f7ff", layout: "left-stripe" },
  { bg: "#ffffff", primary: "#4f46e5", accent: "#06b6d4", tint: "#eef2ff", layout: "split-banner" },
  { bg: "#ffffff", primary: "#6d28d9", accent: "#20B7FF", tint: "#f5f3ff", layout: "corporate-band" },
  { bg: "#f8fbff", primary: "#0369a1", accent: "#06b6d4", tint: "#f0f9ff", layout: "minimal-swiss" },
  { bg: "#fffcf7", primary: "#78350f", accent: "#d97706", tint: "#fef3c7", layout: "corporate-band" },
  { bg: "#ffffff", primary: "#7c2d12", accent: "#ea580c", tint: "#fff7ed", layout: "double-frame" },
  { bg: "#ffffff", primary: "#15803d", accent: "#65a30d", tint: "#f0fdf4", layout: "left-stripe" },
  { bg: "#ffffff", primary: "#1d4ed8", accent: "#38bdf8", tint: "#eff6ff", layout: "split-banner" },
  { bg: "#fffbfc", primary: "#be123c", accent: "#fb7185", tint: "#fff1f2", layout: "split-banner" },
  { bg: "#ffffff", primary: "#9d174d", accent: "#713BFA", tint: "#fdf2f8", layout: "left-stripe" },
  { bg: "#ffffff", primary: "#0f766e", accent: "#14b8a6", tint: "#f0fdfa", layout: "corporate-band" },
  { bg: "#fcfaf5", primary: "#44403c", accent: "#a88b4a", tint: "#f5f5f4", layout: "minimal-swiss" },
  { bg: "#ffffff", primary: "#0f172a", accent: "#c59b27", tint: "#fefce8", layout: "executive-gold" },
  { bg: "#fcfaf3", primary: "#78350f", accent: "#d4af37", tint: "#fef9c3", layout: "executive-gold" },
  { bg: "#ffffff", primary: "#7f1d1d", accent: "#d4af37", tint: "#fff1f2", layout: "double-frame" },
  { bg: "#ffffff", primary: "#18181b", accent: "#a88b4a", tint: "#f4f4f5", layout: "double-frame" },
  { bg: "#ffffff", primary: "#0f172a", accent: "#087CF5", tint: "#f8fafc", layout: "minimal-swiss" },
  { bg: "#ffffff", primary: "#18181b", accent: "#52525b", tint: "#f4f4f5", layout: "minimal-swiss" },
  { bg: "#f8fbff", primary: "#1e3a8a", accent: "#38bdf8", tint: "#eff6ff", layout: "left-stripe" },
  { bg: "#f9fbf8", primary: "#365314", accent: "#65a30d", tint: "#f4f7f2", layout: "minimal-swiss" },
];

const META: Record<FinanceLogKind, { title: string; prefix: string; categories: string[]; names: string[] }> = {
  "pay-stub-generator": {
    title: "EMPLOYEE PAY STUB",
    prefix: "PAY",
    categories: ["Corporate HR", "Tech & Startup", "Finance", "Retail & Ops", "Executive", "Minimalist"],
    names: [
      "Corporate Navy Stub", "Enterprise Royal", "Payroll Emerald", "Official Slate",
      "Startup Electric", "SaaS Indigo", "Product Violet", "Cloud Cyan",
      "Ledger Amber", "Audit Rust", "Tax Green", "Banking Cobalt",
      "Retail Coral", "Studio Magenta", "Clinic Teal", "Warm Office",
      "Exec Navy Gold", "Boardroom Ivory", "Prestige Burgundy", "Compliance Charcoal",
      "Swiss Clean", "Monochrome Ink", "Nordic Ice", "Botanical Sage",
    ],
  },
  "mileage-log": {
    title: "BUSINESS MILEAGE LOG",
    prefix: "MIL",
    categories: ["Corporate Travel", "Field & Sales", "Delivery & Fleet", "Tax & IRS", "Consulting", "Minimalist"],
    names: [
      "Travel Navy Log", "Enterprise Royal", "Fleet Emerald", "Audit Slate",
      "Sales Electric", "Field Indigo", "Ops Violet", "Route Cyan",
      "Courier Amber", "Transport Rust", "Eco Green", "Dispatch Cobalt",
      "Client Coral", "Agency Magenta", "Service Teal", "Road Warm",
      "Exec Navy Gold", "Tax Ivory", "Compliance Burgundy", "Ledger Charcoal",
      "Swiss Clean", "Monochrome Ink", "Nordic Ice", "Botanical Sage",
    ],
  },
  "rent-receipt": {
    title: "RENT PAYMENT RECEIPT",
    prefix: "RNT",
    categories: ["Residential", "Commercial", "Property Mgmt", "Short-Term", "Luxury", "Minimalist"],
    names: [
      "Property Navy", "Realty Royal", "Estate Emerald", "Lease Slate",
      "Modern Electric", "Condo Indigo", "Studio Violet", "Urban Cyan",
      "Warm Amber", "Brick Rust", "Garden Green", "Metro Cobalt",
      "Loft Coral", "Boutique Magenta", "Mgmt Teal", "Villa Warm",
      "Exec Navy Gold", "Heritage Ivory", "Manor Burgundy", "Trust Charcoal",
      "Swiss Clean", "Monochrome Ink", "Nordic Ice", "Botanical Sage",
    ],
  },
  "donation-receipt": {
    title: "CHARITABLE DONATION RECEIPT",
    prefix: "DON",
    categories: ["Non-Profit & NGO", "Education", "Healthcare", "Community", "Faith & Arts", "Minimalist"],
    names: [
      "Foundation Navy", "Charity Royal", "Impact Emerald", "Trust Slate",
      "Future Electric", "Campus Indigo", "Arts Violet", "Relief Cyan",
      "Hope Amber", "Outreach Rust", "Eco Green", "Global Cobalt",
      "Care Coral", "Community Magenta", "Health Teal", "Warm Heritage",
      "Patron Navy Gold", "Endowment Ivory", "Gala Burgundy", "Civic Charcoal",
      "Swiss Clean", "Monochrome Ink", "Nordic Ice", "Botanical Sage",
    ],
  },
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function MiniPreview({ tpl }: { tpl: DocTemplate }) {
  return (
    <div
      className="relative w-[132px] h-[176px] mx-auto rounded-md border border-black/15 shadow-xs overflow-hidden p-2 flex flex-col justify-between select-none"
      style={{ backgroundColor: tpl.bg }}
    >
      {tpl.layout === "left-stripe" && (
        <div className="absolute inset-y-0 left-0 w-2" style={{ background: `linear-gradient(180deg, ${tpl.primary}, ${tpl.accent})` }} />
      )}
      {tpl.layout === "double-frame" && (
        <div className="absolute inset-1.5 border pointer-events-none" style={{ borderColor: tpl.primary }} />
      )}
      {(tpl.layout === "corporate-band" || tpl.layout === "split-banner" || tpl.layout === "executive-gold") && (
        <div className="w-full h-6 rounded-xs flex items-center justify-between px-1.5" style={{ backgroundColor: tpl.primary, borderBottom: `2px solid ${tpl.accent}` }}>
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
          <div className="flex justify-between"><span className="w-10 h-1 rounded-full bg-slate-400" /><span className="w-4 h-1 rounded-full bg-slate-600" /></div>
          <div className="flex justify-between"><span className="w-12 h-1 rounded-full bg-slate-300" /><span className="w-4 h-1 rounded-full bg-slate-500" /></div>
          <div className="flex justify-between"><span className="w-8 h-1 rounded-full bg-slate-300" /><span className="w-4 h-1 rounded-full bg-slate-500" /></div>
        </div>
      </div>
      <div className={`rounded-xs p-1.5 flex items-center justify-between ${tpl.layout === "left-stripe" ? "ml-2" : ""}`} style={{ backgroundColor: tpl.primary }}>
        <span className="w-8 h-1.5 rounded-full bg-white/80" />
        <span className="w-6 h-2 rounded-full" style={{ backgroundColor: tpl.accent }} />
      </div>
    </div>
  );
}

export function ProFinanceLogTool({ kind, onProcessing, onError }: ToolUIProps & { kind: FinanceLogKind }) {
  const meta = META[kind];
  const draftKey = `fileswow-pro-finlog-${kind}-v1`;

  const templates = useMemo<DocTemplate[]>(
    () =>
      PALETTES.map((pal, idx) => ({
        id: `${kind}-tpl-${idx + 1}`,
        name: meta.names[idx] || `Template ${idx + 1}`,
        category: meta.categories[Math.floor(idx / 4)] || meta.categories[0],
        ...pal,
      })),
    [kind, meta]
  );

  const [templateId, setTemplateId] = useState(templates[0].id);
  const [heading, setHeading] = useState(meta.title);
  const [issuerName, setIssuerName] = useState(
    kind === "rent-receipt"
      ? "Oakridge Property Management"
      : kind === "donation-receipt"
      ? "Global Hope Foundation (501c3)"
      : "Acme Technologies Pvt. Ltd."
  );
  const [issuerInfo, setIssuerInfo] = useState(
    kind === "donation-receipt"
      ? "Tax ID / EIN: 84-2910482 • 450 Charity Way, San Francisco, CA"
      : "450 Market Street, San Francisco, CA • billing@acmetech.com"
  );
  const [docNo, setDocNo] = useState(`${meta.prefix}-2026-1042`);
  const [docDate, setDocDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [currency, setCurrency] = useState("$");

  // Pay Stub State
  const [empName, setEmpName] = useState("Alex Morgan");
  const [empId, setEmpId] = useState("EMP-1042");
  const [payPeriod, setPayPeriod] = useState("Nov 16 – Nov 30, 2026");
  const [earnings, setEarnings] = useState<PayLine[]>([
    { label: "Regular Pay (80 hrs)", amount: 3200 },
    { label: "Overtime / Bonus", amount: 350 },
  ]);
  const [deductions, setDeductions] = useState<PayLine[]>([
    { label: "Federal Income Tax", amount: 420 },
    { label: "Health Insurance & 401(k)", amount: 210 },
  ]);

  // Mileage Log State
  const [driverName, setDriverName] = useState("Jordan Blake");
  const [vehicleInfo, setVehicleInfo] = useState("2024 Honda Accord • Plate: 8XYZ421");
  const [mileageUnit, setMileageUnit] = useState<"mi" | "km">("mi");
  const [mileageRate, setMileageRate] = useState<number>(0.67);
  const [trips, setTrips] = useState<TripRow[]>([
    { date: "2026-11-03", route: "Office → Client HQ (Downtown)", purpose: "Quarterly Review", distance: 28.4 },
    { date: "2026-11-09", route: "Office → Airport Terminal 2", purpose: "Partner Pickup", distance: 34.0 },
    { date: "2026-11-18", route: "Warehouse → Retail Store #4", purpose: "Inventory Audit", distance: 19.6 },
  ]);

  // Rent & Donation State
  const [partyName, setPartyName] = useState(kind === "rent-receipt" ? "Aarav Sharma (Tenant)" : "Northstar Philanthropy");
  const [partyInfo, setPartyInfo] = useState(
    kind === "rent-receipt" ? "Apt 4B, 1200 Oakwood Ave, Austin, TX" : "1200 Broadway, New York, NY • donor@northstar.co"
  );
  const [periodOrType, setPeriodOrType] = useState(
    kind === "rent-receipt" ? "December 1 – December 31, 2026" : "Cash / Bank Transfer (100% Tax Deductible)"
  );
  const [payMethod, setPayMethod] = useState("Bank Transfer / ACH");
  const [receiptLines, setReceiptLines] = useState<PayLine[]>(
    kind === "rent-receipt"
      ? [
          { label: "Monthly Apartment Rent", amount: 1850 },
          { label: "Reserved Parking & Water Utility", amount: 120 },
        ]
      : [
          { label: "Annual STEM Scholarship Fund Contribution", amount: 500 },
          { label: "Community Food Drive Matching Gift", amount: 250 },
        ]
  );

  const [signatoryName, setSignatoryName] = useState("Elena Vance");
  const [notes, setNotes] = useState(
    kind === "donation-receipt"
      ? "No goods or services were provided in exchange for this contribution. Retain for tax purposes."
      : "Generated via FilesWow. Keep this document for your official accounting records."
  );
  const [showQr, setShowQr] = useState(true);
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [sigSrc, setSigSrc] = useState<string | null>(null);

  const [imageFormat, setImageFormat] = useState<ExportImageFormat>("png");
  const [quality, setQuality] = useState<QualityScale>(2);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [modalCategory, setModalCategory] = useState("All");
  const [modalSearch, setModalSearch] = useState("");
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hydratedRef = useRef(false);

  const activeTemplate = useMemo(
    () => templates.find((t) => t.id === templateId) || templates[0],
    [templates, templateId]
  );

  const grossPay = useMemo(() => earnings.reduce((a, b) => a + (Number(b.amount) || 0), 0), [earnings]);
  const totalDed = useMemo(() => deductions.reduce((a, b) => a + (Number(b.amount) || 0), 0), [deductions]);
  const netPay = grossPay - totalDed;

  const totalDist = useMemo(() => trips.reduce((a, b) => a + (Number(b.distance) || 0), 0), [trips]);
  const totalMileagePay = totalDist * (Number(mileageRate) || 0);

  const totalReceipt = useMemo(() => receiptLines.reduce((a, b) => a + (Number(b.amount) || 0), 0), [receiptLines]);

  const fmt = useCallback(
    (v: number) => `${currency}${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    [currency]
  );

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(draftKey);
      if (raw) {
        const p = JSON.parse(raw);
        if (p.templateId) setTemplateId(p.templateId);
        if (typeof p.heading === "string") setHeading(p.heading);
        if (typeof p.issuerName === "string") setIssuerName(p.issuerName);
        if (typeof p.issuerInfo === "string") setIssuerInfo(p.issuerInfo);
        if (typeof p.docNo === "string") setDocNo(p.docNo);
        if (typeof p.docDate === "string") setDocDate(p.docDate);
        if (typeof p.currency === "string") setCurrency(p.currency);
        if (typeof p.empName === "string") setEmpName(p.empName);
        if (typeof p.empId === "string") setEmpId(p.empId);
        if (typeof p.payPeriod === "string") setPayPeriod(p.payPeriod);
        if (Array.isArray(p.earnings)) setEarnings(p.earnings);
        if (Array.isArray(p.deductions)) setDeductions(p.deductions);
        if (typeof p.driverName === "string") setDriverName(p.driverName);
        if (typeof p.vehicleInfo === "string") setVehicleInfo(p.vehicleInfo);
        if (p.mileageUnit) setMileageUnit(p.mileageUnit);
        if (typeof p.mileageRate === "number") setMileageRate(p.mileageRate);
        if (Array.isArray(p.trips)) setTrips(p.trips);
        if (typeof p.partyName === "string") setPartyName(p.partyName);
        if (typeof p.partyInfo === "string") setPartyInfo(p.partyInfo);
        if (typeof p.periodOrType === "string") setPeriodOrType(p.periodOrType);
        if (typeof p.payMethod === "string") setPayMethod(p.payMethod);
        if (Array.isArray(p.receiptLines)) setReceiptLines(p.receiptLines);
        if (typeof p.signatoryName === "string") setSignatoryName(p.signatoryName);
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
  }, [draftKey]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    const timer = setTimeout(() => {
      try {
        window.localStorage.setItem(
          draftKey,
          JSON.stringify({
            templateId, heading, issuerName, issuerInfo, docNo, docDate, currency,
            empName, empId, payPeriod, earnings, deductions,
            driverName, vehicleInfo, mileageUnit, mileageRate, trips,
            partyName, partyInfo, periodOrType, payMethod, receiptLines,
            signatoryName, notes, showQr, logoSrc, sigSrc,
          })
        );
        setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      } catch {
        // ignore
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [
    draftKey, templateId, heading, issuerName, issuerInfo, docNo, docDate, currency,
    empName, empId, payPeriod, earnings, deductions,
    driverName, vehicleInfo, mileageUnit, mileageRate, trips,
    partyName, partyInfo, periodOrType, payMethod, receiptLines,
    signatoryName, notes, showQr, logoSrc, sigSrc,
  ]);

  const handleReset = () => {
    setTemplateId(templates[0].id);
    setHeading(meta.title);
    setDocNo(`${meta.prefix}-2026-1042`);
    setDocDate(new Date().toISOString().slice(0, 10));
    setCurrency("$");
    setLogoSrc(null);
    setSigSrc(null);
    setSavedAt(null);
    try {
      window.localStorage.removeItem(draftKey);
    } catch {
      // ignore
    }
  };

  const handleImageUpload = (file: File | null, setter: (v: string | null) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const drawDoc = useCallback(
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
        try { logoImg = await loadImage(logoSrc); } catch { logoImg = null; }
      }
      let sigImg: HTMLImageElement | null = null;
      if (sigSrc) {
        try { sigImg = await loadImage(sigSrc); } catch { sigImg = null; }
      }
      let qrCanvas: HTMLCanvasElement | null = null;
      if (showQr) {
        try {
          const QRCode = (await import("qrcode")).default;
          qrCanvas = document.createElement("canvas");
          await QRCode.toCanvas(qrCanvas, `${meta.prefix}:${docNo}|DATE:${docDate}|ORG:${issuerName}`, {
            width: 82, margin: 1, color: { dark: "#0f172a", light: "#ffffff" },
          });
        } catch { qrCanvas = null; }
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
      } else if (tpl.layout === "corporate-band" || tpl.layout === "split-banner" || tpl.layout === "executive-gold") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 122);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 122, W, 5);
      } else {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(pad, 114, W - pad * 2, 2.5);
      }

      const darkHdr = tpl.layout === "corporate-band" || tpl.layout === "split-banner" || tpl.layout === "executive-gold";
      let textX = pad;
      if (logoImg) {
        const r = Math.min(50 / logoImg.height, 92 / logoImg.width);
        ctx.drawImage(logoImg, pad, 36, logoImg.width * r, logoImg.height * r);
        textX = pad + logoImg.width * r + 14;
      }

      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = darkHdr ? "#ffffff" : tpl.primary;
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.fillText(issuerName, textX, 34, W - textX - 240);
      ctx.fillStyle = darkHdr ? "rgba(255,255,255,0.8)" : "#64748b";
      ctx.font = "500 11.5px system-ui, sans-serif";
      ctx.fillText(issuerInfo, textX, 64, W - textX - 240);

      ctx.textAlign = "right";
      ctx.fillStyle = tpl.accent;
      ctx.font = "bold 12.5px monospace";
      ctx.fillText(heading, W - pad, 34);
      ctx.fillStyle = darkHdr ? "#ffffff" : tpl.primary;
      ctx.font = "bold 17px system-ui, sans-serif";
      ctx.fillText(docNo, W - pad, 56);
      ctx.fillStyle = darkHdr ? "rgba(255,255,255,0.8)" : "#64748b";
      ctx.font = "500 11.5px system-ui, sans-serif";
      ctx.fillText(`Date: ${docDate}`, W - pad, 82);

      let y = 152;
      const boxW = W - pad * 2;

      if (kind === "pay-stub-generator") {
        ctx.fillStyle = tpl.tint;
        ctx.fillRect(pad, y, boxW, 86);
        ctx.strokeStyle = "#cbd5e1";
        ctx.strokeRect(pad, y, boxW, 86);
        ctx.textAlign = "left";
        ctx.fillStyle = "#64748b";
        ctx.font = "600 11.5px system-ui, sans-serif";
        ctx.fillText(`Employee: ${empName} (${empId})`, pad + 18, y + 18);
        ctx.fillText(`Pay Period: ${payPeriod}`, pad + 18, y + 48);

        y += 110;
        const tw = (boxW - 18) / 2;
        const maxR = Math.max(earnings.length, deductions.length, 3);
        const th = 36 + maxR * 34 + 36;
        const drawTbl = (tx: number, title: string, rows: PayLine[], totLbl: string, totVal: number, hdr: string, col: string) => {
          ctx.strokeStyle = "#cbd5e1";
          ctx.strokeRect(tx, y, tw, th);
          ctx.fillStyle = hdr;
          ctx.fillRect(tx, y, tw, 36);
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 12px system-ui, sans-serif";
          ctx.textAlign = "left";
          ctx.fillText(title, tx + 12, y + 12);
          ctx.textAlign = "right";
          ctx.fillText("AMOUNT", tx + tw - 12, y + 12);
          for (let i = 0; i < maxR; i++) {
            const ry = y + 36 + i * 34;
            const it = rows[i];
            if (it) {
              ctx.fillStyle = "#0f172a";
              ctx.font = "500 12px system-ui, sans-serif";
              ctx.textAlign = "left";
              ctx.fillText(it.label, tx + 12, ry + 10, tw - 105);
              ctx.textAlign = "right";
              ctx.fillText(fmt(Number(it.amount) || 0), tx + tw - 12, ry + 10);
            }
            ctx.strokeStyle = "#e2e8f0";
            ctx.beginPath(); ctx.moveTo(tx, ry + 34); ctx.lineTo(tx + tw, ry + 34); ctx.stroke();
          }
          const ty = y + 36 + maxR * 34;
          ctx.fillStyle = tpl.tint;
          ctx.fillRect(tx + 1, ty, tw - 2, 35);
          ctx.fillStyle = "#0f172a";
          ctx.font = "bold 12.5px system-ui, sans-serif";
          ctx.textAlign = "left";
          ctx.fillText(totLbl, tx + 12, ty + 11);
          ctx.fillStyle = col;
          ctx.textAlign = "right";
          ctx.fillText(fmt(totVal), tx + tw - 12, ty + 11);
        };
        drawTbl(pad, "EARNINGS", earnings, "Gross Pay", grossPay, tpl.primary, "#059669");
        drawTbl(pad + tw + 18, "DEDUCTIONS", deductions, "Total Deductions", totalDed, tpl.accent, "#dc2626");

        const netY = y + th + 28;
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(pad, netY, boxW, 72);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(pad, netY, 8, 72);
        ctx.textAlign = "left";
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.fillText("NET PAY", pad + 24, netY + 14);
        ctx.fillStyle = "#ffffff";
        ctx.font = "500 12px system-ui, sans-serif";
        ctx.fillText(`Gross (${fmt(grossPay)}) − Deductions (${fmt(totalDed)})`, pad + 24, netY + 40);
        ctx.textAlign = "right";
        ctx.font = "bold 26px system-ui, sans-serif";
        ctx.fillText(fmt(netPay), W - pad - 20, netY + 22);
      } else if (kind === "mileage-log") {
        ctx.fillStyle = tpl.tint;
        ctx.fillRect(pad, y, boxW, 88);
        ctx.strokeStyle = "#cbd5e1";
        ctx.strokeRect(pad, y, boxW, 88);
        ctx.textAlign = "left";
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 13px system-ui, sans-serif";
        ctx.fillText(`Driver: ${driverName}`, pad + 18, y + 18);
        ctx.font = "500 12px system-ui, sans-serif";
        ctx.fillText(`Vehicle: ${vehicleInfo}`, pad + 18, y + 42);
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.fillText(`Reimbursement Rate: ${fmt(mileageRate)} / ${mileageUnit}`, pad + 18, y + 64);

        y += 112;
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(pad, y, boxW, 36);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11.5px system-ui, sans-serif";
        ctx.fillText("DATE", pad + 12, y + 12);
        ctx.fillText("ROUTE / DESTINATION", pad + 105, y + 12);
        ctx.fillText("PURPOSE", W - pad - 270, y + 12);
        ctx.textAlign = "right";
        ctx.fillText(`DIST (${mileageUnit})`, W - pad - 105, y + 12);
        ctx.fillText("REIMB.", W - pad - 12, y + 12);
        y += 36;

        for (let i = 0; i < trips.length; i++) {
          const t = trips[i];
          if (i % 2 === 1) {
            ctx.fillStyle = "#f8fafc";
            ctx.fillRect(pad, y, boxW, 36);
          }
          ctx.textAlign = "left";
          ctx.fillStyle = "#475569";
          ctx.font = "500 11.5px system-ui, sans-serif";
          ctx.fillText(t.date, pad + 12, y + 12);
          ctx.fillStyle = "#0f172a";
          ctx.fillText(t.route, pad + 105, y + 12, 225);
          ctx.fillText(t.purpose, W - pad - 270, y + 12, 115);
          ctx.textAlign = "right";
          ctx.fillText(String(t.distance), W - pad - 105, y + 12);
          ctx.font = "bold 12px system-ui, sans-serif";
          ctx.fillText(fmt((Number(t.distance) || 0) * (Number(mileageRate) || 0)), W - pad - 12, y + 12);
          ctx.strokeStyle = "#e2e8f0";
          ctx.beginPath(); ctx.moveTo(pad, y + 36); ctx.lineTo(W - pad, y + 36); ctx.stroke();
          y += 36;
        }

        y += 24;
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(W - pad - 310, y, 310, 52);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(W - pad - 310, y, 6, 52);
        ctx.textAlign = "left";
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.fillText(`TOTAL (${totalDist.toFixed(1)} ${mileageUnit})`, W - pad - 292, y + 18);
        ctx.textAlign = "right";
        ctx.font = "bold 19px system-ui, sans-serif";
        ctx.fillText(fmt(totalMileagePay), W - pad - 14, y + 15);
      } else {
        // Rent Receipt & Donation Receipt
        ctx.fillStyle = tpl.tint;
        ctx.fillRect(pad, y, boxW, 108);
        ctx.strokeStyle = "#cbd5e1";
        ctx.strokeRect(pad, y, boxW, 108);
        ctx.textAlign = "left";
        ctx.fillStyle = "#64748b";
        ctx.font = "bold 10.5px system-ui, sans-serif";
        ctx.fillText(kind === "rent-receipt" ? "RECEIVED FROM (TENANT)" : "DONOR DETAILS", pad + 18, y + 14);
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 15px system-ui, sans-serif";
        ctx.fillText(partyName, pad + 18, y + 34, 320);
        ctx.fillStyle = "#475569";
        ctx.font = "500 12px system-ui, sans-serif";
        ctx.fillText(partyInfo, pad + 18, y + 60, 320);

        const rx = W / 2 + 24;
        ctx.fillStyle = "#64748b";
        ctx.font = "bold 10.5px system-ui, sans-serif";
        ctx.fillText(kind === "rent-receipt" ? "RENTAL PERIOD" : "CONTRIBUTION TYPE", rx, y + 14);
        ctx.fillStyle = "#0f172a";
        ctx.font = "600 12px system-ui, sans-serif";
        ctx.fillText(periodOrType, rx, y + 36, 285);
        ctx.fillText(`Method: ${payMethod}`, rx, y + 60, 285);

        y += 134;
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(pad, y, boxW, 38);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("DESCRIPTION", pad + 16, y + 13);
        ctx.textAlign = "right";
        ctx.fillText("AMOUNT", W - pad - 16, y + 13);
        y += 38;

        for (let i = 0; i < receiptLines.length; i++) {
          const it = receiptLines[i];
          if (i % 2 === 1) {
            ctx.fillStyle = "#f8fafc";
            ctx.fillRect(pad, y, boxW, 38);
          }
          ctx.textAlign = "left";
          ctx.fillStyle = "#0f172a";
          ctx.font = "500 13px system-ui, sans-serif";
          ctx.fillText(it.label, pad + 16, y + 12, boxW - 140);
          ctx.textAlign = "right";
          ctx.font = "bold 13px system-ui, sans-serif";
          ctx.fillText(fmt(Number(it.amount) || 0), W - pad - 16, y + 12);
          ctx.strokeStyle = "#e2e8f0";
          ctx.beginPath(); ctx.moveTo(pad, y + 38); ctx.lineTo(W - pad, y + 38); ctx.stroke();
          y += 38;
        }

        y += 24;
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(W - pad - 280, y, 280, 48);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(W - pad - 280, y, 6, 48);
        ctx.textAlign = "left";
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px system-ui, sans-serif";
        ctx.fillText(kind === "rent-receipt" ? "TOTAL RENT PAID" : "TOTAL DONATION", W - pad - 264, y + 17);
        ctx.textAlign = "right";
        ctx.font = "bold 20px system-ui, sans-serif";
        ctx.fillText(fmt(totalReceipt), W - pad - 14, y + 13);
      }

      // Signature & QR Footer
      const sigY = H - 165;
      if (sigImg) {
        const r = Math.min(44 / sigImg.height, 140 / sigImg.width);
        ctx.drawImage(sigImg, pad, sigY - sigImg.height * r - 6, sigImg.width * r, sigImg.height * r);
      }
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(pad, sigY); ctx.lineTo(pad + 220, sigY); ctx.stroke();
      ctx.textAlign = "left";
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 13px system-ui, sans-serif";
      ctx.fillText(signatoryName, pad, sigY + 10);
      ctx.fillStyle = "#64748b";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(issuerName, pad, sigY + 28, 220);

      if (qrCanvas) {
        ctx.drawImage(qrCanvas, W - pad - 82, sigY - 36, 82, 82);
      }

      ctx.textAlign = "center";
      ctx.fillStyle = "#64748b";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(notes, W / 2, H - 56, boxW);

      ctx.restore();
    },
    [
      activeTemplate, kind, meta.prefix, heading, issuerName, issuerInfo, docNo, docDate,
      empName, empId, payPeriod, earnings, deductions, grossPay, totalDed, netPay,
      driverName, vehicleInfo, mileageUnit, mileageRate, trips, totalDist, totalMileagePay,
      partyName, partyInfo, periodOrType, payMethod, receiptLines, totalReceipt,
      signatoryName, notes, showQr, logoSrc, sigSrc, fmt,
    ]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    (async () => { if (!cancelled) await drawDoc(canvas, 1); })();
    return () => { cancelled = true; };
  }, [drawDoc]);

  const handleExportImage = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const off = document.createElement("canvas");
      await drawDoc(off, quality);
      const mime = imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
      off.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${kind}-${(docNo || "doc").toLowerCase()}-${quality}x.${imageFormat === "jpeg" ? "jpg" : imageFormat}`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }, mime, 0.96);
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
      await drawDoc(off, quality);
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.addImage(off.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
      doc.save(`${kind}-${(docNo || "doc").toLowerCase()}.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const categories = ["All", ...meta.categories];
  const filteredModalTemplates = useMemo(
    () =>
      templates.filter((t) => {
        const matchCat = modalCategory === "All" || t.category === modalCategory;
        const q = modalSearch.trim().toLowerCase();
        return matchCat && (!q || t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
      }),
    [templates, modalCategory, modalSearch]
  );

  return (
    <div className="space-y-5">
      <div className="p-3.5 rounded-xl bg-bg-surface border border-border-base flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1 shrink-0">
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.bg }} />
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.primary }} />
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.accent }} />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-text-tertiary font-medium">
              Active Template ·{" "}
              <span className="text-success font-semibold">{savedAt ? "Auto-saved locally ✓" : "Auto-save ready"}</span>
            </div>
            <div className="text-sm font-bold text-text-primary truncate">
              {activeTemplate.name} <span className="text-xs font-semibold text-text-tertiary">({activeTemplate.category})</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" onClick={handleReset} className="px-3 py-2 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-secondary hover:text-text-primary cursor-pointer">
            Reset Draft
          </button>
          <button type="button" onClick={() => setShowTemplateModal(true)} className="btn-primary px-4 py-2 text-xs shrink-0 cursor-pointer">
            Choose Template ({templates.length} Designs)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 lg:max-h-[750px] lg:overflow-y-auto lg:pr-1.5 space-y-4">
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Header & Issuer</h3>
            <div className="grid grid-cols-2 gap-2">
              <input type="text" value={heading} onChange={(e) => setHeading(e.target.value)} className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs font-semibold text-text-primary" />
              <input type="text" value={currency} onChange={(e) => setCurrency(e.target.value)} placeholder="Currency ($ / € / ₹)" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
            </div>
            <input type="text" value={issuerName} onChange={(e) => setIssuerName(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary" />
            <input type="text" value={issuerInfo} onChange={(e) => setIssuerInfo(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
            <div className="grid grid-cols-2 gap-2">
              <input type="text" value={docNo} onChange={(e) => setDocNo(e.target.value)} className="px-3 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
              <input type="date" value={docDate} onChange={(e) => setDocDate(e.target.value)} className="px-3 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
            </div>
            <div className="flex items-center gap-2">
              <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e.target.files?.[0] || null, setLogoSrc)} className="text-xs text-text-secondary file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#087CF5]/10 file:text-[#087CF5] cursor-pointer" />
              {logoSrc && <button type="button" onClick={() => setLogoSrc(null)} className="text-xs text-danger font-bold cursor-pointer">✕</button>}
            </div>
          </div>

          {kind === "pay-stub-generator" && (
            <>
              <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
                <h3 className="text-sm font-bold text-text-primary">Employee & Pay Period</h3>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" value={empName} onChange={(e) => setEmpName(e.target.value)} placeholder="Employee Name" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                  <input type="text" value={empId} onChange={(e) => setEmpId(e.target.value)} placeholder="Employee ID" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                </div>
                <input type="text" value={payPeriod} onChange={(e) => setPayPeriod(e.target.value)} placeholder="Pay Period" className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
              </div>
              <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-bold text-text-primary">Earnings ({fmt(grossPay)})</h3>
                  <button type="button" onClick={() => setEarnings((p) => [...p, { label: "Allowance", amount: 100 }])} className="text-xs font-semibold text-[#087CF5] cursor-pointer">+ Add</button>
                </div>
                {earnings.map((it, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-1.5">
                    <input type="text" value={it.label} onChange={(e) => setEarnings((p) => p.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))} className="col-span-7 px-2 py-1 rounded bg-bg-base border border-border-base text-xs" />
                    <input type="number" value={it.amount} onChange={(e) => setEarnings((p) => p.map((x, i) => (i === idx ? { ...x, amount: Number(e.target.value) } : x)))} className="col-span-4 px-2 py-1 rounded bg-bg-base border border-border-base text-xs text-right" />
                    <button type="button" onClick={() => setEarnings((p) => p.filter((_, i) => i !== idx))} className="col-span-1 text-xs text-danger font-bold cursor-pointer">✕</button>
                  </div>
                ))}
              </div>
              <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-bold text-text-primary">Deductions ({fmt(totalDed)})</h3>
                  <button type="button" onClick={() => setDeductions((p) => [...p, { label: "Tax / Deduction", amount: 50 }])} className="text-xs font-semibold text-[#087CF5] cursor-pointer">+ Add</button>
                </div>
                {deductions.map((it, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-1.5">
                    <input type="text" value={it.label} onChange={(e) => setDeductions((p) => p.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))} className="col-span-7 px-2 py-1 rounded bg-bg-base border border-border-base text-xs" />
                    <input type="number" value={it.amount} onChange={(e) => setDeductions((p) => p.map((x, i) => (i === idx ? { ...x, amount: Number(e.target.value) } : x)))} className="col-span-4 px-2 py-1 rounded bg-bg-base border border-border-base text-xs text-right" />
                    <button type="button" onClick={() => setDeductions((p) => p.filter((_, i) => i !== idx))} className="col-span-1 text-xs text-danger font-bold cursor-pointer">✕</button>
                  </div>
                ))}
              </div>
            </>
          )}

          {kind === "mileage-log" && (
            <>
              <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
                <h3 className="text-sm font-bold text-text-primary">Driver, Vehicle & Rate</h3>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" value={driverName} onChange={(e) => setDriverName(e.target.value)} placeholder="Driver Name" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                  <input type="text" value={vehicleInfo} onChange={(e) => setVehicleInfo(e.target.value)} placeholder="Vehicle & Plate" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                  <input type="number" step="0.01" value={mileageRate} onChange={(e) => setMileageRate(Number(e.target.value))} placeholder="Rate per unit" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                  <div className="grid grid-cols-2 gap-1.5">
                    {(["mi", "km"] as const).map((u) => (
                      <button key={u} type="button" onClick={() => setMileageUnit(u)} className={`rounded-lg text-xs font-semibold border cursor-pointer ${mileageUnit === u ? "bg-[#087CF5] text-white border-[#087CF5]" : "bg-bg-base text-text-secondary border-border-base"}`}>
                        {u.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-bold text-text-primary">Trips ({totalDist.toFixed(1)} {mileageUnit})</h3>
                  <button type="button" onClick={() => setTrips((p) => [...p, { date: docDate, route: "Origin → Destination", purpose: "Client Visit", distance: 15 }])} className="text-xs font-semibold text-[#087CF5] cursor-pointer">+ Add Trip</button>
                </div>
                {trips.map((t, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                    <input type="date" value={t.date} onChange={(e) => setTrips((p) => p.map((x, i) => (i === idx ? { ...x, date: e.target.value } : x)))} className="col-span-4 px-1.5 py-1 rounded bg-bg-base border border-border-base text-[11px]" />
                    <input type="text" value={t.route} onChange={(e) => setTrips((p) => p.map((x, i) => (i === idx ? { ...x, route: e.target.value } : x)))} className="col-span-5 px-2 py-1 rounded bg-bg-base border border-border-base text-xs" />
                    <input type="number" step="0.1" value={t.distance} onChange={(e) => setTrips((p) => p.map((x, i) => (i === idx ? { ...x, distance: Number(e.target.value) } : x)))} className="col-span-2 px-1.5 py-1 rounded bg-bg-base border border-border-base text-xs text-right" />
                    <button type="button" onClick={() => setTrips((p) => p.filter((_, i) => i !== idx))} className="col-span-1 text-xs text-danger font-bold cursor-pointer">✕</button>
                  </div>
                ))}
              </div>
            </>
          )}

          {(kind === "rent-receipt" || kind === "donation-receipt") && (
            <>
              <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
                <h3 className="text-sm font-bold text-text-primary">{kind === "rent-receipt" ? "Tenant & Property" : "Donor & Contribution"}</h3>
                <input type="text" value={partyName} onChange={(e) => setPartyName(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                <input type="text" value={partyInfo} onChange={(e) => setPartyInfo(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                <input type="text" value={periodOrType} onChange={(e) => setPeriodOrType(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                <input type="text" value={payMethod} onChange={(e) => setPayMethod(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
              </div>
              <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-bold text-text-primary">Line Items ({fmt(totalReceipt)})</h3>
                  <button type="button" onClick={() => setReceiptLines((p) => [...p, { label: "Item", amount: 100 }])} className="text-xs font-semibold text-[#087CF5] cursor-pointer">+ Add</button>
                </div>
                {receiptLines.map((it, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-1.5">
                    <input type="text" value={it.label} onChange={(e) => setReceiptLines((p) => p.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))} className="col-span-7 px-2 py-1 rounded bg-bg-base border border-border-base text-xs" />
                    <input type="number" value={it.amount} onChange={(e) => setReceiptLines((p) => p.map((x, i) => (i === idx ? { ...x, amount: Number(e.target.value) } : x)))} className="col-span-4 px-2 py-1 rounded bg-bg-base border border-border-base text-xs text-right" />
                    <button type="button" onClick={() => setReceiptLines((p) => p.filter((_, i) => i !== idx))} className="col-span-1 text-xs text-danger font-bold cursor-pointer">✕</button>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Signature & Notes</h3>
            <input type="text" value={signatoryName} onChange={(e) => setSignatoryName(e.target.value)} placeholder="Authorized Signatory" className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
            <div className="flex items-center gap-2">
              <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e.target.files?.[0] || null, setSigSrc)} className="text-xs text-text-secondary file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#087CF5]/10 file:text-[#087CF5] cursor-pointer" />
              {sigSrc && <button type="button" onClick={() => setSigSrc(null)} className="text-xs text-danger font-bold cursor-pointer">✕</button>}
            </div>
            <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
            <label className="flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
              <input type="checkbox" checked={showQr} onChange={(e) => setShowQr(e.target.checked)} className="rounded border-border-base accent-[#087CF5]" />
              Include Verification QR Code
            </label>
          </div>
        </div>

        <div className="lg:col-span-7 lg:sticky lg:top-6 space-y-4">
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-text-tertiary">Live {meta.title} Preview</span>
              <span className="text-sm font-extrabold text-[#087CF5]">
                {kind === "pay-stub-generator"
                  ? `Net Pay: ${fmt(netPay)}`
                  : kind === "mileage-log"
                  ? `Total: ${fmt(totalMileagePay)}`
                  : `Total: ${fmt(totalReceipt)}`}
              </span>
            </div>
            <div className="w-full bg-bg-base rounded-lg border border-border-base p-3 flex items-center justify-center overflow-hidden">
              <canvas ref={canvasRef} className="max-h-[580px] w-auto rounded shadow-md" />
            </div>
            <div className="pt-2 border-t border-border-base flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <select value={imageFormat} onChange={(e) => setImageFormat(e.target.value as ExportImageFormat)} className="px-2.5 py-2 rounded-lg bg-bg-base border border-border-base text-xs font-semibold text-text-primary">
                  <option value="png">PNG</option>
                  <option value="jpeg">JPG</option>
                  <option value="webp">WebP</option>
                </select>
                <select value={quality} onChange={(e) => setQuality(Number(e.target.value) as QualityScale)} className="px-2.5 py-2 rounded-lg bg-bg-base border border-border-base text-xs font-semibold text-text-primary">
                  <option value={1}>1× Standard</option>
                  <option value={2}>2× Print HD</option>
                  <option value={3}>3× Ultra HD</option>
                </select>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" disabled={exporting} onClick={handleExportImage} className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-primary hover:border-[#087CF5] cursor-pointer disabled:opacity-50">
                  Download {imageFormat.toUpperCase()}
                </button>
                <button type="button" disabled={exporting} onClick={handleExportPdf} className="btn-primary px-4 py-2 text-xs cursor-pointer disabled:opacity-50">
                  {exporting ? "Generating..." : "Download A4 PDF"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showTemplateModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-5xl max-h-[88vh] rounded-2xl bg-bg-surface border border-border-base shadow-2xl flex flex-col overflow-hidden">
              <div className="p-4 border-b border-border-base flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-text-primary">Choose Template ({templates.length} Designs)</h3>
                  <p className="text-xs text-text-secondary">Select a layout and color theme.</p>
                </div>
                <button type="button" onClick={() => setShowTemplateModal(false)} className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-primary cursor-pointer">
                  Close ✕
                </button>
              </div>
              <div className="p-3 border-b border-border-base flex flex-wrap items-center justify-between gap-3 bg-bg-base/50">
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => (
                    <button key={cat} type="button" onClick={() => setModalCategory(cat)} className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${modalCategory === cat ? "bg-[#087CF5] text-white" : "bg-bg-surface text-text-secondary border border-border-base"}`}>
                      {cat}
                    </button>
                  ))}
                </div>
                <input type="text" value={modalSearch} onChange={(e) => setModalSearch(e.target.value)} placeholder="Search templates..." className="px-3 py-1.5 rounded-lg bg-bg-surface border border-border-base text-xs text-text-primary w-full sm:w-52" />
              </div>
              <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {filteredModalTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => { setTemplateId(tpl.id); setShowTemplateModal(false); }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer hover:shadow-md ${tpl.id === templateId ? "border-[#087CF5] ring-2 ring-[#087CF5]/25 bg-[#087CF5]/5" : "border-border-base bg-bg-base"}`}
                  >
                    <MiniPreview tpl={tpl} />
                    <div className="mt-2.5">
                      <div className="text-xs font-bold text-text-primary truncate">{tpl.name}</div>
                      <div className="text-[11px] text-text-tertiary truncate">{tpl.category}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
