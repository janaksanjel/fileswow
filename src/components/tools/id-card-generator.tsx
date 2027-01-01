"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";
import { emitAppleToast } from "@/components/apple-toast";

type Orientation = "portrait" | "landscape";
type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;
type LayoutStyle =
  | "header-band"
  | "sidebar-strip"
  | "diagonal-wave"
  | "minimal-border"
  | "split-duo"
  | "dark-exec";

interface IdTemplate {
  id: string;
  name: string;
  category: string;
  primary: string;
  secondary: string;
  accent: string;
  bg: string;
  text: string;
  muted: string;
  isDark?: boolean;
  layout: LayoutStyle;
  badgeText: string;
}

export interface IdCardRecord {
  fullName: string;
  role: string;
  department: string;
  employeeId: string;
  email: string;
  phone: string;
  validThru: string;
  bloodGroup?: string;
  photo?: string;
}

const TEMPLATES: IdTemplate[] = [
  { id: "corp-blue", name: "Corporate Blue", category: "Corporate", primary: "#087CF5", secondary: "#101A30", accent: "#36B9FF", bg: "#ffffff", text: "#0f172a", muted: "#475569", layout: "header-band", badgeText: "STAFF ID" },
  { id: "exec-navy", name: "Executive Navy", category: "Corporate", primary: "#101A30", secondary: "#087CF5", accent: "#38bdf8", bg: "#f8fafc", text: "#0f172a", muted: "#475569", layout: "diagonal-wave", badgeText: "EXECUTIVE" },
  { id: "tech-grad", name: "Tech Startup", category: "Tech", primary: "#2563eb", secondary: "#713BFA", accent: "#20B7FF", bg: "#ffffff", text: "#0f172a", muted: "#475569", layout: "diagonal-wave", badgeText: "TEAM" },
  { id: "medical-teal", name: "Medical & Clinic", category: "Healthcare", primary: "#0d9488", secondary: "#134e4a", accent: "#2dd4bf", bg: "#ffffff", text: "#0f172a", muted: "#475569", layout: "header-band", badgeText: "MEDICAL STAFF" },
  { id: "uni-campus", name: "University ID", category: "Education", primary: "#1d4ed8", secondary: "#f59e0b", accent: "#fbbf24", bg: "#ffffff", text: "#0f172a", muted: "#475569", layout: "split-duo", badgeText: "STUDENT / FACULTY" },
  { id: "security-red", name: "Security Access", category: "Security", primary: "#dc2626", secondary: "#111827", accent: "#f87171", bg: "#ffffff", text: "#111827", muted: "#4b5563", layout: "sidebar-strip", badgeText: "ALL ACCESS" },
  { id: "event-vip", name: "VIP Event Pass", category: "Event", primary: "#713BFA", secondary: "#db2777", accent: "#f472b6", bg: "#ffffff", text: "#0f172a", muted: "#475569", layout: "diagonal-wave", badgeText: "VIP PASS" },
  { id: "minimal-white", name: "Minimal Clean", category: "Minimal", primary: "#1e293b", secondary: "#64748b", accent: "#087CF5", bg: "#ffffff", text: "#0f172a", muted: "#64748b", layout: "minimal-border", badgeText: "ID CARD" },
  { id: "dark-cyber", name: "Dark Cyber Pro", category: "Tech", primary: "#090e1a", secondary: "#20B7FF", accent: "#713BFA", bg: "#101A30", text: "#f8fafc", muted: "#94a3b8", isDark: true, layout: "dark-exec", badgeText: "AUTHORIZED" },
  { id: "gov-official", name: "Official Agency", category: "Corporate", primary: "#1e3a8a", secondary: "#b45309", accent: "#d97706", bg: "#ffffff", text: "#0f172a", muted: "#475569", layout: "header-band", badgeText: "OFFICIAL" },
  { id: "creative-studio", name: "Creative Studio", category: "Creative", primary: "#ea580c", secondary: "#18181b", accent: "#fb923c", bg: "#ffffff", text: "#18181b", muted: "#52525b", layout: "sidebar-strip", badgeText: "CREATIVE" },
  { id: "retail-green", name: "Retail & Store", category: "Retail", primary: "#16a34a", secondary: "#14532d", accent: "#4ade80", bg: "#ffffff", text: "#0f172a", muted: "#475569", layout: "header-band", badgeText: "STORE TEAM" },
  { id: "logistics-amber", name: "Logistics & Fleet", category: "Operations", primary: "#d97706", secondary: "#1e293b", accent: "#fbbf24", bg: "#ffffff", text: "#0f172a", muted: "#475569", layout: "split-duo", badgeText: "DISPATCH" },
  { id: "finance-emerald", name: "Finance & Bank", category: "Corporate", primary: "#064e3b", secondary: "#10b981", accent: "#34d399", bg: "#ffffff", text: "#0f172a", muted: "#475569", layout: "minimal-border", badgeText: "VERIFIED" },
  { id: "hospitality-gold", name: "Hospitality", category: "Service", primary: "#78350f", secondary: "#d97706", accent: "#f59e0b", bg: "#fffdf9", text: "#1c1917", muted: "#57534e", layout: "header-band", badgeText: "CONCIERGE" },
  { id: "conf-speaker", name: "Conference Pass", category: "Event", primary: "#4f46e5", secondary: "#06b6d4", accent: "#22d3ee", bg: "#ffffff", text: "#0f172a", muted: "#475569", layout: "diagonal-wave", badgeText: "SPEAKER" },
  { id: "press-media", name: "Press & Media", category: "Event", primary: "#be123c", secondary: "#18181b", accent: "#fb7185", bg: "#ffffff", text: "#18181b", muted: "#52525b", layout: "sidebar-strip", badgeText: "PRESS" },
  { id: "visitor-pass", name: "Visitor Badge", category: "Security", primary: "#0284c7", secondary: "#f97316", accent: "#38bdf8", bg: "#ffffff", text: "#0f172a", muted: "#475569", layout: "split-duo", badgeText: "VISITOR" },
  { id: "site-safety", name: "Site & Safety", category: "Operations", primary: "#ca8a04", secondary: "#1c1917", accent: "#facc15", bg: "#ffffff", text: "#1c1917", muted: "#57534e", layout: "sidebar-strip", badgeText: "SITE ACCESS" },
  { id: "eng-lab", name: "Engineering Lab", category: "Tech", primary: "#0f766e", secondary: "#334155", accent: "#14b8a6", bg: "#ffffff", text: "#0f172a", muted: "#475569", layout: "minimal-border", badgeText: "R&D LAB" },
  { id: "eco-corp", name: "Eco Corporate", category: "Corporate", primary: "#15803d", secondary: "#65a30d", accent: "#84cc16", bg: "#ffffff", text: "#0f172a", muted: "#475569", layout: "diagonal-wave", badgeText: "MEMBER" },
  { id: "gold-luxury", name: "Obsidian & Gold", category: "Executive", primary: "#18181b", secondary: "#ca8a04", accent: "#eab308", bg: "#111113", text: "#fafafa", muted: "#a1a1aa", isDark: true, layout: "dark-exec", badgeText: "BLACK TIER" },
  { id: "modern-coral", name: "Modern Coral", category: "Creative", primary: "#e11d48", secondary: "#4c0519", accent: "#fb7185", bg: "#ffffff", text: "#0f172a", muted: "#475569", layout: "header-band", badgeText: "CREATOR" },
  { id: "classic-slate", name: "Classic Slate", category: "Minimal", primary: "#334155", secondary: "#0ea5e9", accent: "#38bdf8", bg: "#ffffff", text: "#0f172a", muted: "#64748b", layout: "split-duo", badgeText: "EMPLOYEE" },
];

const SAMPLE_CSV = `Name,Role,Department,ID,Email,Phone,ValidThru,Photo
Alex Morgan,Senior Product Designer,Design,EMP-1042,alex@acme.io,+1 (555) 234-8910,12/2027,alex.jpg
Priya Sharma,Lead Software Engineer,Engineering,EMP-1088,priya@acme.io,+1 (555) 391-4421,12/2027,priya.jpg
Marcus Vance,Operations Director,Operations,EMP-1009,marcus@acme.io,+1 (555) 782-1190,12/2027,C:\\photos\\marcus.jpg
Elena Rostova,Security Analyst,Security,EMP-1120,elena@acme.io,+1 (555) 643-7720,12/2027,elena.png
David Chen,Account Executive,Sales,EMP-1155,david@acme.io,+1 (555) 912-3304,12/2027,EMP-1155.jpg`;

