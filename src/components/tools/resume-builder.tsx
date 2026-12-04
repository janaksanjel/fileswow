"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";
import { emitAppleToast } from "@/components/apple-toast";

type CvLayout =
  | "modern-header"
  | "sidebar-left"
  | "sidebar-right"
  | "executive-classic"
  | "minimal-ats"
  | "accent-stripe";

type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;

interface CvTemplate {
  id: string;
  name: string;
  category:
    | "ATS Minimal"
    | "Modern Tech"
    | "Executive"
    | "Two-Column"
    | "Creative"
    | "Finance & Legal"
    | "Academic & Med";
  primary: string;
  accent: string;
  bg: string;
  sidebarBg: string;
  layout: CvLayout;
}

interface ExperienceEntry {
  role: string;
  company: string;
  period: string;
  summary: string;
}

interface EducationEntry {
  degree: string;
  school: string;
  year: string;
}

interface ResumeDraft {
  templateId: string;
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  summary: string;
  skills: string;
  certifications: string;
  languages: string;
  experiences: ExperienceEntry[];
  education: EducationEntry[];
  photoSrc: string | null;
  updatedAt: number;
}

const DRAFT_STORAGE_KEY = "fileswow-resume-draft-v1";

const CV_TEMPLATES: CvTemplate[] = [
  // ATS Minimal (6)
  { id: "ats-clean", name: "ATS Clean Standard", category: "ATS Minimal", primary: "#0f172a", accent: "#334155", bg: "#ffffff", sidebarBg: "#f8fafc", layout: "minimal-ats" },
  { id: "ats-harvard", name: "Harvard Classic ATS", category: "ATS Minimal", primary: "#1e293b", accent: "#087CF5", bg: "#ffffff", sidebarBg: "#f8fafc", layout: "minimal-ats" },
  { id: "ats-compact", name: "Compact Single-Page", category: "ATS Minimal", primary: "#18181b", accent: "#52525b", bg: "#ffffff", sidebarBg: "#f4f4f5", layout: "minimal-ats" },
  { id: "ats-swiss", name: "Swiss Precision", category: "ATS Minimal", primary: "#09090b", accent: "#dc2626", bg: "#ffffff", sidebarBg: "#fafafa", layout: "accent-stripe" },
  { id: "ats-slate", name: "Slate Crisp ATS", category: "ATS Minimal", primary: "#334155", accent: "#0284c7", bg: "#ffffff", sidebarBg: "#f1f5f9", layout: "minimal-ats" },
  { id: "ats-serif", name: "Editorial Serif ATS", category: "ATS Minimal", primary: "#1c1917", accent: "#78716c", bg: "#fffefb", sidebarBg: "#f5f5f4", layout: "executive-classic" },

  // Modern Tech (7)
  { id: "tech-blue", name: "Modern Blue Header", category: "Modern Tech", primary: "#101A30", accent: "#087CF5", bg: "#ffffff", sidebarBg: "#f1f5f9", layout: "modern-header" },
  { id: "tech-cyan", name: "Cloud Cyan Pro", category: "Modern Tech", primary: "#0c4a6e", accent: "#20B7FF", bg: "#ffffff", sidebarBg: "#f0f9ff", layout: "modern-header" },
  { id: "tech-indigo", name: "Indigo Developer", category: "Modern Tech", primary: "#1e1b4b", accent: "#6366f1", bg: "#ffffff", sidebarBg: "#eef2ff", layout: "accent-stripe" },
  { id: "tech-emerald", name: "Emerald SaaS", category: "Modern Tech", primary: "#064e3b", accent: "#10b981", bg: "#ffffff", sidebarBg: "#ecfdf5", layout: "modern-header" },
  { id: "tech-violet", name: "Violet Product", category: "Modern Tech", primary: "#2e1065", accent: "#713BFA", bg: "#ffffff", sidebarBg: "#f5f3ff", layout: "sidebar-left" },
  { id: "tech-slate", name: "DevOps Steel", category: "Modern Tech", primary: "#0f172a", accent: "#38bdf8", bg: "#ffffff", sidebarBg: "#0f172a", layout: "sidebar-left" },
  { id: "tech-stripe", name: "Silicon Stripe", category: "Modern Tech", primary: "#2563eb", accent: "#7c3aed", bg: "#ffffff", sidebarBg: "#f8fafc", layout: "accent-stripe" },

  // Executive (6)
  { id: "exec-navy", name: "Executive Navy", category: "Executive", primary: "#101A30", accent: "#c59b27", bg: "#ffffff", sidebarBg: "#f8fafc", layout: "executive-classic" },
  { id: "exec-charcoal", name: "C-Suite Charcoal", category: "Executive", primary: "#18181b", accent: "#a16207", bg: "#fffdf9", sidebarBg: "#f4f4f5", layout: "executive-classic" },
  { id: "exec-royal", name: "Director Royal Blue", category: "Executive", primary: "#1e3a8a", accent: "#3b82f6", bg: "#ffffff", sidebarBg: "#eff6ff", layout: "modern-header" },
  { id: "exec-burgundy", name: "Boardroom Burgundy", category: "Executive", primary: "#4c0519", accent: "#be123c", bg: "#ffffff", sidebarBg: "#fff1f2", layout: "executive-classic" },
  { id: "exec-forest", name: "Managing Partner", category: "Executive", primary: "#14532d", accent: "#ca8a04", bg: "#ffffff", sidebarBg: "#f0fdf4", layout: "executive-classic" },
  { id: "exec-obsidian", name: "Obsidian Leadership", category: "Executive", primary: "#090e1a", accent: "#087CF5", bg: "#ffffff", sidebarBg: "#090e1a", layout: "sidebar-right" },

  // Two-Column (7)
  { id: "col-navy-left", name: "Navy Sidebar Left", category: "Two-Column", primary: "#101A30", accent: "#36B9FF", bg: "#ffffff", sidebarBg: "#101A30", layout: "sidebar-left" },
  { id: "col-ice-left", name: "Ice Blue Sidebar", category: "Two-Column", primary: "#087CF5", accent: "#0f172a", bg: "#ffffff", sidebarBg: "#eef5ff", layout: "sidebar-left" },
  { id: "col-slate-right", name: "Slate Sidebar Right", category: "Two-Column", primary: "#1e293b", accent: "#0ea5e9", bg: "#ffffff", sidebarBg: "#f1f5f9", layout: "sidebar-right" },
  { id: "col-teal-left", name: "Teal Split Pro", category: "Two-Column", primary: "#0f766e", accent: "#14b8a6", bg: "#ffffff", sidebarBg: "#0f766e", layout: "sidebar-left" },
  { id: "col-warm-right", name: "Warm Sand Split", category: "Two-Column", primary: "#78350f", accent: "#d97706", bg: "#ffffff", sidebarBg: "#fef9ef", layout: "sidebar-right" },
  { id: "col-plum-left", name: "Plum Split Column", category: "Two-Column", primary: "#581c87", accent: "#a855f7", bg: "#ffffff", sidebarBg: "#581c87", layout: "sidebar-left" },
  { id: "col-dark-right", name: "Midnight Right Rail", category: "Two-Column", primary: "#0f172a", accent: "#22d3ee", bg: "#ffffff", sidebarBg: "#0f172a", layout: "sidebar-right" },

  // Creative (6)
  { id: "cre-coral", name: "Coral Designer", category: "Creative", primary: "#be123c", accent: "#fb7185", bg: "#ffffff", sidebarBg: "#fff1f2", layout: "modern-header" },
  { id: "cre-amber", name: "Studio Amber", category: "Creative", primary: "#c2410c", accent: "#f59e0b", bg: "#ffffff", sidebarBg: "#fffbeb", layout: "accent-stripe" },
  { id: "cre-magenta", name: "Portfolio Magenta", category: "Creative", primary: "#9d174d", accent: "#ec4899", bg: "#ffffff", sidebarBg: "#9d174d", layout: "sidebar-left" },
  { id: "cre-sage", name: "Botanical Sage", category: "Creative", primary: "#365314", accent: "#84cc16", bg: "#ffffff", sidebarBg: "#f7fee7", layout: "sidebar-right" },
  { id: "cre-cobalt", name: "Cobalt Creative", category: "Creative", primary: "#1d4ed8", accent: "#f97316", bg: "#ffffff", sidebarBg: "#1d4ed8", layout: "sidebar-left" },
  { id: "cre-berry", name: "Berry Accent", category: "Creative", primary: "#701a75", accent: "#e879f9", bg: "#ffffff", sidebarBg: "#fdf4ff", layout: "accent-stripe" },

  // Finance & Legal (5)
  { id: "fin-wallst", name: "Wall Street Classic", category: "Finance & Legal", primary: "#0f172a", accent: "#1e40af", bg: "#ffffff", sidebarBg: "#f8fafc", layout: "minimal-ats" },
  { id: "fin-emerald", name: "Private Equity", category: "Finance & Legal", primary: "#064e3b", accent: "#059669", bg: "#ffffff", sidebarBg: "#ecfdf5", layout: "executive-classic" },
  { id: "fin-law", name: "Legal Counsel", category: "Finance & Legal", primary: "#7f1d1d", accent: "#991b1b", bg: "#fffdf9", sidebarBg: "#fef2f2", layout: "executive-classic" },
  { id: "fin-audit", name: "Audit & Consulting", category: "Finance & Legal", primary: "#1e3a8a", accent: "#087CF5", bg: "#ffffff", sidebarBg: "#eff6ff", layout: "accent-stripe" },
  { id: "fin-bank", name: "Investment Banking", category: "Finance & Legal", primary: "#18181b", accent: "#3f3f46", bg: "#ffffff", sidebarBg: "#f4f4f5", layout: "minimal-ats" },

  // Academic & Med (5)
  { id: "aca-oxford", name: "Academic CV (Oxford)", category: "Academic & Med", primary: "#1e3a8a", accent: "#b45309", bg: "#fffef9", sidebarBg: "#f8fafc", layout: "executive-classic" },
  { id: "aca-research", name: "Research Fellow", category: "Academic & Med", primary: "#0f766e", accent: "#0284c7", bg: "#ffffff", sidebarBg: "#f0fdfa", layout: "minimal-ats" },
  { id: "med-clinical", name: "Clinical Medical", category: "Academic & Med", primary: "#0d9488", accent: "#2dd4bf", bg: "#ffffff", sidebarBg: "#0d9488", layout: "sidebar-left" },
  { id: "med-hospital", name: "Healthcare Pro", category: "Academic & Med", primary: "#0369a1", accent: "#38bdf8", bg: "#ffffff", sidebarBg: "#f0f9ff", layout: "modern-header" },
  { id: "aca-faculty", name: "University Faculty", category: "Academic & Med", primary: "#312e81", accent: "#818cf8", bg: "#ffffff", sidebarBg: "#eef2ff", layout: "accent-stripe" },
];

