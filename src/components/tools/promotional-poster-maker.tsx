"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

type PosterLayout =
  | "hero-badge"
  | "split-diagonal"
  | "dark-neon"
  | "food-promo"
  | "event-flyer"
  | "minimal-editorial";

type PosterSize = "a4" | "ig-4x5" | "story-9x16" | "square-1x1";
type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;

interface PosterTemplate {
  id: string;
  name: string;
  category:
    | "Flash Sale & Discount"
    | "Grand Opening & Launch"
    | "Food & Beverage"
    | "Events & Concerts"
    | "Fitness & Wellness"
    | "Tech & Webinar";
  bg: string;
  primary: string;
  accent: string;
  text: string;
  muted: string;
  isDark?: boolean;
  layout: PosterLayout;
  defaultEyebrow: string;
  defaultHeadline: string;
  defaultOffer: string;
  defaultCta: string;
}

const POSTER_TEMPLATES: PosterTemplate[] = [
  // Flash Sale & Discount (5)
  { id: "sale-red", name: "Mega Flash Sale Red", category: "Flash Sale & Discount", bg: "#fff8f8", primary: "#dc2626", accent: "#f59e0b", text: "#0f172a", muted: "#475569", layout: "hero-badge", defaultEyebrow: "LIMITED TIME ONLY", defaultHeadline: "MEGA FLASH SALE", defaultOffer: "50% OFF", defaultCta: "SHOP NOW" },
  { id: "sale-black-gold", name: "Black Friday Gold", category: "Flash Sale & Discount", bg: "#09090b", primary: "#eab308", accent: "#f97316", text: "#fafafa", muted: "#a1a1aa", isDark: true, layout: "dark-neon", defaultEyebrow: "BLACK FRIDAY EVENT", defaultHeadline: "BIGGEST SALE", defaultOffer: "UP TO 70%", defaultCta: "CLAIM DEAL" },
  { id: "sale-electric", name: "Weekend Cyber Deal", category: "Flash Sale & Discount", bg: "#ffffff", primary: "#087CF5", accent: "#713BFA", text: "#0f172a", muted: "#475569", layout: "split-diagonal", defaultEyebrow: "WEEKEND SPECIAL", defaultHeadline: "CYBER DEALS", defaultOffer: "40% OFF", defaultCta: "ORDER ONLINE" },
  { id: "sale-coral", name: "Clearance Coral", category: "Flash Sale & Discount", bg: "#fff5f7", primary: "#e11d48", accent: "#fb7185", text: "#18181b", muted: "#52525b", layout: "hero-badge", defaultEyebrow: "SEASON CLEARANCE", defaultHeadline: "FINAL MARKDOWN", defaultOffer: "BUY 1 GET 1", defaultCta: "VISIT STORE" },
  { id: "sale-emerald", name: "Payday Saver Green", category: "Flash Sale & Discount", bg: "#f4fbf7", primary: "#059669", accent: "#10b981", text: "#022c22", muted: "#475569", layout: "split-diagonal", defaultEyebrow: "PAYDAY SPECIAL", defaultHeadline: "SUPER SAVER", defaultOffer: "SAVE $50", defaultCta: "REDEEM NOW" },

  // Grand Opening & Launch (5)
  { id: "open-royal", name: "Grand Opening Royal", category: "Grand Opening & Launch", bg: "#0c1427", primary: "#e5c158", accent: "#38bdf8", text: "#ffffff", muted: "#cbd5e1", isDark: true, layout: "dark-neon", defaultEyebrow: "YOU ARE INVITED", defaultHeadline: "GRAND OPENING", defaultOffer: "FREE GIFT", defaultCta: "JOIN US" },
  { id: "open-ivory", name: "Boutique Launch Ivory", category: "Grand Opening & Launch", bg: "#fcfaf3", primary: "#78350f", accent: "#c59b27", text: "#291808", muted: "#78532a", layout: "minimal-editorial", defaultEyebrow: "NEW COLLECTION", defaultHeadline: "SPRING LAUNCH", defaultOffer: "VIP ACCESS", defaultCta: "EXPLORE NOW" },
  { id: "open-violet", name: "Product Drop Violet", category: "Grand Opening & Launch", bg: "#ffffff", primary: "#6d28d9", accent: "#20B7FF", text: "#1e1b4b", muted: "#475569", layout: "split-diagonal", defaultEyebrow: "NEW ARRIVAL", defaultHeadline: "PRO SERIES 2.0", defaultOffer: "PRE-ORDER", defaultCta: "RESERVE YOURS" },
  { id: "open-teal", name: "Studio Opening Teal", category: "Grand Opening & Launch", bg: "#ffffff", primary: "#0d9488", accent: "#f97316", text: "#0f172a", muted: "#475569", layout: "hero-badge", defaultEyebrow: "NOW OPEN", defaultHeadline: "NEW FLAGSHIP", defaultOffer: "20% OFF", defaultCta: "VISIT TODAY" },
  { id: "open-swiss", name: "Minimalist Drop White", category: "Grand Opening & Launch", bg: "#ffffff", primary: "#18181b", accent: "#087CF5", text: "#18181b", muted: "#52525b", layout: "minimal-editorial", defaultEyebrow: "LIMITED EDITION", defaultHeadline: "CAPSULE DROP", defaultOffer: "100 UNITS", defaultCta: "SHOP DROP" },

  // Food & Beverage (5)
  { id: "food-burger", name: "Burger & Grill Dark", category: "Food & Beverage", bg: "#111111", primary: "#f97316", accent: "#facc15", text: "#ffffff", muted: "#d4d4d8", isDark: true, layout: "food-promo", defaultEyebrow: "HOT & FRESH", defaultHeadline: "BURGER COMBO", defaultOffer: "$9.99", defaultCta: "ORDER NOW" },
  { id: "food-pizza", name: "Pizza Night Fiesta", category: "Food & Beverage", bg: "#fffaf2", primary: "#b91c1c", accent: "#ea580c", text: "#1c1917", muted: "#57534e", layout: "food-promo", defaultEyebrow: "WOOD-FIRED", defaultHeadline: "PIZZA FRIDAY", defaultOffer: "2 FOR 1", defaultCta: "CALL TO ORDER" },
  { id: "food-cafe", name: "Artisan Cafe & Bakery", category: "Food & Beverage", bg: "#fcf8f2", primary: "#78350f", accent: "#d97706", text: "#291808", muted: "#6b4f35", layout: "food-promo", defaultEyebrow: "MORNING SPECIAL", defaultHeadline: "COFFEE & PASTRY", defaultOffer: "25% OFF", defaultCta: "DINE IN" },
  { id: "food-healthy", name: "Fresh Salad & Juice", category: "Food & Beverage", bg: "#f4f9f4", primary: "#15803d", accent: "#84cc16", text: "#14532d", muted: "#4d6b3c", layout: "food-promo", defaultEyebrow: "100% ORGANIC", defaultHeadline: "FRESH BOWLS", defaultOffer: "FREE DRINK", defaultCta: "ORDER FRESH" },
  { id: "food-happy", name: "Happy Hour Cocktail", category: "Food & Beverage", bg: "#1a0a14", primary: "#ec4899", accent: "#f59e0b", text: "#fdf2f8", muted: "#fbcfe8", isDark: true, layout: "dark-neon", defaultEyebrow: "DAILY 5PM – 8PM", defaultHeadline: "HAPPY HOUR", defaultOffer: "50% DRINKS", defaultCta: "BOOK A TABLE" },

  // Events & Concerts (5)
  { id: "evt-music", name: "Live Music Night", category: "Events & Concerts", bg: "#090e1a", primary: "#713BFA", accent: "#20B7FF", text: "#ffffff", muted: "#cbd5e1", isDark: true, layout: "event-flyer", defaultEyebrow: "LIVE IN CONCERT", defaultHeadline: "SUMMER FEST", defaultOffer: "VIP PASS", defaultCta: "GET TICKETS" },
  { id: "evt-gala", name: "Charity Gala & Dinner", category: "Events & Concerts", bg: "#26080f", primary: "#f3d58d", accent: "#d4af37", text: "#fff1f2", muted: "#e2b6be", isDark: true, layout: "minimal-editorial", defaultEyebrow: "ANNUAL GALA", defaultHeadline: "NIGHT OF HOPE", defaultOffer: "RSVP NOW", defaultCta: "RESERVE SEAT" },
  { id: "evt-workshop", name: "Creative Workshop", category: "Events & Concerts", bg: "#ffffff", primary: "#ea580c", accent: "#f59e0b", text: "#18181b", muted: "#52525b", layout: "event-flyer", defaultEyebrow: "HANDS-ON SESSION", defaultHeadline: "DESIGN BOOTCAMP", defaultOffer: "EARLY BIRD", defaultCta: "REGISTER" },
  { id: "evt-expo", name: "Business Summit Expo", category: "Events & Concerts", bg: "#ffffff", primary: "#101A30", accent: "#087CF5", text: "#0f172a", muted: "#475569", layout: "event-flyer", defaultEyebrow: "ANNUAL SUMMIT 2026", defaultHeadline: "GROWTH EXPO", defaultOffer: "FREE ENTRY", defaultCta: "CLAIM PASS" },
  { id: "evt-pop", name: "Weekend Pop-Up Market", category: "Events & Concerts", bg: "#fffdf7", primary: "#0d9488", accent: "#f43f5e", text: "#0f172a", muted: "#475569", layout: "split-diagonal", defaultEyebrow: "THIS SATURDAY", defaultHeadline: "MAKERS MARKET", defaultOffer: "50+ VENDORS", defaultCta: "SEE LINEUP" },

  // Fitness & Wellness (5)
  { id: "fit-gym", name: "Power Gym Membership", category: "Fitness & Wellness", bg: "#0f172a", primary: "#ef4444", accent: "#f97316", text: "#ffffff", muted: "#94a3b8", isDark: true, layout: "dark-neon", defaultEyebrow: "NEW YEAR CHALLENGE", defaultHeadline: "JOIN THE GYM", defaultOffer: "$0 SIGNUP", defaultCta: "START FREE" },
  { id: "fit-yoga", name: "Zen Yoga & Pilates", category: "Fitness & Wellness", bg: "#f4f7f2", primary: "#365314", accent: "#65a30d", text: "#1a2e05", muted: "#4d6b3c", layout: "minimal-editorial", defaultEyebrow: "MINDFUL MOVEMENT", defaultHeadline: "YOGA RETREAT", defaultOffer: "FIRST CLASS FREE", defaultCta: "BOOK MAT" },
  { id: "fit-spa", name: "Luxury Spa & Salon", category: "Fitness & Wellness", bg: "#fcfaf5", primary: "#9d174d", accent: "#d4af37", text: "#291808", muted: "#78532a", layout: "minimal-editorial", defaultEyebrow: "PAMPER YOURSELF", defaultHeadline: "SPA PACKAGE", defaultOffer: "30% OFF", defaultCta: "BOOK NOW" },
  { id: "fit-run", name: "City Marathon Run", category: "Fitness & Wellness", bg: "#ffffff", primary: "#0284c7", accent: "#10b981", text: "#0f172a", muted: "#475569", layout: "event-flyer", defaultEyebrow: "5K & 10K CHARITY RUN", defaultHeadline: "RUN THE CITY", defaultOffer: "REGISTER", defaultCta: "SIGN UP" },
  { id: "fit-clinic", name: "Dental & Health Check", category: "Fitness & Wellness", bg: "#f4f9ff", primary: "#0369a1", accent: "#14b8a6", text: "#0c4a6e", muted: "#475569", layout: "hero-badge", defaultEyebrow: "FAMILY CARE", defaultHeadline: "HEALTH CHECKUP", defaultOffer: "20% OFF", defaultCta: "BOOK VISIT" },

  // Tech & Webinar (5)
  { id: "tech-ai", name: "AI & Tech Webinar", category: "Tech & Webinar", bg: "#090e1a", primary: "#087CF5", accent: "#36B9FF", text: "#f8fafc", muted: "#94a3b8", isDark: true, layout: "dark-neon", defaultEyebrow: "LIVE MASTERCLASS", defaultHeadline: "AI WORKFLOWS", defaultOffer: "FREE SEAT", defaultCta: "REGISTER FREE" },
  { id: "tech-saas", name: "SaaS Annual Plan", category: "Tech & Webinar", bg: "#ffffff", primary: "#4f46e5", accent: "#06b6d4", text: "#0f172a", muted: "#475569", layout: "split-diagonal", defaultEyebrow: "ANNUAL UPGRADE", defaultHeadline: "GO PRO TODAY", defaultOffer: "2 MONTHS FREE", defaultCta: "UPGRADE NOW" },
  { id: "tech-hack", name: "Developer Hackathon", category: "Tech & Webinar", bg: "#111827", primary: "#a855f7", accent: "#22d3ee", text: "#f9fafb", muted: "#9ca3af", isDark: true, layout: "event-flyer", defaultEyebrow: "48-HOUR BUILD", defaultHeadline: "HACKATHON 26", defaultOffer: "$10K PRIZES", defaultCta: "APPLY NOW" },
  { id: "tech-app", name: "Mobile App Launch", category: "Tech & Webinar", bg: "#ffffff", primary: "#0284c7", accent: "#713BFA", text: "#0f172a", muted: "#475569", layout: "hero-badge", defaultEyebrow: "NOW ON IOS & ANDROID", defaultHeadline: "DOWNLOAD APP", defaultOffer: "TRY FREE", defaultCta: "SCAN QR" },
  { id: "tech-course", name: "Coding Bootcamp", category: "Tech & Webinar", bg: "#f8fafc", primary: "#0f172a", accent: "#10b981", text: "#0f172a", muted: "#475569", layout: "event-flyer", defaultEyebrow: "COHORT ENROLLING", defaultHeadline: "FULL-STACK PRO", defaultOffer: "SCHOLARSHIP", defaultCta: "APPLY TODAY" },
];

