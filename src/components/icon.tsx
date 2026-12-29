"use client";

import { useId, type ReactNode } from "react";

interface IconProps {
  name: string;
  size?: number;
  className?: string;
}

const FORMAT_COLOR: Record<string, string> = {
  pdf: "#E53935",
  jpg: "#2563EB",
  jpeg: "#2563EB",
  png: "#7C3AED",
  webp: "#0891B2",
  heic: "#EC4899",
  avif: "#D97706",
  bmp: "#4F46E5",
  tiff: "#0D9488",
  gif: "#7C3AED",
  svg: "#EA580C",
  word: "#2563EB",
  doc: "#2563EB",
  docx: "#2563EB",
  excel: "#16A34A",
  xlsx: "#16A34A",
  csv: "#16A34A",
  ppt: "#EA580C",
  pptx: "#EA580C",
  html: "#EA580C",
  md: "#475569",
  txt: "#475569",
  text: "#475569",
  json: "#0891B2",
  xml: "#D97706",
  yaml: "#7C3AED",
  sql: "#2563EB",
  mp4: "#7C3AED",
  mp3: "#EC4899",
  zip: "#D97706",
  odt: "#2563EB",
  epub: "#16A34A",
  base64: "#4F46E5",
};

function shortLabel(fmt: string): string {
  const f = fmt.toLowerCase();
  if (f === "word" || f === "docx") return "DOC";
  if (f === "excel" || f === "xlsx") return "XLS";
  if (f === "powerpoint" || f === "pptx") return "PPT";
  if (f === "images" || f === "image") return "IMG";
  if (f === "text") return "TXT";
  if (f === "markdown") return "MD";
  if (f === "base64") return "B64";
  return f.slice(0, 4).toUpperCase();
}

function formatColor(fmt: string): string {
  return FORMAT_COLOR[fmt.toLowerCase()] || "#2563EB";
}

function DocSlab({
  x,
  y,
  rotate = 0,
  badgeText,
  badgeColor,
  uid,
}: {
  x: number;
  y: number;
  rotate?: number;
  badgeText?: string;
  badgeColor?: string;
  uid: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      {/* Extruded side depth */}
      <rect x="2" y="3" width="24" height="30" rx="4" fill="#CBD5E1" />
      {/* Front paper face */}
      <rect x="0" y="0" width="24" height="30" rx="4" fill={`url(#${uid}-paper)`} stroke="#E2E8F0" strokeWidth="0.6" />
      {/* Subtle document lines */}
      <rect x="4" y="6" width="12" height="2.4" rx="1.2" fill="#CBD5E1" />
      <rect x="4" y="10.5" width="16" height="2" rx="1" fill="#E2E8F0" />
      <rect x="4" y="24" width="10" height="2" rx="1" fill="#E2E8F0" />
      {badgeText && (
        <g transform="translate(-3 13.5)">
          <rect x="0" y="1.5" width="22" height="10" rx="3" fill="rgba(0,0,0,0.22)" />
          <rect x="0" y="0" width="22" height="10" rx="3" fill={badgeColor || "#2563EB"} />
          <text
            x="11"
            y="7.1"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="6"
            fontWeight="800"
            fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
            letterSpacing="0.3"
          >
            {badgeText}
          </text>
        </g>
      )}
    </g>
  );
}

