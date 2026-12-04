"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

type LetterheadLayout =
  | "top-band"
  | "left-bar"
  | "gold-frame"
  | "minimal-line"
  | "diagonal-corner"
  | "split-header"
  | "double-accent";

interface LetterheadTemplate {
  id: string;
  name: string;
  category: "Corporate" | "Tech & Modern" | "Legal & Finance" | "Creative" | "Medical & Edu";
  primary: string;
  accent: string;
  bg: string;
  layout: LetterheadLayout;
}

const LETTERHEAD_TEMPLATES: LetterheadTemplate[] = [
  { id: "corporate-blue", name: "Corporate Blue", category: "Corporate", primary: "#087CF5", accent: "#101A30", bg: "#ffffff", layout: "top-band" },
  { id: "executive-navy", name: "Executive Navy", category: "Corporate", primary: "#101A30", accent: "#38bdf8", bg: "#ffffff", layout: "split-header" },
  { id: "classic-minimal", name: "Classic Minimal", category: "Corporate", primary: "#1e293b", accent: "#64748b", bg: "#ffffff", layout: "minimal-line" },
  { id: "midnight-slate", name: "Midnight Slate", category: "Corporate", primary: "#0f172a", accent: "#0ea5e9", bg: "#ffffff", layout: "double-accent" },
  { id: "cobalt-stripe", name: "Cobalt Stripe", category: "Corporate", primary: "#1d4ed8", accent: "#93c5fd", bg: "#ffffff", layout: "left-bar" },
  { id: "charcoal-mono", name: "Charcoal Mono", category: "Corporate", primary: "#27272a", accent: "#71717a", bg: "#ffffff", layout: "minimal-line" },

  { id: "tech-indigo", name: "Tech Indigo Gradient", category: "Tech & Modern", primary: "#2563eb", accent: "#713BFA", bg: "#ffffff", layout: "left-bar" },
  { id: "cyber-cyan", name: "Cyber Cyan", category: "Tech & Modern", primary: "#0284c7", accent: "#20B7FF", bg: "#ffffff", layout: "diagonal-corner" },
  { id: "emerald-saas", name: "Emerald SaaS", category: "Tech & Modern", primary: "#059669", accent: "#34d399", bg: "#ffffff", layout: "top-band" },
  { id: "violet-studio", name: "Violet Studio", category: "Tech & Modern", primary: "#6d28d9", accent: "#a78bfa", bg: "#ffffff", layout: "split-header" },
  { id: "cloud-sky", name: "Cloud Sky", category: "Tech & Modern", primary: "#0369a1", accent: "#38bdf8", bg: "#f8fbff", layout: "double-accent" },

  { id: "gold-border", name: "Executive Gold Frame", category: "Legal & Finance", primary: "#78350f", accent: "#c59b27", bg: "#fffdf8", layout: "gold-frame" },
  { id: "law-burgundy", name: "Law Firm Burgundy", category: "Legal & Finance", primary: "#7f1d1d", accent: "#b45309", bg: "#ffffff", layout: "double-accent" },
  { id: "private-bank", name: "Private Bank Emerald", category: "Legal & Finance", primary: "#064e3b", accent: "#d4af37", bg: "#fffef9", layout: "gold-frame" },
  { id: "heritage-ivory", name: "Heritage Ivory", category: "Legal & Finance", primary: "#292524", accent: "#a88b4a", bg: "#fcfaf5", layout: "minimal-line" },
  { id: "audit-steel", name: "Audit & Advisory", category: "Legal & Finance", primary: "#1e3a8a", accent: "#94a3b8", bg: "#ffffff", layout: "top-band" },

  { id: "creative-coral", name: "Creative Coral", category: "Creative", primary: "#e11d48", accent: "#fb7185", bg: "#ffffff", layout: "diagonal-corner" },
  { id: "sunset-amber", name: "Sunset Amber", category: "Creative", primary: "#ea580c", accent: "#f59e0b", bg: "#ffffff", layout: "left-bar" },
  { id: "architect-grid", name: "Architectural Minimal", category: "Creative", primary: "#18181b", accent: "#087CF5", bg: "#ffffff", layout: "diagonal-corner" },
  { id: "magenta-agency", name: "Magenta Agency", category: "Creative", primary: "#be185d", accent: "#713BFA", bg: "#ffffff", layout: "split-header" },

  { id: "medical-teal", name: "Medical & Clinic Teal", category: "Medical & Edu", primary: "#0d9488", accent: "#2dd4bf", bg: "#ffffff", layout: "top-band" },
  { id: "hospital-blue", name: "Healthcare Blue", category: "Medical & Edu", primary: "#0284c7", accent: "#0f766e", bg: "#ffffff", layout: "double-accent" },
  { id: "university-crest", name: "University & Academy", category: "Medical & Edu", primary: "#1e3a8a", accent: "#d97706", bg: "#fffdf7", layout: "gold-frame" },
  { id: "eco-green", name: "Eco Green Org", category: "Medical & Edu", primary: "#15803d", accent: "#84cc16", bg: "#ffffff", layout: "left-bar" },
];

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
  const out: string[] = [];
  for (const p of paras) {
    if (!p.trim()) {
      out.push("");
      continue;
    }
    const words = p.split(/\s+/);
    let line = "";
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxW && line) {
        out.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) out.push(line);
  }
  return out;
}