const DRAFT_KEY = "fileswow-promotional-poster-draft-v1";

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

function PosterMiniPreview({ tpl }: { tpl: PosterTemplate }) {
  return (
    <div
      className="relative w-[132px] h-[176px] mx-auto rounded-md border border-black/15 shadow-xs overflow-hidden p-2.5 flex flex-col justify-between select-none"
      style={{ backgroundColor: tpl.bg, color: tpl.text }}
    >
      {tpl.layout === "split-diagonal" && (
        <div
          className="absolute top-0 inset-x-0 h-20 opacity-90"
          style={{
            background: `linear-gradient(135deg, ${tpl.primary}, ${tpl.accent})`,
            clipPath: "polygon(0 0, 100% 0, 100% 72%, 0 100%)",
          }}
        />
      )}
      {(tpl.layout === "hero-badge" || tpl.layout === "event-flyer") && (
        <div className="absolute top-0 inset-x-0 h-3" style={{ backgroundColor: tpl.primary }} />
      )}
      {tpl.layout === "minimal-editorial" && (
        <div className="absolute inset-2 border pointer-events-none" style={{ borderColor: tpl.primary }} />
      )}

      <div className="relative z-10 text-center mt-2">
        <div
          className="text-[5.5px] font-extrabold uppercase tracking-wider"
          style={{ color: tpl.layout === "split-diagonal" ? "#fff" : tpl.accent }}
        >
          {tpl.defaultEyebrow}
        </div>
        <div
          className="text-[10px] font-black leading-tight mt-0.5 truncate"
          style={{ color: tpl.layout === "split-diagonal" ? "#fff" : tpl.text }}
        >
          {tpl.defaultHeadline}
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-center">
        <div
          className="px-2.5 py-1.5 rounded-full text-[9px] font-black text-white shadow-xs"
          style={{ backgroundColor: tpl.accent }}
        >
          {tpl.defaultOffer}
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between pt-1 border-t border-current/15">
        <span
          className="px-2 py-0.5 rounded-xs text-[6px] font-bold text-white"
          style={{ backgroundColor: tpl.primary }}
        >
          {tpl.defaultCta}
        </span>
        <span className="w-3.5 h-3.5 rounded-xs bg-current opacity-20" />
      </div>
    </div>
  );
}

