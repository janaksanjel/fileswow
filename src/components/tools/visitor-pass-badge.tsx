"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

type PassLayout =
  | "lanyard-top"
  | "side-stripe"
  | "vip-dark"
  | "split-badge"
  | "minimal-swiss"
  | "event-ticket";

type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;

interface PassTemplate {
  id: string;
  name: string;
  category:
    | "Corporate Office"
    | "Tech Conference"
    | "VIP & Executive"
    | "Hospital & Lab"
    | "School & Campus"
    | "Festival & Media";
  bg: string;
  primary: string;
  accent: string;
  text: string;
  muted: string;
  isDark?: boolean;
  layout: PassLayout;
  defaultRole: string;
  defaultZone: string;
}

const PASS_TEMPLATES: PassTemplate[] = [
  // Corporate Office (4)
  { id: "corp-visitor", name: "Corporate Visitor Navy", category: "Corporate Office", bg: "#ffffff", primary: "#101A30", accent: "#087CF5", text: "#0f172a", muted: "#475569", layout: "lanyard-top", defaultRole: "VISITOR", defaultZone: "Lobby & Floor 3" },
  { id: "corp-contractor", name: "Contractor Amber Stripe", category: "Corporate Office", bg: "#ffffff", primary: "#1e293b", accent: "#d97706", text: "#0f172a", muted: "#475569", layout: "side-stripe", defaultRole: "CONTRACTOR", defaultZone: "Facilities & Tech" },
  { id: "corp-guest", name: "Executive Guest Split", category: "Corporate Office", bg: "#ffffff", primary: "#1e3a8a", accent: "#38bdf8", text: "#0f172a", muted: "#475569", layout: "split-badge", defaultRole: "GUEST", defaultZone: "Boardroom Wing" },
  { id: "corp-swiss", name: "Minimal Office Check-In", category: "Corporate Office", bg: "#ffffff", primary: "#0f172a", accent: "#087CF5", text: "#0f172a", muted: "#64748b", layout: "minimal-swiss", defaultRole: "VISITOR", defaultZone: "Reception & Conf." },

  // Tech Conference (4)
  { id: "tech-speaker", name: "Tech Summit Speaker", category: "Tech Conference", bg: "#ffffff", primary: "#4f46e5", accent: "#06b6d4", text: "#0f172a", muted: "#475569", layout: "event-ticket", defaultRole: "SPEAKER", defaultZone: "Main Stage & Green Room" },
  { id: "tech-attendee", name: "Developer Conf Pass", category: "Tech Conference", bg: "#090e1a", primary: "#087CF5", accent: "#36B9FF", text: "#f8fafc", muted: "#94a3b8", isDark: true, layout: "vip-dark", defaultRole: "ATTENDEE", defaultZone: "All Expo & Tracks" },
  { id: "tech-hackathon", name: "Hackathon Neon Violet", category: "Tech Conference", bg: "#ffffff", primary: "#713BFA", accent: "#20B7FF", text: "#1e1b4b", muted: "#475569", layout: "lanyard-top", defaultRole: "HACKER", defaultZone: "24h Lab & Lounge" },
  { id: "tech-sponsor", name: "Expo Exhibitor Cyan", category: "Tech Conference", bg: "#f8fbff", primary: "#0284c7", accent: "#10b981", text: "#0c4a6e", muted: "#475569", layout: "side-stripe", defaultRole: "EXHIBITOR", defaultZone: "Expo Hall A-C" },

  // VIP & Executive (4)
  { id: "vip-gold", name: "VIP Black & Gold Foil", category: "VIP & Executive", bg: "#0e0e11", primary: "#d4af37", accent: "#f3d58d", text: "#fefce8", muted: "#a1a1aa", isDark: true, layout: "vip-dark", defaultRole: "VIP", defaultZone: "All Access + Lounge" },
  { id: "vip-royal", name: "Royal Navy & Gold", category: "VIP & Executive", bg: "#0c1427", primary: "#e5c158", accent: "#38bdf8", text: "#ffffff", muted: "#cbd5e1", isDark: true, layout: "vip-dark", defaultRole: "KEYNOTE", defaultZone: "Backstage & VIP" },
  { id: "vip-velvet", name: "Burgundy Gala VIP", category: "VIP & Executive", bg: "#26080f", primary: "#f3d58d", accent: "#fb7185", text: "#fff1f2", muted: "#e2b6be", isDark: true, layout: "vip-dark", defaultRole: "VIP GUEST", defaultZone: "Gala Hall & Terrace" },
  { id: "vip-ivory", name: "Champagne Executive", category: "VIP & Executive", bg: "#fcfaf3", primary: "#78350f", accent: "#c59b27", text: "#291808", muted: "#78532a", layout: "split-badge", defaultRole: "DELEGATE", defaultZone: "Summit Suites" },

  // Hospital & Lab (4)
  { id: "med-clinic", name: "Medical Center Teal", category: "Hospital & Lab", bg: "#ffffff", primary: "#0d9488", accent: "#2dd4bf", text: "#042f2e", muted: "#475569", layout: "lanyard-top", defaultRole: "VISITOR", defaultZone: "Ward 2B • Visiting Hours" },
  { id: "med-lab", name: "Biotech Lab Escort", category: "Hospital & Lab", bg: "#ffffff", primary: "#0369a1", accent: "#0ea5e9", text: "#0f172a", muted: "#475569", layout: "side-stripe", defaultRole: "ESCORT REQ.", defaultZone: "Cleanroom Level 1" },
  { id: "med-vendor", name: "Pharma Vendor Badge", category: "Hospital & Lab", bg: "#f8fcfb", primary: "#064e3b", accent: "#10b981", text: "#022c22", muted: "#475569", layout: "split-badge", defaultRole: "VENDOR", defaultZone: "Procurement & Pharmacy" },
  { id: "med-clean", name: "Clinic Minimal White", category: "Hospital & Lab", bg: "#ffffff", primary: "#1e293b", accent: "#0d9488", text: "#0f172a", muted: "#64748b", layout: "minimal-swiss", defaultRole: "PATIENT GUEST", defaultZone: "Outpatient Wing" },

  // School & Campus (4)
  { id: "edu-campus", name: "University Campus Blue", category: "School & Campus", bg: "#ffffff", primary: "#1e3a8a", accent: "#f59e0b", text: "#0f172a", muted: "#475569", layout: "lanyard-top", defaultRole: "CAMPUS GUEST", defaultZone: "Main Quad & Library" },
  { id: "edu-parent", name: "School Parent Visitor", category: "School & Campus", bg: "#fffdf9", primary: "#15803d", accent: "#84cc16", text: "#14532d", muted: "#4d6b3c", layout: "side-stripe", defaultRole: "PARENT", defaultZone: "Admin & Auditorium" },
  { id: "edu-alum", name: "Alumni Homecoming", category: "School & Campus", bg: "#ffffff", primary: "#7f1d1d", accent: "#d4af37", text: "#291414", muted: "#57534e", layout: "split-badge", defaultRole: "ALUMNI", defaultZone: "All Campus Events" },
  { id: "edu-vol", name: "Campus Volunteer", category: "School & Campus", bg: "#f4f8fc", primary: "#0284c7", accent: "#38bdf8", text: "#0f172a", muted: "#475569", layout: "minimal-swiss", defaultRole: "VOLUNTEER", defaultZone: "Student Union" },

  // Festival & Media (4)
  { id: "med-press", name: "Press & Media Crimson", category: "Festival & Media", bg: "#ffffff", primary: "#be123c", accent: "#fb7185", text: "#18181b", muted: "#52525b", layout: "event-ticket", defaultRole: "PRESS / MEDIA", defaultZone: "Media Pit & Press Room" },
  { id: "fest-crew", name: "Backstage Crew Orange", category: "Festival & Media", bg: "#18181b", primary: "#f97316", accent: "#facc15", text: "#fafafa", muted: "#a1a1aa", isDark: true, layout: "vip-dark", defaultRole: "CREW", defaultZone: "Stage & Production" },
  { id: "fest-artist", name: "Artist & Talent Pass", category: "Festival & Media", bg: "#ffffff", primary: "#9333ea", accent: "#ec4899", text: "#18181b", muted: "#52525b", layout: "event-ticket", defaultRole: "ARTIST", defaultZone: "Green Room & Stage" },
  { id: "fest-staff", name: "Event Staff Emerald", category: "Festival & Media", bg: "#ffffff", primary: "#059669", accent: "#34d399", text: "#064e3b", muted: "#475569", layout: "lanyard-top", defaultRole: "EVENT STAFF", defaultZone: "All Zones" },
];

