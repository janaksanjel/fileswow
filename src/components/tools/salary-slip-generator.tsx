"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

type PayslipLayout =
  | "navy-header"
  | "left-stripe"
  | "double-border"
  | "minimal-swiss"
  | "split-banner"
  | "executive-gold";

type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;

interface LineItem {
  label: string;
  amount: number;
}

interface PayslipTemplate {
  id: string;
  name: string;
  category:
    | "Corporate & HR"
    | "Tech & Startup"
    | "Finance & Banking"
    | "Retail & Hospitality"
    | "Executive & Gold"
    | "Minimalist & Clean";
  bg: string;
  primary: string;
  accent: string;
  tint: string;
  layout: PayslipLayout;
  defaultDesignation: string;
  defaultDepartment: string;
}

const PAYSLIP_TEMPLATES: PayslipTemplate[] = [
  // Corporate & HR (4)
  { id: "corp-navy", name: "Corporate Navy Standard", category: "Corporate & HR", bg: "#ffffff", primary: "#101A30", accent: "#087CF5", tint: "#f1f5f9", layout: "navy-header", defaultDesignation: "Operations Manager", defaultDepartment: "Operations" },
  { id: "corp-royal", name: "Enterprise Royal Blue", category: "Corporate & HR", bg: "#ffffff", primary: "#1e3a8a", accent: "#3b82f6", tint: "#eff6ff", layout: "split-banner", defaultDesignation: "HR Business Partner", defaultDepartment: "Human Resources" },
  { id: "corp-slate", name: "Slate HR Official", category: "Corporate & HR", bg: "#ffffff", primary: "#334155", accent: "#0284c7", tint: "#f8fafc", layout: "double-border", defaultDesignation: "Compliance Officer", defaultDepartment: "Legal & HR" },
  { id: "corp-emerald", name: "Enterprise Emerald", category: "Corporate & HR", bg: "#ffffff", primary: "#064e3b", accent: "#10b981", tint: "#ecfdf5", layout: "left-stripe", defaultDesignation: "Program Lead", defaultDepartment: "Delivery" },

  // Tech & Startup (4)
  { id: "tech-blue", name: "Tech Startup Electric", category: "Tech & Startup", bg: "#ffffff", primary: "#087CF5", accent: "#713BFA", tint: "#f0f7ff", layout: "left-stripe", defaultDesignation: "Senior Software Engineer", defaultDepartment: "Engineering" },
  { id: "tech-indigo", name: "SaaS Indigo Pro", category: "Tech & Startup", bg: "#ffffff", primary: "#4f46e5", accent: "#06b6d4", tint: "#eef2ff", layout: "split-banner", defaultDesignation: "Full-Stack Developer", defaultDepartment: "Product Engineering" },
  { id: "tech-violet", name: "Product Lab Violet", category: "Tech & Startup", bg: "#ffffff", primary: "#6d28d9", accent: "#20B7FF", tint: "#f5f3ff", layout: "navy-header", defaultDesignation: "Senior Product Designer", defaultDepartment: "Product & Design" },
  { id: "tech-cyan", name: "Cloud DevOps Cyan", category: "Tech & Startup", bg: "#ffffff", primary: "#0f172a", accent: "#06b6d4", tint: "#ecfeff", layout: "left-stripe", defaultDesignation: "DevOps Architect", defaultDepartment: "Cloud Infrastructure" },

  // Finance & Banking (4)
  { id: "fin-bank", name: "Private Bank Forest", category: "Finance & Banking", bg: "#ffffff", primary: "#064e3b", accent: "#c59b27", tint: "#f0fdf4", layout: "double-border", defaultDesignation: "Chartered Accountant", defaultDepartment: "Finance & Audit" },
  { id: "fin-cobalt", name: "Wealth Cobalt", category: "Finance & Banking", bg: "#ffffff", primary: "#1e40af", accent: "#ca8a04", tint: "#eff6ff", layout: "navy-header", defaultDesignation: "Financial Analyst", defaultDepartment: "Corporate Finance" },
  { id: "fin-burgundy", name: "Advisory Burgundy", category: "Finance & Banking", bg: "#fffdf9", primary: "#7f1d1d", accent: "#b45309", tint: "#fef2f2", layout: "double-border", defaultDesignation: "Tax Consultant", defaultDepartment: "Tax & Advisory" },
  { id: "fin-teal", name: "Fintech Ledger Teal", category: "Finance & Banking", bg: "#ffffff", primary: "#0f766e", accent: "#14b8a6", tint: "#f0fdfa", layout: "split-banner", defaultDesignation: "Payroll Specialist", defaultDepartment: "Accounts" },

  // Retail & Hospitality (4)
  { id: "ret-amber", name: "Hospitality Warm Amber", category: "Retail & Hospitality", bg: "#fffcf7", primary: "#9a3412", accent: "#f59e0b", tint: "#fff7ed", layout: "split-banner", defaultDesignation: "Store Manager", defaultDepartment: "Retail Operations" },
  { id: "ret-coral", name: "Studio & Agency Coral", category: "Retail & Hospitality", bg: "#ffffff", primary: "#be123c", accent: "#fb7185", tint: "#fff1f2", layout: "left-stripe", defaultDesignation: "Creative Producer", defaultDepartment: "Brand Studio" },
  { id: "ret-forest", name: "Logistics & Supply Green", category: "Retail & Hospitality", bg: "#ffffff", primary: "#15803d", accent: "#84cc16", tint: "#f7fee7", layout: "navy-header", defaultDesignation: "Logistics Supervisor", defaultDepartment: "Supply Chain" },
  { id: "ret-sky", name: "Clinic & Healthcare Sky", category: "Retail & Hospitality", bg: "#ffffff", primary: "#0369a1", accent: "#0d9488", tint: "#f0f9ff", layout: "double-border", defaultDesignation: "Medical Coordinator", defaultDepartment: "Clinical Services" },

  // Executive & Gold (4)
  { id: "exec-gold", name: "Executive Navy & Gold", category: "Executive & Gold", bg: "#ffffff", primary: "#0f172a", accent: "#c59b27", tint: "#fefce8", layout: "executive-gold", defaultDesignation: "Vice President", defaultDepartment: "Executive Leadership" },
  { id: "exec-ivory", name: "Ivory & Bronze Prestige", category: "Executive & Gold", bg: "#fcfaf3", primary: "#78350f", accent: "#d4af37", tint: "#fef9c3", layout: "executive-gold", defaultDesignation: "Managing Director", defaultDepartment: "Board & Strategy" },
  { id: "exec-obsidian", name: "Charcoal & Gold Foil", category: "Executive & Gold", bg: "#ffffff", primary: "#18181b", accent: "#d4af37", tint: "#fafafa", layout: "executive-gold", defaultDesignation: "Chief Operating Officer", defaultDepartment: "Management" },
  { id: "exec-imperial", name: "Imperial Burgundy Gold", category: "Executive & Gold", bg: "#ffffff", primary: "#4c0519", accent: "#ca8a04", tint: "#fff1f2", layout: "double-border", defaultDesignation: "General Counsel", defaultDepartment: "Legal Affairs" },

  // Minimalist & Clean (4)
  { id: "min-swiss", name: "Swiss Clean White", category: "Minimalist & Clean", bg: "#ffffff", primary: "#0f172a", accent: "#087CF5", tint: "#f8fafc", layout: "minimal-swiss", defaultDesignation: "Product Specialist", defaultDepartment: "Product" },
  { id: "min-mono", name: "Monochrome Ink", category: "Minimalist & Clean", bg: "#ffffff", primary: "#18181b", accent: "#52525b", tint: "#f4f4f5", layout: "minimal-swiss", defaultDesignation: "Senior Consultant", defaultDepartment: "Advisory" },
  { id: "min-ice", name: "Nordic Ice Clean", category: "Minimalist & Clean", bg: "#f8fbff", primary: "#1e3a8a", accent: "#38bdf8", tint: "#eff6ff", layout: "minimal-swiss", defaultDesignation: "UX Researcher", defaultDepartment: "Design" },
  { id: "min-sage", name: "Botanical Sage Clean", category: "Minimalist & Clean", bg: "#f9fbf8", primary: "#365314", accent: "#65a30d", tint: "#f4f7f2", layout: "left-stripe", defaultDesignation: "Operations Analyst", defaultDepartment: "Operations" },
];