export default function PromotionalPosterMakerTool({ onProcessing, onError }: ToolUIProps) {
  const [templateId, setTemplateId] = useState<string>(POSTER_TEMPLATES[0].id);
  const [posterSize, setPosterSize] = useState<PosterSize>("a4");

  const [brandName, setBrandName] = useState("ACME STUDIO & STORE");
  const [eyebrow, setEyebrow] = useState(POSTER_TEMPLATES[0].defaultEyebrow);
  const [headline, setHeadline] = useState(POSTER_TEMPLATES[0].defaultHeadline);
  const [subheadline, setSubheadline] = useState("Unbeatable deals on our best-selling collection.");

  const [offerBadge, setOfferBadge] = useState(POSTER_TEMPLATES[0].defaultOffer);
  const [promoCode, setPromoCode] = useState("CODE: SAVE50");
  const [eventDateText, setEventDateText] = useState("Valid Dec 1 – Dec 15, 2026");

  const [highlights, setHighlights] = useState(
    "✓ Free Express Delivery Worldwide\n✓ Extra 10% Off for Members\n✓ Limited Stock — While Supplies Last"
  );

  const [ctaText, setCtaText] = useState(POSTER_TEMPLATES[0].defaultCta);
  const [contactLine, setContactLine] = useState("www.acmestore.com  •  +1 (555) 234-5678");
  const [qrUrl, setQrUrl] = useState("https://acmestore.com/promo");
  const [showQr, setShowQr] = useState(true);
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [heroImgSrc, setHeroImgSrc] = useState<string | null>(null);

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
    () => POSTER_TEMPLATES.find((t) => t.id === templateId) || POSTER_TEMPLATES[0],
    [templateId]
  );

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p.templateId) setTemplateId(p.templateId);
        if (p.posterSize) setPosterSize(p.posterSize);
        if (typeof p.brandName === "string") setBrandName(p.brandName);
        if (typeof p.eyebrow === "string") setEyebrow(p.eyebrow);
        if (typeof p.headline === "string") setHeadline(p.headline);
        if (typeof p.subheadline === "string") setSubheadline(p.subheadline);
        if (typeof p.offerBadge === "string") setOfferBadge(p.offerBadge);
        if (typeof p.promoCode === "string") setPromoCode(p.promoCode);
        if (typeof p.eventDateText === "string") setEventDateText(p.eventDateText);
        if (typeof p.highlights === "string") setHighlights(p.highlights);
        if (typeof p.ctaText === "string") setCtaText(p.ctaText);
        if (typeof p.contactLine === "string") setContactLine(p.contactLine);
        if (typeof p.qrUrl === "string") setQrUrl(p.qrUrl);
        if (typeof p.showQr === "boolean") setShowQr(p.showQr);
        if (typeof p.logoSrc === "string") setLogoSrc(p.logoSrc);
        if (typeof p.heroImgSrc === "string") setHeroImgSrc(p.heroImgSrc);
        setSavedAt("Restored");
      }
    } catch {
      // ignore
    } finally {
      hydratedRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    const timer = setTimeout(() => {
      try {
        window.localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({
            templateId,
            posterSize,
            brandName,
            eyebrow,
            headline,
            subheadline,
            offerBadge,
            promoCode,
            eventDateText,
            highlights,
            ctaText,
            contactLine,
            qrUrl,
            showQr,
            logoSrc,
            heroImgSrc,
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
    posterSize,
    brandName,
    eyebrow,
    headline,
    subheadline,
    offerBadge,
    promoCode,
    eventDateText,
    highlights,
    ctaText,
    contactLine,
    qrUrl,
    showQr,
    logoSrc,
    heroImgSrc,
  ]);

  const applyTemplate = (tpl: PosterTemplate) => {
    setTemplateId(tpl.id);
    setEyebrow(tpl.defaultEyebrow);
    setHeadline(tpl.defaultHeadline);
    setOfferBadge(tpl.defaultOffer);
    setCtaText(tpl.defaultCta);
    setShowTemplateModal(false);
  };

  const handleReset = () => {
    const def = POSTER_TEMPLATES[0];
    setTemplateId(def.id);
    setPosterSize("a4");
    setBrandName("ACME STUDIO & STORE");
    setEyebrow(def.defaultEyebrow);
    setHeadline(def.defaultHeadline);
    setSubheadline("Unbeatable deals on our best-selling collection.");
    setOfferBadge(def.defaultOffer);
    setPromoCode("CODE: SAVE50");
    setEventDateText("Valid Dec 1 – Dec 15, 2026");
    setHighlights("✓ Free Express Delivery Worldwide\n✓ Extra 10% Off for Members\n✓ Limited Stock — While Supplies Last");
    setCtaText(def.defaultCta);
    setContactLine("www.acmestore.com  •  +1 (555) 234-5678");
    setQrUrl("https://acmestore.com/promo");
    setShowQr(true);
    setLogoSrc(null);
    setHeroImgSrc(null);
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

  const getDims = useCallback(() => {
    if (posterSize === "ig-4x5") return { W: 864, H: 1080 };
    if (posterSize === "story-9x16") return { W: 675, H: 1200 };
    if (posterSize === "square-1x1") return { W: 900, H: 900 };
    return { W: 794, H: 1123 }; // A4
  }, [posterSize]);

  const drawPoster = useCallback(
    async (canvas: HTMLCanvasElement, scale: number) => {
      const tpl = activeTemplate;
      const { W, H } = getDims();
      canvas.width = W * scale;
      canvas.height = H * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.scale(scale, scale);

      ctx.fillStyle = tpl.bg;
      ctx.fillRect(0, 0, W, H);

      // Decorative Background by Layout
      if (tpl.layout === "split-diagonal") {
        const g = ctx.createLinearGradient(0, 0, W, H * 0.48);
        g.addColorStop(0, tpl.primary);
        g.addColorStop(1, tpl.accent);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(W, 0);
        ctx.lineTo(W, H * 0.36);
        ctx.lineTo(0, H * 0.48);
        ctx.closePath();
        ctx.fill();
      } else if (tpl.layout === "dark-neon") {
        const rg = ctx.createRadialGradient(W / 2, H * 0.35, 30, W / 2, H * 0.35, W * 0.65);
        rg.addColorStop(0, tpl.primary + "44");
        rg.addColorStop(1, "transparent");
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, W, H);

        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 4;
        ctx.strokeRect(24, 24, W - 48, H - 48);
      } else if (tpl.layout === "hero-badge" || tpl.layout === "event-flyer") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 20);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 20, W, 6);
      } else if (tpl.layout === "food-promo") {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(0, 0, W, 16);
        // Subtle corner circle
        ctx.fillStyle = tpl.accent + "22";
        ctx.beginPath();
        ctx.arc(W, 0, 220, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // minimal-editorial
        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(32, 32, W - 64, H - 64);
      }

      let logoImg: HTMLImageElement | null = null;
      if (logoSrc) {
        try { logoImg = await loadImage(logoSrc); } catch { logoImg = null; }
      }
      let heroImg: HTMLImageElement | null = null;
      if (heroImgSrc) {
        try { heroImg = await loadImage(heroImgSrc); } catch { heroImg = null; }
      }
      let qrCanvas: HTMLCanvasElement | null = null;
      if (showQr && qrUrl.trim()) {
        try {
          const QRCode = (await import("qrcode")).default;
          qrCanvas = document.createElement("canvas");
          await QRCode.toCanvas(qrCanvas, qrUrl.trim(), {
            width: 96,
            margin: 1,
            color: { dark: tpl.isDark ? "#ffffff" : "#0f172a", light: "#00000000" },
          });
        } catch { qrCanvas = null; }
      }

      const cx = W / 2;
      const darkTop = tpl.layout === "split-diagonal" || tpl.isDark;
      let y = 58;

      // Brand Header
      if (logoImg) {
        const r = Math.min(52 / logoImg.height, 140 / logoImg.width);
        ctx.drawImage(logoImg, cx - (logoImg.width * r) / 2, y, logoImg.width * r, logoImg.height * r);
        y += logoImg.height * r + 14;
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillStyle = darkTop ? "#ffffff" : tpl.primary;
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillText(brandName.toUpperCase(), cx, y, W - 96);
      y += 38;

      // Eyebrow Pill
      const eyeText = (eyebrow || "SPECIAL OFFER").toUpperCase();
      ctx.font = "bold 13px system-ui, sans-serif";
      const eyeW = Math.min(ctx.measureText(eyeText).width + 44, W - 120);
      ctx.fillStyle = darkTop ? "rgba(255,255,255,0.16)" : tpl.accent + "22";
      ctx.beginPath();
      ctx.roundRect(cx - eyeW / 2, y, eyeW, 30, 15);
      ctx.fill();
      ctx.fillStyle = darkTop ? "#ffffff" : tpl.accent;
      ctx.fillText(eyeText, cx, y + 8);
      y += 46;

      // Main Headline
      ctx.fillStyle = darkTop ? "#ffffff" : tpl.text;
      ctx.font = `900 ${W < 720 ? 48 : 58}px system-ui, -apple-system, sans-serif`;
      const hLines = wrapText(ctx, (headline || "MEGA SALE").toUpperCase(), W - 96).slice(0, 2);
      for (const hl of hLines) {
        ctx.fillText(hl, cx, y, W - 80);
        y += W < 720 ? 54 : 64;
      }

      // Subheadline
      ctx.fillStyle = darkTop ? "rgba(255,255,255,0.85)" : tpl.muted;
      ctx.font = "500 18px system-ui, sans-serif";
      for (const sl of wrapText(ctx, subheadline || "", W - 120).slice(0, 2)) {
        ctx.fillText(sl, cx, y);
        y += 26;
      }

      // Center Visual: Hero Photo + Offer Burst Badge
      y += 22;
      const centerH = posterSize === "square-1x1" ? 210 : 270;
      if (heroImg) {
        const imgBoxW = Math.min(440, W - 120);
        const imgBoxH = centerH - 20;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(cx - imgBoxW / 2, y, imgBoxW, imgBoxH, 20);
        ctx.clip();
        const s = Math.max(imgBoxW / heroImg.width, imgBoxH / heroImg.height);
        ctx.drawImage(heroImg, cx - (heroImg.width * s) / 2, y + imgBoxH / 2 - (heroImg.height * s) / 2, heroImg.width * s, heroImg.height * s);
        ctx.restore();
      }

      // Offer Burst Badge
      if (offerBadge.trim()) {
        const bx = heroImg ? cx + 150 : cx;
        const by = heroImg ? y + centerH - 64 : y + centerH / 2 - 10;
        const br = heroImg ? 64 : 88;

        ctx.fillStyle = tpl.accent;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(bx, by, br - 7, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.textBaseline = "middle";
        ctx.font = `900 ${heroImg ? 22 : 30}px system-ui, sans-serif`;
        ctx.fillText(offerBadge.toUpperCase(), bx, by, br * 1.7);
        ctx.textBaseline = "top";
      }

      // Promo Code & Date Strip
      y += centerH + 14;
      const metaLine = [promoCode.trim(), eventDateText.trim()].filter(Boolean).join("   •   ");
      if (metaLine) {
        ctx.fillStyle = tpl.isDark ? "rgba(255,255,255,0.08)" : tpl.primary + "12";
        const mw = Math.min(ctx.measureText(metaLine).width + 80, W - 96);
        ctx.beginPath();
        ctx.roundRect(cx - mw / 2, y, mw, 36, 18);
        ctx.fill();
        ctx.fillStyle = tpl.text;
        ctx.font = "bold 14px monospace";
        ctx.fillText(metaLine, cx, y + 10, W - 120);
        y += 52;
      }

      // Highlights
      ctx.fillStyle = tpl.muted;
      ctx.font = "600 15px system-ui, sans-serif";
      for (const hl of highlights.split("\n").slice(0, 3)) {
        if (!hl.trim()) continue;
        ctx.fillText(hl.trim(), cx, y, W - 100);
        y += 24;
      }

      // Bottom CTA Bar + QR
      const footY = H - 126;
      ctx.fillStyle = tpl.primary;
      ctx.fillRect(0, footY, W, 126);
      ctx.fillStyle = tpl.accent;
      ctx.fillRect(0, footY, W, 5);

      // CTA Pill
      const ctaW = 240;
      const ctaX = qrCanvas ? 52 : cx - ctaW / 2;
      ctx.fillStyle = tpl.accent;
      ctx.beginPath();
      ctx.roundRect(ctaX, footY + 26, ctaW, 44, 22);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 16px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText((ctaText || "SHOP NOW").toUpperCase(), ctaX + ctaW / 2, footY + 39);

      ctx.textAlign = qrCanvas ? "left" : "center";
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.font = "600 13px system-ui, sans-serif";
      ctx.fillText(contactLine, qrCanvas ? 52 : cx, footY + 86, W - (qrCanvas ? 190 : 80));

      if (qrCanvas) {
        ctx.drawImage(qrCanvas, W - 134, footY + 18, 90, 90);
      }

      ctx.restore();
    },
    [
      activeTemplate, getDims, posterSize, brandName, eyebrow, headline, subheadline,
      offerBadge, promoCode, eventDateText, highlights, ctaText, contactLine,
      qrUrl, showQr, logoSrc, heroImgSrc,
    ]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    (async () => { if (!cancelled) await drawPoster(canvas, 1); })();
    return () => { cancelled = true; };
  }, [drawPoster]);

  const handleExportImage = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const off = document.createElement("canvas");
      await drawPoster(off, quality);
      const mime = imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
      off.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `promo-poster-${posterSize}-${quality}x.${imageFormat === "jpeg" ? "jpg" : imageFormat}`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }, mime, 0.96);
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
      await drawPoster(off, quality);
      const { W, H } = getDims();
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pdfH = 297;
      const pdfW = (W * pdfH) / H;
      const x = Math.max(0, (210 - pdfW) / 2);
      doc.addImage(off.toDataURL("image/png"), "PNG", x, 0, Math.min(210, pdfW), pdfH, undefined, "FAST");
      doc.save(`promotional-poster-${posterSize}.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const categories = [
    "All",
    "Flash Sale & Discount",
    "Grand Opening & Launch",
    "Food & Beverage",
    "Events & Concerts",
    "Fitness & Wellness",
    "Tech & Webinar",
  ];

  const filteredModalTemplates = useMemo(() => {
    return POSTER_TEMPLATES.filter((t) => {
      const matchCat = modalCategory === "All" || t.category === modalCategory;
      const q = modalSearch.trim().toLowerCase();
      return matchCat && (!q || t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q) || t.defaultHeadline.toLowerCase().includes(q));
    });
  }, [modalCategory, modalSearch]);

  return (
    <div className="space-y-5">
      <div className="p-3.5 rounded-xl bg-bg-surface border border-border-base flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1 shrink-0">
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.bg }} />
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.primary }} />
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.accent }} />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-text-tertiary font-medium">
              Active Poster Template ·{" "}
              <span className="text-success font-semibold">{savedAt ? "Auto-saved locally ✓" : "Auto-save ready"}</span>
            </div>
            <div className="text-sm font-bold text-text-primary truncate">
              {activeTemplate.name} <span className="text-xs font-semibold text-text-tertiary">({activeTemplate.category})</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" onClick={handleReset} className="px-3 py-2 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-secondary hover:text-text-primary cursor-pointer">
            Reset Draft
          </button>
          <button type="button" onClick={() => setShowTemplateModal(true)} className="btn-primary px-4 py-2 text-xs shrink-0 cursor-pointer">
            Choose Template ({POSTER_TEMPLATES.length} Designs)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 lg:max-h-[750px] lg:overflow-y-auto lg:pr-1.5 space-y-4">
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h3 className="text-sm font-bold text-text-primary">Poster Size & Brand</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {(
                [
                  ["a4", "A4 Print"],
                  ["ig-4x5", "IG 4:5"],
                  ["story-9x16", "Story 9:16"],
                  ["square-1x1", "Square 1:1"],
                ] as [PosterSize, string][]
              ).map(([s, lbl]) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setPosterSize(s)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                    posterSize === s ? "bg-[#087CF5] text-white border-[#087CF5]" : "bg-bg-base text-text-secondary border-border-base"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <input type="text" value={brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="Brand / Event Name" className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary" />
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-text-secondary mb-1">Logo (Optional)</label>
                <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e.target.files?.[0] || null, setLogoSrc)} className="w-full text-[11px] text-text-secondary file:mr-1.5 file:py-1 file:px-2 file:rounded file:border-0 file:text-[11px] file:font-semibold file:bg-[#087CF5]/10 file:text-[#087CF5] cursor-pointer" />
              </div>
              <div>
                <label className="block text-[11px] text-text-secondary mb-1">Hero Photo (Optional)</label>
                <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e.target.files?.[0] || null, setHeroImgSrc)} className="w-full text-[11px] text-text-secondary file:mr-1.5 file:py-1 file:px-2 file:rounded file:border-0 file:text-[11px] file:font-semibold file:bg-[#087CF5]/10 file:text-[#087CF5] cursor-pointer" />
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Headline & Offer</h3>
            <input type="text" value={eyebrow} onChange={(e) => setEyebrow(e.target.value)} placeholder="Eyebrow Tag" className="w-full px-3 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
            <input type="text" value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Main Headline" className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm font-bold text-text-primary" />
            <input type="text" value={subheadline} onChange={(e) => setSubheadline(e.target.value)} placeholder="Subheadline" className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
            <div className="grid grid-cols-2 gap-2">
              <input type="text" value={offerBadge} onChange={(e) => setOfferBadge(e.target.value)} placeholder="Offer Badge (50% OFF)" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs font-bold text-text-primary" />
              <input type="text" value={promoCode} onChange={(e) => setPromoCode(e.target.value)} placeholder="Promo Code" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
            </div>
            <input type="text" value={eventDateText} onChange={(e) => setEventDateText(e.target.value)} placeholder="Validity / Event Date" className="w-full px-3 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
            <textarea rows={3} value={highlights} onChange={(e) => setHighlights(e.target.value)} placeholder="Highlights (one per line)" className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary resize-none" />
          </div>

          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">CTA & QR Link</h3>
            <div className="grid grid-cols-2 gap-2">
              <input type="text" value={ctaText} onChange={(e) => setCtaText(e.target.value)} placeholder="CTA Button Text" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs font-bold text-text-primary" />
              <input type="text" value={contactLine} onChange={(e) => setContactLine(e.target.value)} placeholder="Website / Phone" className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
              <input type="checkbox" checked={showQr} onChange={(e) => setShowQr(e.target.checked)} className="rounded border-border-base accent-[#087CF5]" />
              Include Scan-to-Claim QR Code
            </label>
            {showQr && (
              <input type="text" value={qrUrl} onChange={(e) => setQrUrl(e.target.value)} placeholder="https://example.com/promo" className="w-full px-3 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary" />
            )}
          </div>
        </div>

        <div className="lg:col-span-7 lg:sticky lg:top-6 space-y-4">
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-text-tertiary">Live Poster Preview</span>
              <span className="text-xs text-text-tertiary">{getDims().W * quality} × {getDims().H * quality} px ({quality}×)</span>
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
                <button type="button" disabled={exporting} onClick={handleExportImage} className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-primary hover:border-[#087CF5] cursor-pointer disabled:opacity-50">
                  Download {imageFormat.toUpperCase()}
                </button>
                <button type="button" disabled={exporting} onClick={handleExportPdf} className="btn-primary px-4 py-2 text-xs cursor-pointer disabled:opacity-50">
                  {exporting ? "Generating..." : "Download Print PDF"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showTemplateModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-5xl max-h-[88vh] rounded-2xl bg-bg-surface border border-border-base shadow-2xl flex flex-col overflow-hidden">
              <div className="p-4 border-b border-border-base flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-text-primary">Choose Promotional Poster ({POSTER_TEMPLATES.length} Designs)</h3>
                  <p className="text-xs text-text-secondary">Flash sales, grand openings, food & drink, events, fitness, and tech webinars.</p>
                </div>
                <button type="button" onClick={() => setShowTemplateModal(false)} className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-primary cursor-pointer">
                  Close ✕
                </button>
              </div>
              <div className="p-3 border-b border-border-base flex flex-wrap items-center justify-between gap-3 bg-bg-base/50">
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => (
                    <button key={cat} type="button" onClick={() => setModalCategory(cat)} className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${modalCategory === cat ? "bg-[#087CF5] text-white" : "bg-bg-surface text-text-secondary border border-border-base"}`}>
                      {cat}
                    </button>
                  ))}
                </div>
                <input type="text" value={modalSearch} onChange={(e) => setModalSearch(e.target.value)} placeholder="Search templates..." className="px-3 py-1.5 rounded-lg bg-bg-surface border border-border-base text-xs text-text-primary w-full sm:w-52" />
              </div>
              <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {filteredModalTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => applyTemplate(tpl)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer hover:shadow-md ${tpl.id === templateId ? "border-[#087CF5] ring-2 ring-[#087CF5]/25 bg-[#087CF5]/5" : "border-border-base bg-bg-base"}`}
                  >
                    <PosterMiniPreview tpl={tpl} />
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
