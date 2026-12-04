"use client";

import type { ReactNode } from "react";

interface IconProps {
  name: string;
  size?: number;
  className?: string;
}

const COLOR_PALETTE: Array<{ stroke: string; fill: string }> = [
  { stroke: "#2563EB", fill: "rgba(37, 99, 235, 0.16)" },   // Royal Blue
  { stroke: "#DC2626", fill: "rgba(220, 38, 38, 0.16)" },   // Crimson Red
  { stroke: "#7C3AED", fill: "rgba(124, 58, 237, 0.16)" },  // Vivid Purple
  { stroke: "#059669", fill: "rgba(5, 150, 105, 0.16)" },   // Emerald
  { stroke: "#D97706", fill: "rgba(217, 119, 6, 0.16)" },   // Amber
  { stroke: "#0891B2", fill: "rgba(8, 145, 178, 0.16)" },   // Cyan
  { stroke: "#DB2777", fill: "rgba(219, 39, 119, 0.16)" },  // Pink
  { stroke: "#4F46E5", fill: "rgba(79, 70, 229, 0.16)" },   // Indigo
];

function pickColor(slug: string): { stroke: string; fill: string } {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return COLOR_PALETTE[h % COLOR_PALETTE.length];
}

function pickGlyph(slug: string, stroke: string, fill: string): ReactNode {
  const s = slug.toLowerCase();

  // Studio / Grid / Organize / Batch
  if (s === "pdf-studio" || s.includes("organize") || s.includes("reorder") || s.includes("collage") || s.includes("grid") || s.includes("sprite")) {
    return (
      <>
        <rect x="3" y="3" width="7" height="9" rx="1.5" fill={fill} stroke={stroke} />
        <rect x="14" y="3" width="7" height="5" rx="1.5" fill={fill} stroke={stroke} />
        <rect x="14" y="12" width="7" height="9" rx="1.5" fill={fill} stroke={stroke} />
        <rect x="3" y="16" width="7" height="5" rx="1.5" fill={fill} stroke={stroke} />
      </>
    );
  }

  // Merge / Combine
  if (s.includes("merge") || s.includes("combine") || s.includes("insert") || s.includes("strip")) {
    return (
      <>
        <rect x="3" y="4" width="8" height="10" rx="1.5" fill={fill} stroke={stroke} />
        <rect x="13" y="4" width="8" height="10" rx="1.5" fill={fill} stroke={stroke} />
        <path d="M12 16v5" stroke={stroke} />
        <polyline points="9 18 12 21 15 18" stroke={stroke} />
      </>
    );
  }

  // Split / Scissors / Extract
  if (s.includes("split") || s.includes("extract") || s.includes("crop")) {
    return (
      <>
        <circle cx="6" cy="6" r="3" fill={fill} stroke={stroke} />
        <circle cx="6" cy="18" r="3" fill={fill} stroke={stroke} />
        <line x1="20" y1="4" x2="8.12" y2="15.88" stroke={stroke} />
        <line x1="14.47" y1="14.48" x2="20" y2="20" stroke={stroke} />
        <line x1="8.12" y1="8.12" x2="12" y2="12" stroke={stroke} />
      </>
    );
  }

  // Compress / Shrink / Minify
  if (s.includes("compress") || s.includes("minifier") || s.includes("minify") || s.includes("resize")) {
    return (
      <>
        <rect x="3" y="3" width="18" height="18" rx="3" fill={fill} stroke="none" />
        <polyline points="4 14 10 14 10 20" stroke={stroke} />
        <polyline points="20 10 14 10 14 4" stroke={stroke} />
        <line x1="14" y1="10" x2="21" y2="3" stroke={stroke} />
        <line x1="3" y1="21" x2="10" y2="14" stroke={stroke} />
      </>
    );
  }

  // Rotate / Flip / Reverse
  if (s.includes("rotate") || s.includes("flip") || s.includes("reverse") || s.includes("upside")) {
    return (
      <>
        <circle cx="12" cy="12" r="9" fill={fill} stroke="none" />
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" stroke={stroke} />
        <polyline points="3 3 3 8 8 8" stroke={stroke} />
      </>
    );
  }

  // Delete / Remove / Clean / Redact
  if (s.includes("delete") || s.includes("remove") || s.includes("clean") || s.includes("redact") || s.includes("strip")) {
    return (
      <>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" fill={fill} stroke={stroke} />
        <polyline points="3 6 5 6 21 6" stroke={stroke} />
        <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke={stroke} />
        <line x1="10" y1="11" x2="10" y2="17" stroke={stroke} />
        <line x1="14" y1="11" x2="14" y2="17" stroke={stroke} />
      </>
    );
  }

  // QR / Barcode
  if (s.includes("qr") || s.includes("barcode") || s.includes("vcard")) {
    return (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" fill={fill} stroke={stroke} />
        <rect x="14" y="3" width="7" height="7" rx="1" fill={fill} stroke={stroke} />
        <rect x="3" y="14" width="7" height="7" rx="1" fill={fill} stroke={stroke} />
        <rect x="14" y="14" width="3" height="3" fill={stroke} stroke="none" />
        <rect x="18" y="18" width="3" height="3" fill={stroke} stroke="none" />
        <path d="M14 21h3" stroke={stroke} />
        <path d="M21 14v3" stroke={stroke} />
      </>
    );
  }

  // Security / Lock / Encrypt / Key / Hash / JWT / TOTP
  if (
    s.includes("protect") ||
    s.includes("unlock") ||
    s.includes("password") ||
    s.includes("encrypt") ||
    s.includes("decrypt") ||
    s.includes("hash") ||
    s.includes("jwt") ||
    s.includes("totp") ||
    s.includes("key") ||
    s.includes("secret") ||
    s.includes("chmod")
  ) {
    return (
      <>
        <rect x="3" y="11" width="18" height="11" rx="2" fill={fill} stroke={stroke} />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke={stroke} />
        <circle cx="12" cy="16" r="1.5" fill={stroke} stroke="none" />
      </>
    );
  }

  // Sign / Draw / Annotate / Edit / Stamp / Watermark
  if (
    s.includes("sign") ||
    s.includes("draw") ||
    s.includes("annotate") ||
    s.includes("edit") ||
    s.includes("watermark") ||
    s.includes("stamp") ||
    s.includes("highlight")
  ) {
    return (
      <>
        <path d="M12 20h9" stroke={stroke} />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" fill={fill} stroke={stroke} />
      </>
    );
  }

  // Finance / Money / Margin / Tax / Salary / Loan / ROI / Fee / Invoice / Receipt
  if (
    s.includes("invoice") ||
    s.includes("receipt") ||
    s.includes("quote") ||
    s.includes("bill") ||
    s.includes("margin") ||
    s.includes("markup") ||
    s.includes("revenue") ||
    s.includes("salary") ||
    s.includes("commission") ||
    s.includes("roi") ||
    s.includes("roas") ||
    s.includes("tax") ||
    s.includes("vat") ||
    s.includes("gst") ||
    s.includes("mortgage") ||
    s.includes("loan") ||
    s.includes("interest") ||
    s.includes("cagr") ||
    s.includes("payback") ||
    s.includes("cac") ||
    s.includes("ltv") ||
    s.includes("mrr") ||
    s.includes("burn") ||
    s.includes("pay") ||
    s.includes("overtime") ||
    s.includes("tip") ||
    s.includes("currency") ||
    s.includes("price") ||
    s.includes("ebitda") ||
    s.includes("fee") ||
    s.includes("cash") ||
    s.includes("lease") ||
    s.includes("cost") ||
    s.includes("amount") ||
    s.includes("discount") ||
    s.includes("break-even")
  ) {
    return (
      <>
        <circle cx="12" cy="12" r="9.5" fill={fill} stroke="none" />
        <line x1="12" y1="2" x2="12" y2="22" stroke={stroke} />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" stroke={stroke} />
      </>
    );
  }

  // Charts / Analytics / CTR / CPM / CPC / Conversion / Churn / AB Test / OKR
  if (
    s.includes("ctr") ||
    s.includes("cpm") ||
    s.includes("cpc") ||
    s.includes("conversion") ||
    s.includes("churn") ||
    s.includes("ab-test") ||
    s.includes("okr") ||
    s.includes("swot") ||
    s.includes("histogram") ||
    s.includes("analyzer") ||
    s.includes("inventory") ||
    s.includes("reorder-point")
  ) {
    return (
      <>
        <rect x="3" y="3" width="18" height="18" rx="3" fill={fill} stroke="none" />
        <line x1="18" y1="20" x2="18" y2="10" stroke={stroke} />
        <line x1="12" y1="20" x2="12" y2="4" stroke={stroke} />
        <line x1="6" y1="20" x2="6" y2="14" stroke={stroke} />
      </>
    );
  }

  // Developer Code / JSON / YAML / XML / SQL / HTML / CSS / JS / Regex / Git
  if (
    s.includes("json") ||
    s.includes("yaml") ||
    s.includes("xml") ||
    s.includes("sql") ||
    s.includes("html") ||
    s.includes("css") ||
    s.includes("javascript") ||
    s.includes("regex") ||
    s.includes("git") ||
    s.includes("semver") ||
    s.includes("code") ||
    s.includes("clamp") ||
    s.includes("px-to-rem") ||
    s.includes("markdown")
  ) {
    return (
      <>
        <rect x="2.5" y="4" width="19" height="16" rx="3" fill={fill} stroke="none" />
        <polyline points="16 18 22 12 16 6" stroke={stroke} />
        <polyline points="8 6 2 12 8 18" stroke={stroke} />
      </>
    );
  }

  // Network / HTTP / URL / IP / CIDR / Transfer / P2P
  if (
    s.includes("http") ||
    s.includes("curl") ||
    s.includes("fetch") ||
    s.includes("axios") ||
    s.includes("url") ||
    s.includes("utm") ||
    s.includes("query") ||
    s.includes("subnet") ||
    s.includes("cidr") ||
    s.includes("ip") ||
    s.includes("p2p") ||
    s.includes("transfer") ||
    s.includes("browser") ||
    s.includes("user-agent") ||
    s.includes("whatsapp") ||
    s.includes("mailto") ||
    s.includes("sms")
  ) {
    return (
      <>
        <circle cx="12" cy="12" r="10" fill={fill} stroke={stroke} />
        <line x1="2" y1="12" x2="22" y2="12" stroke={stroke} />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" stroke={stroke} />
      </>
    );
  }

  // Convert / Diff / Compare
  if (s.includes("-to-") || s.includes("converter") || s.includes("diff") || s.includes("compare")) {
    return (
      <>
        <rect x="2.5" y="3" width="19" height="18" rx="3" fill={fill} stroke="none" />
        <polyline points="17 1 21 5 17 9" stroke={stroke} />
        <path d="M3 11V9a4 4 0 0 1 4-4h14" stroke={stroke} />
        <polyline points="7 23 3 19 7 15" stroke={stroke} />
        <path d="M21 13v2a4 4 0 0 1-4 4H3" stroke={stroke} />
      </>
    );
  }

  // Color / Contrast / Palette
  if (s.includes("color") || s.includes("contrast") || s.includes("hue") || s.includes("saturation") || s.includes("brightness") || s.includes("sepia") || s.includes("grayscale") || s.includes("invert")) {
    return (
      <>
        <circle cx="12" cy="12" r="9" fill={fill} stroke={stroke} />
        <path d="M12 3v18" stroke={stroke} />
        <path d="M12 7l5 5-5 5" stroke={stroke} />
      </>
    );
  }

  // Time / Calendar / Cron / Timer / Working Days
  if (s.includes("time") || s.includes("cron") || s.includes("calendar") || s.includes("working-days") || s.includes("reading-time")) {
    return (
      <>
        <circle cx="12" cy="12" r="9" fill={fill} stroke={stroke} />
        <polyline points="12 7 12 12 15 15" stroke={stroke} />
      </>
    );
  }

  // Text / Case / Counter / Typography
  if (
    s.includes("case") ||
    s.includes("counter") ||
    s.includes("text") ||
    s.includes("lorem") ||
    s.includes("slug") ||
    s.includes("quote") ||
    s.includes("bold") ||
    s.includes("italic") ||
    s.includes("cursive") ||
    s.includes("strikethrough") ||
    s.includes("small-caps") ||
    s.includes("bubble") ||
    s.includes("fancy") ||
    s.includes("ascii")
  ) {
    return (
      <>
        <rect x="3" y="3" width="18" height="18" rx="3" fill={fill} stroke="none" />
        <polyline points="4 7 4 4 20 4 20 7" stroke={stroke} />
        <line x1="9" y1="20" x2="15" y2="20" stroke={stroke} />
        <line x1="12" y1="4" x2="12" y2="20" stroke={stroke} />
      </>
    );
  }

  // Image / Photo / Blur / Sharpen / Shadow / Border / Frame
  if (
    s.includes("image") ||
    s.includes("photo") ||
    s.includes("blur") ||
    s.includes("sharpen") ||
    s.includes("shadow") ||
    s.includes("border") ||
    s.includes("frame") ||
    s.includes("favicon") ||
    s.includes("icon") ||
    s.includes("pixel") ||
    s.includes("noise") ||
    s.includes("vignette") ||
    s.includes("duotone") ||
    s.includes("emboss") ||
    s.includes("edge") ||
    s.includes("og-image") ||
    s.includes("placeholder")
  ) {
    return (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" fill={fill} stroke={stroke} />
        <circle cx="8.5" cy="9.5" r="1.5" fill={stroke} stroke="none" />
        <path d="m21 16-5-5-9 9" stroke={stroke} />
      </>
    );
  }

  // Default clean Document SVG
  return (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" fill={fill} stroke={stroke} />
      <polyline points="14 2 14 8 20 8" stroke={stroke} />
      <line x1="8" y1="13" x2="16" y2="13" stroke={stroke} />
      <line x1="8" y1="17" x2="13" y2="17" stroke={stroke} />
    </>
  );
}

export function ToolIcon({ name, size = 18, className = "" }: IconProps) {
  const { stroke, fill } = pickColor(name);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {pickGlyph(name, stroke, fill)}
    </svg>
  );
}

export function SectionIcon({ name, size = 16, className = "" }: IconProps) {
  return <ToolIcon name={name} size={size} className={className} />;
}