function LetterheadMiniPreview({ tpl }: { tpl: LetterheadTemplate }) {
  return (
    <div
      className="relative w-[108px] h-[152px] mx-auto rounded-md border border-black/15 shadow-xs overflow-hidden p-2.5 flex flex-col justify-between select-none"
      style={{ backgroundColor: tpl.bg }}
    >
      {tpl.layout === "left-bar" && (
        <div
          className="absolute inset-y-0 left-0 w-2"
          style={{ background: `linear-gradient(180deg, ${tpl.primary}, ${tpl.accent})` }}
        />
      )}
      {tpl.layout === "top-band" && (
        <div className="absolute top-0 inset-x-0 h-2.5" style={{ backgroundColor: tpl.primary }} />
      )}
      {tpl.layout === "split-header" && (
        <div className="absolute top-0 inset-x-0 h-7" style={{ backgroundColor: tpl.primary }} />
      )}
      {tpl.layout === "gold-frame" && (
        <div
          className="absolute inset-1.5 border-2 pointer-events-none"
          style={{ borderColor: tpl.accent }}
        />
      )}
      {tpl.layout === "diagonal-corner" && (
        <div
          className="absolute top-0 right-0 w-10 h-10"
          style={{
            background: `linear-gradient(135deg, ${tpl.primary}, ${tpl.accent})`,
            clipPath: "polygon(0 0, 100% 0, 100% 100%)",
          }}
        />
      )}
      {tpl.layout === "double-accent" && (
        <>
          <div className="absolute top-0 inset-x-0 h-1.5" style={{ backgroundColor: tpl.primary }} />
          <div className="absolute top-2 inset-x-0 h-0.5" style={{ backgroundColor: tpl.accent }} />
        </>
      )}

      {/* Mini Header */}
      <div className={`relative z-10 flex items-center gap-1.5 pt-2 ${tpl.layout === "left-bar" ? "pl-1.5" : ""}`}>
        <div
          className="w-4 h-4 rounded-xs shrink-0"
          style={{ backgroundColor: tpl.layout === "split-header" ? "#ffffff" : tpl.primary }}
        />
        <div className="space-y-1 flex-1">
          <div
            className="h-1.5 w-12 rounded-full"
            style={{ backgroundColor: tpl.layout === "split-header" ? "#ffffff" : tpl.primary }}
          />
          <div className="h-1 w-8 rounded-full opacity-50" style={{ backgroundColor: tpl.accent }} />
        </div>
      </div>

      {/* Mini body lines */}
      <div className={`relative z-10 space-y-1.5 ${tpl.layout === "left-bar" ? "pl-1.5" : ""}`}>
        <div className="h-1 w-full rounded-full bg-slate-300" />
        <div className="h-1 w-5/6 rounded-full bg-slate-300" />
        <div className="h-1 w-full rounded-full bg-slate-300" />
        <div className="h-1 w-2/3 rounded-full bg-slate-300" />
      </div>

      {/* Mini footer */}
      <div className="relative z-10 border-t border-slate-200 pt-1">
        <div className="h-1 w-14 mx-auto rounded-full opacity-70" style={{ backgroundColor: tpl.primary }} />
      </div>
    </div>
  );
}

