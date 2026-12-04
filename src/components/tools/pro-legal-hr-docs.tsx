"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

export type LegalHrDocKind = "employment-offer-letter" | "nda-generator" | "meeting-minutes";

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

interface ActionItem {
  task: string;
  owner: string;
  due: string;
  status: string;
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

const META: Record<
  LegalHrDocKind,
  { title: string; prefix: string; categories: string[]; names: string[] }
> = {
  "employment-offer-letter": {
    title: "EMPLOYMENT OFFER LETTER",
    prefix: "OFR",
    categories: ["Corporate HR", "Tech & Startup", "Executive", "Remote & Contract", "Academic & Med", "Minimalist"],
    names: [
      "Corporate Navy Offer", "Enterprise Royal", "HR Emerald", "Official Slate",
      "Startup Electric", "SaaS Indigo", "Product Violet", "Cloud Cyan",
      "Executive Amber", "Advisory Rust", "Growth Green", "Leadership Cobalt",
      "Remote Coral", "Agency Magenta", "People Teal", "Warm Studio",
      "Exec Navy Gold", "Boardroom Ivory", "Prestige Burgundy", "Legal Charcoal",
      "Swiss Clean", "Monochrome Ink", "Nordic Ice", "Botanical Sage",
    ],
  },
  "nda-generator": {
    title: "NON-DISCLOSURE AGREEMENT",
    prefix: "NDA",
    categories: ["Corporate Legal", "Tech & IP", "M&A & Finance", "Creative & Agency", "Executive", "Minimalist"],
    names: [
      "Corporate Navy NDA", "Counsel Royal", "Compliance Emerald", "Legal Slate",
      "IP Electric", "SaaS Indigo", "R&D Violet", "Data Cyan",
      "Venture Amber", "M&A Rust", "Audit Green", "Capital Cobalt",
      "Agency Coral", "Studio Magenta", "Partner Teal", "Editorial Warm",
      "Exec Navy Gold", "Ivory Bronze", "Law Burgundy", "Charter Charcoal",
      "Swiss Clean", "Monochrome Ink", "Nordic Ice", "Botanical Sage",
    ],
  },
  "meeting-minutes": {
    title: "MEETING MINUTES",
    prefix: "MOM",
    categories: ["Board & Exec", "Agile & Product", "Operations", "Client Sync", "Academic & NGO", "Minimalist"],
    names: [
      "Boardroom Navy", "Executive Royal", "Governance Emerald", "Committee Slate",
      "Sprint Electric", "Product Indigo", "Design Violet", "Standup Cyan",
      "Ops Amber", "Project Rust", "Team Green", "Sync Cobalt",
      "Client Coral", "Agency Magenta", "Partner Teal", "Workshop Warm",
      "Exec Navy Gold", "Annual Ivory", "Council Burgundy", "Formal Charcoal",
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

function MiniPreview({ tpl }: { tpl: DocTemplate }) {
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
        <div className="space-y-1">
          <div className="w-full h-1 rounded-full bg-slate-300" />
          <div className="w-11/12 h-1 rounded-full bg-slate-300" />
          <div className="w-4/5 h-1 rounded-full bg-slate-300" />
          <div className="w-full h-1 rounded-full bg-slate-300" />
        </div>
      </div>

      <div className={`grid grid-cols-2 gap-2 ${tpl.layout === "left-stripe" ? "pl-2" : ""}`}>
        <div className="h-1 bg-slate-400 rounded-full" />
        <div className="h-1 bg-slate-400 rounded-full" />
      </div>
    </div>
  );
}

export function ProLegalHrDocTool({
  kind,
  onProcessing,
  onError,
}: ToolUIProps & { kind: LegalHrDocKind }) {
  const meta = META[kind];
  const draftKey = `fileswow-pro-legalhr-${kind}-v1`;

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
  const [orgName, setOrgName] = useState("Acme Technologies Pvt. Ltd.");
  const [orgInfo, setOrgInfo] = useState("450 Market Street, San Francisco, CA • hr@acmetech.com");
  const [docRef, setDocRef] = useState(`${meta.prefix}-2026-0412`);
  const [docDate, setDocDate] = useState(() => new Date().toISOString().slice(0, 10));

  // Offer Letter State
  const [candidateName, setCandidateName] = useState("Aarav Sharma");
  const [candidateEmail, setCandidateEmail] = useState("aarav.sharma@email.com");
  const [jobTitle, setJobTitle] = useState("Senior Full-Stack Engineer");
  const [department, setDepartment] = useState("Product Engineering");
  const [managerName, setManagerName] = useState("Elena Vance (VP Engineering)");
  const [startDate, setStartDate] = useState(() => new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
  const [offerExpiry, setOfferExpiry] = useState(() => new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const [employmentType, setEmploymentType] = useState("Full-Time • Hybrid");
  const [salaryText, setSalaryText] = useState("$125,000 / year + Performance Bonus");
  const [benefitsText, setBenefitsText] = useState("Health, Dental & Vision Insurance, 401(k) Match, 20 Days PTO");
  const [offerBody, setOfferBody] = useState(
    "We are delighted to offer you the position noted above at Acme Technologies. Your skills and experience will be a tremendous asset to our team.\n\nThis offer is contingent upon standard background verification and execution of our confidentiality agreement. Please sign below to confirm your acceptance."
  );

  // NDA State
  const [ndaType, setNdaType] = useState<"Mutual" | "One-Way">("Mutual");
  const [partyBName, setPartyBName] = useState("Northstar Consulting LLC");
  const [partyBInfo, setPartyBInfo] = useState("1200 Broadway, New York, NY • legal@northstar.co");
  const [ndaPurpose, setNdaPurpose] = useState("Evaluating a potential commercial & technology partnership");
  const [ndaTerm, setNdaTerm] = useState("3 Years from Effective Date");
  const [jurisdiction, setJurisdiction] = useState("State of California, USA");
  const [ndaClauses, setNdaClauses] = useState(
    "1. Definition of Confidential Information: Includes all non-public technical, financial, product, and business data disclosed orally or in writing.\n2. Obligations: The Receiving Party shall protect Confidential Information using at least reasonable care and use it solely for the Purpose.\n3. Exclusions: Excludes information that is publicly available, independently developed, or rightfully received from a third party.\n4. Return of Materials: Upon written request or termination, all confidential materials must be returned or destroyed."
  );

  // Meeting Minutes State
  const [meetingTitle, setMeetingTitle] = useState("Q4 Product Roadmap & Launch Sync");
  const [meetingTime, setMeetingTime] = useState("10:00 AM – 11:15 AM");
  const [meetingLocation, setMeetingLocation] = useState("Boardroom A / Zoom");
  const [facilitator, setFacilitator] = useState("Elena Vance (Chair)");
  const [attendees, setAttendees] = useState("Elena Vance, Alex Morgan, Jordan Blake, Sarah Jenkins");
  const [discussions, setDiscussions] = useState(
    "• Reviewed Q4 launch readiness across web and mobile apps.\n• Confirmed marketing campaign assets and press release timeline.\n• Approved cloud infrastructure scaling budget for launch week."
  );
  const [decisions, setDecisions] = useState(
    "• Launch date locked for December 15, 2026.\n• Weekly QA freeze begins every Thursday at 5:00 PM."
  );
  const [actionItems, setActionItems] = useState<ActionItem[]>([
    { task: "Finalize production deployment checklist", owner: "Alex Morgan", due: "2026-12-08", status: "In Progress" },
    { task: "Publish partner announcement blog", owner: "Jordan Blake", due: "2026-12-10", status: "Pending" },
    { task: "Complete load testing & security sign-off", owner: "Sarah Jenkins", due: "2026-12-12", status: "Done" },
  ]);

  const [signatory1, setSignatory1] = useState("Elena Vance");
  const [signatory1Title, setSignatory1Title] = useState("Authorized Signatory");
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

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(draftKey);
      if (raw) {
        const p = JSON.parse(raw);
        if (p.templateId) setTemplateId(p.templateId);
        if (typeof p.heading === "string") setHeading(p.heading);
        if (typeof p.orgName === "string") setOrgName(p.orgName);
        if (typeof p.orgInfo === "string") setOrgInfo(p.orgInfo);
        if (typeof p.docRef === "string") setDocRef(p.docRef);
        if (typeof p.docDate === "string") setDocDate(p.docDate);
        if (typeof p.candidateName === "string") setCandidateName(p.candidateName);
        if (typeof p.candidateEmail === "string") setCandidateEmail(p.candidateEmail);
        if (typeof p.jobTitle === "string") setJobTitle(p.jobTitle);
        if (typeof p.department === "string") setDepartment(p.department);
        if (typeof p.managerName === "string") setManagerName(p.managerName);
        if (typeof p.startDate === "string") setStartDate(p.startDate);
        if (typeof p.offerExpiry === "string") setOfferExpiry(p.offerExpiry);
        if (typeof p.employmentType === "string") setEmploymentType(p.employmentType);
        if (typeof p.salaryText === "string") setSalaryText(p.salaryText);
        if (typeof p.benefitsText === "string") setBenefitsText(p.benefitsText);
        if (typeof p.offerBody === "string") setOfferBody(p.offerBody);
        if (p.ndaType) setNdaType(p.ndaType);
        if (typeof p.partyBName === "string") setPartyBName(p.partyBName);
        if (typeof p.partyBInfo === "string") setPartyBInfo(p.partyBInfo);
        if (typeof p.ndaPurpose === "string") setNdaPurpose(p.ndaPurpose);
        if (typeof p.ndaTerm === "string") setNdaTerm(p.ndaTerm);
        if (typeof p.jurisdiction === "string") setJurisdiction(p.jurisdiction);
        if (typeof p.ndaClauses === "string") setNdaClauses(p.ndaClauses);
        if (typeof p.meetingTitle === "string") setMeetingTitle(p.meetingTitle);
        if (typeof p.meetingTime === "string") setMeetingTime(p.meetingTime);
        if (typeof p.meetingLocation === "string") setMeetingLocation(p.meetingLocation);
        if (typeof p.facilitator === "string") setFacilitator(p.facilitator);
        if (typeof p.attendees === "string") setAttendees(p.attendees);
        if (typeof p.discussions === "string") setDiscussions(p.discussions);
        if (typeof p.decisions === "string") setDecisions(p.decisions);
        if (Array.isArray(p.actionItems)) setActionItems(p.actionItems);
        if (typeof p.signatory1 === "string") setSignatory1(p.signatory1);
        if (typeof p.signatory1Title === "string") setSignatory1Title(p.signatory1Title);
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
            templateId,
            heading,
            orgName,
            orgInfo,
            docRef,
            docDate,
            candidateName,
            candidateEmail,
            jobTitle,
            department,
            managerName,
            startDate,
            offerExpiry,
            employmentType,
            salaryText,
            benefitsText,
            offerBody,
            ndaType,
            partyBName,
            partyBInfo,
            ndaPurpose,
            ndaTerm,
            jurisdiction,
            ndaClauses,
            meetingTitle,
            meetingTime,
            meetingLocation,
            facilitator,
            attendees,
            discussions,
            decisions,
            actionItems,
            signatory1,
            signatory1Title,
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
    draftKey,
    templateId,
    heading,
    orgName,
    orgInfo,
    docRef,
    docDate,
    candidateName,
    candidateEmail,
    jobTitle,
    department,
    managerName,
    startDate,
    offerExpiry,
    employmentType,
    salaryText,
    benefitsText,
    offerBody,
    ndaType,
    partyBName,
    partyBInfo,
    ndaPurpose,
    ndaTerm,
    jurisdiction,
    ndaClauses,
    meetingTitle,
    meetingTime,
    meetingLocation,
    facilitator,
    attendees,
    discussions,
    decisions,
    actionItems,
    signatory1,
    signatory1Title,
    showQr,
    logoSrc,
    sigSrc,
  ]);

  const handleReset = () => {
    setTemplateId(templates[0].id);
    setHeading(meta.title);
    setOrgName("Acme Technologies Pvt. Ltd.");
    setOrgInfo("450 Market Street, San Francisco, CA • hr@acmetech.com");
    setDocRef(`${meta.prefix}-2026-0412`);
    setDocDate(new Date().toISOString().slice(0, 10));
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
          await QRCode.toCanvas(qrCanvas, `${meta.prefix}:${docRef}|DATE:${docDate}|ORG:${orgName}`, {
            width: 78,
            margin: 1,
            color: { dark: "#0f172a", light: "#ffffff" },
          });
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
        ctx.fillRect(0, 0, W, 118);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 118, W, 5);
      } else {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(pad, 108, W - pad * 2, 2.5);
      }

      const darkHdr =
        tpl.layout === "corporate-band" ||
        tpl.layout === "split-banner" ||
        tpl.layout === "executive-gold";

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
      ctx.fillText(orgName || "Organization", textX, 34, W - textX - 240);
      ctx.fillStyle = darkHdr ? "rgba(255,255,255,0.8)" : "#64748b";
      ctx.font = "500 11.5px system-ui, sans-serif";
      ctx.fillText(orgInfo || "", textX, 64, W - textX - 240);

      ctx.textAlign = "right";
      ctx.fillStyle = tpl.accent;
      ctx.font = "bold 12px monospace";
      ctx.fillText(
        kind === "nda-generator" ? `${ndaType.toUpperCase()} ${heading}` : heading,
        W - pad,
        34
      );
      ctx.fillStyle = darkHdr ? "#ffffff" : tpl.primary;
      ctx.font = "bold 16px system-ui, sans-serif";
      ctx.fillText(docRef, W - pad, 56);
      ctx.fillStyle = darkHdr ? "rgba(255,255,255,0.8)" : "#64748b";
      ctx.font = "500 11.5px system-ui, sans-serif";
      ctx.fillText(`Date: ${docDate}`, W - pad, 80);

      let y = 148;
      const boxW = W - pad * 2;

      if (kind === "employment-offer-letter") {
        // Candidate & Offer Summary Grid
        ctx.fillStyle = tpl.tint;
        ctx.fillRect(pad, y, boxW, 136);
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(pad, y, boxW, 136);

        const col1 = pad + 18;
        const col2 = W / 2 + 12;
        const rows: [string, string, number, number][] = [
          ["Candidate", candidateName, col1, y + 16],
          ["Email", candidateEmail, col2, y + 16],
          ["Position", jobTitle, col1, y + 44],
          ["Department", department, col2, y + 44],
          ["Start Date", startDate, col1, y + 72],
          ["Offer Expires", offerExpiry, col2, y + 72],
          ["Employment", employmentType, col1, y + 100],
          ["Reporting To", managerName, col2, y + 100],
        ];
        ctx.textAlign = "left";
        for (const [k, v, rx, ry] of rows) {
          ctx.fillStyle = "#64748b";
          ctx.font = "600 11.5px system-ui, sans-serif";
          ctx.fillText(`${k}:`, rx, ry);
          ctx.fillStyle = "#0f172a";
          ctx.font = "bold 12px system-ui, sans-serif";
          ctx.fillText(v || "-", rx + 95, ry, 215);
        }

        y += 160;
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 13px system-ui, sans-serif";
        ctx.fillText(`Dear ${candidateName},`, pad, y);
        y += 24;

        ctx.fillStyle = "#334155";
        ctx.font = "400 12.5px system-ui, sans-serif";
        for (const line of wrapText(ctx, offerBody, boxW).slice(0, 7)) {
          ctx.fillText(line, pad, y);
          y += 19;
        }

        y += 14;
        ctx.fillStyle = tpl.tint;
        ctx.fillRect(pad, y, boxW, 88);
        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(pad, y, boxW, 88);
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.fillText("COMPENSATION & BENEFITS SUMMARY", pad + 16, y + 14);
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 14px system-ui, sans-serif";
        ctx.fillText(`Base Compensation: ${salaryText}`, pad + 16, y + 38, boxW - 32);
        ctx.fillStyle = "#475569";
        ctx.font = "500 12px system-ui, sans-serif";
        ctx.fillText(`Benefits: ${benefitsText}`, pad + 16, y + 62, boxW - 32);
      } else if (kind === "nda-generator") {
        // NDA Parties
        ctx.fillStyle = tpl.tint;
        ctx.fillRect(pad, y, boxW, 108);
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(pad, y, boxW, 108);

        ctx.textAlign = "left";
        ctx.fillStyle = "#64748b";
        ctx.font = "bold 10.5px system-ui, sans-serif";
        ctx.fillText(ndaType === "Mutual" ? "PARTY A (DISCLOSING / RECEIVING)" : "DISCLOSING PARTY", pad + 16, y + 14);
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 13.5px system-ui, sans-serif";
        ctx.fillText(orgName, pad + 16, y + 32, 315);
        ctx.fillStyle = "#475569";
        ctx.font = "500 11px system-ui, sans-serif";
        ctx.fillText(orgInfo, pad + 16, y + 54, 315);

        const rightX = W / 2 + 18;
        ctx.fillStyle = "#64748b";
        ctx.font = "bold 10.5px system-ui, sans-serif";
        ctx.fillText(ndaType === "Mutual" ? "PARTY B (DISCLOSING / RECEIVING)" : "RECEIVING PARTY", rightX, y + 14);
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 13.5px system-ui, sans-serif";
        ctx.fillText(partyBName, rightX, y + 32, 315);
        ctx.fillStyle = "#475569";
        ctx.font = "500 11px system-ui, sans-serif";
        ctx.fillText(partyBInfo, rightX, y + 54, 315);

        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.fillText(`Term: ${ndaTerm}   |   Jurisdiction: ${jurisdiction}`, pad + 16, y + 84, boxW - 32);

        y += 130;
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 12.5px system-ui, sans-serif";
        ctx.fillText("PURPOSE OF DISCLOSURE", pad, y);
        y += 20;
        ctx.fillStyle = "#334155";
        ctx.font = "400 12px system-ui, sans-serif";
        for (const line of wrapText(ctx, ndaPurpose, boxW).slice(0, 3)) {
          ctx.fillText(line, pad, y);
          y += 17;
        }

        y += 14;
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 12.5px system-ui, sans-serif";
        ctx.fillText("CONFIDENTIALITY TERMS & COVENANTS", pad, y);
        y += 22;
        ctx.fillStyle = "#334155";
        ctx.font = "400 11.8px system-ui, sans-serif";
        for (const line of wrapText(ctx, ndaClauses, boxW).slice(0, 18)) {
          ctx.fillText(line, pad, y);
          y += 17;
        }
      } else {
        // Meeting Minutes
        ctx.fillStyle = tpl.tint;
        ctx.fillRect(pad, y, boxW, 100);
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(pad, y, boxW, 100);

        ctx.textAlign = "left";
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 15px system-ui, sans-serif";
        ctx.fillText(meetingTitle, pad + 16, y + 14, boxW - 32);
        ctx.fillStyle = "#334155";
        ctx.font = "500 11.5px system-ui, sans-serif";
        ctx.fillText(`Time: ${meetingTime}   •   Location: ${meetingLocation}   •   Chair: ${facilitator}`, pad + 16, y + 42, boxW - 32);
        ctx.fillText(`Attendees: ${attendees}`, pad + 16, y + 66, boxW - 32);

        y += 120;
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.fillText("KEY DISCUSSIONS", pad, y);
        y += 18;
        ctx.fillStyle = "#334155";
        ctx.font = "400 11.8px system-ui, sans-serif";
        for (const line of wrapText(ctx, discussions, boxW).slice(0, 6)) {
          ctx.fillText(line, pad, y);
          y += 17;
        }

        y += 12;
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.fillText("DECISIONS MADE", pad, y);
        y += 18;
        ctx.fillStyle = "#334155";
        ctx.font = "400 11.8px system-ui, sans-serif";
        for (const line of wrapText(ctx, decisions, boxW).slice(0, 4)) {
          ctx.fillText(line, pad, y);
          y += 17;
        }

        y += 14;
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.fillText("ACTION ITEMS", pad, y);
        y += 18;

        ctx.fillStyle = tpl.primary;
        ctx.fillRect(pad, y, boxW, 34);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.fillText("ACTION TASK", pad + 12, y + 11);
        ctx.fillText("OWNER", W - pad - 250, y + 11);
        ctx.fillText("DUE DATE", W - pad - 145, y + 11);
        ctx.textAlign = "right";
        ctx.fillText("STATUS", W - pad - 12, y + 11);
        y += 34;

        for (let i = 0; i < actionItems.slice(0, 6).length; i++) {
          const it = actionItems[i];
          if (i % 2 === 1) {
            ctx.fillStyle = "#f8fafc";
            ctx.fillRect(pad, y, boxW, 34);
          }
          ctx.textAlign = "left";
          ctx.fillStyle = "#0f172a";
          ctx.font = "500 11.5px system-ui, sans-serif";
          ctx.fillText(it.task || "-", pad + 12, y + 11, boxW - 275);
          ctx.fillText(it.owner || "-", W - pad - 250, y + 11, 95);
          ctx.fillText(it.due || "-", W - pad - 145, y + 11);
          ctx.textAlign = "right";
          ctx.fillStyle = tpl.accent;
          ctx.font = "bold 11px system-ui, sans-serif";
          ctx.fillText(it.status || "Pending", W - pad - 12, y + 11);

          ctx.strokeStyle = "#e2e8f0";
          ctx.beginPath();
          ctx.moveTo(pad, y + 34);
          ctx.lineTo(W - pad, y + 34);
          ctx.stroke();
          y += 34;
        }
      }

      // Dual Signature Footer + QR
      const sigY = H - 150;
      const sigW = qrCanvas ? 235 : 290;

      if (sigImg) {
        const r = Math.min(40 / sigImg.height, 130 / sigImg.width);
        ctx.drawImage(sigImg, pad, sigY - sigImg.height * r - 6, sigImg.width * r, sigImg.height * r);
      }

      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(pad, sigY);
      ctx.lineTo(pad + sigW, sigY);
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.fillText(`${signatory1} — ${signatory1Title}`, pad, sigY + 8, sigW);
      ctx.fillStyle = "#64748b";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(`For ${orgName}`, pad, sigY + 25, sigW);

      const s2X = pad + sigW + 32;
      ctx.strokeStyle = "#94a3b8";
      ctx.beginPath();
      ctx.moveTo(s2X, sigY);
      ctx.lineTo(s2X + sigW, sigY);
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 12px system-ui, sans-serif";
      const s2Label =
        kind === "employment-offer-letter"
          ? `${candidateName} (Acceptance)`
          : kind === "nda-generator"
          ? `${partyBName} (Receiving Party)`
          : "Minutes Approved By";
      ctx.fillText(s2Label, s2X, sigY + 8, sigW);
      ctx.fillStyle = "#64748b";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText("Date: _______________", s2X, sigY + 25, sigW);

      if (qrCanvas) {
        ctx.drawImage(qrCanvas, W - pad - 78, sigY - 32, 78, 78);
      }

      ctx.restore();
    },
    [
      activeTemplate,
      kind,
      meta.prefix,
      heading,
      orgName,
      orgInfo,
      docRef,
      docDate,
      candidateName,
      candidateEmail,
      jobTitle,
      department,
      managerName,
      startDate,
      offerExpiry,
      employmentType,
      salaryText,
      benefitsText,
      offerBody,
      ndaType,
      partyBName,
      partyBInfo,
      ndaPurpose,
      ndaTerm,
      jurisdiction,
      ndaClauses,
      meetingTitle,
      meetingTime,
      meetingLocation,
      facilitator,
      attendees,
      discussions,
      decisions,
      actionItems,
      signatory1,
      signatory1Title,
      showQr,
      logoSrc,
      sigSrc,
    ]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    (async () => {
      if (!cancelled) await drawDoc(canvas, 1);
    })();
    return () => {
      cancelled = true;
    };
  }, [drawDoc]);

