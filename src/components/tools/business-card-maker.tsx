"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

type CardLayout =
  | "left-accent"
  | "split-dark"
  | "center-luxury"
  | "diagonal-modern"
  | "minimal-clean"
  | "top-band";

type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;

interface BizCardTemplate {
  id: string;
  name: string;
  category:
    | "Executive & Dark"
    | "Modern & Tech"
    | "Minimalist"
    | "Creative"
    | "Corporate"
    | "Luxury & Gold";
  bg: string;
  primary: string;
  accent: string;
  text: string;
  muted: string;
  isDark?: boolean;
  layout: CardLayout;
}

const BIZ_TEMPLATES: BizCardTemplate[] = [
  // Executive & Dark (6)
  { id: "exec-obsidian", name: "Obsidian & Electric Blue", category: "Executive & Dark", bg: "#090e1a", primary: "#087CF5", accent: "#36B9FF", text: "#f8fafc", muted: "#94a3b8", isDark: true, layout: "left-accent" },
  { id: "exec-navy", name: "Executive Navy Split", category: "Executive & Dark", bg: "#ffffff", primary: "#101A30", accent: "#087CF5", text: "#0f172a", muted: "#475569", layout: "split-dark" },
  { id: "exec-charcoal", name: "Charcoal Matte Pro", category: "Executive & Dark", bg: "#18181b", primary: "#f4f4f5", accent: "#38bdf8", text: "#fafafa", muted: "#a1a1aa", isDark: true, layout: "minimal-clean" },
  { id: "exec-midnight", name: "Midnight Emerald", category: "Executive & Dark", bg: "#061c16", primary: "#10b981", accent: "#34d399", text: "#ecfdf5", muted: "#99c2b2", isDark: true, layout: "diagonal-modern" },
  { id: "exec-crimson", name: "Crimson Dark Exec", category: "Executive & Dark", bg: "#1a0a0d", primary: "#ef4444", accent: "#f87171", text: "#fff1f2", muted: "#fca5a5", isDark: true, layout: "left-accent" },
  { id: "exec-slate", name: "Slate Steel Executive", category: "Executive & Dark", bg: "#0f172a", primary: "#38bdf8", accent: "#713BFA", text: "#f8fafc", muted: "#94a3b8", isDark: true, layout: "top-band" },

  // Modern & Tech (6)
  { id: "tech-blue", name: "Tech Startup Blue", category: "Modern & Tech", bg: "#ffffff", primary: "#087CF5", accent: "#713BFA", text: "#0f172a", muted: "#475569", layout: "diagonal-modern" },
  { id: "tech-indigo", name: "Indigo SaaS Founder", category: "Modern & Tech", bg: "#ffffff", primary: "#4f46e5", accent: "#06b6d4", text: "#0f172a", muted: "#475569", layout: "left-accent" },
  { id: "tech-cyan", name: "Cyber Cyan Split", category: "Modern & Tech", bg: "#f8fbff", primary: "#0284c7", accent: "#20B7FF", text: "#0c4a6e", muted: "#475569", layout: "split-dark" },
  { id: "tech-violet", name: "Violet Product Lab", category: "Modern & Tech", bg: "#ffffff", primary: "#713BFA", accent: "#20B7FF", text: "#1e1b4b", muted: "#4f46e5", layout: "top-band" },
  { id: "tech-emerald", name: "Fintech Emerald", category: "Modern & Tech", bg: "#ffffff", primary: "#059669", accent: "#10b981", text: "#064e3b", muted: "#475569", layout: "diagonal-modern" },
  { id: "tech-mono", name: "Developer Mono", category: "Modern & Tech", bg: "#111827", primary: "#22d3ee", accent: "#a855f7", text: "#f9fafb", muted: "#9ca3af", isDark: true, layout: "left-accent" },

  // Minimalist (5)
  { id: "min-swiss", name: "Swiss Clean White", category: "Minimalist", bg: "#ffffff", primary: "#0f172a", accent: "#087CF5", text: "#0f172a", muted: "#64748b", layout: "minimal-clean" },
  { id: "min-ivory", name: "Warm Ivory Minimal", category: "Minimalist", bg: "#fcfaf5", primary: "#1c1917", accent: "#a88b4a", text: "#1c1917", muted: "#57534e", layout: "center-luxury" },
  { id: "min-architect", name: "Architect Grid", category: "Minimalist", bg: "#fafafa", primary: "#18181b", accent: "#71717a", text: "#18181b", muted: "#52525b", layout: "minimal-clean" },
  { id: "min-ice", name: "Nordic Ice Minimal", category: "Minimalist", bg: "#f4f8fc", primary: "#1e3a8a", accent: "#38bdf8", text: "#0f172a", muted: "#475569", layout: "top-band" },
  { id: "min-sage", name: "Botanical Sage", category: "Minimalist", bg: "#f4f7f2", primary: "#365314", accent: "#65a30d", text: "#1a2e05", muted: "#4d6b3c", layout: "minimal-clean" },

  // Creative (5)
  { id: "cre-coral", name: "Coral Studio", category: "Creative", bg: "#ffffff", primary: "#e11d48", accent: "#fb7185", text: "#18181b", muted: "#52525b", layout: "diagonal-modern" },
  { id: "cre-sunset", name: "Sunset Amber", category: "Creative", bg: "#fffaf5", primary: "#ea580c", accent: "#f59e0b", text: "#431407", muted: "#7c2d12", layout: "split-dark" },
  { id: "cre-magenta", name: "Magenta Agency", category: "Creative", bg: "#ffffff", primary: "#be185d", accent: "#713BFA", text: "#18181b", muted: "#52525b", layout: "left-accent" },
  { id: "cre-teal", name: "Teal Wave Creative", category: "Creative", bg: "#ffffff", primary: "#0d9488", accent: "#f97316", text: "#0f172a", muted: "#475569", layout: "top-band" },
  { id: "cre-cobalt", name: "Cobalt & Orange", category: "Creative", bg: "#0f172a", primary: "#f97316", accent: "#38bdf8", text: "#ffffff", muted: "#cbd5e1", isDark: true, layout: "diagonal-modern" },

  // Corporate (5)
  { id: "corp-classic", name: "Corporate Blue Classic", category: "Corporate", bg: "#ffffff", primary: "#1e3a8a", accent: "#087CF5", text: "#0f172a", muted: "#475569", layout: "top-band" },
  { id: "corp-bank", name: "Private Banking", category: "Corporate", bg: "#ffffff", primary: "#064e3b", accent: "#d4af37", text: "#022c22", muted: "#475569", layout: "split-dark" },
  { id: "corp-law", name: "Law Firm Burgundy", category: "Corporate", bg: "#fffdf9", primary: "#7f1d1d", accent: "#b45309", text: "#2e0808", muted: "#57534e", layout: "center-luxury" },
  { id: "corp-med", name: "Medical & Clinic", category: "Corporate", bg: "#ffffff", primary: "#0284c7", accent: "#0d9488", text: "#0f172a", muted: "#475569", layout: "left-accent" },
  { id: "corp-realty", name: "Real Estate Prestige", category: "Corporate", bg: "#ffffff", primary: "#1e293b", accent: "#ca8a04", text: "#0f172a", muted: "#64748b", layout: "split-dark" },

  // Luxury & Gold (5)
  { id: "lux-black-gold", name: "Black & Gold Foil", category: "Luxury & Gold", bg: "#0e0e11", primary: "#d4af37", accent: "#f3d58d", text: "#fefce8", muted: "#a1a1aa", isDark: true, layout: "center-luxury" },
  { id: "lux-navy-gold", name: "Royal Navy & Gold", category: "Luxury & Gold", bg: "#0c1427", primary: "#e5c158", accent: "#f5d77f", text: "#ffffff", muted: "#94a3b8", isDark: true, layout: "diagonal-modern" },
  { id: "lux-velvet", name: "Burgundy Gold Velvet", category: "Luxury & Gold", bg: "#2b0910", primary: "#f3d58d", accent: "#d4af37", text: "#fff1f2", muted: "#d4a5ad", isDark: true, layout: "center-luxury" },
  { id: "lux-emerald", name: "Emerald & Gold Foil", category: "Luxury & Gold", bg: "#052018", primary: "#e5c158", accent: "#34d399", text: "#ecfdf5", muted: "#99c2b2", isDark: true, layout: "left-accent" },
  { id: "lux-champagne", name: "Champagne Marble", category: "Luxury & Gold", bg: "#fdfaf3", primary: "#78350f", accent: "#c59b27", text: "#291808", muted: "#78532a", layout: "center-luxury" },
];