export default function CompanyLetterheadTool({ onProcessing, onError }: ToolUIProps) {
  const [templateId, setTemplateId] = useState<string>(LETTERHEAD_TEMPLATES[0].id);
  const [catFilter, setCatFilter] = useState<string>("All");
  const [search, setSearch] = useState<string>("");
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const [companyName, setCompanyName] = useState("Acme Technologies Pvt. Ltd.");
  const [tagline, setTagline] = useState("Innovation • Reliability • Excellence");
  const [address, setAddress] = useState("Suite 400, Enterprise Tower, Business District");
  const [phone, setPhone] = useState("+1 (555) 234-8910");
  const [email, setEmail] = useState("hello@acmetech.com");
  const [website, setWebsite] = useState("www.acmetech.com");
  const [regNo, setRegNo] = useState("CIN / Reg: ACME-2026-0091");
  const [showWatermark, setShowWatermark] = useState(true);
  const [includeSampleBody, setIncludeSampleBody] = useState(true);
  const [letterBody, setLetterBody] = useState(
    `Date: December 4, 2026\nRef: ACME/HR/2026/104\n\nTo Whom It May Concern,\n\nThis is a formal business communication issued on the official letterhead of Acme Technologies Pvt. Ltd. You may print this as a blank corporate letterhead or customize this message directly.\n\nSincerely,\nAuthorized Signatory`
  );

  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [exporting, setExporting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeTemplate = useMemo(
    () => LETTERHEAD_TEMPLATES.find((t) => t.id === templateId) || LETTERHEAD_TEMPLATES[0],
    [templateId]
  );

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(LETTERHEAD_TEMPLATES.map((t) => t.category)))],
    []
  );

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LETTERHEAD_TEMPLATES.filter((t) => {
      if (catFilter !== "All" && t.category !== catFilter) return false;
      if (q && !t.name.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [catFilter, search]);

  useEffect(() => {
    if (!logoSrc) {
      setLogoImg(null);
      return;
    }
    loadImage(logoSrc).then(setLogoImg).catch(() => setLogoImg(null));
  }, [logoSrc]);

  const drawLetterhead = useCallback(
    (canvas: HTMLCanvasElement, scale: number) => {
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

      const leftX = tpl.layout === "left-bar" ? 68 : 56;
      const rightX = W - 56;
      let topY = tpl.layout === "gold-frame" ? 56 : 48;
      let onDarkHeader = false;

      if (tpl.layout === "top-band") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 18);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 18, W, 5);
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, H - 14, W, 14);
      } else if (tpl.layout === "split-header") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 128);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 128, W, 5);
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, H - 14, W, 14);
        topY = 34;
        onDarkHeader = true;
      } else if (tpl.layout === "left-bar") {
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, tpl.primary);
        grad.addColorStop(1, tpl.accent);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 18, H);
      } else if (tpl.layout === "gold-frame") {
        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 3;
        ctx.strokeRect(24, 24, W - 48, H - 48);
        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 1;
        ctx.strokeRect(32, 32, W - 64, H - 64);
      } else if (tpl.layout === "diagonal-corner") {
        const grad = ctx.createLinearGradient(W - 220, 0, W, 180);
        grad.addColorStop(0, tpl.primary);
        grad.addColorStop(1, tpl.accent);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(W - 210, 0);
        ctx.lineTo(W, 0);
        ctx.lineTo(W, 170);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, H - 12, W, 12);
      } else if (tpl.layout === "double-accent") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 10);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 14, W, 4);
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, H - 10, W, 10);
      } else {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(leftX, 42, rightX - leftX, 3);
        topY = 58;
      }

      // Logo
      if (logoImg) {
        ctx.drawImage(logoImg, leftX, topY, 62, 62);
      } else {
        ctx.fillStyle = onDarkHeader ? "rgba(255,255,255,0.2)" : tpl.primary;
        ctx.fillRect(leftX, topY, 56, 56);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 28px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText((companyName.trim()[0] || "A").toUpperCase(), leftX + 28, topY + 29);
      }

      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = onDarkHeader ? "#ffffff" : "#0f172a";
      ctx.font = "bold 24px system-ui, sans-serif";
      ctx.fillText(companyName || "Company Name", leftX + 74, topY + 4, rightX - leftX - 240);

      ctx.fillStyle = onDarkHeader ? "rgba(255,255,255,0.8)" : tpl.primary;
      ctx.font = "600 13px system-ui, sans-serif";
      ctx.fillText(tagline, leftX + 74, topY + 34, rightX - leftX - 240);

      // Right contact info
      ctx.textAlign = "right";
      ctx.fillStyle = onDarkHeader ? "rgba(255,255,255,0.9)" : "#475569";
      ctx.font = "500 11.5px system-ui, sans-serif";
      const contactX = tpl.layout === "diagonal-corner" ? rightX - 90 : rightX;
      ctx.fillText(phone, contactX, topY + 4);
      ctx.fillText(email, contactX, topY + 22);
      ctx.fillText(website, contactX, topY + 40);

      if (!onDarkHeader) {
        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(leftX, topY + 78);
        ctx.lineTo(rightX, topY + 78);
        ctx.stroke();
      }

      // Watermark
      if (showWatermark) {
        ctx.save();
        ctx.globalAlpha = 0.045;
        ctx.translate(W / 2, H / 2);
        ctx.rotate(-Math.PI / 6);
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 62px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText((companyName || "COMPANY").toUpperCase(), 0, 0, 620);
        ctx.restore();
      }

      // Optional Letter Body
      if (includeSampleBody && letterBody.trim()) {
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillStyle = "#1e293b";
        ctx.font = "400 14.5px Georgia, serif";
        let ly = (onDarkHeader ? 164 : topY + 112);
        const lines = wrapText(ctx, letterBody, rightX - leftX);
        for (const line of lines) {
          if (ly > H - 120) break;
          ctx.fillText(line, leftX, ly);
          ly += line === "" ? 14 : 23;
        }
      }

      // Footer
      const footY = H - 74;
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(leftX, footY);
      ctx.lineTo(rightX, footY);
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#475569";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(`${address}   •   ${regNo}`, (leftX + rightX) / 2, footY + 12, rightX - leftX);
      ctx.fillStyle = tpl.primary;
      ctx.font = "600 11px system-ui, sans-serif";
      ctx.fillText(`${website}   |   ${email}   |   ${phone}`, (leftX + rightX) / 2, footY + 29, rightX - leftX);

      ctx.restore();
    },
    [activeTemplate, companyName, tagline, address, phone, email, website, regNo, showWatermark, includeSampleBody, letterBody, logoImg]
  );

  useEffect(() => {
    if (canvasRef.current) drawLetterhead(canvasRef.current, 1);
  }, [drawLetterhead]);

  const handleExportPdf = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const { jsPDF } = await import("jspdf");
      const off = document.createElement("canvas");
      drawLetterhead(off, 2);
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.addImage(off.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
      doc.save("company-letterhead.pdf");
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const handleExportPng = () => {
    const off = document.createElement("canvas");
    drawLetterhead(off, 2);
    off.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "company-letterhead.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  };

  return (
    <div className="space-y-5">
      {/* Template Picker Bar */}
      <div className="p-3.5 rounded-xl bg-bg-surface border border-border-base flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1 shrink-0">
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.primary }} />
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.accent }} />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-text-tertiary font-medium">Active Letterhead Template</div>
            <div className="text-sm font-bold text-text-primary truncate">
              {activeTemplate.name}{" "}
              <span className="text-xs font-semibold text-text-tertiary">({activeTemplate.category})</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="btn-primary px-4 py-2 text-xs shrink-0"
        >
          Choose Template ({LETTERHEAD_TEMPLATES.length} Designs)
        </button>
      </div>

      {/* Portal Modal for 24+ Letterhead Templates */}
      {modalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs"
            onClick={() => setModalOpen(false)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setModalOpen(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Choose Company Letterhead Template"
              className="w-full max-w-5xl max-h-[85dvh] flex flex-col rounded-2xl bg-bg-surface border-2 border-border-strong shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 sm:px-6 py-3.5 border-b border-border-base bg-bg-warm flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-text-primary truncate">
                    Choose Letterhead Template ({LETTERHEAD_TEMPLATES.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary truncate">
                    Preview any A4 letterhead style and click to apply.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-9 h-9 rounded-lg border border-border-strong bg-bg-surface hover:bg-bg-elevated flex items-center justify-center text-text-primary font-bold shrink-0 cursor-pointer"
                  aria-label="Close modal"
                >
                  ✕
                </button>
              </div>

              <div className="px-4 sm:px-6 py-3 border-b border-border-base space-y-2.5 bg-bg-surface">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search templates (e.g. Corporate, Gold, Tech, Medical, Law)..."
                  className="input h-9 text-xs w-full"
                />
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCatFilter(cat)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold border whitespace-nowrap cursor-pointer ${
                        catFilter === cat
                          ? "bg-text-primary text-bg-surface border-border-strong"
                          : "bg-bg-warm text-text-secondary border-border-base hover:text-text-primary"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                  {filteredTemplates.map((tpl) => {
                    const active = tpl.id === templateId;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          setTemplateId(tpl.id);
                          setModalOpen(false);
                        }}
                        className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all cursor-pointer text-center ${
                          active
                            ? "border-accent bg-accent/[0.06] shadow-sm"
                            : "border-border-base bg-bg-warm/50 hover:border-border-strong hover:bg-bg-warm"
                        }`}
                      >
                        <LetterheadMiniPreview tpl={tpl} />
                        <span className="mt-2.5 text-xs font-bold text-text-primary truncate w-full">
                          {tpl.name}
                        </span>
                        <span className="text-[10.5px] font-medium text-text-tertiary">
                          {tpl.category} {active ? "· Selected ✓" : ""}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            Company Details
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-secondary mb-1">Company Name</label>
              <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-secondary mb-1">Tagline / Slogan</label>
              <input type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Phone</label>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Email</label>
              <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Website</label>
              <input type="text" value={website} onChange={(e) => setWebsite(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Registration / Tax ID</label>
              <input type="text" value={regNo} onChange={(e) => setRegNo(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-secondary mb-1">Office Address</label>
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-secondary mb-1">Company Logo (Optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const r = new FileReader();
                  r.onload = () => { if (typeof r.result === "string") setLogoSrc(r.result); };
                  r.readAsDataURL(f);
                }}
                className="block w-full text-xs text-text-secondary file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border file:border-border-strong file:text-xs file:font-semibold file:bg-bg-elevated cursor-pointer"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium text-text-secondary">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={showWatermark} onChange={(e) => setShowWatermark(e.target.checked)} className="accent-[var(--accent)]" />
              Show Background Watermark
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={includeSampleBody} onChange={(e) => setIncludeSampleBody(e.target.checked)} className="accent-[var(--accent)]" />
              Include Letter Content (uncheck for blank letterhead)
            </label>
          </div>

          {includeSampleBody && (
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Letter Content</label>
              <textarea
                rows={6}
                value={letterBody}
                onChange={(e) => setLetterBody(e.target.value)}
                className="w-full rounded-lg border border-border-strong bg-bg-input p-3 text-xs leading-relaxed text-text-primary outline-none focus:border-accent"
              />
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="p-4 rounded-xl bg-bg-warm border border-border-base flex flex-col items-center">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-text-tertiary mb-2">
              A4 Letterhead Preview
            </span>
            <canvas ref={canvasRef} className="w-full max-w-[440px] h-auto rounded-md shadow-md border border-black/15" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button type="button" disabled={exporting} onClick={handleExportPdf} className="btn-primary w-full py-2.5 text-xs">
              {exporting ? "Generating..." : "Download Print-Ready PDF (A4)"}
            </button>
            <button type="button" disabled={exporting} onClick={handleExportPng} className="btn-secondary w-full py-2.5 text-xs">
              Download High-Res PNG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