const DRAFT_KEY = "fileswow-visitor-pass-draft-v1";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function PassMiniPreview({ tpl }: { tpl: PassTemplate }) {
  return (
    <div
      className="relative w-[112px] h-[160px] mx-auto rounded-lg border border-black/15 shadow-xs overflow-hidden p-2 flex flex-col justify-between select-none"
      style={{ backgroundColor: tpl.bg, color: tpl.text }}
    >
      {/* Lanyard slot */}
      <div className="w-7 h-1.5 rounded-full mx-auto bg-black/20 relative z-20" />

      {tpl.layout === "lanyard-top" && (
        <div className="absolute top-0 inset-x-0 h-11" style={{ backgroundColor: tpl.primary }} />
      )}
      {tpl.layout === "side-stripe" && (
        <div
          className="absolute inset-y-0 left-0 w-3.5"
          style={{ background: `linear-gradient(180deg, ${tpl.primary}, ${tpl.accent})` }}
        />
      )}
      {tpl.layout === "split-badge" && (
        <div className="absolute top-0 inset-x-0 h-12" style={{ backgroundColor: tpl.primary, borderBottom: `3px solid ${tpl.accent}` }} />
      )}
      {tpl.layout === "event-ticket" && (
        <div
          className="absolute top-0 inset-x-0 h-12"
          style={{
            background: `linear-gradient(135deg, ${tpl.primary}, ${tpl.accent})`,
            clipPath: "polygon(0 0, 100% 0, 100% 75%, 0 100%)",
          }}
        />
      )}
      {tpl.layout === "vip-dark" && (
        <div className="absolute inset-1.5 rounded-md border pointer-events-none" style={{ borderColor: tpl.primary }} />
      )}
      {tpl.layout === "minimal-swiss" && (
        <div className="absolute inset-1.5 rounded-md border pointer-events-none opacity-40" style={{ borderColor: tpl.primary }} />
      )}

      <div className="relative z-10 text-center mt-2">
        <div
          className="w-9 h-9 rounded-full mx-auto border-2 flex items-center justify-center text-[10px] font-bold"
          style={{ borderColor: tpl.accent, backgroundColor: tpl.isDark ? "rgba(255,255,255,0.1)" : "#f1f5f9" }}
        >
          JD
        </div>
        <div className="text-[8px] font-bold mt-1.5 truncate">Visitor Name</div>
        <div className="text-[6px] opacity-70 truncate">Company / Org</div>
        <div
          className="mt-1.5 inline-block px-2 py-0.5 rounded-full text-[6px] font-extrabold text-white"
          style={{ backgroundColor: tpl.accent }}
        >
          {tpl.defaultRole}
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between px-1 pt-1 border-t border-black/10">
        <span className="text-[5.5px] opacity-70 truncate">{tpl.defaultZone}</span>
        <span className="w-3.5 h-3.5 rounded-xs bg-current opacity-20 shrink-0" />
      </div>
    </div>
  );
}