function extractPathBasename(p: string): string {
  const cleaned = p.trim().replace(/^["']|["']$/g, "");
  if (!cleaned) return "";
  const parts = cleaned.split(/[\\/]/);
  return (parts[parts.length - 1] || "").trim().toLowerCase();
}

function stripExt(name: string): string {
  return name.replace(/\.[^/.]+$/, "").trim().toLowerCase();
}

function csvEscapeCell(val: string): string {
  const s = String(val ?? "");
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function parseBulkCsv(raw: string): IdCardRecord[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const splitLine = (line: string): string[] => {
    const sep = line.includes("\t") ? "\t" : ",";
    const cols: string[] = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === sep && !inQuotes) {
        cols.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    cols.push(cur.trim());
    return cols;
  };

  const first = splitLine(lines[0]).map((c) => c.toLowerCase());
  const looksLikeHeader =
    first.some((c) => c === "name" || c === "full name" || c === "employee") &&
    first.length >= 2;

  const colIdx = (aliases: string[], fallback: number): number => {
    if (!looksLikeHeader) return fallback;
    const found = first.findIndex((h) => aliases.includes(h));
    return found >= 0 ? found : fallback;
  };

  const nameI = colIdx(["name", "full name", "fullname", "employee", "employee name"], 0);
  const roleI = colIdx(["role", "title", "position", "designation", "job title"], 1);
  const deptI = colIdx(["department", "dept", "team"], 2);
  const idI = colIdx(["id", "employee id", "emp id", "employeeid", "card id"], 3);
  const emailI = colIdx(["email", "e-mail", "mail"], 4);
  const phoneI = colIdx(["phone", "mobile", "tel", "contact"], 5);
  const validI = colIdx(["validthru", "valid thru", "valid", "expiry", "expires"], 6);
  const photoI = colIdx(["photo", "image", "photo path", "image path", "avatar", "pic", "picture", "file"], 7);

  const dataLines = looksLikeHeader ? lines.slice(1) : lines;
  return dataLines.map((line, idx) => {
    const c = splitLine(line);
    return {
      fullName: c[nameI] || `Employee ${idx + 1}`,
      role: c[roleI] || "Team Member",
      department: c[deptI] || "General",
      employeeId: c[idI] || `ID-${String(1001 + idx).padStart(4, "0")}`,
      email: c[emailI] || "",
      phone: c[phoneI] || "",
      validThru: c[validI] || "12/2027",
      photo: c[photoI] || "",
    };
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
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

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (!text) return "";
  if (ctx.measureText(text).width <= maxWidth) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxWidth) {
    t = t.slice(0, -1);
  }
  return `${t}…`;
}

async function renderIdCardToCanvas(
  canvas: HTMLCanvasElement,
  opts: {
    template: IdTemplate;
    accentOverride: string | null;
    orientation: Orientation;
    scale: QualityScale;
    companyName: string;
    companyTagline: string;
    website: string;
    record: IdCardRecord;
    photoImg: HTMLImageElement | null;
    logoImg: HTMLImageElement | null;
    showQr: boolean;
    showPunchSlot: boolean;
    showBarcode: boolean;
  }
) {
  const {
    template,
    accentOverride,
    orientation,
    scale,
    companyName,
    companyTagline,
    website,
    record,
    photoImg,
    logoImg,
    showQr,
    showPunchSlot,
    showBarcode,
  } = opts;

  const baseW = orientation === "portrait" ? 638 : 1012;
  const baseH = orientation === "portrait" ? 1012 : 638;
  canvas.width = baseW * scale;
  canvas.height = baseH * scale;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.save();
  ctx.scale(scale, scale);

  const primary = accentOverride || template.primary;
  const secondary = template.secondary;
  const accent = template.accent;

  // Clip card rounded border
  ctx.clearRect(0, 0, baseW, baseH);
  drawRoundedRect(ctx, 0, 0, baseW, baseH, 28);
  ctx.clip();

  // Base background
  ctx.fillStyle = template.bg;
  ctx.fillRect(0, 0, baseW, baseH);

  // Subtle decorative background pattern
  ctx.save();
  ctx.globalAlpha = template.isDark ? 0.06 : 0.035;
  ctx.fillStyle = primary;
  for (let gx = 20; gx < baseW; gx += 32) {
    for (let gy = 20; gy < baseH; gy += 32) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  if (orientation === "portrait") {
    // ── PORTRAIT LAYOUTS ────────────────────────────────────────
    if (template.layout === "header-band" || template.layout === "dark-exec") {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, baseW, 250);

      // Accent stripe
      ctx.fillStyle = accent;
      ctx.fillRect(0, 244, baseW, 8);
    } else if (template.layout === "diagonal-wave") {
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(baseW, 0);
      ctx.lineTo(baseW, 225);
      ctx.quadraticCurveTo(baseW * 0.5, 315, 0, 245);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = accent;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 245);
      ctx.quadraticCurveTo(baseW * 0.5, 315, baseW, 225);
      ctx.stroke();
    } else if (template.layout === "sidebar-strip") {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, 56, baseH);
      ctx.fillStyle = secondary;
      ctx.fillRect(56, 0, baseW - 56, 170);
      ctx.fillStyle = accent;
      ctx.fillRect(56, 166, baseW - 56, 6);
    } else if (template.layout === "split-duo") {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, baseW, 220);
      ctx.fillStyle = secondary;
      ctx.fillRect(0, baseH - 74, baseW, 74);
    } else {
      // minimal-border
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, baseW, 18);
      ctx.strokeStyle = primary;
      ctx.lineWidth = 4;
      drawRoundedRect(ctx, 16, 16, baseW - 32, baseH - 32, 20);
      ctx.stroke();
    }

    // Lanyard punch hole
    if (showPunchSlot) {
      ctx.save();
      ctx.fillStyle = template.isDark ? "#090e1a" : "#e2e8f0";
      drawRoundedRect(ctx, baseW / 2 - 48, 22, 96, 18, 9);
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.22)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // Company Logo & Name at top
    const headerStartX = template.layout === "sidebar-strip" ? 84 : 40;
    const headerY = showPunchSlot ? 58 : 42;
    const onDarkHeader = template.layout !== "minimal-border" || template.isDark;

    if (logoImg) {
      ctx.save();
      drawRoundedRect(ctx, headerStartX, headerY, 58, 58, 12);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.clip();
      ctx.drawImage(logoImg, headerStartX + 4, headerY + 4, 50, 50);
      ctx.restore();
    } else {
      ctx.save();
      drawRoundedRect(ctx, headerStartX, headerY, 56, 56, 12);
      ctx.fillStyle = onDarkHeader ? "rgba(255,255,255,0.18)" : primary;
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 26px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        (companyName.trim()[0] || "F").toUpperCase(),
        headerStartX + 28,
        headerY + 29
      );
      ctx.restore();
    }

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = onDarkHeader ? "#ffffff" : template.text;
    ctx.font = "bold 26px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      fitText(ctx, companyName || "ACME CORP", baseW - headerStartX - 100),
      headerStartX + 72,
      headerY + 4
    );

    ctx.fillStyle = onDarkHeader ? "rgba(255,255,255,0.78)" : template.muted;
    ctx.font = "600 14px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      fitText(ctx, companyTagline || "OFFICIAL IDENTIFICATION", baseW - headerStartX - 100),
      headerStartX + 72,
      headerY + 36
    );

    // Role / Badge Pill
    const pillW = 190;
    const pillH = 30;
    const pillX = baseW / 2 - pillW / 2 + (template.layout === "sidebar-strip" ? 28 : 0);
    const pillY = template.layout === "minimal-border" ? 132 : 140;
    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 15);
    ctx.fillStyle = onDarkHeader ? "rgba(255,255,255,0.18)" : primary;
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 13px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(template.badgeText, pillX + pillW / 2, pillY + pillH / 2 + 1);

    // Employee Photo
    const photoSize = 216;
    const photoX = baseW / 2 - photoSize / 2 + (template.layout === "sidebar-strip" ? 24 : 0);
    const photoY = 195;

    ctx.save();
    // Outer ring
    ctx.beginPath();
    ctx.arc(photoX + photoSize / 2, photoY + photoSize / 2, photoSize / 2 + 8, 0, Math.PI * 2);
    ctx.fillStyle = template.bg;
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = primary;
    ctx.stroke();

    // Inner photo clip
    ctx.beginPath();
    ctx.arc(photoX + photoSize / 2, photoY + photoSize / 2, photoSize / 2, 0, Math.PI * 2);
    ctx.clip();

    if (photoImg) {
      const ratio = Math.max(photoSize / photoImg.width, photoSize / photoImg.height);
      const dw = photoImg.width * ratio;
      const dh = photoImg.height * ratio;
      ctx.drawImage(
        photoImg,
        photoX + (photoSize - dw) / 2,
        photoY + (photoSize - dh) / 2,
        dw,
        dh
      );
    } else {
      ctx.fillStyle = template.isDark ? "#1e293b" : "#e2e8f0";
      ctx.fillRect(photoX, photoY, photoSize, photoSize);
      const initials = record.fullName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase() || "")
        .join("") || "ID";
      ctx.fillStyle = primary;
      ctx.font = "bold 72px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(initials, photoX + photoSize / 2, photoY + photoSize / 2 + 4);
    }
    ctx.restore();

    // Name, Role, Department
    const centerX = baseW / 2 + (template.layout === "sidebar-strip" ? 24 : 0);
    const textMaxW = baseW - (template.layout === "sidebar-strip" ? 120 : 80);

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = template.text;
    ctx.font = "bold 38px system-ui, -apple-system, sans-serif";
    ctx.fillText(fitText(ctx, record.fullName || "Full Name", textMaxW), centerX, 444);

    ctx.fillStyle = primary;
    ctx.font = "bold 22px system-ui, -apple-system, sans-serif";
    ctx.fillText(fitText(ctx, record.role || "Job Title", textMaxW), centerX, 492);

    ctx.fillStyle = template.muted;
    ctx.font = "600 17px system-ui, -apple-system, sans-serif";
    ctx.fillText(fitText(ctx, record.department || "Department", textMaxW), centerX, 526);

    // Divider line
    ctx.strokeStyle = template.isDark ? "rgba(255,255,255,0.12)" : "#e2e8f0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(template.layout === "sidebar-strip" ? 96 : 56, 568);
    ctx.lineTo(baseW - 56, 568);
    ctx.stroke();

    // Details Grid (Left) + QR Code (Right)
    const infoX = template.layout === "sidebar-strip" ? 92 : 56;
    const qrSize = showQr ? 148 : 0;
    const infoMaxW = baseW - infoX - 56 - (showQr ? qrSize + 24 : 0);

    const rows: [string, string][] = [
      ["ID NO.", record.employeeId || "EMP-1001"],
      ["EMAIL", record.email || "—"],
      ["PHONE", record.phone || "—"],
      ["VALID THRU", record.validThru || "12/2027"],
    ];

    let ry = 594;
    ctx.textAlign = "left";
    for (const [label, value] of rows) {
      ctx.fillStyle = template.muted;
      ctx.font = "bold 12px monospace";
      ctx.fillText(label, infoX, ry);

      ctx.fillStyle = template.text;
      ctx.font = "600 17px system-ui, -apple-system, sans-serif";
      ctx.fillText(fitText(ctx, value, infoMaxW), infoX, ry + 17);
      ry += 56;
    }

    // QR Code
    if (showQr) {
      try {
        const QRCode = await import("qrcode");
        const qrPayload = `${companyName} | ${record.employeeId} | ${record.fullName} | ${record.role}`;
        const qrDataUrl = await QRCode.toDataURL(qrPayload, {
          width: 240,
          margin: 1,
          color: { dark: "#0f172a", light: "#ffffff" },
        });
        const qrImg = await loadImage(qrDataUrl);
        const qx = baseW - 56 - qrSize;
        const qy = 602;
        drawRoundedRect(ctx, qx - 8, qy - 8, qrSize + 16, qrSize + 16, 12);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.strokeStyle = template.isDark ? "rgba(255,255,255,0.2)" : "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.drawImage(qrImg, qx, qy, qrSize, qrSize);
      } catch {
        // ignore QR failure
      }
    }

    // Optional Barcode strip
    if (showBarcode) {
      const bx = template.layout === "sidebar-strip" ? 96 : 56;
      const bw = baseW - bx - 56;
      const by = baseH - (template.layout === "split-duo" ? 132 : 112);
      ctx.save();
      ctx.fillStyle = template.isDark ? "rgba(255,255,255,0.85)" : "#0f172a";
      let cx = bx;
      const seedStr = record.employeeId || "EMP1001";
      let i = 0;
      while (cx < bx + bw - 6) {
        const code = seedStr.charCodeAt(i % seedStr.length) + i * 7;
        const barW = (code % 4) + 2;
        const gap = ((code >> 2) % 3) + 2;
        ctx.fillRect(cx, by, barW, 38);
        cx += barW + gap;
        i++;
      }
      ctx.restore();
    }

    // Footer bar
    const footY = baseH - 44;
    ctx.textAlign = "center";
    ctx.fillStyle =
      template.layout === "split-duo"
        ? "#ffffff"
        : template.muted;
    ctx.font = "600 14px monospace";
    ctx.fillText(
      fitText(ctx, website || `${companyName.toLowerCase().replace(/\s+/g, "")}.com`, baseW - 80),
      centerX,
      footY
    );
  } else {
    // ── LANDSCAPE LAYOUTS ───────────────────────────────────────
    if (template.layout === "sidebar-strip") {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, 320, baseH);
      ctx.fillStyle = accent;
      ctx.fillRect(316, 0, 8, baseH);
    } else if (template.layout === "diagonal-wave") {
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(baseW, 0);
      ctx.lineTo(baseW, 130);
      ctx.quadraticCurveTo(baseW * 0.5, 195, 0, 145);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, baseW, 138);
      ctx.fillStyle = accent;
      ctx.fillRect(0, 134, baseW, 6);
    }

    if (showPunchSlot) {
      ctx.save();
      ctx.fillStyle = template.isDark ? "#090e1a" : "#e2e8f0";
      drawRoundedRect(ctx, baseW / 2 - 44, 16, 88, 14, 7);
      ctx.fill();
      ctx.restore();
    }

    // Header brand
    const logoX = 36;
    const logoY = template.layout === "sidebar-strip" ? 36 : 38;
    if (logoImg) {
      ctx.save();
      drawRoundedRect(ctx, logoX, logoY, 54, 54, 12);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.clip();
      ctx.drawImage(logoImg, logoX + 4, logoY + 4, 46, 46);
      ctx.restore();
    } else {
      ctx.save();
      drawRoundedRect(ctx, logoX, logoY, 54, 54, 12);
      ctx.fillStyle = "rgba(255,255,255,0.2)";
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 24px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText((companyName.trim()[0] || "F").toUpperCase(), logoX + 27, logoY + 28);
      ctx.restore();
    }

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px system-ui, sans-serif";
    ctx.fillText(fitText(ctx, companyName || "ACME CORP", 420), logoX + 68, logoY + 4);
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.font = "600 13px system-ui, sans-serif";
    ctx.fillText(fitText(ctx, companyTagline || "OFFICIAL IDENTIFICATION", 420), logoX + 68, logoY + 36);

    // Badge pill top right
    drawRoundedRect(ctx, baseW - 220, 44, 180, 32, 16);
    ctx.fillStyle = template.layout === "sidebar-strip" ? primary : "rgba(255,255,255,0.2)";
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 13px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(template.badgeText, baseW - 130, 61);

    // Photo on Left
    const pSize = 230;
    const px = template.layout === "sidebar-strip" ? 45 : 46;
    const py = template.layout === "sidebar-strip" ? 160 : 190;

    ctx.save();
    drawRoundedRect(ctx, px - 6, py - 6, pSize + 12, pSize + 12, 24);
    ctx.fillStyle = template.bg;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = primary;
    ctx.stroke();

    drawRoundedRect(ctx, px, py, pSize, pSize, 18);
    ctx.clip();
    if (photoImg) {
      const ratio = Math.max(pSize / photoImg.width, pSize / photoImg.height);
      const dw = photoImg.width * ratio;
      const dh = photoImg.height * ratio;
      ctx.drawImage(photoImg, px + (pSize - dw) / 2, py + (pSize - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = template.isDark ? "#1e293b" : "#e2e8f0";
      ctx.fillRect(px, py, pSize, pSize);
      const initials = record.fullName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase() || "")
        .join("") || "ID";
      ctx.fillStyle = primary;
      ctx.font = "bold 76px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(initials, px + pSize / 2, py + pSize / 2 + 4);
    }
    ctx.restore();

    // Details on Right
    const rx = template.layout === "sidebar-strip" ? 360 : 320;
    const maxInfoW = baseW - rx - (showQr ? 200 : 40);

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = template.text;
    ctx.font = "bold 40px system-ui, sans-serif";
    ctx.fillText(fitText(ctx, record.fullName || "Full Name", maxInfoW), rx, 192);

    ctx.fillStyle = primary;
    ctx.font = "bold 22px system-ui, sans-serif";
    ctx.fillText(fitText(ctx, record.role || "Job Title", maxInfoW), rx, 244);

    ctx.fillStyle = template.muted;
    ctx.font = "600 17px system-ui, sans-serif";
    ctx.fillText(fitText(ctx, record.department || "Department", maxInfoW), rx, 276);

    const gridY = 336;
    const col2X = rx + 230;
    const pairs: [string, string, number, number][] = [
      ["ID NUMBER", record.employeeId || "EMP-1001", rx, gridY],
      ["VALID THRU", record.validThru || "12/2027", col2X, gridY],
      ["EMAIL", record.email || "—", rx, gridY + 68],
      ["PHONE", record.phone || "—", col2X, gridY + 68],
    ];
    for (const [lbl, val, x, y] of pairs) {
      ctx.fillStyle = template.muted;
      ctx.font = "bold 12px monospace";
      ctx.fillText(lbl, x, y);
      ctx.fillStyle = template.text;
      ctx.font = "600 17px system-ui, sans-serif";
      ctx.fillText(fitText(ctx, val, 210), x, y + 18);
    }

    if (showQr) {
      try {
        const QRCode = await import("qrcode");
        const qrPayload = `${companyName} | ${record.employeeId} | ${record.fullName} | ${record.role}`;
        const qrDataUrl = await QRCode.toDataURL(qrPayload, {
          width: 240,
          margin: 1,
          color: { dark: "#0f172a", light: "#ffffff" },
        });
        const qrImg = await loadImage(qrDataUrl);
        const qSize = 152;
        const qx = baseW - 44 - qSize;
        const qy = baseH - 54 - qSize;
        drawRoundedRect(ctx, qx - 8, qy - 8, qSize + 16, qSize + 16, 12);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.strokeStyle = template.isDark ? "rgba(255,255,255,0.2)" : "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.drawImage(qrImg, qx, qy, qSize, qSize);
      } catch {
        // ignore QR failure
      }
    }

    if (showBarcode) {
      const bx = rx;
      const bw = 340;
      const by = baseH - 78;
      ctx.save();
      ctx.fillStyle = template.isDark ? "rgba(255,255,255,0.85)" : "#0f172a";
      let cx = bx;
      const seedStr = record.employeeId || "EMP1001";
      let i = 0;
      while (cx < bx + bw) {
        const code = seedStr.charCodeAt(i % seedStr.length) + i * 7;
        const barW = (code % 3) + 2;
        const gap = ((code >> 2) % 3) + 2;
        ctx.fillRect(cx, by, barW, 30);
        cx += barW + gap;
        i++;
      }
      ctx.restore();
    }

    // Website bottom
    ctx.textAlign = "left";
    ctx.fillStyle = template.layout === "sidebar-strip" ? "rgba(255,255,255,0.8)" : template.muted;
    ctx.font = "600 13px monospace";
    ctx.fillText(
      fitText(ctx, website || `${companyName.toLowerCase().replace(/\s+/g, "")}.com`, 260),
      template.layout === "sidebar-strip" ? 45 : 46,
      baseH - 40
    );
  }

  ctx.restore();
}

