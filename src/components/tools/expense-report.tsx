"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

type ExpenseLayout =
  | "corporate-band"
  | "left-stripe"
  | "double-frame"
  | "split-banner"
  | "executive-gold"
  | "minimal-swiss";

type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;

interface ExpenseItem {
  date: string;
  category: string;
  description: string;
  receipt: boolean;
  amount: number;
}

interface ExpenseTemplate {
  id: string;
  name: string;
  category:
    | "Corporate & HR"
    | "Travel & Per Diem"
    | "Project & Client"
    | "Finance & Audit"
    | "Startup & Remote"
    | "Minimalist & Clean";
  bg: string;
  primary: string;
  accent: string;
  tint: string;
  layout: ExpenseLayout;
  defaultHeading: string;
}

const EXPENSE_TEMPLATES: ExpenseTemplate[] = [
  // Corporate & HR (4)
  { id: "corp-navy", name: "Corporate Navy Claim", category: "Corporate & HR", bg: "#ffffff", primary: "#101A30", accent: "#087CF5", tint: "#f1f5f9", layout: "corporate-band", defaultHeading: "EXPENSE REPORT" },
  { id: "corp-royal", name: "Enterprise Royal HR", category: "Corporate & HR", bg: "#ffffff", primary: "#1e3a8a", accent: "#3b82f6", tint: "#eff6ff", layout: "split-banner", defaultHeading: "REIMBURSEMENT CLAIM" },
  { id: "corp-emerald", name: "Enterprise Emerald", category: "Corporate & HR", bg: "#ffffff", primary: "#064e3b", accent: "#10b981", tint: "#ecfdf5", layout: "left-stripe", defaultHeading: "EXPENSE REPORT" },
  { id: "corp-slate", name: "HR Official Voucher", category: "Corporate & HR", bg: "#fffdf9", primary: "#334155", accent: "#0284c7", tint: "#f8fafc", layout: "double-frame", defaultHeading: "EXPENSE VOUCHER" },

  // Travel & Per Diem (4)
  { id: "trv-cobalt", name: "Business Travel Cobalt", category: "Travel & Per Diem", bg: "#ffffff", primary: "#1d4ed8", accent: "#38bdf8", tint: "#eff6ff", layout: "corporate-band", defaultHeading: "TRAVEL EXPENSE REPORT" },
  { id: "trv-amber", name: "Per Diem & Flight Amber", category: "Travel & Per Diem", bg: "#fffcf7", primary: "#78350f", accent: "#d97706", tint: "#fef3c7", layout: "split-banner", defaultHeading: "TRAVEL & PER DIEM" },
  { id: "trv-teal", name: "Field Ops Teal", category: "Travel & Per Diem", bg: "#ffffff", primary: "#0f766e", accent: "#14b8a6", tint: "#f0fdfa", layout: "left-stripe", defaultHeading: "FIELD EXPENSE CLAIM" },
  { id: "trv-rust", name: "Site & Mileage Rust", category: "Travel & Per Diem", bg: "#ffffff", primary: "#7c2d12", accent: "#ea580c", tint: "#fff7ed", layout: "double-frame", defaultHeading: "MILEAGE & TRAVEL" },

  // Project & Client (4)
  { id: "prj-indigo", name: "Client Billable Indigo", category: "Project & Client", bg: "#ffffff", primary: "#4f46e5", accent: "#06b6d4", tint: "#eef2ff", layout: "split-banner", defaultHeading: "PROJECT EXPENSE SHEET" },
  { id: "prj-violet", name: "Agency Billable Violet", category: "Project & Client", bg: "#ffffff", primary: "#6d28d9", accent: "#20B7FF", tint: "#f5f3ff", layout: "left-stripe", defaultHeading: "CLIENT EXPENSE REPORT" },
  { id: "prj-coral", name: "Event & Production Coral", category: "Project & Client", bg: "#fffbfc", primary: "#be123c", accent: "#fb7185", tint: "#fff1f2", layout: "corporate-band", defaultHeading: "PRODUCTION EXPENSES" },
  { id: "prj-sky", name: "Consulting Sky Blue", category: "Project & Client", bg: "#f8fbff", primary: "#0369a1", accent: "#06b6d4", tint: "#f0f9ff", layout: "minimal-swiss", defaultHeading: "EXPENSE STATEMENT" },

  // Finance & Audit (4)
  { id: "fin-forest", name: "Audit Forest Green", category: "Finance & Audit", bg: "#ffffff", primary: "#064e3b", accent: "#c59b27", tint: "#f0fdf4", layout: "double-frame", defaultHeading: "AUDIT EXPENSE REPORT" },
  { id: "fin-burgundy", name: "Treasury Burgundy", category: "Finance & Audit", bg: "#ffffff", primary: "#7f1d1d", accent: "#d4af37", tint: "#fff1f2", layout: "double-frame", defaultHeading: "REIMBURSEMENT VOUCHER" },
  { id: "fin-gold", name: "Executive Navy & Gold", category: "Finance & Audit", bg: "#ffffff", primary: "#0f172a", accent: "#c59b27", tint: "#fefce8", layout: "executive-gold", defaultHeading: "EXECUTIVE EXPENSE" },
  { id: "fin-ivory", name: "Boardroom Ivory Gold", category: "Finance & Audit", bg: "#fcfaf3", primary: "#78350f", accent: "#d4af37", tint: "#fef9c3", layout: "executive-gold", defaultHeading: "EXPENSE REPORT" },

  // Startup & Remote (4)
  { id: "st-electric", name: "Startup Electric Blue", category: "Startup & Remote", bg: "#ffffff", primary: "#087CF5", accent: "#713BFA", tint: "#f0f7ff", layout: "left-stripe", defaultHeading: "TEAM EXPENSE CLAIM" },
  { id: "st-magenta", name: "Remote Stipend Magenta", category: "Startup & Remote", bg: "#ffffff", primary: "#9d174d", accent: "#713BFA", tint: "#fdf2f8", layout: "split-banner", defaultHeading: "REMOTE STIPEND CLAIM" },
  { id: "st-lime", name: "Tech Ops Green", category: "Startup & Remote", bg: "#ffffff", primary: "#15803d", accent: "#65a30d", tint: "#f0fdf4", layout: "corporate-band", defaultHeading: "EXPENSE REPORT" },
  { id: "st-cyan", name: "SaaS Team Cyan", category: "Startup & Remote", bg: "#f8fbff", primary: "#0284c7", accent: "#38bdf8", tint: "#f0f9ff", layout: "left-stripe", defaultHeading: "MONTHLY EXPENSES" },

  // Minimalist & Clean (4)
  { id: "min-swiss", name: "Swiss Clean White", category: "Minimalist & Clean", bg: "#ffffff", primary: "#0f172a", accent: "#087CF5", tint: "#f8fafc", layout: "minimal-swiss", defaultHeading: "EXPENSE REPORT" },
  { id: "min-ink", name: "Monochrome Ink", category: "Minimalist & Clean", bg: "#ffffff", primary: "#18181b", accent: "#52525b", tint: "#f4f4f5", layout: "minimal-swiss", defaultHeading: "EXPENSE REPORT" },
  { id: "min-ivory", name: "Warm Ivory Minimal", category: "Minimalist & Clean", bg: "#fcfaf5", primary: "#44403c", accent: "#a88b4a", tint: "#f5f5f4", layout: "left-stripe", defaultHeading: "EXPENSE CLAIM" },
  { id: "min-sage", name: "Botanical Sage", category: "Minimalist & Clean", bg: "#f9fbf8", primary: "#365314", accent: "#65a30d", tint: "#f4f7f2", layout: "minimal-swiss", defaultHeading: "EXPENSE REPORT" },
];