function render3DGlyph(slug: string, uid: string): ReactNode {
  const s = slug.toLowerCase();

  // 1. Dynamic "X-to-Y" converters (PDF to JPG, HEIC to JPG, Word to PDF, etc.)
  const toMatch = s.match(/^([a-z0-9]+)-to-([a-z0-9]+)/);
  if (toMatch) {
    const [, fromFmt, toFmt] = toMatch;
    return (
      <g filter={`url(#${uid}-shadow)`}>
        <DocSlab
          x={6}
          y={15}
          rotate={-10}
          badgeText={shortLabel(fromFmt)}
          badgeColor={formatColor(fromFmt)}
          uid={uid}
        />
        <DocSlab
          x={33}
          y={18}
          rotate={8}
          badgeText={shortLabel(toFmt)}
          badgeColor={formatColor(toFmt)}
          uid={uid}
        />
        {/* Chunky 3D green arrow */}
        <g transform="translate(22 7)">
          <path d="M2 7h9V3l8 6.5L11 16v-4H2z" fill="#15803D" transform="translate(0 1.8)" />
          <path d="M2 7h9V3l8 6.5L11 16v-4H2z" fill={`url(#${uid}-green)`} />
        </g>
      </g>
    );
  }

  // 2. Compress / Resize / Shrink / Minify — chunky 3D yellow box + opposing green arrows
  if (s.includes("compress") || s.includes("shrink") || s.includes("resize") || s.includes("minify")) {
    return (
      <g filter={`url(#${uid}-shadow)`}>
        {/* Yellow 3D squeezed box */}
        <g transform="translate(21 18)">
          <rect x="0" y="3" width="22" height="22" rx="4" fill="#D97706" />
          <rect x="0" y="0" width="22" height="21" rx="4" fill={`url(#${uid}-yellow)`} />
          {/* Dark strap */}
          <rect x="0" y="9" width="22" height="3.2" fill="#1E293B" />
          <rect x="8.5" y="7.8" width="5" height="5.6" rx="1.2" fill="#FDE047" stroke="#1E293B" strokeWidth="1" />
        </g>
        {/* Left green arrow pushing right */}
        <g transform="translate(3 20)">
          <path d="M1 7h7V3.5l7 6-7 6V12H1z" fill="#15803D" transform="translate(0 1.6)" />
          <path d="M1 7h7V3.5l7 6-7 6V12H1z" fill={`url(#${uid}-green)`} />
        </g>
        {/* Right green arrow pushing left */}
        <g transform="translate(61 20) scale(-1 1)">
          <path d="M1 7h7V3.5l7 6-7 6V12H1z" fill="#15803D" transform="translate(0 1.6)" />
          <path d="M1 7h7V3.5l7 6-7 6V12H1z" fill={`url(#${uid}-green)`} />
        </g>
      </g>
    );
  }

  // 3. Merge / Combine — two angled white 3D paper sheets + chunky green + badge
  if (s.includes("merge") || s.includes("combine") || s.includes("insert")) {
    return (
      <g filter={`url(#${uid}-shadow)`}>
        <DocSlab x={10} y={13} rotate={-10} uid={uid} />
        <DocSlab x={28} y={12} rotate={9} uid={uid} />
        {/* Chunky 3D green plus badge */}
        <g transform="translate(31 39)">
          <circle cx="0" cy="2" r="10.5" fill="#15803D" />
          <circle cx="0" cy="0" r="10.5" fill={`url(#${uid}-green)`} />
          <rect x="-5.5" y="-1.8" width="11" height="3.6" rx="1.8" fill="#0F172A" />
          <rect x="-1.8" y="-5.5" width="3.6" height="11" rx="1.8" fill="#0F172A" />
        </g>
      </g>
    );
  }

  // 4. Split / Crop / Cut / Extract — 3D scissors cutting two sheets
  if (s.includes("split") || s.includes("crop") || s.includes("extract") || s.includes("delete") || s.includes("remove-page")) {
    return (
      <g filter={`url(#${uid}-shadow)`}>
        <DocSlab x={6} y={14} rotate={-14} uid={uid} />
        <DocSlab x={34} y={15} rotate={14} uid={uid} />
        <line x1="32" y1="8" x2="32" y2="52" stroke="#EF4444" strokeWidth="3" strokeDasharray="5 4" strokeLinecap="round" />
        <circle cx="32" cy="10" r="3.5" fill="#EF4444" />
      </g>
    );
  }

  // 5. Remove Background / Magic / AI / Enhance — 3D wand + sparkles
  if (s.includes("background") || s.includes("magic") || s.includes("enhance") || s.includes("blur") || s.includes("filter") || s.includes("vintage") || s.includes("sharpen")) {
    return (
      <g filter={`url(#${uid}-shadow)`}>
        {/* Wand stick */}
        <g transform="translate(34 36) rotate(-42)">
          <rect x="-2.8" y="-2" width="5.6" height="30" rx="2.5" fill="#0F172A" />
          <rect x="-2.8" y="-2" width="2" height="30" rx="1" fill="#475569" opacity="0.7" />
          <rect x="-3" y="-6" width="6" height="7" rx="1.5" fill={`url(#${uid}-paper)`} />
        </g>
        {/* Big gold 4-point star */}
        <path d="M22 10 L25 19 L34 22 L25 25 L22 34 L19 25 L10 22 L19 19 Z" fill={`url(#${uid}-yellow)`} />
        {/* Small white star */}
        <path d="M45 9 L47 14 L52 16 L47 18 L45 23 L43 18 L38 16 L43 14 Z" fill="#FFFFFF" />
        {/* Green sparkle */}
        <path d="M18 37 L20 42 L25 44 L20 46 L18 51 L16 46 L11 44 L16 42 Z" fill={`url(#${uid}-green)`} />
      </g>
    );
  }

  // 6. Sign / Draw / Edit / Annotate / Stamp / Watermark — 3D pencil + blue wave
  if (s.includes("sign") || s.includes("edit") || s.includes("draw") || s.includes("annotate") || s.includes("watermark") || s.includes("stamp")) {
    return (
      <g filter={`url(#${uid}-shadow)`}>
        {/* Signature wave */}
        <path
          d="M9 47 C 14 38, 19 38, 22 44 C 25 49, 29 40, 33 44 C 37 48, 43 44, 52 46"
          fill="none"
          stroke="#3B82F6"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        {/* 3D Pencil */}
        <g transform="translate(36 27) rotate(35)">
          <rect x="-4.5" y="-20" width="9" height="24" rx="2" fill="#1E293B" />
          <rect x="-4.5" y="-20" width="3" height="24" rx="1" fill="#475569" opacity="0.7" />
          <rect x="-4.5" y="-24" width="9" height="6" rx="2" fill={`url(#${uid}-yellow)`} />
          <polygon points="-4.5,4 4.5,4 0,13" fill="#FDE68A" />
          <polygon points="-1.6,9.5 1.6,9.5 0,13" fill="#1E293B" />
        </g>
      </g>
    );
  }

  // 7. QR / Barcode — 3D angled QR slab with green corner finders
  if (s.includes("qr") || s.includes("barcode")) {
    return (
      <g filter={`url(#${uid}-shadow)`} transform="translate(13 11) rotate(-6 19 20)">
        <rect x="3" y="3" width="38" height="38" rx="6" fill="#CBD5E1" />
        <rect x="0" y="0" width="38" height="38" rx="6" fill={`url(#${uid}-paper)`} stroke="#E2E8F0" strokeWidth="0.6" />
        {/* 3 Finder squares */}
        <rect x="4.5" y="4.5" width="11" height="11" rx="2" fill="#0F172A" />
        <rect x="6.5" y="6.5" width="7" height="7" rx="1" fill="#FFFFFF" />
        <rect x="8.2" y="8.2" width="3.6" height="3.6" rx="0.6" fill="#22C55E" />

        <rect x="22.5" y="4.5" width="11" height="11" rx="2" fill="#0F172A" />
        <rect x="24.5" y="6.5" width="7" height="7" rx="1" fill="#FFFFFF" />
        <rect x="26.2" y="8.2" width="3.6" height="3.6" rx="0.6" fill="#22C55E" />

        <rect x="4.5" y="22.5" width="11" height="11" rx="2" fill="#0F172A" />
        <rect x="6.5" y="24.5" width="7" height="7" rx="1" fill="#FFFFFF" />
        <rect x="8.2" y="26.2" width="3.6" height="3.6" rx="0.6" fill="#22C55E" />

        {/* Data dots */}
        <rect x="18" y="18" width="4" height="4" rx="0.8" fill="#0F172A" />
        <rect x="24" y="18" width="4" height="4" rx="0.8" fill="#0F172A" />
        <rect x="30" y="23" width="3.5" height="4" rx="0.8" fill="#0F172A" />
        <rect x="22" y="26" width="5" height="5" rx="1" fill="#0F172A" />
        <rect x="29" y="29" width="4.5" height="4.5" rx="1" fill="#22C55E" />
      </g>
    );
  }

  // 8. Lock / Protect / Unlock / Encrypt / Password / Security
  if (s.includes("protect") || s.includes("lock") || s.includes("encrypt") || s.includes("password") || s.includes("hash") || s.includes("jwt") || s.includes("secret") || s.includes("crypto")) {
    return (
      <g filter={`url(#${uid}-shadow)`}>
        <path
          d="M21 26 V18 C21 11.5 26 7 32 7 C38 7 43 11.5 43 18 V26"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <rect x="15" y="24" width="34" height="27" rx="7" fill="#D97706" />
        <rect x="15" y="22" width="34" height="26" rx="7" fill={`url(#${uid}-yellow)`} />
        <circle cx="32" cy="34" r="4" fill="#1E293B" />
        <rect x="30" y="36" width="4" height="7" rx="2" fill="#1E293B" />
      </g>
    );
  }

  // 8b. P2P Chat / Transfer / Share / Message — 3D overlapping chat bubbles
  if (s.includes("chat") || s.includes("p2p") || s.includes("message") || s.includes("share")) {
    return (
      <g filter={`url(#${uid}-shadow)`}>
        <rect x="8" y="12" width="32" height="23" rx="8" fill="#1D4ED8" transform="translate(0 2)" />
        <rect x="8" y="12" width="32" height="22" rx="8" fill={`url(#${uid}-blue)`} />
        <polygon points="15,33 11,42 23,33" fill="#2563EB" />
        <rect x="24" y="24" width="31" height="21" rx="8" fill="#15803D" transform="translate(0 2)" />
        <rect x="24" y="24" width="31" height="20" rx="8" fill={`url(#${uid}-green)`} />
        <polygon points="48,43 52,51 40,43" fill="#22C55E" />
        <circle cx="33" cy="34" r="2.2" fill="#FFFFFF" />
        <circle cx="39.5" cy="34" r="2.2" fill="#FFFFFF" />
        <circle cx="46" cy="34" r="2.2" fill="#FFFFFF" />
      </g>
    );
  }

  // 8c. Reading Time / Timer / Stopwatch / Clock — 3D clock
  if (s.includes("time") || s.includes("clock") || s.includes("timer") || s.includes("date") || s.includes("age") || s.includes("cron")) {
    return (
      <g filter={`url(#${uid}-shadow)`}>
        <circle cx="32" cy="34" r="21" fill="#0369A1" transform="translate(0 2)" />
        <circle cx="32" cy="33" r="21" fill={`url(#${uid}-blue)`} />
        <circle cx="32" cy="33" r="16.5" fill={`url(#${uid}-paper)`} />
        <line x1="32" y1="33" x2="32" y2="22" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="32" y1="33" x2="40" y2="37" stroke="#E53935" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="32" cy="33" r="2.8" fill="#0F172A" />
      </g>
    );
  }

  // 8d. Analyzer / Stats / Frequency / Chart / Metrics — 3D colorful bars
  if (s.includes("analyz") || s.includes("stat") || s.includes("readab") || s.includes("freq") || s.includes("keyword") || s.includes("density") || s.includes("chart")) {
    return (
      <g filter={`url(#${uid}-shadow)`}>
        <rect x="11" y="34" width="10" height="19" rx="3" fill="#1D4ED8" transform="translate(0 2)" />
        <rect x="11" y="33" width="10" height="19" rx="3" fill={`url(#${uid}-blue)`} />
        <rect x="27" y="16" width="10" height="37" rx="3" fill="#15803D" transform="translate(0 2)" />
        <rect x="27" y="15" width="10" height="37" rx="3" fill={`url(#${uid}-green)`} />
        <rect x="43" y="25" width="10" height="28" rx="3" fill="#D97706" transform="translate(0 2)" />
        <rect x="43" y="24" width="10" height="28" rx="3" fill={`url(#${uid}-yellow)`} />
      </g>
    );
  }

  // 8e. Diff / Compare — two 3D slabs with red & green lines
  if (s.includes("diff") || s.includes("compare")) {
    return (
      <g filter={`url(#${uid}-shadow)`}>
        <g transform="translate(6 14) rotate(-6)">
          <rect x="2" y="2.5" width="23" height="32" rx="4" fill="#CBD5E1" />
          <rect x="0" y="0" width="23" height="32" rx="4" fill={`url(#${uid}-paper)`} />
          <rect x="4" y="8" width="15" height="3.2" rx="1.6" fill="#EF4444" />
          <rect x="4" y="15" width="12" height="3" rx="1.5" fill="#CBD5E1" />
          <rect x="4" y="22" width="14" height="3.2" rx="1.6" fill="#EF4444" />
        </g>
        <g transform="translate(34 15) rotate(6)">
          <rect x="2" y="2.5" width="23" height="32" rx="4" fill="#CBD5E1" />
          <rect x="0" y="0" width="23" height="32" rx="4" fill={`url(#${uid}-paper)`} />
          <rect x="4" y="8" width="15" height="3.2" rx="1.6" fill="#22C55E" />
          <rect x="4" y="15" width="12" height="3" rx="1.5" fill="#CBD5E1" />
          <rect x="4" y="22" width="14" height="3.2" rx="1.6" fill="#22C55E" />
        </g>
      </g>
    );
  }

  // 8f. Sentence / Character / Word Counter — 3D White T with unique accent cursor color per slug
  if (s.includes("counter") || s.includes("text") || s.includes("case") || s.includes("markdown") || s.includes("font") || s.includes("unicode") || s.includes("preeti")) {
    const barColors = ["#22C55E", "#3B82F6", "#A855F7", "#F59E0B", "#EC4899", "#06B6D4"];
    let hash = 0;
    for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) >>> 0;
    const barColor = barColors[hash % barColors.length];
    return (
      <g filter={`url(#${uid}-shadow)`}>
        {/* Extruded 3D White T */}
        <path d="M16 14 h26 v8 h-9 v29 h-8 v-29 h-9 z" fill="#CBD5E1" transform="translate(2.5 2.5)" />
        <path d="M16 14 h26 v8 h-9 v29 h-8 v-29 h-9 z" fill={`url(#${uid}-paper)`} />
        {/* Colored glowing cursor bar */}
        <rect x="46" y="13" width="3.8" height="39" rx="1.9" fill={barColor} />
      </g>
    );
  }

  // 10. Developer / JSON / Code / Regex / SQL / XML / YAML / CSS
  if (s.includes("json") || s.includes("yaml") || s.includes("xml") || s.includes("sql") || s.includes("regex") || s.includes("css") || s.includes("html") || s.includes("uuid") || s.includes("url") || s.includes("http") || s.includes("git")) {
    return (
      <g filter={`url(#${uid}-shadow)`}>
        <rect x="10" y="13" width="44" height="38" rx="9" fill="#0369A1" />
        <rect x="10" y="11" width="44" height="37" rx="9" fill={`url(#${uid}-blue)`} />
        <polyline points="24 23 17 29.5 24 36" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="40 23 47 29.5 40 36" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="34" y1="21" x2="30" y2="38" stroke="#6EE7B7" strokeWidth="3.6" strokeLinecap="round" />
      </g>
    );
  }

  // 11. Business / Invoice / Receipt / Quote / Salary / Calculator
  if (s.includes("invoice") || s.includes("receipt") || s.includes("quote") || s.includes("bill") || s.includes("salary") || s.includes("margin") || s.includes("calculator") || s.includes("expense") || s.includes("credit") || s.includes("voucher") || s.includes("resume")) {
    return (
      <g filter={`url(#${uid}-shadow)`}>
        <DocSlab x={18} y={13} rotate={-4} badgeText="$" badgeColor="#16A34A" uid={uid} />
        <circle cx="44" cy="40" r="10.5" fill="#15803D" transform="translate(0 1.8)" />
        <circle cx="44" cy="40" r="10.5" fill={`url(#${uid}-green)`} />
        <text x="44" y="44" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="900" fontFamily="-apple-system, sans-serif">
          $
        </text>
      </g>
    );
  }

  // 12. Image / Photo / Studio / Card / Poster / Banner
  if (s.includes("image") || s.includes("photo") || s.includes("card") || s.includes("poster") || s.includes("menu") || s.includes("badge") || s.includes("label") || s.includes("border") || s.includes("rotate") || s.includes("flip")) {
    return (
      <g filter={`url(#${uid}-shadow)`} transform="rotate(-5 32 32)">
        <rect x="10" y="16" width="44" height="33" rx="7" fill="#CBD5E1" transform="translate(2 2.5)" />
        <rect x="10" y="15" width="44" height="33" rx="7" fill={`url(#${uid}-paper)`} />
        <rect x="14" y="19" width="36" height="25" rx="4" fill={`url(#${uid}-purple)`} />
        <circle cx="24" cy="27" r="4" fill="#FDE047" />
        <path d="M14 42 L26 30 L34 38 L40 32 L50 42 Z" fill="#22C55E" />
      </g>
    );
  }

  // Default 3D layered document slab
  return (
    <g filter={`url(#${uid}-shadow)`}>
      <DocSlab x={11} y={13} rotate={-8} uid={uid} />
      <DocSlab x={26} y={15} rotate={7} badgeText="PRO" badgeColor="#2563EB" uid={uid} />
    </g>
  );
}

export function ToolIcon({ name, size = 24, className = "" }: IconProps) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, "");

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-paper`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
        <linearGradient id={`${uid}-yellow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id={`${uid}-green`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="100%" stopColor="#22C55E" />
        </linearGradient>
        <linearGradient id={`${uid}-blue`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
        <linearGradient id={`${uid}-purple`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
        <filter id={`${uid}-shadow`} x="-25%" y="-25%" width="150%" height="160%">
          <feDropShadow dx="0" dy="3.5" stdDeviation="2.5" floodColor="#000000" floodOpacity="0.28" />
        </filter>
      </defs>
      {render3DGlyph(name, uid)}
    </svg>
  );
}