function TemplateMiniPreview({
  tpl,
  orientation,
}: {
  tpl: IdTemplate;
  orientation: Orientation;
}) {
  const isPort = orientation === "portrait";
  return (
    <div
      className={`relative overflow-hidden rounded-lg border border-black/15 shadow-xs mx-auto select-none ${
        isPort ? "w-[108px] h-[170px]" : "w-[172px] h-[108px]"
      }`}
      style={{ backgroundColor: tpl.bg, color: tpl.text }}
    >
      {/* Layout geometry */}
      {isPort ? (
        <>
          {(tpl.layout === "header-band" || tpl.layout === "dark-exec") && (
            <div
              className="h-[46px] w-full"
              style={{
                backgroundColor: tpl.primary,
                borderBottom: `3px solid ${tpl.accent}`,
              }}
            />
          )}
          {tpl.layout === "diagonal-wave" && (
            <div
              className="h-[50px] w-full"
              style={{
                backgroundColor: tpl.primary,
                clipPath: "polygon(0 0, 100% 0, 100% 76%, 0 100%)",
                borderBottom: `2px solid ${tpl.accent}`,
              }}
            />
          )}
          {tpl.layout === "sidebar-strip" && (
            <>
              <div className="absolute inset-y-0 left-0 w-[12px]" style={{ backgroundColor: tpl.primary }} />
              <div
                className="ml-[12px] h-[34px]"
                style={{ backgroundColor: tpl.secondary, borderBottom: `2px solid ${tpl.accent}` }}
              />
            </>
          )}
          {tpl.layout === "split-duo" && (
            <>
              <div className="h-[40px] w-full" style={{ backgroundColor: tpl.primary }} />
              <div className="absolute bottom-0 inset-x-0 h-[14px]" style={{ backgroundColor: tpl.secondary }} />
            </>
          )}
          {tpl.layout === "minimal-border" && (
            <div
              className="absolute inset-1.5 rounded-md border-2 pointer-events-none"
              style={{ borderColor: tpl.primary }}
            />
          )}

          {/* Badge pill */}
          <div className="relative z-10 flex justify-center -mt-3">
            <span
              className="px-2 py-0.5 rounded-full text-[6.5px] font-mono font-bold text-white tracking-wider"
              style={{ backgroundColor: tpl.primary }}
            >
              {tpl.badgeText}
            </span>
          </div>

          {/* Photo circle */}
          <div className="relative z-10 flex justify-center mt-2">
            <div
              className="w-10 h-10 rounded-full border-2 flex items-center justify-center text-[10px] font-bold"
              style={{
                borderColor: tpl.primary,
                backgroundColor: tpl.isDark ? "#1e293b" : "#e2e8f0",
                color: tpl.primary,
              }}
            >
              AM
            </div>
          </div>

          {/* Text lines */}
          <div className="relative z-10 px-3 mt-2 text-center space-y-1">
            <div className="h-2 w-16 mx-auto rounded-full opacity-85" style={{ backgroundColor: tpl.text }} />
            <div className="h-1.5 w-12 mx-auto rounded-full" style={{ backgroundColor: tpl.primary }} />
            <div className="pt-2 space-y-1">
              <div className="h-1 w-full rounded-full opacity-20" style={{ backgroundColor: tpl.text }} />
              <div className="h-1 w-4/5 rounded-full opacity-20" style={{ backgroundColor: tpl.text }} />
            </div>
          </div>
        </>
      ) : (
        <>
          {tpl.layout === "sidebar-strip" ? (
            <div
              className="absolute inset-y-0 left-0 w-[52px]"
              style={{ backgroundColor: tpl.primary, borderRight: `3px solid ${tpl.accent}` }}
            />
          ) : (
            <div
              className="h-[28px] w-full"
              style={{
                backgroundColor: tpl.primary,
                borderBottom: `2px solid ${tpl.accent}`,
              }}
            />
          )}

          <div className="relative z-10 flex items-center gap-2.5 px-3 pt-3">
            <div
              className="w-10 h-10 rounded-md border-2 shrink-0 flex items-center justify-center text-[10px] font-bold"
              style={{
                borderColor: tpl.primary,
                backgroundColor: tpl.isDark ? "#1e293b" : "#e2e8f0",
                color: tpl.primary,
              }}
            >
              AM
            </div>
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="h-2 w-20 rounded-full opacity-85" style={{ backgroundColor: tpl.text }} />
              <div className="h-1.5 w-14 rounded-full" style={{ backgroundColor: tpl.primary }} />
              <div className="h-1 w-16 rounded-full opacity-25" style={{ backgroundColor: tpl.text }} />
            </div>
          </div>

          <div className="relative z-10 px-3 pt-2.5 flex items-center justify-between">
            <span
              className="px-1.5 py-0.5 rounded-full text-[6px] font-mono font-bold text-white"
              style={{ backgroundColor: tpl.primary }}
            >
              {tpl.badgeText}
            </span>
            <div className="w-4 h-4 rounded-xl border border-black/15 bg-white" />
          </div>
        </>
      )}
    </div>
  );
}