const DRAFT_KEY = "fileswow-salary-slip-draft-v1";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function PayslipMiniPreview({ tpl }: { tpl: PayslipTemplate }) {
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
      {(tpl.layout === "navy-header" || tpl.layout === "split-banner" || tpl.layout === "executive-gold") && (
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
        <div className="h-5 rounded-xs p-1 flex flex-col justify-between" style={{ backgroundColor: tpl.tint }}>
          <div className="w-16 h-1 rounded-full bg-slate-400/60" />
          <div className="w-12 h-1 rounded-full bg-slate-400/40" />
        </div>

        <div className="grid grid-cols-2 gap-1">
          <div className="space-y-1 border border-slate-200 rounded-xs p-1">
            <div className="w-full h-1.5 rounded-xs" style={{ backgroundColor: tpl.primary }} />
            <div className="w-4/5 h-1 rounded-full bg-slate-300" />
            <div className="w-3/5 h-1 rounded-full bg-slate-300" />
          </div>
          <div className="space-y-1 border border-slate-200 rounded-xs p-1">
            <div className="w-full h-1.5 rounded-xs" style={{ backgroundColor: tpl.accent }} />
            <div className="w-4/5 h-1 rounded-full bg-slate-300" />
            <div className="w-3/5 h-1 rounded-full bg-slate-300" />
          </div>
        </div>
      </div>

      <div
        className={`rounded-xs p-1.5 flex items-center justify-between ${tpl.layout === "left-stripe" ? "ml-2" : ""}`}
        style={{ backgroundColor: tpl.primary }}
      >
        <span className="w-10 h-1.5 rounded-full bg-white/80" />
        <span className="w-6 h-2 rounded-full" style={{ backgroundColor: tpl.accent }} />
      </div>
    </div>
  );
}

export default function SalarySlipGeneratorTool({ onProcessing, onError }: ToolUIProps) {
  const [templateId, setTemplateId] = useState<string>(PAYSLIP_TEMPLATES[0].id);

  const [companyName, setCompanyName] = useState("Acme Technologies Pvt. Ltd.");
  const [companyAddress, setCompanyAddress] = useState("Suite 400, Enterprise Tower, Business District");
  const [payPeriod, setPayPeriod] = useState("November 2026");
  const [payDate, setPayDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [currency, setCurrency] = useState("$");

  const [employeeName, setEmployeeName] = useState("Alex Morgan");
  const [employeeId, setEmployeeId] = useState("EMP-1042");
  const [designation, setDesignation] = useState("Senior Product Designer");
  const [department, setDepartment] = useState("Product & Design");
  const [bankAccount, setBankAccount] = useState("XXXX-XXXX-4821");
  const [taxId, setTaxId] = useState("ABCDE1234F");
  const [paidDays, setPaidDays] = useState("30");
  const [lopDays, setLopDays] = useState("0");

  const [earnings, setEarnings] = useState<LineItem[]>([
    { label: "Basic Salary", amount: 4500 },
    { label: "House Rent Allowance (HRA)", amount: 1500 },
    { label: "Conveyance Allowance", amount: 300 },
    { label: "Special / Performance Bonus", amount: 700 },
  ]);

  const [deductions, setDeductions] = useState<LineItem[]>([
    { label: "Provident Fund (PF)", amount: 450 },
    { label: "Professional Tax", amount: 50 },
    { label: "Income Tax (TDS)", amount: 620 },
  ]);

  const [signatoryName, setSignatoryName] = useState("Sarah Jenkins");
  const [signatoryTitle, setSignatoryTitle] = useState("VP, People & Payroll");
  const [footerNote, setFooterNote] = useState(
    "This is a computer-generated salary slip. For payroll queries, contact hr@acmetech.com."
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
    () => PAYSLIP_TEMPLATES.find((t) => t.id === templateId) || PAYSLIP_TEMPLATES[0],
    [templateId]
  );

  // Hydrate draft from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p.templateId) setTemplateId(p.templateId);
        if (typeof p.companyName === "string") setCompanyName(p.companyName);
        if (typeof p.companyAddress === "string") setCompanyAddress(p.companyAddress);
        if (typeof p.payPeriod === "string") setPayPeriod(p.payPeriod);
        if (typeof p.payDate === "string") setPayDate(p.payDate);
        if (typeof p.currency === "string") setCurrency(p.currency);
        if (typeof p.employeeName === "string") setEmployeeName(p.employeeName);
        if (typeof p.employeeId === "string") setEmployeeId(p.employeeId);
        if (typeof p.designation === "string") setDesignation(p.designation);
        if (typeof p.department === "string") setDepartment(p.department);
        if (typeof p.bankAccount === "string") setBankAccount(p.bankAccount);
        if (typeof p.taxId === "string") setTaxId(p.taxId);
        if (typeof p.paidDays === "string") setPaidDays(p.paidDays);
        if (typeof p.lopDays === "string") setLopDays(p.lopDays);
        if (Array.isArray(p.earnings)) setEarnings(p.earnings);
        if (Array.isArray(p.deductions)) setDeductions(p.deductions);
        if (typeof p.signatoryName === "string") setSignatoryName(p.signatoryName);
        if (typeof p.signatoryTitle === "string") setSignatoryTitle(p.signatoryTitle);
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

  // Auto-save to localStorage
  useEffect(() => {
    if (!hydratedRef.current) return;
    const timer = setTimeout(() => {
      try {
        window.localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({
            templateId,
            companyName,
            companyAddress,
            payPeriod,
            payDate,
            currency,
            employeeName,
            employeeId,
            designation,
            department,
            bankAccount,
            taxId,
            paidDays,
            lopDays,
            earnings,
            deductions,
            signatoryName,
            signatoryTitle,
            footerNote,
            showQr,
            logoSrc,
            sigSrc,
          })
        );
        setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      } catch {
        // ignore quota errors
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [
    templateId,
    companyName,
    companyAddress,
    payPeriod,
    payDate,
    currency,
    employeeName,
    employeeId,
    designation,
    department,
    bankAccount,
    taxId,
    paidDays,
    lopDays,
    earnings,
    deductions,
    signatoryName,
    signatoryTitle,
    footerNote,
    showQr,
    logoSrc,
    sigSrc,
  ]);

  const grossPay = useMemo(
    () => earnings.reduce((acc, e) => acc + (Number(e.amount) || 0), 0),
    [earnings]
  );
  const totalDeductions = useMemo(
    () => deductions.reduce((acc, d) => acc + (Number(d.amount) || 0), 0),
    [deductions]
  );
  const netPay = grossPay - totalDeductions;

  const fmt = useCallback(
    (val: number) =>
      `${currency}${val.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
    [currency]
  );

  const applyTemplate = (tpl: PayslipTemplate) => {
    setTemplateId(tpl.id);
    setDesignation(tpl.defaultDesignation);
    setDepartment(tpl.defaultDepartment);
    setShowTemplateModal(false);
  };

  const handleReset = () => {
    setTemplateId(PAYSLIP_TEMPLATES[0].id);
    setCompanyName("Acme Technologies Pvt. Ltd.");
    setCompanyAddress("Suite 400, Enterprise Tower, Business District");
    setPayPeriod("November 2026");
    setPayDate(new Date().toISOString().slice(0, 10));
    setCurrency("$");
    setEmployeeName("Alex Morgan");
    setEmployeeId("EMP-1042");
    setDesignation("Senior Product Designer");
    setDepartment("Product & Design");
    setBankAccount("XXXX-XXXX-4821");
    setTaxId("ABCDE1234F");
    setPaidDays("30");
    setLopDays("0");
    setEarnings([
      { label: "Basic Salary", amount: 4500 },
      { label: "House Rent Allowance (HRA)", amount: 1500 },
      { label: "Conveyance Allowance", amount: 300 },
      { label: "Special / Performance Bonus", amount: 700 },
    ]);
    setDeductions([
      { label: "Provident Fund (PF)", amount: 450 },
      { label: "Professional Tax", amount: 50 },
      { label: "Income Tax (TDS)", amount: 620 },
    ]);
    setSignatoryName("Sarah Jenkins");
    setSignatoryTitle("VP, People & Payroll");
    setFooterNote("This is a computer-generated salary slip. For payroll queries, contact hr@acmetech.com.");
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

  const handleImageUpload = (file: File | null, setter: (v: string | null) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const drawPayslip = useCallback(
    async (canvas: HTMLCanvasElement, scale: number) => {
      const tpl = activeTemplate;
      const W = 794;
      const H = 1123; // Exact A4 portrait proportions
      canvas.width = W * scale;
      canvas.height = H * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.scale(scale, scale);

      // Background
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
            `PAYSLIP|${employeeId}|${employeeName}|${payPeriod}|NET:${fmt(netPay)}`,
            {
              width: 90,
              margin: 1,
              color: { dark: "#0f172a", light: "#ffffff" },
            }
          );
        } catch {
          qrCanvas = null;
        }
      }

      const pad = tpl.layout === "left-stripe" ? 56 : 48;

      // Layout Decorations & Header
      if (tpl.layout === "left-stripe") {
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, tpl.primary);
        grad.addColorStop(1, tpl.accent);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 20, H);

        // Light header
        ctx.fillStyle = tpl.tint;
        ctx.fillRect(20, 0, W - 20, 120);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(20, 120, W - 20, 3);
      } else if (tpl.layout === "double-border") {
        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(20, 20, W - 40, H - 40);
        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 1;
        ctx.strokeRect(27, 27, W - 54, H - 54);

        ctx.fillStyle = tpl.primary;
        ctx.fillRect(27, 27, W - 54, 102);
      } else if (tpl.layout === "minimal-swiss") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(pad, 114, W - pad * 2, 2.5);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(pad, 118, 120, 2.5);
      } else if (tpl.layout === "split-banner") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 118);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 118, W, 6);
      } else if (tpl.layout === "executive-gold") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 122);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 122, W, 5);
        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(24, 140, W - 48, H - 166);
      } else {
        // navy-header
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 116);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 116, W, 5);
      }

      const darkHeader =
        tpl.layout !== "left-stripe" && tpl.layout !== "minimal-swiss";

      // Header Text & Optional Logo
      let textStartX = pad;
      if (logoImg) {
        const maxH = 54;
        const ratio = Math.min(maxH / logoImg.height, 96 / logoImg.width);
        const lw = logoImg.width * ratio;
        const lh = logoImg.height * ratio;
        ctx.drawImage(logoImg, pad, 34, lw, lh);
        textStartX = pad + lw + 16;
      }

      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = darkHeader ? "#ffffff" : tpl.primary;
      ctx.font = "bold 22px system-ui, sans-serif";
      ctx.fillText(companyName || "Company Name", textStartX, 34, W - textStartX - 240);

      ctx.fillStyle = darkHeader ? "rgba(255,255,255,0.78)" : "#64748b";
      ctx.font = "500 12px system-ui, sans-serif";
      ctx.fillText(companyAddress || "Company Address", textStartX, 66, W - textStartX - 240);

      // Right Header Badge
      ctx.textAlign = "right";
      ctx.fillStyle = darkHeader ? tpl.accent : tpl.accent;
      ctx.font = "bold 12px monospace";
      ctx.fillText("SALARY SLIP / PAYSLIP", W - pad, 34);
      ctx.fillStyle = darkHeader ? "#ffffff" : tpl.primary;
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillText(payPeriod || "Pay Period", W - pad, 56);
      ctx.fillStyle = darkHeader ? "rgba(255,255,255,0.75)" : "#64748b";
      ctx.font = "500 11.5px system-ui, sans-serif";
      ctx.fillText(`Pay Date: ${payDate}`, W - pad, 82);

      // Employee Info Grid
      let y = 152;
      ctx.fillStyle = tpl.tint;
      ctx.fillRect(pad, y, W - pad * 2, 138);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(pad, y, W - pad * 2, 138);

      const col1 = pad + 18;
      const col2 = W / 2 + 12;
      const infoRows: [string, string, number, number][] = [
        ["Employee Name", employeeName, col1, y + 16],
        ["Employee ID", employeeId, col2, y + 16],
        ["Designation", designation, col1, y + 46],
        ["Department", department, col2, y + 46],
        ["Bank Account", bankAccount, col1, y + 76],
        ["Tax / PAN ID", taxId, col2, y + 76],
        ["Paid Days", paidDays, col1, y + 106],
        ["LOP Days", lopDays, col2, y + 106],
      ];

      ctx.textAlign = "left";
      for (const [k, v, rx, ry] of infoRows) {
        ctx.fillStyle = "#64748b";
        ctx.font = "600 12px system-ui, sans-serif";
        ctx.fillText(`${k}:`, rx, ry);
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 12.5px system-ui, sans-serif";
        ctx.fillText(v || "-", rx + 112, ry, 200);
      }

      // Earnings & Deductions Side-by-Side Tables
      y += 162;
      const tableGap = 18;
      const tableW = (W - pad * 2 - tableGap) / 2;
      const rowH = 34;
      const maxRows = Math.max(earnings.length, deductions.length, 4);
      const tableH = 38 + maxRows * rowH + 38;

      const drawSideTable = (
        tx: number,
        title: string,
        items: LineItem[],
        totalLabel: string,
        totalVal: number,
        headerBg: string,
        totalColor: string
      ) => {
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(tx, y, tableW, tableH);

        // Header
        ctx.fillStyle = headerBg;
        ctx.fillRect(tx, y, tableW, 38);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(title, tx + 14, y + 12);
        ctx.textAlign = "right";
        ctx.fillText("AMOUNT", tx + tableW - 14, y + 12);

        // Rows
        for (let i = 0; i < maxRows; i++) {
          const ry = y + 38 + i * rowH;
          if (i % 2 === 1) {
            ctx.fillStyle = "#f8fafc";
            ctx.fillRect(tx + 1, ry, tableW - 2, rowH);
          }
          const item = items[i];
          if (item) {
            ctx.fillStyle = "#1e293b";
            ctx.font = "500 12.5px system-ui, sans-serif";
            ctx.textAlign = "left";
            ctx.fillText(item.label || "-", tx + 14, ry + 10, tableW - 110);
            ctx.font = "600 12.5px system-ui, sans-serif";
            ctx.textAlign = "right";
            ctx.fillText(fmt(Number(item.amount) || 0), tx + tableW - 14, ry + 10);
          }
          ctx.strokeStyle = "#e2e8f0";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(tx, ry + rowH);
          ctx.lineTo(tx + tableW, ry + rowH);
          ctx.stroke();
        }

        // Total Row
        const totY = y + 38 + maxRows * rowH;
        ctx.fillStyle = tpl.tint;
        ctx.fillRect(tx + 1, totY, tableW - 2, 37);
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 13px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(totalLabel, tx + 14, totY + 11);
        ctx.fillStyle = totalColor;
        ctx.textAlign = "right";
        ctx.fillText(fmt(totalVal), tx + tableW - 14, totY + 11);
      };

      drawSideTable(pad, "EARNINGS", earnings, "Gross Earnings", grossPay, tpl.primary, "#059669");
      drawSideTable(
        pad + tableW + tableGap,
        "DEDUCTIONS",
        deductions,
        "Total Deductions",
        totalDeductions,
        tpl.layout === "minimal-swiss" ? "#475569" : tpl.accent,
        "#dc2626"
      );

      // Summary Strip + Net Pay Box
      const netY = y + tableH + 26;
      ctx.fillStyle = tpl.primary;
      ctx.fillRect(pad, netY, W - pad * 2, 76);
      ctx.fillStyle = tpl.accent;
      ctx.fillRect(pad, netY, 8, 76);

      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(255,255,255,0.78)";
      ctx.font = "bold 11.5px system-ui, sans-serif";
      ctx.fillText("NET SALARY PAYABLE", pad + 24, netY + 16);
      ctx.fillStyle = "#ffffff";
      ctx.font = "500 12px system-ui, sans-serif";
      ctx.fillText(
        `Gross (${fmt(grossPay)}) − Deductions (${fmt(totalDeductions)})`,
        pad + 24,
        netY + 42
      );

      ctx.textAlign = "right";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 28px system-ui, sans-serif";
      ctx.fillText(fmt(netPay), W - pad - 20, netY + 23);

      // Signature & Verification Footer
      const sigY = H - 180;
      if (sigImg) {
        const maxSH = 44;
        const sr = Math.min(maxSH / sigImg.height, 140 / sigImg.width);
        ctx.drawImage(sigImg, pad, sigY - sigImg.height * sr - 6, sigImg.width * sr, sigImg.height * sr);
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
      ctx.fillText(signatoryName || "Authorized Signatory", pad, sigY + 8);
      ctx.fillStyle = "#64748b";
      ctx.font = "500 11.5px system-ui, sans-serif";
      ctx.fillText(signatoryTitle || "Payroll Department", pad, sigY + 26);

      if (qrCanvas) {
        ctx.drawImage(qrCanvas, W - pad - 82, sigY - 36, 82, 82);
        ctx.textAlign = "center";
        ctx.fillStyle = "#64748b";
        ctx.font = "600 9px system-ui, sans-serif";
        ctx.fillText("PAYSLIP QR", W - pad - 41, sigY + 50);
      }

      // Disclaimer Footer
      ctx.textAlign = "center";
      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(
        footerNote || "This is a computer-generated salary slip and does not require a physical signature.",
        W / 2,
        H - 54,
        W - pad * 2
      );

      ctx.restore();
    },
    [
      activeTemplate,
      companyName,
      companyAddress,
      payPeriod,
      payDate,
      employeeName,
      employeeId,
      designation,
      department,
      bankAccount,
      taxId,
      paidDays,
      lopDays,
      earnings,
      deductions,
      grossPay,
      totalDeductions,
      netPay,
      signatoryName,
      signatoryTitle,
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
      if (!cancelled) await drawPayslip(canvas, 1);
    })();
    return () => {
      cancelled = true;
    };
  }, [drawPayslip]);

  const handleExportPdf = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const { jsPDF } = await import("jspdf");
      const off = document.createElement("canvas");
      await drawPayslip(off, quality);
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.addImage(off.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
      doc.save(`salary-slip-${(employeeId || "payslip").toLowerCase()}-${quality}x.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to generate PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const handleExportImage = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const off = document.createElement("canvas");
      await drawPayslip(off, quality);
      const mime =
        imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
      off.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `salary-slip-${(employeeId || "payslip").toLowerCase()}-${quality}x.${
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

  const categories = [
    "All",
    "Corporate & HR",
    "Tech & Startup",
    "Finance & Banking",
    "Retail & Hospitality",
    "Executive & Gold",
    "Minimalist & Clean",
  ];

  const filteredModalTemplates = useMemo(() => {
    return PAYSLIP_TEMPLATES.filter((t) => {
      const matchCat = modalCategory === "All" || t.category === modalCategory;
      const q = modalSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.defaultDesignation.toLowerCase().includes(q);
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
              Active Payslip Template ·{" "}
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
            Choose Template ({PAYSLIP_TEMPLATES.length} Designs)
          </button>
        </div>
      </div>

      {/* Main Two-Column Editor + Sticky Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Scrollable Left Editor */}
        <div className="lg:col-span-5 lg:max-h-[760px] lg:overflow-y-auto lg:pr-1.5 space-y-4">
          {/* Employer & Period */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h3 className="text-sm font-bold text-text-primary">Company & Pay Period</h3>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Company Name"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <input
              type="text"
              value={companyAddress}
              onChange={(e) => setCompanyAddress(e.target.value)}
              placeholder="Company Address"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-[11px] font-medium text-text-secondary mb-1">Pay Period</label>
                <input
                  type="text"
                  value={payPeriod}
                  onChange={(e) => setPayPeriod(e.target.value)}
                  placeholder="November 2026"
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-text-secondary mb-1">Currency</label>
                <input
                  type="text"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  placeholder="$ / € / NPR "
                  className="w-full px-2.5 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 items-end">
              <div>
                <label className="block text-[11px] font-medium text-text-secondary mb-1">Pay Date</label>
                <input
                  type="date"
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-text-secondary mb-1">Company Logo</label>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e.target.files?.[0] || null, setLogoSrc)}
                    className="w-full text-[11px] text-text-secondary file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-[#087CF5]/10 file:text-[#087CF5] cursor-pointer"
                  />
                  {logoSrc && (
                    <button
                      type="button"
                      onClick={() => setLogoSrc(null)}
                      className="text-[11px] text-danger font-semibold cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Employee Info */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Employee Details</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
                placeholder="Employee Name"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <input
                type="text"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                placeholder="Employee ID"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="Designation"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="Department"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <input
                type="text"
                value={bankAccount}
                onChange={(e) => setBankAccount(e.target.value)}
                placeholder="Bank Account"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <input
                type="text"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                placeholder="Tax / PAN / SSN"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <div>
                <label className="block text-[11px] text-text-secondary mb-1">Paid Days</label>
                <input
                  type="text"
                  value={paidDays}
                  onChange={(e) => setPaidDays(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-text-secondary mb-1">LOP Days</label>
                <input
                  type="text"
                  value={lopDays}
                  onChange={(e) => setLopDays(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
            </div>
          </div>

          {/* Earnings */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-text-primary">Earnings ({fmt(grossPay)})</h3>
              <button
                type="button"
                onClick={() => setEarnings((p) => [...p, { label: "Allowance", amount: 0 }])}
                className="text-xs font-semibold text-[#087CF5] hover:underline cursor-pointer"
              >
                + Add Earning
              </button>
            </div>
            {earnings.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) =>
                    setEarnings((p) => p.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))
                  }
                  className="col-span-7 px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
                <input
                  type="number"
                  value={item.amount}
                  onChange={(e) =>
                    setEarnings((p) =>
                      p.map((x, i) => (i === idx ? { ...x, amount: Number(e.target.value) } : x))
                    )
                  }
                  className="col-span-4 px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary text-right focus:outline-hidden focus:border-[#087CF5]"
                />
                <button
                  type="button"
                  onClick={() => setEarnings((p) => p.filter((_, i) => i !== idx))}
                  className="col-span-1 text-xs text-danger font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* Deductions */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-text-primary">Deductions ({fmt(totalDeductions)})</h3>
              <button
                type="button"
                onClick={() => setDeductions((p) => [...p, { label: "Deduction", amount: 0 }])}
                className="text-xs font-semibold text-[#087CF5] hover:underline cursor-pointer"
              >
                + Add Deduction
              </button>
            </div>
            {deductions.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) =>
                    setDeductions((p) => p.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))
                  }
                  className="col-span-7 px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
                <input
                  type="number"
                  value={item.amount}
                  onChange={(e) =>
                    setDeductions((p) =>
                      p.map((x, i) => (i === idx ? { ...x, amount: Number(e.target.value) } : x))
                    )
                  }
                  className="col-span-4 px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary text-right focus:outline-hidden focus:border-[#087CF5]"
                />
                <button
                  type="button"
                  onClick={() => setDeductions((p) => p.filter((_, i) => i !== idx))}
                  className="col-span-1 text-xs text-danger font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* Signature & Footer */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h3 className="text-sm font-bold text-text-primary">Signature, QR & Footer</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={signatoryName}
                onChange={(e) => setSignatoryName(e.target.value)}
                placeholder="Signatory Name"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <input
                type="text"
                value={signatoryTitle}
                onChange={(e) => setSignatoryTitle(e.target.value)}
                placeholder="Signatory Title"
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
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
              value={footerNote}
              onChange={(e) => setFooterNote(e.target.value)}
              placeholder="Footer Disclaimer Note"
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
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-2.5 rounded-lg bg-bg-base border border-border-base">
                <div className="text-[11px] text-text-tertiary font-medium">Gross Pay</div>
                <div className="text-sm font-bold text-success">{fmt(grossPay)}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-bg-base border border-border-base">
                <div className="text-[11px] text-text-tertiary font-medium">Deductions</div>
                <div className="text-sm font-bold text-danger">{fmt(totalDeductions)}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#087CF5]/10 border border-[#087CF5]/30">
                <div className="text-[11px] text-[#087CF5] font-semibold">Net Pay</div>
                <div className="text-sm font-extrabold text-text-primary">{fmt(netPay)}</div>
              </div>
            </div>

            <div className="w-full bg-bg-base rounded-lg border border-border-base p-3 flex items-center justify-center overflow-hidden">
              <canvas ref={canvasRef} className="max-h-[580px] w-auto rounded shadow-md" />
            </div>

            {/* Export Bar */}
            <div className="pt-2 border-t border-border-base flex flex-wrap items-center justify-between gap-3">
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
                    Choose Payslip Template ({PAYSLIP_TEMPLATES.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Select any corporate, tech, finance, or executive payslip design.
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
                      <PayslipMiniPreview tpl={tpl} />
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