const DRAFT_KEY = "fileswow-expense-report-draft-v1";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function ExpenseMiniPreview({ tpl }: { tpl: ExpenseTemplate }) {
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

export default function ExpenseReportTool({ onProcessing, onError }: ToolUIProps) {
  const [templateId, setTemplateId] = useState<string>(EXPENSE_TEMPLATES[0].id);

  const [heading, setHeading] = useState(EXPENSE_TEMPLATES[0].defaultHeading);
  const [companyName, setCompanyName] = useState("Acme Technologies Pvt. Ltd.");
  const [employeeName, setEmployeeName] = useState("Alex Morgan");
  const [employeeId, setEmployeeId] = useState("EMP-1042");
  const [department, setDepartment] = useState("Product & Engineering");
  const [approverName, setApproverName] = useState("Sarah Jenkins (VP Operations)");

  const [reportNo, setReportNo] = useState("EXP-2026-0492");
  const [reportPeriod, setReportPeriod] = useState("Nov 1 – Nov 30, 2026");
  const [submitDate, setSubmitDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [reimburseMethod, setReimburseMethod] = useState("Direct Deposit (Payroll)");
  const [currency, setCurrency] = useState("$");

  const [items, setItems] = useState<ExpenseItem[]>([
    { date: "2026-11-04", category: "Travel", description: "Round-trip Flight (SFO ↔ NYC)", receipt: true, amount: 420 },
    { date: "2026-11-05", category: "Lodging", description: "Hotel Stay (2 Nights, Client Summit)", receipt: true, amount: 360 },
    { date: "2026-11-06", category: "Meals", description: "Client Working Lunch", receipt: true, amount: 78.5 },
    { date: "2026-11-12", category: "Software", description: "Figma & Cloud Testing License", receipt: true, amount: 45 },
  ]);
  const [cashAdvance, setCashAdvance] = useState<number>(0);

  const [notes, setNotes] = useState("All itemized receipts attached. Submitted for monthly payroll reimbursement.");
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
    () => EXPENSE_TEMPLATES.find((t) => t.id === templateId) || EXPENSE_TEMPLATES[0],
    [templateId]
  );

  const totalExpenses = useMemo(
    () => items.reduce((acc, it) => acc + (Number(it.amount) || 0), 0),
    [items]
  );
  const netReimbursement = Math.max(0, totalExpenses - (Number(cashAdvance) || 0));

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
        if (typeof p.employeeName === "string") setEmployeeName(p.employeeName);
        if (typeof p.employeeId === "string") setEmployeeId(p.employeeId);
        if (typeof p.department === "string") setDepartment(p.department);
        if (typeof p.approverName === "string") setApproverName(p.approverName);
        if (typeof p.reportNo === "string") setReportNo(p.reportNo);
        if (typeof p.reportPeriod === "string") setReportPeriod(p.reportPeriod);
        if (typeof p.submitDate === "string") setSubmitDate(p.submitDate);
        if (typeof p.reimburseMethod === "string") setReimburseMethod(p.reimburseMethod);
        if (typeof p.currency === "string") setCurrency(p.currency);
        if (Array.isArray(p.items)) setItems(p.items);
        if (typeof p.cashAdvance === "number") setCashAdvance(p.cashAdvance);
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
            employeeName,
            employeeId,
            department,
            approverName,
            reportNo,
            reportPeriod,
            submitDate,
            reimburseMethod,
            currency,
            items,
            cashAdvance,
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
    employeeName,
    employeeId,
    department,
    approverName,
    reportNo,
    reportPeriod,
    submitDate,
    reimburseMethod,
    currency,
    items,
    cashAdvance,
    notes,
    showQr,
    logoSrc,
    sigSrc,
  ]);

  const applyTemplate = (tpl: ExpenseTemplate) => {
    setTemplateId(tpl.id);
    setHeading(tpl.defaultHeading);
    setShowTemplateModal(false);
  };

  const handleReset = () => {
    const def = EXPENSE_TEMPLATES[0];
    setTemplateId(def.id);
    setHeading(def.defaultHeading);
    setCompanyName("Acme Technologies Pvt. Ltd.");
    setEmployeeName("Alex Morgan");
    setEmployeeId("EMP-1042");
    setDepartment("Product & Engineering");
    setApproverName("Sarah Jenkins (VP Operations)");
    setReportNo("EXP-2026-0492");
    setReportPeriod("Nov 1 – Nov 30, 2026");
    setSubmitDate(new Date().toISOString().slice(0, 10));
    setReimburseMethod("Direct Deposit (Payroll)");
    setCurrency("$");
    setItems([
      { date: "2026-11-04", category: "Travel", description: "Round-trip Flight (SFO ↔ NYC)", receipt: true, amount: 420 },
      { date: "2026-11-05", category: "Lodging", description: "Hotel Stay (2 Nights, Client Summit)", receipt: true, amount: 360 },
      { date: "2026-11-06", category: "Meals", description: "Client Working Lunch", receipt: true, amount: 78.5 },
      { date: "2026-11-12", category: "Software", description: "Figma & Cloud Testing License", receipt: true, amount: 45 },
    ]);
    setCashAdvance(0);
    setNotes("All itemized receipts attached. Submitted for monthly payroll reimbursement.");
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

  const generateReportNo = () => {
    const num = Math.floor(1000 + Math.random() * 9000);
    setReportNo(`EXP-${new Date().getFullYear()}-${num}`);
  };

  const handleImageUpload = (file: File | null, setter: (v: string | null) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const drawReport = useCallback(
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
            `EXPENSE:${reportNo}|EMP:${employeeId}|NET:${fmt(netReimbursement)}`,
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
      ctx.fillText(companyName || "Company Name", textX, 34, W - textX - 240);

      ctx.fillStyle = darkHdr ? "rgba(255,255,255,0.8)" : "#64748b";
      ctx.font = "500 12px system-ui, sans-serif";
      ctx.fillText(`Period: ${reportPeriod}`, textX, 66, W - textX - 240);

      ctx.textAlign = "right";
      ctx.fillStyle = tpl.accent;
      ctx.font = "bold 13px monospace";
      ctx.fillText(heading || "EXPENSE REPORT", W - pad, 32);
      ctx.fillStyle = darkHdr ? "#ffffff" : tpl.primary;
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillText(reportNo, W - pad, 54);
      ctx.fillStyle = darkHdr ? "rgba(255,255,255,0.8)" : "#64748b";
      ctx.font = "500 11.5px system-ui, sans-serif";
      ctx.fillText(`Submitted: ${submitDate}`, W - pad, 82);

      // Employee Info Grid
      let y = 152;
      ctx.fillStyle = tpl.tint;
      ctx.fillRect(pad, y, W - pad * 2, 102);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(pad, y, W - pad * 2, 102);

      const col1 = pad + 18;
      const col2 = W / 2 + 12;
      const infoRows: [string, string, number, number][] = [
        ["Employee", employeeName, col1, y + 16],
        ["Employee ID", employeeId, col2, y + 16],
        ["Department", department, col1, y + 44],
        ["Approver", approverName, col2, y + 44],
        ["Method", reimburseMethod, col1, y + 72],
        ["Items Count", String(items.length), col2, y + 72],
      ];
      ctx.textAlign = "left";
      for (const [k, v, rx, ry] of infoRows) {
        ctx.fillStyle = "#64748b";
        ctx.font = "600 11.5px system-ui, sans-serif";
        ctx.fillText(`${k}:`, rx, ry);
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.fillText(v || "-", rx + 92, ry, 220);
      }

      // Expense Table
      y += 126;
      const tableW = W - pad * 2;
      ctx.fillStyle = tpl.primary;
      ctx.fillRect(pad, y, tableW, 38);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 11.5px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("DATE", pad + 12, y + 13);
      ctx.fillText("CATEGORY", pad + 102, y + 13);
      ctx.fillText("DESCRIPTION", pad + 195, y + 13);
      ctx.textAlign = "center";
      ctx.fillText("RECEIPT", W - pad - 135, y + 13);
      ctx.textAlign = "right";
      ctx.fillText("AMOUNT", W - pad - 14, y + 13);

      y += 38;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (i % 2 === 1) {
          ctx.fillStyle = "#f8fafc";
          ctx.fillRect(pad, y, tableW, 36);
        }
        ctx.fillStyle = "#475569";
        ctx.font = "500 11.5px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(it.date || "-", pad + 12, y + 12);

        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 11.5px system-ui, sans-serif";
        ctx.fillText(it.category || "Other", pad + 102, y + 12, 86);

        ctx.fillStyle = "#0f172a";
        ctx.font = "500 12.5px system-ui, sans-serif";
        ctx.fillText(it.description || "-", pad + 195, y + 12, tableW - 375);

        ctx.textAlign = "center";
        ctx.fillStyle = it.receipt ? "#059669" : "#94a3b8";
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.fillText(it.receipt ? "Yes ✓" : "No", W - pad - 135, y + 12);

        ctx.textAlign = "right";
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 12.5px system-ui, sans-serif";
        ctx.fillText(fmt(Number(it.amount) || 0), W - pad - 14, y + 12);

        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad, y + 36);
        ctx.lineTo(W - pad, y + 36);
        ctx.stroke();
        y += 36;
      }

      // Summary & Net Reimbursement
      y += 22;
      const totX = W - pad - 280;
      ctx.textAlign = "left";
      ctx.fillStyle = "#64748b";
      ctx.font = "600 13px system-ui, sans-serif";
      ctx.fillText("Total Expenses", totX, y);
      ctx.textAlign = "right";
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 13px system-ui, sans-serif";
      ctx.fillText(fmt(totalExpenses), W - pad - 12, y);
      y += 22;

      if (cashAdvance > 0) {
        ctx.textAlign = "left";
        ctx.fillStyle = "#64748b";
        ctx.font = "600 13px system-ui, sans-serif";
        ctx.fillText("Less: Cash Advance", totX, y);
        ctx.textAlign = "right";
        ctx.fillStyle = "#dc2626";
        ctx.font = "bold 13px system-ui, sans-serif";
        ctx.fillText(`-${fmt(cashAdvance)}`, W - pad - 12, y);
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
      ctx.fillText("NET REIMBURSEMENT", totX, y + 17);
      ctx.textAlign = "right";
      ctx.font = "bold 19px system-ui, sans-serif";
      ctx.fillText(fmt(netReimbursement), W - pad - 12, y + 14);

      // Dual Signatures & QR
      const sigY = H - 175;
      if (sigImg) {
        const r = Math.min(44 / sigImg.height, 140 / sigImg.width);
        ctx.drawImage(sigImg, pad, sigY - sigImg.height * r - 6, sigImg.width * r, sigImg.height * r);
      }
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(pad, sigY);
      ctx.lineTo(pad + 205, sigY);
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 12.5px system-ui, sans-serif";
      ctx.fillText(employeeName || "Employee", pad, sigY + 10);
      ctx.fillStyle = "#64748b";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText("Claimant Signature", pad, sigY + 28);

      const appX = pad + 240;
      ctx.strokeStyle = "#94a3b8";
      ctx.beginPath();
      ctx.moveTo(appX, sigY);
      ctx.lineTo(appX + 205, sigY);
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 12.5px system-ui, sans-serif";
      ctx.fillText(approverName || "Manager Approval", appX, sigY + 10, 205);
      ctx.fillStyle = "#64748b";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText("Approved By / Date", appX, sigY + 28);

      if (qrCanvas) {
        ctx.drawImage(qrCanvas, W - pad - 84, sigY - 36, 84, 84);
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
      employeeName,
      employeeId,
      department,
      approverName,
      reportNo,
      reportPeriod,
      submitDate,
      reimburseMethod,
      items,
      totalExpenses,
      cashAdvance,
      netReimbursement,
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
      if (!cancelled) await drawReport(canvas, 1);
    })();
    return () => {
      cancelled = true;
    };
  }, [drawReport]);

  const handleExportImage = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const off = document.createElement("canvas");
      await drawReport(off, quality);
      const mime =
        imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
      off.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `expense-report-${(reportNo || "claim").toLowerCase()}-${quality}x.${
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
      await drawReport(off, quality);
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.addImage(off.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
      doc.save(`expense-report-${(reportNo || "claim").toLowerCase()}.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const categories = [
    "All",
    "Corporate & HR",
    "Travel & Per Diem",
    "Project & Client",
    "Finance & Audit",
    "Startup & Remote",
    "Minimalist & Clean",
  ];

  const filteredModalTemplates = useMemo(() => {
    return EXPENSE_TEMPLATES.filter((t) => {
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
              Active Expense Template ·{" "}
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
            Choose Template ({EXPENSE_TEMPLATES.length} Designs)
          </button>
        </div>
      </div>

      {/* Main Two-Column Editor + Sticky Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Scrollable Left Editor */}
        <div className="lg:col-span-5 lg:max-h-[750px] lg:overflow-y-auto lg:pr-1.5 space-y-4">
          {/* Header & Company */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h3 className="text-sm font-bold text-text-primary">Report Info & Company</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                placeholder="Report Title"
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
              placeholder="Company Name"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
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

          {/* Employee & Report Metadata */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Claimant & Period</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
                placeholder="Employee Name"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <input
                type="text"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                placeholder="Employee ID"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="Department"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <input
                type="text"
                value={approverName}
                onChange={(e) => setApproverName(e.target.value)}
                placeholder="Manager / Approver"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-medium text-text-secondary">Report #</label>
                  <button
                    type="button"
                    onClick={generateReportNo}
                    className="text-[10px] font-semibold text-[#087CF5] hover:underline cursor-pointer"
                  >
                    Generate
                  </button>
                </div>
                <input
                  type="text"
                  value={reportNo}
                  onChange={(e) => setReportNo(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-text-secondary mb-1">Submit Date</label>
                <input
                  type="date"
                  value={submitDate}
                  onChange={(e) => setSubmitDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <input
                type="text"
                value={reportPeriod}
                onChange={(e) => setReportPeriod(e.target.value)}
                placeholder="Period (e.g. Nov 1 – 30, 2026)"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <input
                type="text"
                value={reimburseMethod}
                onChange={(e) => setReimburseMethod(e.target.value)}
                placeholder="Reimbursement Method"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
            </div>
          </div>

          {/* Expense Line Items */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-text-primary">Itemized Expenses ({items.length})</h3>
              <button
                type="button"
                onClick={() =>
                  setItems((p) => [
                    ...p,
                    { date: submitDate, category: "Travel", description: "Expense Item", receipt: true, amount: 50 },
                  ])
                }
                className="text-xs font-semibold text-[#087CF5] hover:underline cursor-pointer"
              >
                + Add Expense
              </button>
            </div>
            {items.map((it, idx) => (
              <div key={idx} className="p-2 rounded-lg bg-bg-base border border-border-base space-y-1.5">
                <div className="grid grid-cols-12 gap-1.5 items-center">
                  <input
                    type="date"
                    value={it.date}
                    onChange={(e) =>
                      setItems((p) => p.map((x, i) => (i === idx ? { ...x, date: e.target.value } : x)))
                    }
                    className="col-span-5 px-2 py-1 rounded bg-bg-surface border border-border-base text-[11px] text-text-primary"
                  />
                  <input
                    type="text"
                    value={it.category}
                    onChange={(e) =>
                      setItems((p) => p.map((x, i) => (i === idx ? { ...x, category: e.target.value } : x)))
                    }
                    placeholder="Category"
                    className="col-span-4 px-2 py-1 rounded bg-bg-surface border border-border-base text-[11px] text-text-primary"
                  />
                  <input
                    type="number"
                    value={it.amount}
                    onChange={(e) =>
                      setItems((p) => p.map((x, i) => (i === idx ? { ...x, amount: Number(e.target.value) } : x)))
                    }
                    className="col-span-2 px-2 py-1 rounded bg-bg-surface border border-border-base text-[11px] text-right text-text-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setItems((p) => p.filter((_, i) => i !== idx))}
                    className="col-span-1 text-xs text-danger font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={it.description}
                    onChange={(e) =>
                      setItems((p) => p.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)))
                    }
                    placeholder="Description"
                    className="flex-1 px-2 py-1 rounded bg-bg-surface border border-border-base text-xs text-text-primary"
                  />
                  <label className="flex items-center gap-1 text-[11px] text-text-secondary cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={it.receipt}
                      onChange={(e) =>
                        setItems((p) => p.map((x, i) => (i === idx ? { ...x, receipt: e.target.checked } : x)))
                      }
                      className="accent-[#087CF5]"
                    />
                    Receipt
                  </label>
                </div>
              </div>
            ))}
            <div className="pt-1">
              <label className="block text-[11px] text-text-secondary mb-1">Cash Advance Deducted ({currency})</label>
              <input
                type="number"
                value={cashAdvance}
                onChange={(e) => setCashAdvance(Number(e.target.value))}
                className="w-full px-3 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
            </div>
          </div>

          {/* Signature & Notes */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Signature, QR & Notes</h3>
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
              placeholder="Footer Notes"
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
                Live Expense Report Preview (A4 Portrait)
              </span>
              <span className="text-sm font-extrabold text-[#087CF5]">
                Net Reimbursement: {fmt(netReimbursement)}
              </span>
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
                    Choose Expense Report Template ({EXPENSE_TEMPLATES.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Corporate HR, Travel & Per Diem, Client Billable, Audit, Startup, and Minimalist sheets.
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
                      <ExpenseMiniPreview tpl={tpl} />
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