export default function BusinessIdCardGeneratorTool({ onProcessing, onError }: ToolUIProps) {
  const [mode, setMode] = useState<"single" | "bulk">("single");
  const [templateId, setTemplateId] = useState<string>(TEMPLATES[0].id);
  const [templateFilter, setTemplateFilter] = useState<string>("All");
  const [templateSearch, setTemplateSearch] = useState<string>("");
  const [templateModalOpen, setTemplateModalOpen] = useState<boolean>(false);
  const [accentOverride, setAccentOverride] = useState<string>("");
  const [orientation, setOrientation] = useState<Orientation>("portrait");
  const [quality, setQuality] = useState<QualityScale>(2);
  const [imageFormat, setImageFormat] = useState<ExportImageFormat>("png");

  // Brand / Shared settings
  const [companyName, setCompanyName] = useState("FilesWow Labs");
  const [companyTagline, setCompanyTagline] = useState("OFFICIAL EMPLOYEE ID");
  const [website, setWebsite] = useState("fileswow.com");
  const [showQr, setShowQr] = useState(true);
  const [showPunchSlot, setShowPunchSlot] = useState(true);
  const [showBarcode, setShowBarcode] = useState(true);

  // Single record
  const [singleRecord, setSingleRecord] = useState<IdCardRecord>({
    fullName: "Alex Morgan",
    role: "Senior Product Designer",
    department: "Product & Design",
    employeeId: "EMP-1042",
    email: "alex@fileswow.com",
    phone: "+1 (555) 234-8910",
    validThru: "12/2027",
  });

  // Bulk CSV / Excel
  const [bulkCsv, setBulkCsv] = useState(SAMPLE_CSV);
  const [bulkIndex, setBulkIndex] = useState(0);
  const [bulkPhotos, setBulkPhotos] = useState<
    Record<string, { url: string; img: HTMLImageElement; name: string }>
  >({});
  const [bulkPhotoFileCount, setBulkPhotoFileCount] = useState(0);
  const bulkPhotoUrlsRef = useRef<string[]>([]);

  // Uploaded images
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [photoImg, setPhotoImg] = useState<HTMLImageElement | null>(null);
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    return () => {
      bulkPhotoUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const [exporting, setExporting] = useState(false);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeTemplate = useMemo(
    () => TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0],
    [templateId]
  );

  const templateCategories = useMemo(
    () => ["All", ...Array.from(new Set(TEMPLATES.map((t) => t.category)))],
    []
  );

  const filteredTemplates = useMemo(() => {
    const q = templateSearch.trim().toLowerCase();
    return TEMPLATES.filter((t) => {
      if (templateFilter !== "All" && t.category !== templateFilter) return false;
      if (q && !t.name.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [templateFilter, templateSearch]);

  const bulkRecords = useMemo(() => parseBulkCsv(bulkCsv), [bulkCsv]);
  const activeBulkRecord =
    bulkRecords[Math.min(bulkIndex, Math.max(0, bulkRecords.length - 1))] || singleRecord;
  const previewRecord = mode === "single" ? singleRecord : activeBulkRecord;

  useEffect(() => {
    if (!photoSrc) {
      setPhotoImg(null);
      return;
    }
    loadImage(photoSrc).then(setPhotoImg).catch(() => setPhotoImg(null));
  }, [photoSrc]);

  useEffect(() => {
    if (!logoSrc) {
      setLogoImg(null);
      return;
    }
    loadImage(logoSrc).then(setLogoImg).catch(() => setLogoImg(null));
  }, [logoSrc]);

  const resolveLocalPhotoSync = useCallback(
    (rec: IdCardRecord): HTMLImageElement | null => {
      const raw = (rec.photo || "").trim().replace(/^["']|["']$/g, "");
      if (raw) {
        const normRel = raw.replace(/\\/g, "/").toLowerCase();
        if (bulkPhotos[normRel]) return bulkPhotos[normRel].img;
        const base = extractPathBasename(raw);
        if (base && bulkPhotos[base]) return bulkPhotos[base].img;
        const stem = base ? stripExt(base) : "";
        if (stem && bulkPhotos[stem]) return bulkPhotos[stem].img;
      }
      const idKey = rec.employeeId.trim().toLowerCase();
      if (idKey && bulkPhotos[idKey]) return bulkPhotos[idKey].img;
      const nameKey = rec.fullName.trim().toLowerCase();
      if (nameKey && bulkPhotos[nameKey]) return bulkPhotos[nameKey].img;
      return null;
    },
    [bulkPhotos]
  );

  const resolvePhotoForRecord = useCallback(
    async (rec: IdCardRecord): Promise<HTMLImageElement | null> => {
      const raw = (rec.photo || "").trim().replace(/^["']|["']$/g, "");
      if (/^(https?:|data:|blob:)/i.test(raw)) {
        try {
          return await loadImage(raw);
        } catch {
          // fall through to local match / default photo
        }
      }
      return resolveLocalPhotoSync(rec) || photoImg;
    },
    [resolveLocalPhotoSync, photoImg]
  );

  const [activeRemoteBulkPhoto, setActiveRemoteBulkPhoto] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const raw = (activeBulkRecord.photo || "").trim().replace(/^["']|["']$/g, "");
    if (mode !== "bulk" || !/^(https?:|data:|blob:)/i.test(raw)) {
      setActiveRemoteBulkPhoto(null);
      return;
    }
    let cancelled = false;
    loadImage(raw)
      .then((img) => {
        if (!cancelled) setActiveRemoteBulkPhoto(img);
      })
      .catch(() => {
        if (!cancelled) setActiveRemoteBulkPhoto(null);
      });
    return () => {
      cancelled = true;
    };
  }, [mode, activeBulkRecord.photo]);

  const effectivePreviewPhoto = useMemo(() => {
    if (mode === "bulk") {
      return activeRemoteBulkPhoto || resolveLocalPhotoSync(activeBulkRecord) || photoImg;
    }
    return photoImg;
  }, [mode, activeRemoteBulkPhoto, resolveLocalPhotoSync, activeBulkRecord, photoImg]);

  const matchedBulkPhotoCount = useMemo(() => {
    if (bulkRecords.length === 0) return 0;
    return bulkRecords.filter((rec) => {
      const raw = (rec.photo || "").trim().replace(/^["']|["']$/g, "");
      if (/^(https?:|data:|blob:)/i.test(raw)) return true;
      return Boolean(resolveLocalPhotoSync(rec));
    }).length;
  }, [bulkRecords, resolveLocalPhotoSync]);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    void renderIdCardToCanvas(canvas, {
      template: activeTemplate,
      accentOverride: accentOverride || null,
      orientation,
      scale: 1,
      companyName,
      companyTagline,
      website,
      record: previewRecord,
      photoImg: effectivePreviewPhoto,
      logoImg,
      showQr,
      showPunchSlot,
      showBarcode,
    });
  }, [
    activeTemplate,
    accentOverride,
    orientation,
    companyName,
    companyTagline,
    website,
    previewRecord,
    effectivePreviewPhoto,
    logoImg,
    showQr,
    showPunchSlot,
    showBarcode,
  ]);

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string | null) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadSampleExcel = async () => {
    try {
      const XLSX = await import("xlsx");
      const rows = parseBulkCsv(SAMPLE_CSV).map((r) => ({
        Name: r.fullName,
        Role: r.role,
        Department: r.department,
        ID: r.employeeId,
        Email: r.email,
        Phone: r.phone,
        ValidThru: r.validThru,
        Photo: r.photo || "",
      }));
      const ws = XLSX.utils.json_to_sheet(rows);
      ws["!cols"] = [
        { wch: 22 },
        { wch: 26 },
        { wch: 18 },
        { wch: 12 },
        { wch: 24 },
        { wch: 20 },
        { wch: 12 },
        { wch: 30 },
      ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "ID Cards");
      XLSX.writeFile(wb, "id-cards-sample.xlsx");
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to generate sample Excel file");
    }
  };

  const handleBulkPhotosUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter((f) =>
      f.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(f.name)
    );
    e.target.value = "";
    if (files.length === 0) return;

    const nextMap: Record<string, { url: string; img: HTMLImageElement; name: string }> = {
      ...bulkPhotos,
    };
    let loadedCount = 0;

    await Promise.all(
      files.map(async (file) => {
        const url = URL.createObjectURL(file);
        try {
          const img = await loadImage(url);
          bulkPhotoUrlsRef.current.push(url);
          const entry = { url, img, name: file.name };
          const base = file.name.trim().toLowerCase();
          nextMap[base] = entry;
          const stem = stripExt(base);
          if (stem) nextMap[stem] = entry;
          const rel = (file as File & { webkitRelativePath?: string }).webkitRelativePath;
          if (rel) nextMap[rel.replace(/\\/g, "/").toLowerCase()] = entry;
          loadedCount++;
        } catch {
          URL.revokeObjectURL(url);
        }
      })
    );

    setBulkPhotos(nextMap);
    setBulkPhotoFileCount((prev) => prev + loadedCount);
  };

  const handleClearBulkPhotos = () => {
    bulkPhotoUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    bulkPhotoUrlsRef.current = [];
    setBulkPhotos({});
    setBulkPhotoFileCount(0);
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    try {
      let text = "";
      if (lowerName.endsWith(".xlsx") || lowerName.endsWith(".xls")) {
        const XLSX = await import("xlsx");
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: "array" });
        const firstSheet = wb.SheetNames[0];
        if (!firstSheet) {
          onError?.("Excel file has no sheets.");
          return;
        }
        const sheet = wb.Sheets[firstSheet];
        const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
        if (jsonRows.length === 0) {
          onError?.("Excel sheet is empty.");
          return;
        }
        const header = ["Name", "Role", "Department", "ID", "Email", "Phone", "ValidThru", "Photo"];
        const pick = (row: Record<string, unknown>, aliases: string[]): string => {
          for (const key of Object.keys(row)) {
            if (aliases.includes(key.trim().toLowerCase())) return String(row[key] ?? "").trim();
          }
          return "";
        };
        const lines = [
          header.join(","),
          ...jsonRows.map((row) =>
            [
              pick(row, ["name", "full name", "fullname", "employee", "employee name"]),
              pick(row, ["role", "title", "position", "designation", "job title"]),
              pick(row, ["department", "dept", "team"]),
              pick(row, ["id", "employee id", "emp id", "employeeid", "card id"]),
              pick(row, ["email", "e-mail", "mail"]),
              pick(row, ["phone", "mobile", "tel", "contact"]),
              pick(row, ["validthru", "valid thru", "valid", "expiry", "expires"]),
              pick(row, ["photo", "image", "photo path", "image path", "avatar", "pic", "picture", "file"]),
            ]
              .map(csvEscapeCell)
              .join(",")
          ),
        ];
        text = lines.join("\n");
      } else {
        text = await file.text();
      }
      setBulkCsv(text);
      setBulkIndex(0);
      emitAppleToast("File loaded", `${parseBulkCsv(text).length} records ready`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to read Excel/CSV file");
    }
  };

  const renderBlob = useCallback(
    async (
      record: IdCardRecord,
      fmt: ExportImageFormat,
      scale: QualityScale,
      photoOverride?: HTMLImageElement | null
    ): Promise<Blob> => {
      const offscreen = document.createElement("canvas");
      await renderIdCardToCanvas(offscreen, {
        template: activeTemplate,
        accentOverride: accentOverride || null,
        orientation,
        scale,
        companyName,
        companyTagline,
        website,
        record,
        photoImg: photoOverride !== undefined ? photoOverride : photoImg,
        logoImg,
        showQr,
        showPunchSlot,
        showBarcode,
      });
      return new Promise((resolve, reject) => {
        const mime =
          fmt === "png" ? "image/png" : fmt === "jpeg" ? "image/jpeg" : "image/webp";
        offscreen.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error("Canvas export failed"));
          },
          mime,
          0.96
        );
      });
    },
    [
      activeTemplate,
      accentOverride,
      orientation,
      companyName,
      companyTagline,
      website,
      photoImg,
      logoImg,
      showQr,
      showPunchSlot,
      showBarcode,
    ]
  );

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleExportSingleImage = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const blob = await renderBlob(previewRecord, imageFormat, quality, effectivePreviewPhoto);
      const safeName = (previewRecord.employeeId || previewRecord.fullName || "id-card")
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, "-");
      const ext = imageFormat === "jpeg" ? "jpg" : imageFormat;
      downloadBlob(blob, `${safeName}-${quality}x.${ext}`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export image");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const handleExportSinglePdf = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const { jsPDF } = await import("jspdf");
      const offscreen = document.createElement("canvas");
      await renderIdCardToCanvas(offscreen, {
        template: activeTemplate,
        accentOverride: accentOverride || null,
        orientation,
        scale: quality,
        companyName,
        companyTagline,
        website,
        record: previewRecord,
        photoImg: effectivePreviewPhoto,
        logoImg,
        showQr,
        showPunchSlot,
        showBarcode,
      });
      // Standard CR80 ID card in mm: 53.98 x 85.60 (portrait) or 85.60 x 53.98 (landscape)
      const wMm = orientation === "portrait" ? 53.98 : 85.6;
      const hMm = orientation === "portrait" ? 85.6 : 53.98;
      const doc = new jsPDF({
        orientation: orientation === "portrait" ? "portrait" : "landscape",
        unit: "mm",
        format: [wMm, hMm],
      });
      doc.addImage(offscreen.toDataURL("image/png"), "PNG", 0, 0, wMm, hMm, undefined, "FAST");
      const safeName = (previewRecord.employeeId || previewRecord.fullName || "id-card")
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, "-");
      doc.save(`${safeName}-${quality}x.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const handleBulkZipExport = async () => {
    if (bulkRecords.length === 0) {
      onError?.("Add at least one row to the bulk list first.");
      return;
    }
    setExporting(true);
    onProcessing?.(true);
    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      const ext = imageFormat === "jpeg" ? "jpg" : imageFormat;
      for (let i = 0; i < bulkRecords.length; i++) {
        const rec = bulkRecords[i];
        const rowPhoto = await resolvePhotoForRecord(rec);
        const blob = await renderBlob(rec, imageFormat, quality, rowPhoto);
        const safe = `${rec.employeeId || i + 1}-${rec.fullName}`
          .toLowerCase()
          .replace(/[^a-z0-9_-]+/g, "-");
        zip.file(`${safe}.${ext}`, blob);
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      downloadBlob(zipBlob, `id-cards-bulk-${bulkRecords.length}-${quality}x.zip`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Bulk ZIP export failed");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const handleBulkPdfExport = async (sheetMode: "a4-grid" | "per-page") => {
    if (bulkRecords.length === 0) {
      onError?.("Add at least one row to the bulk list first.");
      return;
    }
    setExporting(true);
    onProcessing?.(true);
    try {
      const { jsPDF } = await import("jspdf");
      const wMm = orientation === "portrait" ? 53.98 : 85.6;
      const hMm = orientation === "portrait" ? 85.6 : 53.98;

      const doc =
        sheetMode === "a4-grid"
          ? new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })
          : new jsPDF({
              orientation: orientation === "portrait" ? "portrait" : "landscape",
              unit: "mm",
              format: [wMm, hMm],
            });

      const cols = orientation === "portrait" ? 3 : 2;
      const rowsPerPage = orientation === "portrait" ? 3 : 4;
      const perSheet = cols * rowsPerPage;
      const gapX = 8;
      const gapY = 8;
      const pageW = 210;
      const pageH = 297;
      const marginX = (pageW - (cols * wMm + (cols - 1) * gapX)) / 2;
      const marginY = (pageH - (rowsPerPage * hMm + (rowsPerPage - 1) * gapY)) / 2;

      for (let i = 0; i < bulkRecords.length; i++) {
        const rec = bulkRecords[i];
        const rowPhoto = await resolvePhotoForRecord(rec);
        const offscreen = document.createElement("canvas");
        await renderIdCardToCanvas(offscreen, {
          template: activeTemplate,
          accentOverride: accentOverride || null,
          orientation,
          scale: quality,
          companyName,
          companyTagline,
          website,
          record: rec,
          photoImg: rowPhoto,
          logoImg,
          showQr,
          showPunchSlot,
          showBarcode,
        });
        const imgData = offscreen.toDataURL("image/png");

        if (sheetMode === "per-page") {
          if (i > 0) doc.addPage([wMm, hMm], orientation === "portrait" ? "portrait" : "landscape");
          doc.addImage(imgData, "PNG", 0, 0, wMm, hMm, undefined, "FAST");
        } else {
          if (i > 0 && i % perSheet === 0) doc.addPage("a4", "portrait");
          const slot = i % perSheet;
          const col = slot % cols;
          const row = Math.floor(slot / cols);
          const x = marginX + col * (wMm + gapX);
          const y = marginY + row * (hMm + gapY);
          doc.addImage(imgData, "PNG", x, y, wMm, hMm, undefined, "FAST");
          doc.setDrawColor(180);
          doc.setLineWidth(0.2);
          doc.rect(x, y, wMm, hMm);
        }
      }

      doc.save(`id-cards-bulk-${bulkRecords.length}-${sheetMode}.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Bulk PDF export failed");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Mode & Orientation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-bg-warm border border-border-base">
        <div className="inline-flex rounded-lg bg-bg-surface border border-border-strong p-1">
          <button
            type="button"
            onClick={() => setMode("single")}
            className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
              mode === "single"
                ? "bg-accent text-text-on-accent"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Single Card
          </button>
          <button
            type="button"
            onClick={() => setMode("bulk")}
            className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
              mode === "bulk"
                ? "bg-accent text-text-on-accent"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Bulk Generator ({bulkRecords.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-bg-surface border border-border-strong p-1">
            {(["portrait", "landscape"] as const).map((ori) => (
              <button
                key={ori}
                type="button"
                onClick={() => setOrientation(ori)}
                className={`px-3 py-1 rounded-md text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  orientation === ori
                    ? "bg-text-primary text-bg-surface"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {ori}
              </button>
            ))}
          </div>

          <select
            aria-label="Export quality resolution"
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value) as QualityScale)}
            className="h-9 rounded-lg border border-border-strong bg-bg-input px-2.5 text-xs font-semibold text-text-primary cursor-pointer"
          >
            <option value={1}>1× Standard (Web)</option>
            <option value={2}>2× High-Res (HD)</option>
            <option value={3}>3× Ultra (300+ DPI Print)</option>
          </select>
        </div>
      </div>

      {/* Template Picker Bar + Popup Trigger */}
      <div className="p-3.5 rounded-xl bg-bg-surface border border-border-base flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1 shrink-0">
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.primary }} />
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.secondary }} />
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.accent }} />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-text-tertiary font-medium">Active Template</div>
            <div className="text-sm font-bold text-text-primary truncate">
              {activeTemplate.name}{" "}
              <span className="text-xs font-semibold text-text-tertiary">({activeTemplate.category})</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setTemplateModalOpen(true)}
          className="btn-primary px-4 py-2 text-xs shrink-0"
        >
          Choose Template ({TEMPLATES.length} Designs)
        </button>
      </div>

      {/* Template Gallery Popup Modal (rendered in document.body portal so it is never clipped) */}
      {templateModalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs"
            onClick={() => setTemplateModalOpen(false)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setTemplateModalOpen(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Choose ID Card Template"
              className="w-full max-w-5xl max-h-[85dvh] flex flex-col rounded-2xl bg-bg-surface border border-border-base shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="px-4 sm:px-6 py-3.5 border-b border-border-base bg-bg-warm flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-text-primary truncate">
                    Choose ID Card Template ({TEMPLATES.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary truncate">
                    Preview any design in {orientation} mode and click to apply.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTemplateModalOpen(false)}
                  className="w-9 h-9 rounded-lg border border-border-strong bg-bg-surface hover:bg-bg-elevated flex items-center justify-center text-text-primary font-bold shrink-0 cursor-pointer"
                  aria-label="Close template modal"
                >
                  ✕
                </button>
              </div>

            {/* Search + Category Filters */}
            <div className="px-4 sm:px-6 py-3 border-b border-border-base space-y-2.5 bg-bg-surface">
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="text"
                  value={templateSearch}
                  onChange={(e) => setTemplateSearch(e.target.value)}
                  placeholder="Search templates (e.g. Corporate, Medical, VIP, Tech)..."
                  className="input h-9 text-xs flex-1 min-w-[200px]"
                />
                <div className="inline-flex rounded-lg bg-bg-warm border border-border-strong p-0.5 shrink-0">
                  {(["portrait", "landscape"] as const).map((ori) => (
                    <button
                      key={ori}
                      type="button"
                      onClick={() => setOrientation(ori)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold capitalize cursor-pointer ${
                        orientation === ori
                          ? "bg-text-primary text-bg-surface"
                          : "text-text-secondary hover:text-text-primary"
                      }`}
                    >
                      {ori}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {templateCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setTemplateFilter(cat)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold border transition-colors whitespace-nowrap cursor-pointer ${
                      templateFilter === cat
                        ? "bg-text-primary text-bg-surface border-border-strong"
                        : "bg-bg-warm text-text-secondary border-border-base hover:text-text-primary"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Template Visual Preview Grid */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {filteredTemplates.length === 0 ? (
                <p className="text-sm text-text-tertiary text-center py-10">
                  No templates match &ldquo;{templateSearch}&rdquo;.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                  {filteredTemplates.map((tpl) => {
                    const active = tpl.id === templateId;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          setTemplateId(tpl.id);
                          setAccentOverride("");
                          setTemplateModalOpen(false);
                        }}
                        className={`group flex flex-col items-center p-3 rounded-xl border-2 transition-all cursor-pointer text-center ${
                          active
                            ? "border-accent bg-accent/[0.06] shadow-sm"
                            : "border-border-base bg-bg-warm/50 hover:border-border-strong hover:bg-bg-warm"
                        }`}
                      >
                        <TemplateMiniPreview tpl={tpl} orientation={orientation} />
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
              )}
            </div>
          </div>
        </div>,
          document.body
        )}

      {/* Main Workspace: Inputs + Live Canvas Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Form / Bulk Editor */}
        <div className="lg:col-span-7 space-y-4">
          {/* Organization / Shared Brand Settings */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              Organization &amp; Card Settings
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Company / Organization</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="input h-9 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Subtitle / Tagline</label>
                <input
                  type="text"
                  value={companyTagline}
                  onChange={(e) => setCompanyTagline(e.target.value)}
                  className="input h-9 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Website / Footer Text</label>
                <input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="input h-9 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Custom Accent Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={accentOverride || activeTemplate.primary}
                    onChange={(e) => setAccentOverride(e.target.value)}
                    className="h-9 w-12 rounded border border-border-strong bg-bg-input p-0.5 cursor-pointer"
                  />
                  {accentOverride && (
                    <button
                      type="button"
                      onClick={() => setAccentOverride("")}
                      className="text-xs font-semibold text-accent hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Company Logo (Optional)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, setLogoSrc)}
                    className="block w-full text-xs text-text-secondary file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border file:border-border-strong file:text-xs file:font-semibold file:bg-bg-elevated file:text-text-primary cursor-pointer"
                  />
                  {logoSrc && (
                    <button
                      type="button"
                      onClick={() => setLogoSrc(null)}
                      className="text-xs text-danger font-semibold cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">ID Photo (Optional)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, setPhotoSrc)}
                    className="block w-full text-xs text-text-secondary file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border file:border-border-strong file:text-xs file:font-semibold file:bg-bg-elevated file:text-text-primary cursor-pointer"
                  />
                  {photoSrc && (
                    <button
                      type="button"
                      onClick={() => setPhotoSrc(null)}
                      className="text-xs text-danger font-semibold cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium text-text-secondary">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={showQr} onChange={(e) => setShowQr(e.target.checked)} className="accent-[var(--accent)]" />
                QR Code
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={showBarcode} onChange={(e) => setShowBarcode(e.target.checked)} className="accent-[var(--accent)]" />
                Barcode Strip
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={showPunchSlot} onChange={(e) => setShowPunchSlot(e.target.checked)} className="accent-[var(--accent)]" />
                Lanyard Punch Slot
              </label>
            </div>
          </div>

          {mode === "single" ? (
            <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                Cardholder Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">Full Name</label>
                  <input
                    type="text"
                    value={singleRecord.fullName}
                    onChange={(e) => setSingleRecord({ ...singleRecord, fullName: e.target.value })}
                    className="input h-9 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">Job Title / Role</label>
                  <input
                    type="text"
                    value={singleRecord.role}
                    onChange={(e) => setSingleRecord({ ...singleRecord, role: e.target.value })}
                    className="input h-9 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">Department</label>
                  <input
                    type="text"
                    value={singleRecord.department}
                    onChange={(e) => setSingleRecord({ ...singleRecord, department: e.target.value })}
                    className="input h-9 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">Employee / Member ID</label>
                  <input
                    type="text"
                    value={singleRecord.employeeId}
                    onChange={(e) => setSingleRecord({ ...singleRecord, employeeId: e.target.value })}
                    className="input h-9 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">Email</label>
                  <input
                    type="email"
                    value={singleRecord.email}
                    onChange={(e) => setSingleRecord({ ...singleRecord, email: e.target.value })}
                    className="input h-9 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">Phone</label>
                  <input
                    type="text"
                    value={singleRecord.phone}
                    onChange={(e) => setSingleRecord({ ...singleRecord, phone: e.target.value })}
                    className="input h-9 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">Valid Thru</label>
                  <input
                    type="text"
                    value={singleRecord.validThru}
                    onChange={(e) => setSingleRecord({ ...singleRecord, validThru: e.target.value })}
                    className="input h-9 text-sm"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                  Bulk Excel / CSV Batch ({bulkRecords.length} Cards)
                </h4>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadSampleExcel}
                    className="px-2.5 py-1 rounded-md border border-accent/40 bg-accent/10 text-accent text-xs font-semibold hover:bg-accent/15 cursor-pointer"
                  >
                    Download Sample Excel
                  </button>
                  <label className="px-2.5 py-1 rounded-md border border-border-strong bg-bg-elevated text-xs font-semibold cursor-pointer hover:bg-bg-hover">
                    Upload Excel / CSV
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv,.txt"
                      onChange={handleCsvUpload}
                      className="sr-only"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setBulkCsv(SAMPLE_CSV);
                      setBulkIndex(0);
                    }}
                    className="text-xs font-semibold text-text-secondary hover:text-accent cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>

              {/* Local Photo Folder / Images Matcher */}
              <div className="rounded-lg border border-border-base bg-bg-elevated/60 p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-text-primary">
                      Match Local Photos
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold ${
                        matchedBulkPhotoCount === bulkRecords.length && bulkRecords.length > 0
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : matchedBulkPhotoCount > 0
                          ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                          : "bg-bg-surface text-text-tertiary border border-border-base"
                      }`}
                    >
                      {matchedBulkPhotoCount}/{bulkRecords.length} matched
                    </span>
                    {bulkPhotoFileCount > 0 && (
                      <span className="text-[11px] text-text-tertiary">
                        ({bulkPhotoFileCount} loaded)
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="px-2.5 py-1 rounded-md border border-border-strong bg-bg-surface text-xs font-semibold cursor-pointer hover:bg-bg-hover">
                      Select Photo Folder
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        {...({ webkitdirectory: "", directory: "" } as Record<string, string>)}
                        onChange={handleBulkPhotosUpload}
                        className="sr-only"
                      />
                    </label>
                    <label className="px-2.5 py-1 rounded-md border border-border-strong bg-bg-surface text-xs font-semibold cursor-pointer hover:bg-bg-hover">
                      Add Images
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleBulkPhotosUpload}
                        className="sr-only"
                      />
                    </label>
                    {bulkPhotoFileCount > 0 && (
                      <button
                        type="button"
                        onClick={handleClearBulkPhotos}
                        className="text-[11px] font-semibold text-red-500 hover:underline cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-[11px] text-text-tertiary leading-snug">
                  Excel <code>Photo</code> accepts filenames (<code>alex.jpg</code>), local paths (<code>C:\photos\marcus.jpg</code>), or URLs. Browsers can&apos;t read local folders silently — click <strong>Select Photo Folder</strong> once to match paths by filename.
                </p>
              </div>

              <p className="text-xs text-text-tertiary">
                Columns: <code>Name, Role, Department, ID, Email, Phone, ValidThru, Photo</code> (one card per line).
              </p>
              <textarea
                rows={7}
                value={bulkCsv}
                onChange={(e) => {
                  setBulkCsv(e.target.value);
                  setBulkIndex(0);
                }}
                className="w-full rounded-lg border border-border-strong bg-bg-input p-3 font-mono text-xs text-text-primary outline-none focus:border-accent"
              />
              {bulkRecords.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={bulkIndex <= 0}
                    onClick={() => setBulkIndex((i) => Math.max(0, i - 1))}
                    className="px-3 py-1 rounded-md border border-border-strong text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    ← Prev
                  </button>
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-text-secondary">
                    <span>
                      Previewing {Math.min(bulkIndex + 1, bulkRecords.length)} of {bulkRecords.length}: {activeBulkRecord.fullName}
                    </span>
                    {activeBulkRecord.photo && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] ${
                          resolveLocalPhotoSync(activeBulkRecord) ||
                          /^(https?:|data:|blob:)/i.test(activeBulkRecord.photo.trim())
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                            : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                        }`}
                        title={activeBulkRecord.photo}
                      >
                        {resolveLocalPhotoSync(activeBulkRecord) ||
                        /^(https?:|data:|blob:)/i.test(activeBulkRecord.photo.trim())
                          ? "Photo matched"
                          : "Photo missing"}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={bulkIndex >= bulkRecords.length - 1}
                    onClick={() => setBulkIndex((i) => Math.min(bulkRecords.length - 1, i + 1))}
                    className="px-3 py-1 rounded-md border border-border-strong text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    Next →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Live Preview + High-Quality Image & PDF Export */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-xl bg-bg-warm border border-border-base flex flex-col items-center">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-text-tertiary mb-3">
              Live Preview ({orientation === "portrait" ? "638×1012" : "1012×638"} × {quality}x)
            </span>
            <canvas
              ref={previewCanvasRef}
              className={`rounded-xl shadow-lg border border-black/10 max-w-full h-auto ${
                orientation === "portrait" ? "max-h-[430px]" : "w-full"
              }`}
            />
          </div>

          {/* Export Controls */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                Export Format &amp; Quality
              </span>
              <select
                aria-label="Image export format"
                value={imageFormat}
                onChange={(e) => setImageFormat(e.target.value as ExportImageFormat)}
                className="h-8 rounded-md border border-border-strong bg-bg-input px-2 text-xs font-bold uppercase cursor-pointer"
              >
                <option value="png">PNG (Lossless)</option>
                <option value="jpeg">JPG (Photo)</option>
                <option value="webp">WebP (Modern)</option>
              </select>
            </div>

            {mode === "single" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExportSingleImage}
                  className="btn-primary w-full py-2.5 text-xs"
                >
                  {exporting ? "Exporting..." : `Download ${imageFormat === "jpeg" ? "JPG" : imageFormat.toUpperCase()} (${quality}×)`}
                </button>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExportSinglePdf}
                  className="btn-secondary w-full py-2.5 text-xs"
                >
                  {exporting ? "Exporting..." : `Download PDF (${quality}×)`}
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={exporting || bulkRecords.length === 0}
                  onClick={() => handleBulkPdfExport("a4-grid")}
                  className="btn-primary w-full py-2.5 text-xs"
                >
                  {exporting ? "Generating Batch..." : `Download All (${bulkRecords.length}) — A4 Print Sheet PDF`}
                </button>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={exporting || bulkRecords.length === 0}
                    onClick={() => handleBulkPdfExport("per-page")}
                    className="btn-secondary w-full py-2 text-xs"
                  >
                    PDF (1 Card / Page)
                  </button>
                  <button
                    type="button"
                    disabled={exporting || bulkRecords.length === 0}
                    onClick={handleBulkZipExport}
                    className="btn-secondary w-full py-2 text-xs"
                  >
                    ZIP ({imageFormat === "jpeg" ? "JPG" : imageFormat.toUpperCase()} × {bulkRecords.length})
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