const DRAFT_KEY = "fileswow-business-card-draft-v1";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function BizCardMiniPreview({ tpl }: { tpl: BizCardTemplate }) {
  return (
    <div
      className="relative w-[164px] h-[94px] mx-auto rounded-md border border-black/15 shadow-xs overflow-hidden p-2.5 flex flex-col justify-between select-none"
      style={{ backgroundColor: tpl.bg, color: tpl.text }}
    >
      {tpl.layout === "left-accent" && (
        <div className="absolute inset-y-0 left-0 w-2" style={{ backgroundColor: tpl.primary }} />
      )}
      {tpl.layout === "top-band" && (
        <div className="absolute top-0 inset-x-0 h-2.5" style={{ backgroundColor: tpl.primary }} />
      )}
      {tpl.layout === "split-dark" && (
        <div className="absolute inset-y-0 left-0 w-[56px]" style={{ backgroundColor: tpl.primary }} />
      )}
      {tpl.layout === "diagonal-modern" && (
        <div
          className="absolute top-0 right-0 w-16 h-full opacity-90"
          style={{
            background: `linear-gradient(135deg, ${tpl.primary}, ${tpl.accent})`,
            clipPath: "polygon(35% 0, 100% 0, 100% 100%, 0 100%)",
          }}
        />
      )}
      {tpl.layout === "center-luxury" && (
        <div className="absolute inset-1.5 border pointer-events-none" style={{ borderColor: tpl.primary }} />
      )}

      <div className={`relative z-10 pt-1 ${tpl.layout === "split-dark" ? "pl-14" : tpl.layout === "left-accent" ? "pl-2" : ""}`}>
        <div className="h-2 w-16 rounded-full" style={{ backgroundColor: tpl.text }} />
        <div className="h-1 w-11 rounded-full mt-1" style={{ backgroundColor: tpl.primary }} />
      </div>

      <div className={`relative z-10 space-y-1 ${tpl.layout === "split-dark" ? "pl-14" : tpl.layout === "left-accent" ? "pl-2" : ""}`}>
        <div className="h-1 w-14 rounded-full opacity-45" style={{ backgroundColor: tpl.text }} />
        <div className="h-1 w-12 rounded-full opacity-40" style={{ backgroundColor: tpl.text }} />
      </div>
    </div>
  );
}