  const handleExportImage = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const off = document.createElement("canvas");
      await drawDoc(off, quality);
      const mime =
        imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
      off.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `${kind}-${(docRef || "doc").toLowerCase()}-${quality}x.${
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
      await drawDoc(off, quality);
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.addImage(off.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
      doc.save(`${kind}-${(docRef || "doc").toLowerCase()}.pdf`);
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
              Active Template ·{" "}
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
            Choose Template ({templates.length} Designs)
          </button>
        </div>
      </div>

      {/* Main Two-Column Editor + Sticky Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 lg:max-h-[750px] lg:overflow-y-auto lg:pr-1.5 space-y-4">
          {/* Organization & Header */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Organization & Document</h3>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs font-semibold text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <input
                type="text"
                value={docRef}
                onChange={(e) => setDocRef(e.target.value)}
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
            </div>
            <input
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="Organization Name"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <input
              type="text"
              value={orgInfo}
              onChange={(e) => setOrgInfo(e.target.value)}
              placeholder="Address / Email"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <div className="grid grid-cols-2 gap-2 items-center">
              <input
                type="date"
                value={docDate}
                onChange={(e) => setDocDate(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary"
              />
              <div className="flex items-center gap-1.5">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e.target.files?.[0] || null, setLogoSrc)}
                  className="w-full text-[11px] text-text-secondary file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-[#087CF5]/10 file:text-[#087CF5] cursor-pointer"
                />
                {logoSrc && (
                  <button type="button" onClick={() => setLogoSrc(null)} className="text-xs text-danger font-bold cursor-pointer">
                    ✕
                  </button>
                )}
              </div>
            </div>
          </div>

          {kind === "employment-offer-letter" && (
            <>
              <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
                <h3 className="text-sm font-bold text-text-primary">Candidate & Role Details</h3>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" value={candidateName} onChange={(e) => setCandidateName(e.target.value)} placeholder="Candidate Name" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                  <input type="text" value={candidateEmail} onChange={(e) => setCandidateEmail(e.target.value)} placeholder="Candidate Email" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                  <input type="text" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Job Title" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                  <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="Department" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                  <input type="text" value={managerName} onChange={(e) => setManagerName(e.target.value)} placeholder="Reporting Manager" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                  <input type="text" value={employmentType} onChange={(e) => setEmploymentType(e.target.value)} placeholder="Type (Full-Time)" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                  <div>
                    <label className="block text-[10px] text-text-secondary mb-0.5">Start Date</label>
                    <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-text-secondary mb-0.5">Offer Expiry</label>
                    <input type="date" value={offerExpiry} onChange={(e) => setOfferExpiry(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                  </div>
                </div>
                <input type="text" value={salaryText} onChange={(e) => setSalaryText(e.target.value)} placeholder="Salary / Compensation" className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs font-semibold text-text-primary" />
                <input type="text" value={benefitsText} onChange={(e) => setBenefitsText(e.target.value)} placeholder="Benefits Summary" className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                <textarea rows={4} value={offerBody} onChange={(e) => setOfferBody(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary resize-none" />
              </div>
            </>
          )}

          {kind === "nda-generator" && (
            <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-text-primary">NDA Type & Parties</h3>
                <div className="flex gap-1.5">
                  {(["Mutual", "One-Way"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setNdaType(t)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer ${
                        ndaType === t ? "bg-[#087CF5] text-white border-[#087CF5]" : "bg-bg-base text-text-secondary border-border-base"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <input type="text" value={partyBName} onChange={(e) => setPartyBName(e.target.value)} placeholder="Other Party Name" className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
              <input type="text" value={partyBInfo} onChange={(e) => setPartyBInfo(e.target.value)} placeholder="Other Party Address / Email" className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
              <div className="grid grid-cols-2 gap-2">
                <input type="text" value={ndaTerm} onChange={(e) => setNdaTerm(e.target.value)} placeholder="Confidentiality Term" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                <input type="text" value={jurisdiction} onChange={(e) => setJurisdiction(e.target.value)} placeholder="Governing Law" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
              </div>
              <input type="text" value={ndaPurpose} onChange={(e) => setNdaPurpose(e.target.value)} placeholder="Purpose of Disclosure" className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
              <textarea rows={5} value={ndaClauses} onChange={(e) => setNdaClauses(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary resize-none" />
            </div>
          )}

          {kind === "meeting-minutes" && (
            <>
              <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
                <h3 className="text-sm font-bold text-text-primary">Meeting Details</h3>
                <input type="text" value={meetingTitle} onChange={(e) => setMeetingTitle(e.target.value)} placeholder="Meeting Title" className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs font-semibold text-text-primary" />
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" value={meetingTime} onChange={(e) => setMeetingTime(e.target.value)} placeholder="Time" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                  <input type="text" value={meetingLocation} onChange={(e) => setMeetingLocation(e.target.value)} placeholder="Location" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                </div>
                <input type="text" value={facilitator} onChange={(e) => setFacilitator(e.target.value)} placeholder="Facilitator / Chair" className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                <input type="text" value={attendees} onChange={(e) => setAttendees(e.target.value)} placeholder="Attendees" className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
                <textarea rows={3} value={discussions} onChange={(e) => setDiscussions(e.target.value)} placeholder="Key Discussions" className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary resize-none" />
                <textarea rows={2} value={decisions} onChange={(e) => setDecisions(e.target.value)} placeholder="Decisions Made" className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary resize-none" />
              </div>

              <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-text-primary">Action Items ({actionItems.length})</h3>
                  <button
                    type="button"
                    onClick={() => setActionItems((p) => [...p, { task: "New Action Item", owner: "Owner", due: docDate, status: "Pending" }])}
                    className="text-xs font-semibold text-[#087CF5] hover:underline cursor-pointer"
                  >
                    + Add Action
                  </button>
                </div>
                {actionItems.map((it, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                    <input type="text" value={it.task} onChange={(e) => setActionItems((p) => p.map((x, i) => (i === idx ? { ...x, task: e.target.value } : x)))} className="col-span-5 px-2 py-1 rounded bg-bg-base border border-border-base text-xs text-text-primary" />
                    <input type="text" value={it.owner} onChange={(e) => setActionItems((p) => p.map((x, i) => (i === idx ? { ...x, owner: e.target.value } : x)))} className="col-span-3 px-2 py-1 rounded bg-bg-base border border-border-base text-xs text-text-primary" />
                    <input type="text" value={it.status} onChange={(e) => setActionItems((p) => p.map((x, i) => (i === idx ? { ...x, status: e.target.value } : x)))} className="col-span-3 px-2 py-1 rounded bg-bg-base border border-border-base text-xs text-text-primary" />
                    <button type="button" onClick={() => setActionItems((p) => p.filter((_, i) => i !== idx))} className="col-span-1 text-xs text-danger font-bold cursor-pointer">✕</button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Signatures */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Signature & QR</h3>
            <div className="grid grid-cols-2 gap-2">
              <input type="text" value={signatory1} onChange={(e) => setSignatory1(e.target.value)} placeholder="Signatory Name" className="px-3 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
              <input type="text" value={signatory1Title} onChange={(e) => setSignatory1Title(e.target.value)} placeholder="Title" className="px-3 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e.target.files?.[0] || null, setSigSrc)}
                className="text-xs text-text-secondary file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#087CF5]/10 file:text-[#087CF5] cursor-pointer"
              />
              {sigSrc && (
                <button type="button" onClick={() => setSigSrc(null)} className="text-xs text-danger font-semibold cursor-pointer">
                  Remove
                </button>
              )}
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
              <input type="checkbox" checked={showQr} onChange={(e) => setShowQr(e.target.checked)} className="rounded border-border-base accent-[#087CF5]" />
              Include Verification QR Code
            </label>
          </div>
        </div>

        {/* Sticky Preview */}
        <div className="lg:col-span-7 lg:sticky lg:top-6 space-y-4">
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-text-tertiary">
                Live {meta.title} Preview (A4 Portrait)
              </span>
              <span className="text-xs text-text-tertiary">210 × 297 mm</span>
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
                <button type="button" disabled={exporting} onClick={handleExportImage} className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-primary hover:border-[#087CF5] transition-colors cursor-pointer disabled:opacity-50">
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

      {/* Template Modal */}
      {showTemplateModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-5xl max-h-[88vh] rounded-2xl bg-bg-surface border border-border-base shadow-2xl flex flex-col overflow-hidden">
              <div className="p-4 border-b border-border-base flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-text-primary">
                    Choose Template ({templates.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary">Select a layout and color theme.</p>
                </div>
                <button type="button" onClick={() => setShowTemplateModal(false)} className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-primary cursor-pointer">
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
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        modalCategory === cat ? "bg-[#087CF5] text-white" : "bg-bg-surface text-text-secondary border border-border-base"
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
                  className="px-3 py-1.5 rounded-lg bg-bg-surface border border-border-base text-xs text-text-primary w-full sm:w-52"
                />
              </div>

              <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {filteredModalTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setTemplateId(tpl.id);
                      setShowTemplateModal(false);
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer hover:shadow-md ${
                      tpl.id === templateId ? "border-[#087CF5] ring-2 ring-[#087CF5]/25 bg-[#087CF5]/5" : "border-border-base bg-bg-base"
                    }`}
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