function isDarkColor(hex: string): boolean {
  const m = hex.replace("#", "");
  if (m.length !== 6) return false;
  const r = parseInt(m.slice(0, 2), 16);
  const g = parseInt(m.slice(2, 4), 16);
  const b = parseInt(m.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b < 128;
}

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

function ResumeMiniPreview({ tpl }: { tpl: CvTemplate }) {
  const darkSide = isDarkColor(tpl.sidebarBg);
  return (
    <div
      className="relative w-[108px] h-[152px] mx-auto rounded-md border border-black/15 shadow-xs overflow-hidden flex flex-col select-none"
      style={{ backgroundColor: tpl.bg }}
    >
      {tpl.layout === "modern-header" && (
        <>
          <div className="h-8 w-full p-2 flex flex-col justify-center gap-1" style={{ backgroundColor: tpl.primary }}>
            <div className="h-1.5 w-14 rounded-full bg-white" />
            <div className="h-1 w-10 rounded-full" style={{ backgroundColor: tpl.accent }} />
          </div>
          <div className="p-2 space-y-1.5 flex-1">
            <div className="h-1 w-8 rounded-full" style={{ backgroundColor: tpl.accent }} />
            <div className="h-1 w-full rounded-full bg-slate-200" />
            <div className="h-1 w-5/6 rounded-full bg-slate-200" />
            <div className="pt-1 h-1 w-10 rounded-full" style={{ backgroundColor: tpl.accent }} />
            <div className="h-1 w-full rounded-full bg-slate-200" />
            <div className="h-1 w-4/5 rounded-full bg-slate-200" />
          </div>
        </>
      )}
      {(tpl.layout === "sidebar-left" || tpl.layout === "sidebar-right") && (
        <div className={`flex flex-1 h-full ${tpl.layout === "sidebar-right" ? "flex-row-reverse" : ""}`}>
          <div className="w-[34px] h-full p-1.5 space-y-1.5" style={{ backgroundColor: tpl.sidebarBg }}>
            <div className="w-5 h-5 mx-auto rounded-full border" style={{ borderColor: tpl.accent, backgroundColor: darkSide ? "rgba(255,255,255,0.2)" : "#e2e8f0" }} />
            <div className="h-1 w-full rounded-full opacity-70" style={{ backgroundColor: darkSide ? "#fff" : tpl.primary }} />
            <div className="h-1 w-4/5 rounded-full opacity-50" style={{ backgroundColor: darkSide ? "#fff" : tpl.primary }} />
            <div className="h-1 w-full rounded-full opacity-40" style={{ backgroundColor: darkSide ? "#fff" : tpl.primary }} />
          </div>
          <div className="flex-1 p-2 space-y-1.5">
            <div className="h-1.5 w-12 rounded-full" style={{ backgroundColor: tpl.primary }} />
            <div className="h-1 w-9 rounded-full" style={{ backgroundColor: tpl.accent }} />
            <div className="pt-1 h-1 w-full rounded-full bg-slate-200" />
            <div className="h-1 w-5/6 rounded-full bg-slate-200" />
            <div className="h-1 w-full rounded-full bg-slate-200" />
          </div>
        </div>
      )}
      {tpl.layout === "accent-stripe" && (
        <div className="flex flex-1 h-full">
          <div className="w-2 h-full" style={{ backgroundColor: tpl.accent }} />
          <div className="flex-1 p-2 space-y-1.5">
            <div className="h-2 w-14 rounded-full" style={{ backgroundColor: tpl.primary }} />
            <div className="h-1 w-10 rounded-full" style={{ backgroundColor: tpl.accent }} />
            <div className="pt-1 h-1 w-full rounded-full bg-slate-200" />
            <div className="h-1 w-5/6 rounded-full bg-slate-200" />
            <div className="h-1 w-full rounded-full bg-slate-200" />
          </div>
        </div>
      )}
      {(tpl.layout === "executive-classic" || tpl.layout === "minimal-ats") && (
        <div className="p-2.5 space-y-1.5 flex-1">
          <div
            className={`h-2 w-14 rounded-full ${tpl.layout === "executive-classic" ? "mx-auto" : ""}`}
            style={{ backgroundColor: tpl.primary }}
          />
          <div
            className={`h-1 w-10 rounded-full ${tpl.layout === "executive-classic" ? "mx-auto" : ""}`}
            style={{ backgroundColor: tpl.accent }}
          />
          <div className="border-t my-1" style={{ borderColor: tpl.accent }} />
          <div className="h-1 w-full rounded-full bg-slate-200" />
          <div className="h-1 w-5/6 rounded-full bg-slate-200" />
          <div className="h-1 w-full rounded-full bg-slate-200" />
          <div className="h-1 w-3/4 rounded-full bg-slate-200" />
        </div>
      )}
    </div>
  );
}

const DEFAULT_DRAFT: Omit<ResumeDraft, "updatedAt"> = {
  templateId: CV_TEMPLATES[6].id,
  fullName: "Alex Morgan",
  headline: "Senior Full-Stack Engineer",
  email: "alex.morgan@email.com",
  phone: "+1 (555) 234-8910",
  location: "San Francisco, CA",
  website: "linkedin.com/in/alexmorgan",
  summary:
    "Results-driven software engineer with 6+ years of experience building scalable web applications, TypeScript platforms, and high-conversion user interfaces.",
  skills:
    "TypeScript, React, Next.js, Node.js, PostgreSQL, AWS, Docker, System Design",
  certifications: "AWS Certified Solutions Architect • Google Cloud Professional",
  languages: "English (Native), Spanish (Conversational)",
  experiences: [
    {
      role: "Senior Software Engineer",
      company: "Acme Cloud Inc.",
      period: "2023 – Present",
      summary:
        "Led frontend architecture for enterprise dashboard serving 120K+ users; improved page load speed by 42%.",
    },
    {
      role: "Software Engineer",
      company: "BrightWave Labs",
      period: "2020 – 2023",
      summary:
        "Built REST/GraphQL APIs and automated CI/CD pipelines, reducing release cycle time by 35%.",
    },
  ],
  education: [
    {
      degree: "B.S. in Computer Science",
      school: "State University of Technology",
      year: "2016 – 2020",
    },
  ],
  photoSrc: null,
};

export default function ResumeBuilderTool({ onProcessing, onError }: ToolUIProps) {
  const [templateId, setTemplateId] = useState<string>(DEFAULT_DRAFT.templateId);
  const [catFilter, setCatFilter] = useState<string>("All");
  const [search, setSearch] = useState<string>("");
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [quality, setQuality] = useState<QualityScale>(2);
  const [imageFormat, setImageFormat] = useState<ExportImageFormat>("png");

  const [fullName, setFullName] = useState(DEFAULT_DRAFT.fullName);
  const [headline, setHeadline] = useState(DEFAULT_DRAFT.headline);
  const [email, setEmail] = useState(DEFAULT_DRAFT.email);
  const [phone, setPhone] = useState(DEFAULT_DRAFT.phone);
  const [location, setLocation] = useState(DEFAULT_DRAFT.location);
  const [website, setWebsite] = useState(DEFAULT_DRAFT.website);
  const [summary, setSummary] = useState(DEFAULT_DRAFT.summary);
  const [skills, setSkills] = useState(DEFAULT_DRAFT.skills);
  const [certifications, setCertifications] = useState(DEFAULT_DRAFT.certifications);
  const [languages, setLanguages] = useState(DEFAULT_DRAFT.languages);
  const [experiences, setExperiences] = useState<ExperienceEntry[]>(DEFAULT_DRAFT.experiences);
  const [education, setEducation] = useState<EducationEntry[]>(DEFAULT_DRAFT.education);
  const [photoSrc, setPhotoSrc] = useState<string | null>(DEFAULT_DRAFT.photoSrc);
  const [photoImg, setPhotoImg] = useState<HTMLImageElement | null>(null);

  const [draftSavedAt, setDraftSavedAt] = useState<number | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [exporting, setExporting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Load saved draft from localStorage on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const d = JSON.parse(raw) as Partial<ResumeDraft>;
        if (d.templateId) setTemplateId(d.templateId);
        if (typeof d.fullName === "string") setFullName(d.fullName);
        if (typeof d.headline === "string") setHeadline(d.headline);
        if (typeof d.email === "string") setEmail(d.email);
        if (typeof d.phone === "string") setPhone(d.phone);
        if (typeof d.location === "string") setLocation(d.location);
        if (typeof d.website === "string") setWebsite(d.website);
        if (typeof d.summary === "string") setSummary(d.summary);
        if (typeof d.skills === "string") setSkills(d.skills);
        if (typeof d.certifications === "string") setCertifications(d.certifications);
        if (typeof d.languages === "string") setLanguages(d.languages);
        if (Array.isArray(d.experiences)) setExperiences(d.experiences);
        if (Array.isArray(d.education)) setEducation(d.education);
        if (d.photoSrc !== undefined) setPhotoSrc(d.photoSrc);
        if (typeof d.updatedAt === "number") setDraftSavedAt(d.updatedAt);
      }
    } catch {
      // ignore corrupt storage
    } finally {
      setHydrated(true);
    }
  }, []);

  const persistDraft = useCallback(
    (showToast = false) => {
      try {
        const now = Date.now();
        const payload: ResumeDraft = {
          templateId,
          fullName,
          headline,
          email,
          phone,
          location,
          website,
          summary,
          skills,
          certifications,
          languages,
          experiences,
          education,
          photoSrc,
          updatedAt: now,
        };
        window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
        setDraftSavedAt(now);
        if (showToast) {
          emitAppleToast("Draft saved", "Your resume data is saved locally in this browser");
        }
      } catch {
        if (showToast) {
          onError?.("Could not save draft — local storage may be full.");
        }
      }
    },
    [
      templateId,
      fullName,
      headline,
      email,
      phone,
      location,
      website,
      summary,
      skills,
      certifications,
      languages,
      experiences,
      education,
      photoSrc,
      onError,
    ]
  );

  // Auto-save draft whenever fields change (after hydration)
  useEffect(() => {
    if (!hydrated) return;
    const t = window.setTimeout(() => persistDraft(false), 350);
    return () => window.clearTimeout(t);
  }, [hydrated, persistDraft]);

  const handleResetDraft = () => {
    setTemplateId(DEFAULT_DRAFT.templateId);
    setFullName(DEFAULT_DRAFT.fullName);
    setHeadline(DEFAULT_DRAFT.headline);
    setEmail(DEFAULT_DRAFT.email);
    setPhone(DEFAULT_DRAFT.phone);
    setLocation(DEFAULT_DRAFT.location);
    setWebsite(DEFAULT_DRAFT.website);
    setSummary(DEFAULT_DRAFT.summary);
    setSkills(DEFAULT_DRAFT.skills);
    setCertifications(DEFAULT_DRAFT.certifications);
    setLanguages(DEFAULT_DRAFT.languages);
    setExperiences(DEFAULT_DRAFT.experiences);
    setEducation(DEFAULT_DRAFT.education);
    setPhotoSrc(DEFAULT_DRAFT.photoSrc);
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore
    }
    setDraftSavedAt(null);
    emitAppleToast("Draft reset", "Restored default sample resume");
  };

  useEffect(() => {
    if (!photoSrc) {
      setPhotoImg(null);
      return;
    }
    loadImage(photoSrc).then(setPhotoImg).catch(() => setPhotoImg(null));
  }, [photoSrc]);

  const activeTemplate = useMemo(
    () => CV_TEMPLATES.find((t) => t.id === templateId) || CV_TEMPLATES[0],
    [templateId]
  );

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(CV_TEMPLATES.map((t) => t.category)))],
    []
  );

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CV_TEMPLATES.filter((t) => {
      if (catFilter !== "All" && t.category !== catFilter) return false;
      if (q && !t.name.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [catFilter, search]);

  const drawResume = useCallback(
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

      const isTwoCol = tpl.layout === "sidebar-left" || tpl.layout === "sidebar-right";

      if (isTwoCol) {
        const sideW = 248;
        const sideX = tpl.layout === "sidebar-left" ? 0 : W - sideW;
        const mainX = tpl.layout === "sidebar-left" ? sideW + 34 : 44;
        const mainW = W - sideW - 78;
        const darkSide = isDarkColor(tpl.sidebarBg);
        const sideText = darkSide ? "#f8fafc" : "#0f172a";
        const sideMuted = darkSide ? "#cbd5e1" : "#475569";

        // Sidebar background
        ctx.fillStyle = tpl.sidebarBg;
        ctx.fillRect(sideX, 0, sideW, H);

        let sy = 42;
        const scx = sideX + sideW / 2;

        // Profile photo or monogram
        if (photoImg) {
          const pSize = 116;
          ctx.save();
          ctx.beginPath();
          ctx.arc(scx, sy + pSize / 2, pSize / 2 + 3, 0, Math.PI * 2);
          ctx.strokeStyle = tpl.accent;
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(scx, sy + pSize / 2, pSize / 2, 0, Math.PI * 2);
          ctx.clip();
          const ratio = Math.max(pSize / photoImg.width, pSize / photoImg.height);
          const dw = photoImg.width * ratio;
          const dh = photoImg.height * ratio;
          ctx.drawImage(photoImg, scx - dw / 2, sy + pSize / 2 - dh / 2, dw, dh);
          ctx.restore();
          sy += pSize + 28;
        }

        const drawSideHeading = (lbl: string) => {
          ctx.textAlign = "left";
          ctx.textBaseline = "top";
          ctx.fillStyle = darkSide ? tpl.accent : tpl.primary;
          ctx.font = "bold 12px system-ui, sans-serif";
          ctx.fillText(lbl.toUpperCase(), sideX + 24, sy);
          sy += 18;
          ctx.strokeStyle = darkSide ? "rgba(255,255,255,0.18)" : "#cbd5e1";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(sideX + 24, sy);
          ctx.lineTo(sideX + sideW - 24, sy);
          ctx.stroke();
          sy += 12;
        };

        drawSideHeading("Contact");
        ctx.fillStyle = sideText;
        ctx.font = "500 12px system-ui, sans-serif";
        for (const item of [email, phone, location, website].filter(Boolean)) {
          for (const line of wrapText(ctx, item, sideW - 48)) {
            ctx.fillText(line, sideX + 24, sy);
            sy += 17;
          }
          sy += 4;
        }
        sy += 16;

        if (skills.trim()) {
          drawSideHeading("Skills");
          ctx.fillStyle = sideMuted;
          ctx.font = "500 12px system-ui, sans-serif";
          for (const line of wrapText(ctx, skills, sideW - 48)) {
            ctx.fillText(line, sideX + 24, sy);
            sy += 18;
          }
          sy += 16;
        }

        if (certifications.trim()) {
          drawSideHeading("Certifications");
          ctx.fillStyle = sideMuted;
          ctx.font = "500 12px system-ui, sans-serif";
          for (const line of wrapText(ctx, certifications, sideW - 48)) {
            ctx.fillText(line, sideX + 24, sy);
            sy += 18;
          }
          sy += 16;
        }

        if (languages.trim()) {
          drawSideHeading("Languages");
          ctx.fillStyle = sideMuted;
          ctx.font = "500 12px system-ui, sans-serif";
          for (const line of wrapText(ctx, languages, sideW - 48)) {
            ctx.fillText(line, sideX + 24, sy);
            sy += 18;
          }
        }

        // Main Column
        let my = 44;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 30px system-ui, sans-serif";
        ctx.fillText(fullName, mainX, my, mainW);
        my += 38;

        ctx.fillStyle = tpl.accent;
        ctx.font = "600 15px system-ui, sans-serif";
        ctx.fillText(headline, mainX, my, mainW);
        my += 32;

        const drawMainHeading = (title: string) => {
          ctx.textAlign = "left";
          ctx.fillStyle = tpl.primary;
          ctx.font = "bold 13px system-ui, sans-serif";
          ctx.fillText(title.toUpperCase(), mainX, my);
          my += 18;
          ctx.strokeStyle = tpl.accent;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(mainX, my);
          ctx.lineTo(mainX + mainW, my);
          ctx.stroke();
          my += 12;
        };

        if (summary.trim()) {
          drawMainHeading("Profile Summary");
          ctx.fillStyle = "#1e293b";
          ctx.font = "400 13px system-ui, sans-serif";
          for (const line of wrapText(ctx, summary, mainW)) {
            ctx.fillText(line, mainX, my);
            my += 19;
          }
          my += 14;
        }

        if (experiences.length > 0) {
          drawMainHeading("Work Experience");
          for (const exp of experiences) {
            ctx.textAlign = "left";
            ctx.fillStyle = "#0f172a";
            ctx.font = "bold 14px system-ui, sans-serif";
            ctx.fillText(exp.role, mainX, my, mainW - 110);

            ctx.textAlign = "right";
            ctx.fillStyle = "#64748b";
            ctx.font = "600 11.5px system-ui, sans-serif";
            ctx.fillText(exp.period, mainX + mainW, my);
            my += 18;

            ctx.textAlign = "left";
            ctx.fillStyle = tpl.accent;
            ctx.font = "600 12.5px system-ui, sans-serif";
            ctx.fillText(exp.company, mainX, my);
            my += 19;

            ctx.fillStyle = "#334155";
            ctx.font = "400 12.5px system-ui, sans-serif";
            for (const line of wrapText(ctx, exp.summary, mainW)) {
              ctx.fillText(line, mainX, my);
              my += 18;
            }
            my += 10;
          }
        }

        if (education.length > 0) {
          drawMainHeading("Education");
          for (const edu of education) {
            ctx.textAlign = "left";
            ctx.fillStyle = "#0f172a";
            ctx.font = "bold 13.5px system-ui, sans-serif";
            ctx.fillText(edu.degree, mainX, my, mainW - 100);

            ctx.textAlign = "right";
            ctx.fillStyle = "#64748b";
            ctx.font = "600 11.5px system-ui, sans-serif";
            ctx.fillText(edu.year, mainX + mainW, my);
            my += 18;

            ctx.textAlign = "left";
            ctx.fillStyle = "#475569";
            ctx.font = "500 12.5px system-ui, sans-serif";
            ctx.fillText(edu.school, mainX, my);
            my += 22;
          }
        }
      } else {
        // Single-column layouts (modern-header, accent-stripe, executive-classic, minimal-ats)
        if (tpl.layout === "accent-stripe") {
          ctx.fillStyle = tpl.accent;
          ctx.fillRect(0, 0, 14, H);
        }

        const pad = tpl.layout === "accent-stripe" ? 56 : 52;
        const maxW = W - pad * 2;
        let y = 46;

        if (tpl.layout === "modern-header") {
          ctx.fillStyle = tpl.primary;
          ctx.fillRect(0, 0, W, 134);
          ctx.fillStyle = tpl.accent;
          ctx.fillRect(0, 134, W, 5);

          let textStartX = pad;
          if (photoImg) {
            const pSize = 86;
            ctx.save();
            ctx.beginPath();
            ctx.arc(pad + pSize / 2, 24 + pSize / 2, pSize / 2, 0, Math.PI * 2);
            ctx.clip();
            const ratio = Math.max(pSize / photoImg.width, pSize / photoImg.height);
            const dw = photoImg.width * ratio;
            const dh = photoImg.height * ratio;
            ctx.drawImage(photoImg, pad + (pSize - dw) / 2, 24 + (pSize - dh) / 2, dw, dh);
            ctx.restore();
            textStartX = pad + pSize + 22;
          }

          ctx.textAlign = "left";
          ctx.textBaseline = "top";
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 30px system-ui, sans-serif";
          ctx.fillText(fullName, textStartX, 28, W - textStartX - pad);

          ctx.fillStyle = tpl.accent;
          ctx.font = "600 15px system-ui, sans-serif";
          ctx.fillText(headline, textStartX, 66, W - textStartX - pad);

          ctx.fillStyle = "#cbd5e1";
          ctx.font = "500 12px system-ui, sans-serif";
          ctx.fillText(`${email}   •   ${phone}   •   ${location}   •   ${website}`, textStartX, 98, W - textStartX - pad);
          y = 160;
        } else {
          ctx.textAlign = tpl.layout === "executive-classic" ? "center" : "left";
          ctx.textBaseline = "top";
          const xPos = tpl.layout === "executive-classic" ? W / 2 : pad;
          ctx.fillStyle = tpl.primary;
          ctx.font = `bold 30px ${tpl.layout === "executive-classic" ? "Georgia, serif" : "system-ui, sans-serif"}`;
          ctx.fillText(fullName, xPos, y, maxW);
          y += 38;

          ctx.fillStyle = tpl.accent;
          ctx.font = "600 15px system-ui, sans-serif";
          ctx.fillText(headline, xPos, y, maxW);
          y += 24;

          ctx.fillStyle = "#475569";
          ctx.font = "500 12px system-ui, sans-serif";
          ctx.fillText(`${email}  |  ${phone}  |  ${location}  |  ${website}`, xPos, y, maxW);
          y += 24;

          ctx.strokeStyle = tpl.primary;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(pad, y);
          ctx.lineTo(W - pad, y);
          ctx.stroke();
          y += 22;
        }

        const drawSectionHeading = (title: string) => {
          ctx.textAlign = "left";
          ctx.fillStyle = tpl.primary;
          ctx.font = "bold 12.5px system-ui, sans-serif";
          ctx.fillText(title.toUpperCase(), pad, y);
          y += 17;
          ctx.strokeStyle = "#cbd5e1";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(pad, y);
          ctx.lineTo(W - pad, y);
          ctx.stroke();
          y += 10;
        };

        if (summary.trim()) {
          drawSectionHeading("Professional Summary");
          ctx.fillStyle = "#1e293b";
          ctx.font = "400 13px system-ui, sans-serif";
          for (const line of wrapText(ctx, summary, maxW)) {
            ctx.fillText(line, pad, y);
            y += 19;
          }
          y += 12;
        }

        if (experiences.length > 0) {
          drawSectionHeading("Work Experience");
          for (const exp of experiences) {
            ctx.textAlign = "left";
            ctx.fillStyle = "#0f172a";
            ctx.font = "bold 14px system-ui, sans-serif";
            ctx.fillText(exp.role, pad, y, maxW - 120);

            ctx.textAlign = "right";
            ctx.fillStyle = "#475569";
            ctx.font = "600 12px system-ui, sans-serif";
            ctx.fillText(exp.period, W - pad, y);
            y += 18;

            ctx.textAlign = "left";
            ctx.fillStyle = tpl.accent;
            ctx.font = "600 12.5px system-ui, sans-serif";
            ctx.fillText(exp.company, pad, y);
            y += 19;

            ctx.fillStyle = "#334155";
            ctx.font = "400 12.5px system-ui, sans-serif";
            for (const line of wrapText(ctx, exp.summary, maxW)) {
              ctx.fillText(line, pad, y);
              y += 18;
            }
            y += 10;
          }
        }

        if (education.length > 0) {
          drawSectionHeading("Education");
          for (const edu of education) {
            ctx.textAlign = "left";
            ctx.fillStyle = "#0f172a";
            ctx.font = "bold 13.5px system-ui, sans-serif";
            ctx.fillText(edu.degree, pad, y, maxW - 110);

            ctx.textAlign = "right";
            ctx.fillStyle = "#475569";
            ctx.font = "600 12px system-ui, sans-serif";
            ctx.fillText(edu.year, W - pad, y);
            y += 18;

            ctx.textAlign = "left";
            ctx.fillStyle = "#475569";
            ctx.font = "500 12.5px system-ui, sans-serif";
            ctx.fillText(edu.school, pad, y);
            y += 22;
          }
          y += 6;
        }

        if (skills.trim()) {
          drawSectionHeading("Skills & Core Competencies");
          ctx.fillStyle = "#1e293b";
          ctx.font = "500 13px system-ui, sans-serif";
          for (const line of wrapText(ctx, skills, maxW)) {
            ctx.fillText(line, pad, y);
            y += 19;
          }
          y += 10;
        }

        if (certifications.trim() || languages.trim()) {
          drawSectionHeading("Certifications & Languages");
          ctx.fillStyle = "#334155";
          ctx.font = "500 12.5px system-ui, sans-serif";
          if (certifications.trim()) {
            for (const line of wrapText(ctx, `Certifications: ${certifications}`, maxW)) {
              ctx.fillText(line, pad, y);
              y += 18;
            }
          }
          if (languages.trim()) {
            for (const line of wrapText(ctx, `Languages: ${languages}`, maxW)) {
              ctx.fillText(line, pad, y);
              y += 18;
            }
          }
        }
      }

      ctx.restore();
    },
    [
      activeTemplate,
      fullName,
      headline,
      email,
      phone,
      location,
      website,
      summary,
      skills,
      certifications,
      languages,
      experiences,
      education,
      photoImg,
    ]
  );

  useEffect(() => {
    if (canvasRef.current) drawResume(canvasRef.current, 1);
  }, [drawResume]);

  const handleExportPdf = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const { jsPDF } = await import("jspdf");
      const off = document.createElement("canvas");
      drawResume(off, quality);
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.addImage(off.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
      doc.save(`resume-${fullName.toLowerCase().replace(/\s+/g, "-")}-${quality}x.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const handleExportImage = () => {
    const off = document.createElement("canvas");
    drawResume(off, quality);
    const mime =
      imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
    off.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `resume-${fullName.toLowerCase().replace(/\s+/g, "-")}-${quality}x.${imageFormat === "jpeg" ? "jpg" : imageFormat}`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      },
      mime,
      0.96
    );
  };

  return (
    <div className="space-y-5">
      {/* Top Bar: Template Picker + Draft Controls */}
      <div className="p-3.5 rounded-xl bg-bg-surface border border-border-base flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1 shrink-0">
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.primary }} />
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.accent }} />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-text-tertiary font-medium">
              Active CV Template ·{" "}
              <span className="text-success font-semibold">
                {draftSavedAt ? "Draft saved locally ✓" : "Auto-save ready"}
              </span>
            </div>
            <div className="text-sm font-bold text-text-primary truncate">
              {activeTemplate.name}{" "}
              <span className="text-xs font-semibold text-text-tertiary">({activeTemplate.category})</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => persistDraft(true)}
            className="px-3 py-2 rounded-lg border border-border-strong bg-bg-warm hover:bg-bg-elevated text-xs font-bold text-text-primary cursor-pointer"
          >
            Save Draft
          </button>
          <button
            type="button"
            onClick={handleResetDraft}
            className="px-3 py-2 rounded-lg border border-border-base text-xs font-semibold text-text-secondary hover:text-danger cursor-pointer"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="btn-primary px-4 py-2 text-xs shrink-0"
          >
            Choose Template ({CV_TEMPLATES.length} Designs)
          </button>
        </div>
      </div>

      {/* Portal Modal for 42+ CV Templates */}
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
              aria-label="Choose Resume Template"
              className="w-full max-w-5xl max-h-[85dvh] flex flex-col rounded-2xl bg-bg-surface border-2 border-border-strong shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 sm:px-6 py-3.5 border-b border-border-base bg-bg-warm flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-text-primary truncate">
                    Choose Resume / CV Template ({CV_TEMPLATES.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary truncate">
                    ATS-friendly, executive, modern tech, and two-column CV layouts.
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
                  placeholder="Search CV templates (e.g. ATS, Executive, Tech, Sidebar, Academic)..."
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
                        <ResumeMiniPreview tpl={tpl} />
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
        <div className="lg:col-span-6 space-y-4 lg:max-h-[760px] lg:overflow-y-auto lg:pr-1.5">
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              Personal Details
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Full Name</label>
                <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="input h-9 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Job Title / Headline</label>
                <input type="text" value={headline} onChange={(e) => setHeadline(e.target.value)} className="input h-9 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Email</label>
                <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} className="input h-9 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Phone</label>
                <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="input h-9 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Location</label>
                <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className="input h-9 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">LinkedIn / Portfolio</label>
                <input type="text" value={website} onChange={(e) => setWebsite(e.target.value)} className="input h-9 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-text-secondary mb-1">Profile Photo (Optional — for Header / Sidebar layouts)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const r = new FileReader();
                      r.onload = () => { if (typeof r.result === "string") setPhotoSrc(r.result); };
                      r.readAsDataURL(f);
                    }}
                    className="block w-full text-xs text-text-secondary file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border file:border-border-strong file:text-xs file:font-semibold file:bg-bg-elevated cursor-pointer"
                  />
                  {photoSrc && (
                    <button type="button" onClick={() => setPhotoSrc(null)} className="text-xs font-semibold text-danger cursor-pointer">
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-text-secondary mb-1">Professional Summary</label>
                <textarea rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} className="w-full rounded-lg border border-border-strong bg-bg-input p-2.5 text-xs text-text-primary outline-none focus:border-accent" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-text-secondary mb-1">Skills (comma-separated)</label>
                <input type="text" value={skills} onChange={(e) => setSkills(e.target.value)} className="input h-9 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Certifications</label>
                <input type="text" value={certifications} onChange={(e) => setCertifications(e.target.value)} className="input h-9 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Languages</label>
                <input type="text" value={languages} onChange={(e) => setLanguages(e.target.value)} className="input h-9 text-sm" />
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                Work Experience
              </h4>
              <button
                type="button"
                onClick={() =>
                  setExperiences([
                    ...experiences,
                    { role: "Role Title", company: "Company", period: "2024 – 2026", summary: "Key achievements..." },
                  ])
                }
                className="text-xs font-bold text-accent hover:underline cursor-pointer"
              >
                + Add Experience
              </button>
            </div>
            {experiences.map((exp, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-bg-warm/60 border border-border-base space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) => {
                      const next = [...experiences];
                      next[idx].role = e.target.value;
                      setExperiences(next);
                    }}
                    className="input h-8 text-xs font-bold flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => setExperiences(experiences.filter((_, i) => i !== idx))}
                    className="text-xs text-danger font-bold cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) => {
                      const next = [...experiences];
                      next[idx].company = e.target.value;
                      setExperiences(next);
                    }}
                    className="input h-8 text-xs"
                  />
                  <input
                    type="text"
                    value={exp.period}
                    onChange={(e) => {
                      const next = [...experiences];
                      next[idx].period = e.target.value;
                      setExperiences(next);
                    }}
                    className="input h-8 text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  value={exp.summary}
                  onChange={(e) => {
                    const next = [...experiences];
                    next[idx].summary = e.target.value;
                    setExperiences(next);
                  }}
                  className="w-full rounded-lg border border-border-strong bg-bg-input p-2 text-xs text-text-primary outline-none focus:border-accent"
                />
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                Education
              </h4>
              <button
                type="button"
                onClick={() =>
                  setEducation([...education, { degree: "Degree", school: "University", year: "2020 – 2024" }])
                }
                className="text-xs font-bold text-accent hover:underline cursor-pointer"
              >
                + Add Education
              </button>
            </div>
            {education.map((edu, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                <input
                  type="text"
                  value={edu.degree}
                  onChange={(e) => {
                    const next = [...education];
                    next[idx].degree = e.target.value;
                    setEducation(next);
                  }}
                  className="input h-8 text-xs"
                />
                <input
                  type="text"
                  value={edu.school}
                  onChange={(e) => {
                    const next = [...education];
                    next[idx].school = e.target.value;
                    setEducation(next);
                  }}
                  className="input h-8 text-xs"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={edu.year}
                    onChange={(e) => {
                      const next = [...education];
                      next[idx].year = e.target.value;
                      setEducation(next);
                    }}
                    className="input h-8 text-xs flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => setEducation(education.filter((_, i) => i !== idx))}
                    className="text-xs text-danger font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-20">
          <div className="p-4 rounded-xl bg-bg-warm border border-border-base flex flex-col items-center">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-text-tertiary mb-2">
              Live Resume Preview (A4 × {quality}x)
            </span>
            <canvas ref={canvasRef} className="w-full max-w-[440px] h-auto rounded-md shadow-md border border-black/15" />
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
                <option value={3}>3× Ultra (300+ DPI)</option>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button type="button" disabled={exporting} onClick={handleExportPdf} className="btn-primary w-full py-2.5 text-xs">
                {exporting ? "Generating..." : `Download Resume PDF (${quality}×)`}
              </button>
              <button type="button" disabled={exporting} onClick={handleExportImage} className="btn-secondary w-full py-2.5 text-xs">
                Download {imageFormat === "jpeg" ? "JPG" : imageFormat.toUpperCase()} ({quality}×)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