export default function BusinessCardMakerTool({ onProcessing, onError }: ToolUIProps) {
  const [templateId, setTemplateId] = useState<string>(BIZ_TEMPLATES[0].id);
  const [catFilter, setCatFilter] = useState<string>("All");
  const [search, setSearch] = useState<string>("");
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const [quality, setQuality] = useState<QualityScale>(2);
  const [imageFormat, setImageFormat] = useState<ExportImageFormat>("png");

  const [fullName, setFullName] = useState("Alex Morgan");
  const [jobTitle, setJobTitle] = useState("Senior Product Designer");
  const [company, setCompany] = useState("Acme Technologies");
  const [phone, setPhone] = useState("+1 (555) 234-8910");
  const [email, setEmail] = useState("alex@acmetech.com");
  const [website, setWebsite] = useState("www.acmetech.com");
  const [address, setAddress] = useState("San Francisco, CA");
  const [showQr, setShowQr] = useState(true);
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);

  const [hydrated, setHydrated] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [exporting, setExporting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeTemplate = useMemo(
    () => BIZ_TEMPLATES.find((t) => t.id === templateId) || BIZ_TEMPLATES[0],
    [templateId]
  );

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(BIZ_TEMPLATES.map((t) => t.category)))],
    []
  );

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return BIZ_TEMPLATES.filter((t) => {
      if (catFilter !== "All" && t.category !== catFilter) return false;
      if (q && !t.name.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [catFilter, search]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d.templateId) setTemplateId(d.templateId);
        if (typeof d.fullName === "string") setFullName(d.fullName);
        if (typeof d.jobTitle === "string") setJobTitle(d.jobTitle);
        if (typeof d.company === "string") setCompany(d.company);
        if (typeof d.phone === "string") setPhone(d.phone);
        if (typeof d.email === "string") setEmail(d.email);
        if (typeof d.website === "string") setWebsite(d.website);
        if (typeof d.address === "string") setAddress(d.address);
        if (typeof d.showQr === "boolean") setShowQr(d.showQr);
        if (d.logoSrc !== undefined) setLogoSrc(d.logoSrc);
        if (typeof d.savedAt === "number") setSavedAt(d.savedAt);
      }
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const t = window.setTimeout(() => {
      try {
        const now = Date.now();
        window.localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({
            templateId,
            fullName,
            jobTitle,
            company,
            phone,
            email,
            website,
            address,
            showQr,
            logoSrc,
            savedAt: now,
          })
        );
        setSavedAt(now);
      } catch {
        // ignore
      }
    }, 350);
    return () => window.clearTimeout(t);
  }, [hydrated, templateId, fullName, jobTitle, company, phone, email, website, address, showQr, logoSrc]);

  useEffect(() => {
    if (!logoSrc) {
      setLogoImg(null);
      return;
    }
    loadImage(logoSrc).then(setLogoImg).catch(() => setLogoImg(null));
  }, [logoSrc]);

  const handleReset = () => {
    setTemplateId(BIZ_TEMPLATES[0].id);
    setFullName("Alex Morgan");
    setJobTitle("Senior Product Designer");
    setCompany("Acme Technologies");
    setPhone("+1 (555) 234-8910");
    setEmail("alex@acmetech.com");
    setWebsite("www.acmetech.com");
    setAddress("San Francisco, CA");
    setShowQr(true);
    setLogoSrc(null);
    setSavedAt(null);
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
  };

  const drawCard = useCallback(
    async (canvas: HTMLCanvasElement, scale: number) => {
      const tpl = activeTemplate;
      const W = 1050;
      const H = 600;
      canvas.width = W * scale;
      canvas.height = H * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.scale(scale, scale);

      ctx.fillStyle = tpl.bg;
      ctx.fillRect(0, 0, W, H);

      if (tpl.layout === "left-accent") {
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, tpl.primary);
        grad.addColorStop(1, tpl.accent);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 26, H);
      } else if (tpl.layout === "top-band") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 24);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 24, W, 6);
      } else if (tpl.layout === "split-dark") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, 340, H);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(340, 0, 8, H);
      } else if (tpl.layout === "diagonal-modern") {
        const grad = ctx.createLinearGradient(W - 360, 0, W, H);
        grad.addColorStop(0, tpl.primary);
        grad.addColorStop(1, tpl.accent);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(W - 220, 0);
        ctx.lineTo(W, 0);
        ctx.lineTo(W, H);
        ctx.lineTo(W - 380, H);
        ctx.closePath();
        ctx.fill();
      } else if (tpl.layout === "center-luxury") {
        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 3;
        ctx.strokeRect(24, 24, W - 48, H - 48);
        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 1;
        ctx.strokeRect(34, 34, W - 68, H - 68);
      } else {
        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 2;
        ctx.strokeRect(28, 28, W - 56, H - 56);
      }

      if (tpl.layout === "split-dark") {
        // Left dark panel: Logo + Company Name
        const lcx = 170;
        if (logoImg) {
          ctx.drawImage(logoImg, lcx - 48, 150, 96, 96);
        } else {
          ctx.fillStyle = "rgba(255,255,255,0.14)";
          ctx.beginPath();
          ctx.arc(lcx, 200, 48, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 40px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText((company.trim()[0] || "A").toUpperCase(), lcx, 202);
        }
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 28px system-ui, sans-serif";
        ctx.fillText(company, lcx, 280, 290);

        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.font = "500 16px system-ui, sans-serif";
        ctx.fillText(website, lcx, 326, 290);

        // Right light panel: Name, Role & Contact
        const rx = 400;
        ctx.textAlign = "left";
        ctx.fillStyle = tpl.text;
        ctx.font = "bold 46px system-ui, sans-serif";
        ctx.fillText(fullName, rx, 110, 580);

        ctx.fillStyle = tpl.accent;
        ctx.font = "600 22px system-ui, sans-serif";
        ctx.fillText(jobTitle, rx, 170, 580);

        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(rx, 224);
        ctx.lineTo(rx + 80, 224);
        ctx.stroke();

        ctx.fillStyle = tpl.muted;
        ctx.font = "500 20px system-ui, sans-serif";
        let cy = 270;
        for (const line of [phone, email, address].filter(Boolean)) {
          ctx.fillText(line, rx, cy, 420);
          cy += 44;
        }
      } else if (tpl.layout === "center-luxury") {
        const cx = W / 2;
        if (logoImg) {
          ctx.drawImage(logoImg, cx - 34, 62, 68, 68);
        }
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 18px monospace";
        ctx.fillText(company.toUpperCase(), cx, logoImg ? 148 : 88, 860);

        ctx.fillStyle = tpl.text;
        ctx.font = "bold 48px Georgia, serif";
        ctx.fillText(fullName, cx, 210, 860);

        ctx.fillStyle = tpl.accent;
        ctx.font = "italic 22px Georgia, serif";
        ctx.fillText(jobTitle, cx, 272, 860);

        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx - 120, 324);
        ctx.lineTo(cx + 120, 324);
        ctx.stroke();

        ctx.fillStyle = tpl.muted;
        ctx.font = "500 18px system-ui, sans-serif";
        ctx.fillText(`${phone}   •   ${email}`, cx, 368, 880);
        ctx.fillText(`${website}   •   ${address}`, cx, 408, 880);
      } else {
        // left-accent, top-band, diagonal-modern, minimal-clean
        const lx = 76;
        if (logoImg) {
          ctx.drawImage(logoImg, lx, 66, 68, 68);
        }
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 22px system-ui, sans-serif";
        ctx.fillText(company.toUpperCase(), logoImg ? lx + 86 : lx, 84, 540);

        ctx.fillStyle = tpl.text;
        ctx.font = "bold 48px system-ui, sans-serif";
        ctx.fillText(fullName, lx, 194, 580);

        ctx.fillStyle = tpl.primary;
        ctx.font = "600 23px system-ui, sans-serif";
        ctx.fillText(jobTitle, lx, 258, 580);

        ctx.fillStyle = tpl.muted;
        ctx.font = "500 19px system-ui, sans-serif";
        let cy = 344;
        for (const line of [phone, email, website, address].filter(Boolean)) {
          ctx.fillText(line, lx, cy, 520);
          cy += 38;
        }
      }

      // Optional vCard QR Code on bottom right
      if (showQr && tpl.layout !== "center-luxury") {
        try {
          const QRCode = await import("qrcode");
          const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${fullName}\nORG:${company}\nTITLE:${jobTitle}\nTEL:${phone}\nEMAIL:${email}\nURL:${website}\nEND:VCARD`;
          const qrUrl = await QRCode.toDataURL(vcard, {
            width: 180,
            margin: 1,
            color: { dark: "#0f172a", light: "#ffffff" },
          });
          const qrImg = await loadImage(qrUrl);
          const qSize = 128;
          const qx = W - 64 - qSize;
          const qy = H - 64 - qSize;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(qx - 8, qy - 8, qSize + 16, qSize + 16);
          ctx.strokeStyle = "rgba(0,0,0,0.12)";
          ctx.lineWidth = 2;
          ctx.strokeRect(qx - 8, qy - 8, qSize + 16, qSize + 16);
          ctx.drawImage(qrImg, qx, qy, qSize, qSize);
        } catch {
          // ignore
        }
      }

      ctx.restore();
    },
    [activeTemplate, logoImg, company, fullName, jobTitle, phone, email, website, address, showQr]
  );

  useEffect(() => {
    if (canvasRef.current) void drawCard(canvasRef.current, 1);
  }, [drawCard]);

  const handleExportImage = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const off = document.createElement("canvas");
      await drawCard(off, quality);
      const mime =
        imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
      off.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `business-card-${quality}x.${imageFormat === "jpeg" ? "jpg" : imageFormat}`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        },
        mime,
        0.96
      );
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const handleExportPdf = async (sheet: "single" | "a4-10") => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const { jsPDF } = await import("jspdf");
      const off = document.createElement("canvas");
      await drawCard(off, quality);
      const imgData = off.toDataURL("image/png");
      const wMm = 88.9; // 3.5 in
      const hMm = 50.8; // 2.0 in

      if (sheet === "single") {
        const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: [wMm, hMm] });
        doc.addImage(imgData, "PNG", 0, 0, wMm, hMm, undefined, "FAST");
        doc.save(`business-card-${quality}x.pdf`);
      } else {
        const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        const cols = 2;
        const rows = 5;
        const gapX = 8;
        const gapY = 6;
        const marginX = (210 - (cols * wMm + gapX)) / 2;
        const marginY = (297 - (rows * hMm + (rows - 1) * gapY)) / 2;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = marginX + c * (wMm + gapX);
            const y = marginY + r * (hMm + gapY);
            doc.addImage(imgData, "PNG", x, y, wMm, hMm, undefined, "FAST");
            doc.setDrawColor(190);
            doc.setLineWidth(0.2);
            doc.rect(x, y, wMm, hMm);
          }
        }
        doc.save(`business-card-a4-print-sheet-${quality}x.pdf`);
      }
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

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
              Active Business Card ·{" "}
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
            className="px-3 py-2 rounded-lg border border-border-base text-xs font-semibold text-text-secondary hover:text-danger cursor-pointer"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="btn-primary px-4 py-2 text-xs shrink-0"
          >
            Choose Template ({BIZ_TEMPLATES.length} Designs)
          </button>
        </div>
      </div>

      {/* Portal Modal for 32 Templates */}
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
              aria-label="Choose Business Card Template"
              className="w-full max-w-5xl max-h-[85dvh] flex flex-col rounded-2xl bg-bg-surface border-2 border-border-strong shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 sm:px-6 py-3.5 border-b border-border-base bg-bg-warm flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-text-primary truncate">
                    Business Card Templates ({BIZ_TEMPLATES.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary truncate">
                    Executive, Modern Tech, Minimalist, Creative, Corporate, and Luxury Foil designs.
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
                  placeholder="Search business card designs (e.g. Executive, Gold, Tech, Minimal, Navy)..."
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
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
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
                        <BizCardMiniPreview tpl={tpl} />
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

      {/* Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 p-4 rounded-xl bg-bg-surface border border-border-base space-y-3 lg:max-h-[760px] lg:overflow-y-auto lg:pr-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            Card Details
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Full Name</label>
              <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Job Title</label>
              <input type="text" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-secondary mb-1">Company / Brand</label>
              <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} className="input h-9 text-sm" />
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
              <label className="block text-xs font-medium text-text-secondary mb-1">Location / Address</label>
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-secondary mb-1">Company Logo (Optional)</label>
              <div className="flex items-center gap-2">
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
                {logoSrc && (
                  <button type="button" onClick={() => setLogoSrc(null)} className="text-xs font-semibold text-danger cursor-pointer">
                    Clear
                  </button>
                )}
              </div>
            </div>
            <div className="sm:col-span-2 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-text-secondary cursor-pointer">
                <input type="checkbox" checked={showQr} onChange={(e) => setShowQr(e.target.checked)} className="accent-[var(--accent)]" />
                Include Scannable vCard Contact QR Code
              </label>
            </div>
          </div>
        </div>

        {/* Right Preview + Export */}
        <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-20">
          <div className="p-4 rounded-xl bg-bg-warm border border-border-base flex flex-col items-center">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-text-tertiary mb-3">
              Live Preview (1050×600 × {quality}×)
            </span>
            <canvas ref={canvasRef} className="w-full h-auto rounded-lg shadow-lg border border-black/15" />
          </div>

          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <select
                aria-label="Export quality"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value) as QualityScale)}
                className="h-8 rounded-md border border-border-strong bg-bg-input px-2 text-xs font-semibold cursor-pointer"
              >
                <option value={1}>1× Standard</option>
                <option value={2}>2× High-Res (HD)</option>
                <option value={3}>3× Ultra (300+ DPI Print)</option>
              </select>
              <select
                aria-label="Image format"
                value={imageFormat}
                onChange={(e) => setImageFormat(e.target.value as ExportImageFormat)}
                className="h-8 rounded-md border border-border-strong bg-bg-input px-2 text-xs font-bold uppercase cursor-pointer"
              >
                <option value="png">PNG</option>
                <option value="jpeg">JPG</option>
                <option value="webp">WebP</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button type="button" disabled={exporting} onClick={() => void handleExportImage()} className="btn-primary w-full py-2.5 text-xs">
                {exporting ? "Exporting..." : `Download ${imageFormat === "jpeg" ? "JPG" : imageFormat.toUpperCase()}`}
              </button>
              <button type="button" disabled={exporting} onClick={() => void handleExportPdf("single")} className="btn-secondary w-full py-2.5 text-xs">
                PDF (Single Card)
              </button>
              <button type="button" disabled={exporting} onClick={() => void handleExportPdf("a4-10")} className="btn-secondary w-full py-2.5 text-xs">
                A4 Print Sheet (10×)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