export default function VisitorPassBadgeTool({ onProcessing, onError }: ToolUIProps) {
  const [templateId, setTemplateId] = useState<string>(PASS_TEMPLATES[0].id);

  const [orgName, setOrgName] = useState("Acme Enterprise HQ");
  const [roleBadge, setRoleBadge] = useState(PASS_TEMPLATES[0].defaultRole);
  const [visitorName, setVisitorName] = useState("Jordan Blake");
  const [visitorCompany, setVisitorCompany] = useState("Northstar Consulting");
  const [hostName, setHostName] = useState("Elena Vance (Product)");
  const [accessZone, setAccessZone] = useState(PASS_TEMPLATES[0].defaultZone);
  const [passNumber, setPassNumber] = useState("VIS-2026-0412");
  const [validDate, setValidDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [validTime, setValidTime] = useState("09:00 AM – 06:00 PM");
  const [footerNotice, setFooterNotice] = useState(
    "Display this pass visibly at all times. Sign out at reception upon departure."
  );

  const [showQr, setShowQr] = useState(true);
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);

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
    () => PASS_TEMPLATES.find((t) => t.id === templateId) || PASS_TEMPLATES[0],
    [templateId]
  );

  // Hydrate draft from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p.templateId) setTemplateId(p.templateId);
        if (typeof p.orgName === "string") setOrgName(p.orgName);
        if (typeof p.roleBadge === "string") setRoleBadge(p.roleBadge);
        if (typeof p.visitorName === "string") setVisitorName(p.visitorName);
        if (typeof p.visitorCompany === "string") setVisitorCompany(p.visitorCompany);
        if (typeof p.hostName === "string") setHostName(p.hostName);
        if (typeof p.accessZone === "string") setAccessZone(p.accessZone);
        if (typeof p.passNumber === "string") setPassNumber(p.passNumber);
        if (typeof p.validDate === "string") setValidDate(p.validDate);
        if (typeof p.validTime === "string") setValidTime(p.validTime);
        if (typeof p.footerNotice === "string") setFooterNotice(p.footerNotice);
        if (typeof p.showQr === "boolean") setShowQr(p.showQr);
        if (typeof p.logoSrc === "string") setLogoSrc(p.logoSrc);
        if (typeof p.photoSrc === "string") setPhotoSrc(p.photoSrc);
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
            orgName,
            roleBadge,
            visitorName,
            visitorCompany,
            hostName,
            accessZone,
            passNumber,
            validDate,
            validTime,
            footerNotice,
            showQr,
            logoSrc,
            photoSrc,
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
    orgName,
    roleBadge,
    visitorName,
    visitorCompany,
    hostName,
    accessZone,
    passNumber,
    validDate,
    validTime,
    footerNotice,
    showQr,
    logoSrc,
    photoSrc,
  ]);

  const applyTemplate = (tpl: PassTemplate) => {
    setTemplateId(tpl.id);
    setRoleBadge(tpl.defaultRole);
    setAccessZone(tpl.defaultZone);
    setShowTemplateModal(false);
  };

  const handleReset = () => {
    const def = PASS_TEMPLATES[0];
    setTemplateId(def.id);
    setOrgName("Acme Enterprise HQ");
    setRoleBadge(def.defaultRole);
    setVisitorName("Jordan Blake");
    setVisitorCompany("Northstar Consulting");
    setHostName("Elena Vance (Product)");
    setAccessZone(def.defaultZone);
    setPassNumber("VIS-2026-0412");
    setValidDate(new Date().toISOString().slice(0, 10));
    setValidTime("09:00 AM – 06:00 PM");
    setFooterNotice("Display this pass visibly at all times. Sign out at reception upon departure.");
    setShowQr(true);
    setLogoSrc(null);
    setPhotoSrc(null);
    setSavedAt(null);
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
  };

  const generatePassId = () => {
    const yr = new Date().getFullYear();
    const num = Math.floor(1000 + Math.random() * 9000);
    setPassNumber(`VIS-${yr}-${num}`);
  };

  const handleImageUpload = (file: File | null, setter: (v: string | null) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const drawPass = useCallback(
    async (canvas: HTMLCanvasElement, scale: number) => {
      const tpl = activeTemplate;
      const W = 640;
      const H = 940;
      canvas.width = W * scale;
      canvas.height = H * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.scale(scale, scale);

      // Base background
      ctx.fillStyle = tpl.bg;
      ctx.fillRect(0, 0, W, H);

      // Layout Frames / Headers
      if (tpl.layout === "lanyard-top") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 170);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 170, W, 8);
      } else if (tpl.layout === "side-stripe") {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, tpl.primary);
        g.addColorStop(1, tpl.accent);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 44, H);
      } else if (tpl.layout === "split-badge") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 200);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 200, W, 10);
      } else if (tpl.layout === "event-ticket") {
        const g = ctx.createLinearGradient(0, 0, W, 210);
        g.addColorStop(0, tpl.primary);
        g.addColorStop(1, tpl.accent);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(W, 0);
        ctx.lineTo(W, 175);
        ctx.lineTo(0, 225);
        ctx.closePath();
        ctx.fill();
      } else if (tpl.layout === "vip-dark") {
        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 4;
        ctx.strokeRect(20, 20, W - 40, H - 40);
        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 1;
        ctx.strokeRect(30, 30, W - 60, H - 60);
      } else {
        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 2;
        ctx.strokeRect(24, 24, W - 48, H - 48);
      }

      // Lanyard Slot Cutout Visual
      ctx.fillStyle = tpl.isDark ? "rgba(255,255,255,0.22)" : "rgba(15,23,42,0.16)";
      ctx.beginPath();
      ctx.roundRect(W / 2 - 48, 34, 96, 16, 8);
      ctx.fill();

      // Load optional images + QR
      let logoImg: HTMLImageElement | null = null;
      if (logoSrc) {
        try {
          logoImg = await loadImage(logoSrc);
        } catch {
          logoImg = null;
        }
      }

      let photoImg: HTMLImageElement | null = null;
      if (photoSrc) {
        try {
          photoImg = await loadImage(photoSrc);
        } catch {
          photoImg = null;
        }
      }

      let qrCanvas: HTMLCanvasElement | null = null;
      if (showQr) {
        try {
          const QRCode = (await import("qrcode")).default;
          qrCanvas = document.createElement("canvas");
          await QRCode.toCanvas(
            qrCanvas,
            `PASS:${passNumber}|NAME:${visitorName}|ORG:${orgName}|DATE:${validDate}`,
            {
              width: 120,
              margin: 1,
              color: {
                dark: tpl.isDark ? "#ffffff" : "#0f172a",
                light: "#00000000",
              },
            }
          );
        } catch {
          qrCanvas = null;
        }
      }

      const cx = tpl.layout === "side-stripe" ? W / 2 + 18 : W / 2;
      const darkTop =
        tpl.layout === "lanyard-top" ||
        tpl.layout === "split-badge" ||
        tpl.layout === "event-ticket";

      // Organization Name & Logo
      let headerY = 92;
      if (logoImg) {
        const maxH = 44;
        const r = Math.min(maxH / logoImg.height, 140 / logoImg.width);
        const lw = logoImg.width * r;
        const lh = logoImg.height * r;
        ctx.drawImage(logoImg, cx - lw / 2, 68, lw, lh);
        headerY = 68 + lh + 24;
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = darkTop ? "#ffffff" : tpl.primary;
      ctx.font = "bold 24px system-ui, sans-serif";
      ctx.fillText((orgName || "ORGANIZATION").toUpperCase(), cx, headerY, W - 110);

      // Visitor Avatar / Photo
      const avatarY = 278;
      const avatarR = 68;
      if (photoImg) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, avatarY, avatarR, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        const scaleFit = Math.max((avatarR * 2) / photoImg.width, (avatarR * 2) / photoImg.height);
        const dw = photoImg.width * scaleFit;
        const dh = photoImg.height * scaleFit;
        ctx.drawImage(photoImg, cx - dw / 2, avatarY - dh / 2, dw, dh);
        ctx.restore();
      } else {
        ctx.fillStyle = tpl.isDark ? "rgba(255,255,255,0.1)" : "#f1f5f9";
        ctx.beginPath();
        ctx.arc(cx, avatarY, avatarR, 0, Math.PI * 2);
        ctx.fill();

        const initials = (visitorName || "V")
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0]?.toUpperCase() || "")
          .join("");
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 40px system-ui, sans-serif";
        ctx.fillText(initials || "V", cx, avatarY + 2);
      }

      ctx.strokeStyle = tpl.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, avatarY, avatarR, 0, Math.PI * 2);
      ctx.stroke();

      // Visitor Name & Company
      ctx.fillStyle = tpl.text;
      ctx.font = "bold 36px system-ui, sans-serif";
      ctx.fillText(visitorName || "Visitor Name", cx, 392, W - 96);

      ctx.fillStyle = tpl.muted;
      ctx.font = "600 18px system-ui, sans-serif";
      ctx.fillText(visitorCompany || "Guest / Affiliation", cx, 430, W - 96);

      // Prominent Role Pill
      const roleText = (roleBadge || "VISITOR").toUpperCase();
      ctx.font = "bold 20px system-ui, sans-serif";
      const pillW = Math.max(190, Math.min(ctx.measureText(roleText).width + 72, W - 120));
      const pillY = 472;
      ctx.fillStyle = tpl.accent;
      ctx.beginPath();
      ctx.roundRect(cx - pillW / 2, pillY, pillW, 48, 24);
      ctx.fill();

      ctx.fillStyle = tpl.isDark && tpl.layout === "vip-dark" ? "#0e0e11" : "#ffffff";
      ctx.fillText(roleText, cx, pillY + 25);

      // Details Box
      const boxX = tpl.layout === "side-stripe" ? 78 : 54;
      const boxW = W - boxX - 54;
      const boxY = 552;
      ctx.fillStyle = tpl.isDark ? "rgba(255,255,255,0.06)" : "#f8fafc";
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, 182, 14);
      ctx.fill();
      ctx.strokeStyle = tpl.isDark ? "rgba(255,255,255,0.14)" : "#e2e8f0";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const rows: [string, string][] = [
        ["PASS ID", passNumber || "-"],
        ["HOST / ESCORT", hostName || "-"],
        ["ACCESS ZONE", accessZone || "-"],
        ["VALID", `${validDate}  •  ${validTime}`],
      ];

      ctx.textAlign = "left";
      rows.forEach(([label, val], idx) => {
        const ry = boxY + 28 + idx * 40;
        ctx.fillStyle = tpl.muted;
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.fillText(label, boxX + 20, ry);

        ctx.fillStyle = tpl.text;
        ctx.font = "bold 15px system-ui, sans-serif";
        ctx.fillText(val, boxX + 148, ry, boxW - 168);

        if (idx < rows.length - 1) {
          ctx.strokeStyle = tpl.isDark ? "rgba(255,255,255,0.08)" : "#e2e8f0";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(boxX + 18, ry + 20);
          ctx.lineTo(boxX + boxW - 18, ry + 20);
          ctx.stroke();
        }
      });

      // Bottom QR + Notice
      const footY = 772;
      if (qrCanvas) {
        ctx.drawImage(qrCanvas, boxX, footY, 108, 108);
      }

      ctx.textAlign = qrCanvas ? "left" : "center";
      const noticeX = qrCanvas ? boxX + 128 : cx;
      const noticeW = qrCanvas ? boxW - 134 : boxW - 20;
      ctx.fillStyle = tpl.primary;
      ctx.font = "bold 13px system-ui, sans-serif";
      ctx.fillText("SECURITY & SIGN-IN RECORD", noticeX, footY + 24, noticeW);

      ctx.fillStyle = tpl.muted;
      ctx.font = "500 12.5px system-ui, sans-serif";
      const words = (footerNotice || "").split(/\s+/);
      let line = "";
      let ly = footY + 48;
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width <= noticeW) {
          line = test;
        } else {
          ctx.fillText(line, noticeX, ly);
          line = w;
          ly += 19;
        }
      }
      if (line) ctx.fillText(line, noticeX, ly);

      ctx.restore();
    },
    [
      activeTemplate,
      orgName,
      roleBadge,
      visitorName,
      visitorCompany,
      hostName,
      accessZone,
      passNumber,
      validDate,
      validTime,
      footerNotice,
      showQr,
      logoSrc,
      photoSrc,
    ]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    (async () => {
      if (!cancelled) await drawPass(canvas, 1);
    })();
    return () => {
      cancelled = true;
    };
  }, [drawPass]);

  const handleExportImage = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const off = document.createElement("canvas");
      await drawPass(off, quality);
      const mime =
        imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
      off.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `visitor-pass-${(passNumber || "badge").toLowerCase()}-${quality}x.${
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

  const handleExportPdf = async (mode: "single" | "a4-4up" | "a4-signin-log") => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const { jsPDF } = await import("jspdf");
      const off = document.createElement("canvas");
      await drawPass(off, quality);
      const imgData = off.toDataURL("image/png");

      if (mode === "single") {
        const wMm = 85.6;
        const hMm = 125.7;
        const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: [wMm, hMm] });
        doc.addImage(imgData, "PNG", 0, 0, wMm, hMm, undefined, "FAST");
        doc.save(`visitor-pass-${(passNumber || "badge").toLowerCase()}.pdf`);
      } else if (mode === "a4-4up") {
        const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        const wMm = 85.6;
        const hMm = 125.7;
        const gapX = 12;
        const gapY = 12;
        const startX = (210 - (wMm * 2 + gapX)) / 2;
        const startY = (297 - (hMm * 2 + gapY)) / 2;
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 2; c++) {
            const x = startX + c * (wMm + gapX);
            const y = startY + r * (hMm + gapY);
            doc.addImage(imgData, "PNG", x, y, wMm, hMm, undefined, "FAST");
            doc.setDrawColor(180);
            doc.setLineWidth(0.25);
            doc.rect(x, y, wMm, hMm);
          }
        }
        doc.save(`visitor-pass-a4-4up-sheet.pdf`);
      } else {
        // A4 Sign-In & Pass Record Sheet
        const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        doc.setFont("helvetica", "bold");
        doc.setFontSize(15);
        doc.text(`${orgName} — Visitor Sign-In & Pass Record`, 14, 18);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.text(`Date: ${validDate}   |   Pass ID: ${passNumber}   |   Host: ${hostName}`, 14, 25);

        // Place Pass on top-right
        doc.addImage(imgData, "PNG", 136, 32, 60, 88, undefined, "FAST");
        doc.setDrawColor(190);
        doc.rect(136, 32, 60, 88);

        // Visitor Record Summary Box on top-left
        doc.setFillColor(248, 250, 252);
        doc.rect(14, 32, 114, 88, "FD");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.text("Issued Pass Details", 18, 40);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.text(`Visitor: ${visitorName}`, 18, 50);
        doc.text(`Company: ${visitorCompany}`, 18, 58);
        doc.text(`Role: ${roleBadge}`, 18, 66);
        doc.text(`Zone: ${accessZone}`, 18, 74);
        doc.text(`Window: ${validTime}`, 18, 82);
        doc.text("Visitor Signature: ________________________", 18, 100);
        doc.text("Time Out: ____________  Guard Initial: ____", 18, 111);

        // Sign-In Log Table below
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.text("Daily Visitor Check-In / Check-Out Log", 14, 134);

        const cols = ["Time In", "Visitor Name", "Company", "Host", "Pass #", "Time Out", "Sign"];
        const widths = [20, 38, 34, 32, 22, 20, 16];
        let ty = 139;
        doc.setFillColor(16, 26, 48);
        doc.rect(14, ty, 182, 8, "F");
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8.5);
        let cx = 16;
        cols.forEach((c, i) => {
          doc.text(c, cx, ty + 5.5);
          cx += widths[i];
        });

        doc.setTextColor(30, 41, 59);
        doc.setFont("helvetica", "normal");
        for (let r = 0; r < 14; r++) {
          ty += 8;
          doc.setDrawColor(210);
          doc.rect(14, ty, 182, 8);
          if (r === 0) {
            let rx = 16;
            const firstRow = ["09:00", visitorName.slice(0, 18), visitorCompany.slice(0, 16), hostName.slice(0, 15), passNumber.slice(0, 11), "", ""];
            firstRow.forEach((v, i) => {
              doc.text(v, rx, ty + 5.5);
              rx += widths[i];
            });
          }
        }

        doc.save(`visitor-signin-record-${(passNumber || "sheet").toLowerCase()}.pdf`);
      }
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const categories = [
    "All",
    "Corporate Office",
    "Tech Conference",
    "VIP & Executive",
    "Hospital & Lab",
    "School & Campus",
    "Festival & Media",
  ];

  const filteredModalTemplates = useMemo(() => {
    return PASS_TEMPLATES.filter((t) => {
      const matchCat = modalCategory === "All" || t.category === modalCategory;
      const q = modalSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.defaultRole.toLowerCase().includes(q);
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
              Active Pass Template ·{" "}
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
            Choose Template ({PASS_TEMPLATES.length} Designs)
          </button>
        </div>
      </div>

      {/* Main Two-Column Editor + Sticky Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Scrollable Left Editor */}
        <div className="lg:col-span-5 lg:max-h-[760px] lg:overflow-y-auto lg:pr-1.5 space-y-4">
          {/* Organization & Role */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h3 className="text-sm font-bold text-text-primary">Organization & Pass Type</h3>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Host / Event / Organization</label>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Pass Role Badge</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {["VISITOR", "VIP", "SPEAKER", "CONTRACTOR", "GUEST", "STAFF", "PRESS"].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRoleBadge(r)}
                    className={`px-2 py-1 rounded-md text-[11px] font-bold border cursor-pointer transition-colors ${
                      roleBadge.toUpperCase() === r
                        ? "bg-[#087CF5] text-white border-[#087CF5]"
                        : "bg-bg-base text-text-secondary border-border-base hover:text-text-primary"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={roleBadge}
                onChange={(e) => setRoleBadge(e.target.value)}
                placeholder="Custom Role Label"
                className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Organization Logo (Optional)</label>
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
          </div>

          {/* Visitor Info */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h3 className="text-sm font-bold text-text-primary">Visitor Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Visitor Full Name</label>
                <input
                  type="text"
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Visitor Company</label>
                <input
                  type="text"
                  value={visitorCompany}
                  onChange={(e) => setVisitorCompany(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Visitor Photo (Optional)</label>
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e.target.files?.[0] || null, setPhotoSrc)}
                  className="text-xs text-text-secondary file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#087CF5]/10 file:text-[#087CF5] cursor-pointer"
                />
                {photoSrc && (
                  <button
                    type="button"
                    onClick={() => setPhotoSrc(null)}
                    className="text-xs text-danger font-semibold cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Access & Validity */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h3 className="text-sm font-bold text-text-primary">Access, Host & Validity</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-text-secondary">Pass ID</label>
                  <button
                    type="button"
                    onClick={generatePassId}
                    className="text-[11px] font-semibold text-[#087CF5] hover:underline cursor-pointer"
                  >
                    Generate
                  </button>
                </div>
                <input
                  type="text"
                  value={passNumber}
                  onChange={(e) => setPassNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Host / Escort</label>
                <input
                  type="text"
                  value={hostName}
                  onChange={(e) => setHostName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-text-secondary mb-1">Access Zone</label>
                <input
                  type="text"
                  value={accessZone}
                  onChange={(e) => setAccessZone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Valid Date</label>
                <input
                  type="date"
                  value={validDate}
                  onChange={(e) => setValidDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Valid Hours</label>
                <input
                  type="text"
                  value={validTime}
                  onChange={(e) => setValidTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Security / Sign-Out Note</label>
              <textarea
                rows={2}
                value={footerNotice}
                onChange={(e) => setFooterNotice(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5] resize-none"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
              <input
                type="checkbox"
                checked={showQr}
                onChange={(e) => setShowQr(e.target.checked)}
                className="rounded border-border-base accent-[#087CF5]"
              />
              Include Check-In QR Code
            </label>
          </div>
        </div>

        {/* Sticky Right Live Preview & Export */}
        <div className="lg:col-span-7 lg:sticky lg:top-6 space-y-4">
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-text-tertiary">
                Live Badge Preview
              </span>
              <span className="text-xs text-text-tertiary">85.6 × 125.7 mm (Standard Event Badge)</span>
            </div>

            <div className="w-full bg-bg-base rounded-lg border border-border-base p-4 flex items-center justify-center overflow-hidden">
              <canvas ref={canvasRef} className="max-h-[540px] w-auto rounded-xl shadow-lg" />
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
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExportImage}
                  className="px-3 py-2 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-primary hover:border-[#087CF5] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {imageFormat.toUpperCase()}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => handleExportPdf("single")}
                  className="px-3 py-2 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-primary hover:border-[#087CF5] transition-colors cursor-pointer disabled:opacity-50"
                >
                  Single Pass PDF
                </button>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => handleExportPdf("a4-4up")}
                  className="px-3 py-2 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-primary hover:border-[#087CF5] transition-colors cursor-pointer disabled:opacity-50"
                >
                  A4 4× Sheet PDF
                </button>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => handleExportPdf("a4-signin-log")}
                  className="btn-primary px-4 py-2 text-xs cursor-pointer disabled:opacity-50"
                >
                  {exporting ? "Generating..." : "Sign-In Sheet + Pass PDF"}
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
                    Choose Visitor / Event Pass Template ({PASS_TEMPLATES.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Corporate, Tech Conference, VIP, Medical, Campus, and Media badge styles.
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
                      <PassMiniPreview tpl={tpl} />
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
