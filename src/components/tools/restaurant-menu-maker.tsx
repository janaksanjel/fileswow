"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

type MenuLayout =
  | "classic-centered"
  | "two-column-grid"
  | "dark-chalkboard"
  | "bistro-frame"
  | "modern-band"
  | "minimal-editorial"
  | "brush-bistro"
  | "photo-showcase";

type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;

interface MenuTemplate {
  id: string;
  name: string;
  category:
    | "Premium"
    | "Fine Dining"
    | "Cafe & Bakery"
    | "Pizza & Burger"
    | "Asian & Indian"
    | "Bar & Grill"
    | "Healthy & Brunch";
  bg: string;
  primary: string;
  accent: string;
  text: string;
  muted: string;
  isDark?: boolean;
  layout: MenuLayout;
}

interface MenuItem {
  name: string;
  price: string;
  oldPrice?: string;
  offer?: string;
  desc: string;
  tag?: string;
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

const MENU_TEMPLATES: MenuTemplate[] = [
  // Premium (12)
  { id: "photo-burger-showcase", name: "Dark Photo Showcase (3 Food Photos)", category: "Premium", bg: "#111215", primary: "#f08232", accent: "#ffffff", text: "#ffffff", muted: "#a1a1aa", isDark: true, layout: "photo-showcase" },
  { id: "brush-coral-bistro", name: "Sage & Coral Brush Menu", category: "Premium", bg: "#e7eadc", primary: "#eb7a53", accent: "#18181b", text: "#18181b", muted: "#52525b", layout: "brush-bistro" },
  { id: "prem-crimson-photo", name: "Crimson Grill Photo Showcase", category: "Premium", bg: "#18080a", primary: "#ef4444", accent: "#ffffff", text: "#ffffff", muted: "#d4a5ad", isDark: true, layout: "photo-showcase" },
  { id: "prem-gold-photo", name: "Black & Gold Steak Photo Menu", category: "Premium", bg: "#0b0c10", primary: "#d4af37", accent: "#ffffff", text: "#fefce8", muted: "#a1a1aa", isDark: true, layout: "photo-showcase" },
  { id: "prem-emerald-photo", name: "Emerald Bistro Photo Showcase", category: "Premium", bg: "#061c16", primary: "#10b981", accent: "#ffffff", text: "#ecfdf5", muted: "#99c2b2", isDark: true, layout: "photo-showcase" },
  { id: "prem-cobalt-photo", name: "Cobalt Seafood Photo Showcase", category: "Premium", bg: "#091526", primary: "#38bdf8", accent: "#ffffff", text: "#f0f9ff", muted: "#94a3b8", isDark: true, layout: "photo-showcase" },
  { id: "prem-terracotta-brush", name: "Terracotta & Cream Brush Menu", category: "Premium", bg: "#fdf6ec", primary: "#c2410c", accent: "#1c1917", text: "#1c1917", muted: "#57534e", layout: "brush-bistro" },
  { id: "prem-matcha-brush", name: "Matcha & Ivory Brush Menu", category: "Premium", bg: "#f2f7f0", primary: "#15803d", accent: "#14532d", text: "#14532d", muted: "#4d6b4d", layout: "brush-bistro" },
  { id: "prem-berry-brush", name: "Rose & Charcoal Brush Menu", category: "Premium", bg: "#fff5f7", primary: "#be185d", accent: "#18181b", text: "#18181b", muted: "#6b4456", layout: "brush-bistro" },
  { id: "prem-navy-brush", name: "Coastal Navy Brush Menu", category: "Premium", bg: "#f0f6fc", primary: "#1d4ed8", accent: "#0f172a", text: "#0f172a", muted: "#475569", layout: "brush-bistro" },
  { id: "prem-royal-gold-editorial", name: "Michelin Gold Tasting Card", category: "Premium", bg: "#0f1014", primary: "#e5c158", accent: "#f3d58d", text: "#fafaf9", muted: "#a8a29e", isDark: true, layout: "bistro-frame" },
  { id: "prem-marble-editorial", name: "Marble & Espresso Signature", category: "Premium", bg: "#faf8f5", primary: "#451a03", accent: "#b45309", text: "#1c1917", muted: "#78533a", layout: "modern-band" },
  // Fine Dining (7)
  { id: "fine-obsidian-gold", name: "Obsidian & Gold Fine Dining", category: "Fine Dining", bg: "#111114", primary: "#d4af37", accent: "#f3d58d", text: "#fafaf9", muted: "#a8a29e", isDark: true, layout: "bistro-frame" },
  { id: "fine-ivory-bistro", name: "Ivory French Bistro", category: "Fine Dining", bg: "#fcfaf5", primary: "#1c1917", accent: "#a88b4a", text: "#1c1917", muted: "#57534e", layout: "bistro-frame" },
  { id: "fine-navy-yacht", name: "Harbor Navy Steakhouse", category: "Fine Dining", bg: "#0c1424", primary: "#e5c158", accent: "#38bdf8", text: "#f8fafc", muted: "#94a3b8", isDark: true, layout: "classic-centered" },
  { id: "fine-burgundy-wine", name: "Burgundy Wine & Tapas", category: "Fine Dining", bg: "#fff9fa", primary: "#7f1d1d", accent: "#b45309", text: "#2e0808", muted: "#6b3a3a", layout: "bistro-frame" },
  { id: "fine-emerald-club", name: "Emerald Supper Club", category: "Fine Dining", bg: "#062019", primary: "#d4af37", accent: "#34d399", text: "#ecfdf5", muted: "#99c2b2", isDark: true, layout: "bistro-frame" },
  { id: "fine-pearl-minimal", name: "Pearl Tasting Menu", category: "Fine Dining", bg: "#ffffff", primary: "#0f172a", accent: "#64748b", text: "#0f172a", muted: "#64748b", layout: "minimal-editorial" },
  { id: "fine-velvet-plum", name: "Velvet Plum Lounge", category: "Fine Dining", bg: "#1e0b24", primary: "#f0abfc", accent: "#d4af37", text: "#fdf4ff", muted: "#c0a3c9", isDark: true, layout: "classic-centered" },

  // Cafe & Bakery (7)
  { id: "cafe-espresso-kraft", name: "Espresso Kraft Cafe", category: "Cafe & Bakery", bg: "#f7efe4", primary: "#451a03", accent: "#b45309", text: "#291408", muted: "#78533a", layout: "two-column-grid" },
  { id: "cafe-matcha-green", name: "Matcha & Botanical Tea", category: "Cafe & Bakery", bg: "#f4f8f2", primary: "#14532d", accent: "#65a30d", text: "#1a2e1a", muted: "#4d6b4d", layout: "minimal-editorial" },
  { id: "cafe-pastel-rose", name: "Parisian Patisserie", category: "Cafe & Bakery", bg: "#fff5f7", primary: "#9d174d", accent: "#f472b6", text: "#4c0519", muted: "#88445c", layout: "bistro-frame" },
  { id: "cafe-chalkboard", name: "Coffee Shop Chalkboard", category: "Cafe & Bakery", bg: "#1c1f24", primary: "#facc15", accent: "#ffffff", text: "#f8fafc", muted: "#cbd5e1", isDark: true, layout: "dark-chalkboard" },
  { id: "cafe-scandi-white", name: "Scandi Minimal Roasters", category: "Cafe & Bakery", bg: "#fafafa", primary: "#18181b", accent: "#087CF5", text: "#18181b", muted: "#52525b", layout: "minimal-editorial" },
  { id: "cafe-caramel-bakery", name: "Artisan Sourdough Bakery", category: "Cafe & Bakery", bg: "#fffbeb", primary: "#78350f", accent: "#d97706", text: "#451a03", muted: "#854d0e", layout: "classic-centered" },
  { id: "cafe-boba-lavender", name: "Boba & Dessert Bar", category: "Cafe & Bakery", bg: "#faf5ff", primary: "#6b21a8", accent: "#a855f7", text: "#3b0764", muted: "#6b4c8c", layout: "modern-band" },

  // Pizza & Burger (7)
  { id: "pizza-woodfire-red", name: "Woodfired Pizzeria", category: "Pizza & Burger", bg: "#fffaf5", primary: "#b91c1c", accent: "#15803d", text: "#1c1917", muted: "#57534e", layout: "modern-band" },
  { id: "burger-smash-yellow", name: "Smash Burger Joint", category: "Pizza & Burger", bg: "#18181b", primary: "#facc15", accent: "#ef4444", text: "#ffffff", muted: "#a1a1aa", isDark: true, layout: "modern-band" },
  { id: "diner-retro-red", name: "Classic American Diner", category: "Pizza & Burger", bg: "#fffdf9", primary: "#dc2626", accent: "#0284c7", text: "#0f172a", muted: "#475569", layout: "two-column-grid" },
  { id: "street-food-bold", name: "Urban Street Food", category: "Pizza & Burger", bg: "#fff7ed", primary: "#ea580c", accent: "#18181b", text: "#18181b", muted: "#52525b", layout: "modern-band" },
  { id: "trattoria-rustic", name: "Italian Trattoria", category: "Pizza & Burger", bg: "#fdf6ec", primary: "#991b1b", accent: "#3f6212", text: "#291808", muted: "#6b4f35", layout: "bistro-frame" },
  { id: "crispy-wing-house", name: "Wings & Fries House", category: "Pizza & Burger", bg: "#111827", primary: "#f97316", accent: "#fbbf24", text: "#f9fafb", muted: "#9ca3af", isDark: true, layout: "dark-chalkboard" },
  { id: "deli-sandwich", name: "Corner Deli & Subs", category: "Pizza & Burger", bg: "#ffffff", primary: "#166534", accent: "#ca8a04", text: "#0f172a", muted: "#475569", layout: "two-column-grid" },

  // Asian & Indian (7)
  { id: "nepali-thakali", name: "Himalayan / Thakali Kitchen", category: "Asian & Indian", bg: "#fffaf2", primary: "#a6111c", accent: "#d4af37", text: "#3b070c", muted: "#78350f", layout: "bistro-frame" },
  { id: "indian-royal-masala", name: "Royal Indian Masala", category: "Asian & Indian", bg: "#fdf4e7", primary: "#9a3412", accent: "#d97706", text: "#431407", muted: "#7c2d12", layout: "classic-centered" },
  { id: "sushi-zen-noir", name: "Sushi & Izakaya Noir", category: "Asian & Indian", bg: "#0f1014", primary: "#e11d48", accent: "#f8fafc", text: "#f8fafc", muted: "#94a3b8", isDark: true, layout: "modern-band" },
  { id: "ramen-tokyo-cream", name: "Tokyo Ramen Bar", category: "Asian & Indian", bg: "#fcfaf2", primary: "#1e293b", accent: "#dc2626", text: "#0f172a", muted: "#475569", layout: "two-column-grid" },
  { id: "thai-spice-emerald", name: "Thai Orchid & Spice", category: "Asian & Indian", bg: "#f4fbf7", primary: "#065f46", accent: "#d97706", text: "#022c22", muted: "#3f6b5d", layout: "classic-centered" },
  { id: "dimsum-imperial", name: "Imperial Dim Sum", category: "Asian & Indian", bg: "#fff5f5", primary: "#b91c1c", accent: "#ca8a04", text: "#450a0a", muted: "#7f1d1d", layout: "bistro-frame" },
  { id: "korean-bbq", name: "Seoul BBQ & Hotpot", category: "Asian & Indian", bg: "#18181b", primary: "#ef4444", accent: "#fb923c", text: "#fafafa", muted: "#a1a1aa", isDark: true, layout: "two-column-grid" },

  // Bar & Grill (7)
  { id: "smokehouse-bbq", name: "Texas Smokehouse BBQ", category: "Bar & Grill", bg: "#1c1917", primary: "#ea580c", accent: "#f59e0b", text: "#fafaf9", muted: "#a8a29e", isDark: true, layout: "dark-chalkboard" },
  { id: "craft-brewery", name: "Craft Brewery & Taproom", category: "Bar & Grill", bg: "#0f172a", primary: "#f59e0b", accent: "#38bdf8", text: "#f8fafc", muted: "#94a3b8", isDark: true, layout: "two-column-grid" },
  { id: "speakeasy-cocktails", name: "Speakeasy Cocktail List", category: "Bar & Grill", bg: "#090d16", primary: "#d4af37", accent: "#a855f7", text: "#fefce8", muted: "#94a3b8", isDark: true, layout: "classic-centered" },
  { id: "taqueria-fiesta", name: "Cantina & Taqueria", category: "Bar & Grill", bg: "#fffbeb", primary: "#0f766e", accent: "#e11d48", text: "#134e4a", muted: "#52525b", layout: "modern-band" },
  { id: "seafood-coastal", name: "Coastal Seafood & Raw Bar", category: "Bar & Grill", bg: "#f2f8fd", primary: "#0369a1", accent: "#0284c7", text: "#0c4a6e", muted: "#475569", layout: "two-column-grid" },
  { id: "sports-pub", name: "Sports Bar & Grill", category: "Bar & Grill", bg: "#111827", primary: "#22c55e", accent: "#facc15", text: "#ffffff", muted: "#9ca3af", isDark: true, layout: "modern-band" },
  { id: "rooftop-sunset", name: "Rooftop Sunset Lounge", category: "Bar & Grill", bg: "#fff7f5", primary: "#be123c", accent: "#fb923c", text: "#4c0519", muted: "#881337", layout: "minimal-editorial" },

  // Healthy & Brunch (7)
  { id: "organic-farm", name: "Farm-to-Table Organic", category: "Healthy & Brunch", bg: "#f6faf4", primary: "#365314", accent: "#65a30d", text: "#1a2e05", muted: "#4d6b3c", layout: "minimal-editorial" },
  { id: "sunday-brunch", name: "Sunday Brunch & Mimosas", category: "Healthy & Brunch", bg: "#fffdf7", primary: "#d97706", accent: "#f43f5e", text: "#291808", muted: "#78532a", layout: "classic-centered" },
  { id: "acai-smoothie", name: "Acai & Juice Bar", category: "Healthy & Brunch", bg: "#faf5ff", primary: "#713BFA", accent: "#ec4899", text: "#2e1065", muted: "#6b4c9a", layout: "modern-band" },
  { id: "mediterranean-olive", name: "Mediterranean Olive", category: "Healthy & Brunch", bg: "#faf8f2", primary: "#0f766e", accent: "#ca8a04", text: "#134e4a", muted: "#5c7a76", layout: "two-column-grid" },
  { id: "vegan-kitchen", name: "Plant-Based Kitchen", category: "Healthy & Brunch", bg: "#f0fdf4", primary: "#15803d", accent: "#4ade80", text: "#052e16", muted: "#3f6212", layout: "minimal-editorial" },
  { id: "gelato-waffle", name: "Gelato & Waffle House", category: "Healthy & Brunch", bg: "#f0f9ff", primary: "#0284c7", accent: "#f472b6", text: "#0c4a6e", muted: "#475569", layout: "modern-band" },
  { id: "salad-bowl", name: "Fresh Salad & Grain Bowl", category: "Healthy & Brunch", bg: "#ffffff", primary: "#16a34a", accent: "#087CF5", text: "#0f172a", muted: "#64748b", layout: "two-column-grid" },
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
  if (!text.trim()) return [];
  const words = text.trim().split(/\s+/);
  const out: string[] = [];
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
  return out;
}

function MenuMiniPreview({ tpl }: { tpl: MenuTemplate }) {
  return (
    <div
      className="relative w-[108px] h-[152px] mx-auto rounded-md border border-black/15 shadow-xs overflow-hidden p-2.5 flex flex-col justify-between select-none"
      style={{ backgroundColor: tpl.bg, color: tpl.text }}
    >
      {tpl.layout === "modern-band" && (
        <div className="absolute top-0 inset-x-0 h-8" style={{ backgroundColor: tpl.primary }} />
      )}
      {tpl.layout === "bistro-frame" && (
        <div
          className="absolute inset-1.5 border-2 pointer-events-none"
          style={{ borderColor: tpl.accent }}
        />
      )}
      {tpl.layout === "dark-chalkboard" && (
        <div
          className="absolute inset-1.5 border border-dashed pointer-events-none opacity-60"
          style={{ borderColor: tpl.primary }}
        />
      )}
      {tpl.layout === "photo-showcase" && (
        <div className="absolute right-2 top-5 bottom-5 flex flex-col justify-between">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-6 h-6 rounded-full border-2 border-white/80"
              style={{ backgroundColor: tpl.primary }}
            />
          ))}
        </div>
      )}

      {/* Title */}
      <div className="relative z-10 text-center pt-1">
        <div
          className="h-2 w-14 mx-auto rounded-full"
          style={{ backgroundColor: tpl.layout === "modern-band" ? "#ffffff" : tpl.primary }}
        />
        <div
          className="h-1 w-9 mx-auto mt-1 rounded-full opacity-75"
          style={{ backgroundColor: tpl.accent }}
        />
      </div>

      {/* Sections */}
      <div
        className={`relative z-10 gap-1.5 ${
          tpl.layout === "two-column-grid" || tpl.layout === "brush-bistro"
            ? "grid grid-cols-2"
            : tpl.layout === "photo-showcase"
              ? "space-y-1.5 pr-8"
              : "space-y-1.5"
        }`}
      >
        {[0, 1].map((idx) => (
          <div key={idx} className="space-y-1">
            <div className="h-1 w-8 rounded-full" style={{ backgroundColor: tpl.primary }} />
            <div className="h-1 w-full rounded-full opacity-30" style={{ backgroundColor: tpl.text }} />
            <div className="h-1 w-4/5 rounded-full opacity-25" style={{ backgroundColor: tpl.text }} />
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="relative z-10 h-1 w-12 mx-auto rounded-full opacity-50" style={{ backgroundColor: tpl.accent }} />
    </div>
  );
}

const DEFAULT_SECTIONS: MenuSection[] = [
  {
    title: "Starters & Small Plates",
    items: [
      { name: "Crispy Garlic Bruschetta", price: "7.50", oldPrice: "9.50", offer: "20% OFF", desc: "Toasted sourdough, heirloom tomatoes, fresh basil & olive oil", tag: "V" },
      { name: "Truffle Parmesan Fries", price: "8.00", desc: "Hand-cut fries tossed in white truffle oil & aged parmesan", tag: "GF" },
      { name: "Spiced Crispy Calamari", price: "13.50", desc: "Lightly battered squid with charred lemon & garlic aioli" },
    ],
  },
  {
    title: "Chef's Main Courses",
    items: [
      { name: "Wood-Fired Margherita", price: "16.00", desc: "San Marzano tomato, fior di latte mozzarella & sweet basil", tag: "V" },
      { name: "Grilled Herb Salmon", price: "24.50", desc: "Atlantic salmon, roasted asparagus & lemon butter reduction", tag: "GF" },
      { name: "Classic Smash Burger", price: "17.00", desc: "Double aged cheddar, caramelized onions & house sauce on brioche" },
    ],
  },
  {
    title: "Drinks & Desserts",
    items: [
      { name: "Artisan Cold Brew", price: "5.50", desc: "Slow-steeped 18-hour single origin espresso over crystal ice", tag: "VG" },
      { name: "Warm Molten Lava Cake", price: "10.00", desc: "Dark Belgian chocolate cake with Madagascar vanilla gelato", tag: "V" },
    ],
  },
];

const MENU_DRAFT_KEY = "fileswow-restaurant-menu-draft-v1";

export default function RestaurantMenuMakerTool({ onProcessing, onError }: ToolUIProps) {
  const [templateId, setTemplateId] = useState<string>(MENU_TEMPLATES[0].id);
  const [catFilter, setCatFilter] = useState<string>("All");
  const [search, setSearch] = useState<string>("");
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const [quality, setQuality] = useState<QualityScale>(2);
  const [imageFormat, setImageFormat] = useState<ExportImageFormat>("png");

  const [restaurantName, setRestaurantName] = useState("THE COPPER KITCHEN");
  const [tagline, setTagline] = useState("ARTISAN BISTRO & WOOD-FIRED GRILL");
  const [currency, setCurrency] = useState("$");
  const [footerInfo, setFooterInfo] = useState("245 Market Street • Open Daily 11AM – 11PM • (555) 234-8910");
  const [qrUrl, setQrUrl] = useState("https://fileswow.com");
  const [showQr, setShowQr] = useState(true);
  const [showOfferBanner, setShowOfferBanner] = useState(true);
  const [offerBadge, setOfferBadge] = useState("SPECIAL OFFER · 20% OFF");
  const [offerText, setOfferText] = useState("Happy Hour Daily 4:00 PM – 7:00 PM on Starters & Drinks");
  const [offerBgOverride, setOfferBgOverride] = useState("");
  const [foodPhotos, setFoodPhotos] = useState<[string | null, string | null, string | null]>([null, null, null]);
  const [foodImgs, setFoodImgs] = useState<[HTMLImageElement | null, HTMLImageElement | null, HTMLImageElement | null]>([null, null, null]);
  const [foodBadges, setFoodBadges] = useState<[string, string, string]>(["$7.49 OFF", "$8.49 OFF", "$9.49 OFF"]);
  const [sections, setSections] = useState<MenuSection[]>(DEFAULT_SECTIONS);
  const [hydrated, setHydrated] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  const [exporting, setExporting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Load saved menu draft from localStorage on mount (persists until browser cleared or Reset)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(MENU_DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d.templateId) setTemplateId(d.templateId);
        if (typeof d.restaurantName === "string") setRestaurantName(d.restaurantName);
        if (typeof d.tagline === "string") setTagline(d.tagline);
        if (typeof d.currency === "string") setCurrency(d.currency);
        if (typeof d.footerInfo === "string") setFooterInfo(d.footerInfo);
        if (typeof d.qrUrl === "string") setQrUrl(d.qrUrl);
        if (typeof d.showQr === "boolean") setShowQr(d.showQr);
        if (typeof d.showOfferBanner === "boolean") setShowOfferBanner(d.showOfferBanner);
        if (typeof d.offerBadge === "string") setOfferBadge(d.offerBadge);
        if (typeof d.offerText === "string") setOfferText(d.offerText);
        if (typeof d.offerBgOverride === "string") setOfferBgOverride(d.offerBgOverride);
        if (Array.isArray(d.foodPhotos) && d.foodPhotos.length === 3) setFoodPhotos(d.foodPhotos);
        if (Array.isArray(d.foodBadges) && d.foodBadges.length === 3) setFoodBadges(d.foodBadges);
        if (Array.isArray(d.sections)) setSections(d.sections);
        if (typeof d.savedAt === "number") setSavedAt(d.savedAt);
      }
    } catch {
      // ignore corrupt storage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Auto-save menu to localStorage whenever any field changes
  useEffect(() => {
    if (!hydrated) return;
    const t = window.setTimeout(() => {
      try {
        const now = Date.now();
        window.localStorage.setItem(
          MENU_DRAFT_KEY,
          JSON.stringify({
            templateId,
            restaurantName,
            tagline,
            currency,
            footerInfo,
            qrUrl,
            showQr,
            showOfferBanner,
            offerBadge,
            offerText,
            offerBgOverride,
            foodPhotos,
            foodBadges,
            sections,
            savedAt: now,
          })
        );
        setSavedAt(now);
      } catch {
        // ignore quota errors
      }
    }, 350);
    return () => window.clearTimeout(t);
  }, [
    hydrated,
    templateId,
    restaurantName,
    tagline,
    currency,
    footerInfo,
    qrUrl,
    showQr,
    showOfferBanner,
    offerBadge,
    offerText,
    offerBgOverride,
    foodPhotos,
    foodBadges,
    sections,
  ]);

  const handleResetMenu = () => {
    setTemplateId(MENU_TEMPLATES[0].id);
    setRestaurantName("THE COPPER KITCHEN");
    setTagline("ARTISAN BISTRO & WOOD-FIRED GRILL");
    setCurrency("$");
    setFooterInfo("245 Market Street • Open Daily 11AM – 11PM • (555) 234-8910");
    setQrUrl("https://fileswow.com");
    setShowQr(true);
    setShowOfferBanner(true);
    setOfferBadge("SPECIAL OFFER · 20% OFF");
    setOfferText("Happy Hour Daily 4:00 PM – 7:00 PM on Starters & Drinks");
    setOfferBgOverride("");
    setFoodPhotos([null, null, null]);
    setFoodBadges(["$7.49 OFF", "$8.49 OFF", "$9.49 OFF"]);
    setSections(DEFAULT_SECTIONS);
    setSavedAt(null);
    try {
      window.localStorage.removeItem(MENU_DRAFT_KEY);
    } catch {
      // ignore
    }
  };

  const activeTemplate = useMemo(
    () => MENU_TEMPLATES.find((t) => t.id === templateId) || MENU_TEMPLATES[0],
    [templateId]
  );

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(MENU_TEMPLATES.map((t) => t.category)))],
    []
  );

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MENU_TEMPLATES.filter((t) => {
      if (catFilter !== "All" && t.category !== catFilter) return false;
      if (q && !t.name.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [catFilter, search]);

  useEffect(() => {
    Promise.all(
      foodPhotos.map((src) => (src ? loadImage(src).catch(() => null) : Promise.resolve(null)))
    ).then((imgs) => {
      setFoodImgs([imgs[0] ?? null, imgs[1] ?? null, imgs[2] ?? null]);
    });
  }, [foodPhotos]);

  const drawMenu = useCallback(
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

      const pad = 54;
      let y = 52;

      // Helper for corner diamond ornament
      const drawDiamond = (dx: number, dy: number, r: number, fill: string) => {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(dx, dy - r);
        ctx.lineTo(dx + r, dy);
        ctx.lineTo(dx, dy + r);
        ctx.lineTo(dx - r, dy);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.restore();
      };

      // Frame / Header Decoration
      if (tpl.layout === "bistro-frame") {
        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(24, 24, W - 48, H - 48);
        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 1;
        ctx.strokeRect(32, 32, W - 64, H - 64);
        drawDiamond(28, 28, 6, tpl.accent);
        drawDiamond(W - 28, 28, 6, tpl.accent);
        drawDiamond(28, H - 28, 6, tpl.accent);
        drawDiamond(W - 28, H - 28, 6, tpl.accent);
        y = 58;
      } else if (tpl.layout === "dark-chalkboard") {
        ctx.save();
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = tpl.primary;
        ctx.lineWidth = 2;
        ctx.strokeRect(26, 26, W - 52, H - 52);
        ctx.restore();
        y = 58;
      } else if (tpl.layout === "modern-band") {
        const grad = ctx.createLinearGradient(0, 0, W, 162);
        grad.addColorStop(0, tpl.primary);
        grad.addColorStop(1, tpl.accent);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, 158);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 158, W, 4);
        y = 38;
      } else if (tpl.layout === "classic-centered") {
        ctx.strokeStyle = tpl.accent;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(28, 28, W - 56, H - 56);
        y = 58;
      } else if (tpl.layout === "brush-bistro") {
        // Subtle corner botanical leaf sketches
        ctx.save();
        ctx.strokeStyle = tpl.primary;
        ctx.globalAlpha = 0.25;
        ctx.lineWidth = 1.5;
        for (const [lx, ly] of [[42, 42], [W - 42, 42], [42, H - 42], [W - 42, H - 42]]) {
          ctx.beginPath();
          ctx.ellipse(lx, ly, 26, 12, Math.PI / 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(lx + (lx < 100 ? 18 : -18), ly + (ly < 100 ? 18 : -18), 18, 9, -Math.PI / 6, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        y = 48;
      } else if (tpl.layout === "photo-showcase") {
        // Dark dot grid top accent
        ctx.save();
        ctx.fillStyle = "rgba(255,255,255,0.22)";
        for (let dx = 0; dx < 4; dx++) {
          for (let dy = 0; dy < 2; dy++) {
            ctx.beginPath();
            ctx.arc(W / 2 - 40 + dx * 14, 36 + dy * 14, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
        y = 66;
      } else {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(pad, 36, W - pad * 2, 3);
      }

      const headerOnDarkBand = tpl.layout === "modern-band";

      if (tpl.layout === "photo-showcase") {
        // Bold left-aligned stacked header
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillStyle = "#ffffff";
        ctx.font = "900 44px system-ui, sans-serif";
        ctx.fillText("MENU", pad, y);
        y += 46;
        ctx.fillStyle = tpl.primary;
        ctx.font = "800 28px system-ui, sans-serif";
        ctx.fillText(restaurantName || "BURGER & GRILL", pad, y, 360);
        y += 42;
      } else if (tpl.layout === "brush-bistro") {
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = tpl.primary;
        ctx.font = "bold 16px system-ui, sans-serif";
        ctx.fillText("THE", W / 2, y);
        y += 18;
        ctx.fillStyle = tpl.accent;
        ctx.font = "900 56px system-ui, sans-serif";
        ctx.fillText(restaurantName || "MENU", W / 2, y, W - pad * 2);
        y += 66;
      } else {
        // Top Ornamental Crest
        if (!headerOnDarkBand) {
          ctx.strokeStyle = tpl.accent;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(W / 2 - 70, y + 6);
          ctx.lineTo(W / 2 - 14, y + 6);
          ctx.moveTo(W / 2 + 14, y + 6);
          ctx.lineTo(W / 2 + 70, y + 6);
          ctx.stroke();
          drawDiamond(W / 2, y + 6, 4.5, tpl.primary);
          y += 20;
        }

        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = headerOnDarkBand ? "#ffffff" : tpl.primary;
        ctx.font = "bold 36px Georgia, serif";
        ctx.fillText(restaurantName || "RESTAURANT MENU", W / 2, y, W - pad * 2);
        y += 44;

        // Spaced editorial tagline
        const spacedTagline = tagline.toUpperCase().split("").join(" ");
        ctx.fillStyle = headerOnDarkBand ? "rgba(255,255,255,0.9)" : tpl.accent;
        ctx.font = "bold 11.5px system-ui, sans-serif";
        ctx.fillText(spacedTagline, W / 2, y, W - pad * 2);
        y += headerOnDarkBand ? 72 : 30;

        if (!headerOnDarkBand) {
          ctx.strokeStyle = tpl.accent;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(W / 2 - 120, y);
          ctx.lineTo(W / 2 + 120, y);
          ctx.stroke();
          y += 20;
        }
      }

      // Optional Customizable Discount / Special Offer Banner
      if (showOfferBanner && (offerBadge.trim() || offerText.trim())) {
        const bannerW = tpl.layout === "photo-showcase" ? 370 : W - pad * 2;
        const bannerH = tpl.layout === "photo-showcase" ? 50 : 42;
        const bannerColor = offerBgOverride || tpl.primary;
        ctx.save();
        ctx.fillStyle = tpl.isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.035)";
        ctx.fillRect(pad, y, bannerW, bannerH);
        ctx.strokeStyle = bannerColor;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(pad, y, bannerW, bannerH);

        // Left pill badge
        const badgeStr = (offerBadge || "OFFER").toUpperCase();
        ctx.font = "bold 10px monospace";
        const maxBadgeW = tpl.layout === "photo-showcase" ? 130 : 210;
        const badgeW = Math.min(ctx.measureText(badgeStr).width + 18, maxBadgeW);
        ctx.fillStyle = bannerColor;
        ctx.fillRect(pad + 6, y + 6, badgeW, bannerH - 12);
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(badgeStr, pad + 6 + badgeW / 2, y + bannerH / 2 + 0.5, badgeW - 10);

        // Offer description text
        ctx.textAlign = "left";
        ctx.fillStyle = tpl.text;
        ctx.font = "600 11.5px system-ui, sans-serif";
        ctx.fillText(offerText, pad + badgeW + 14, y + bannerH / 2 + 0.5, bannerW - badgeW - 24);
        ctx.restore();
        y += bannerH + 18;
      } else {
        y += 8;
      }

      const drawSectionBlock = (sec: MenuSection, bx: number, by: number, bw: number): number => {
        let cy = by;
        if (tpl.layout === "brush-bistro") {
          // Coral brush-stroke section pill
          const pillW = Math.min(bw, 220);
          const pillX = bx + (bw - pillW) / 2;
          ctx.fillStyle = tpl.primary;
          ctx.fillRect(pillX, cy, pillW, 28);
          ctx.fillStyle = tpl.accent;
          ctx.textAlign = "center";
          ctx.font = "900 14px system-ui, sans-serif";
          ctx.fillText(sec.title.toUpperCase(), bx + bw / 2, cy + 7, pillW - 14);
          cy += 40;
        } else {
          ctx.textAlign = "left";
          ctx.fillStyle = tpl.primary;
          ctx.font = "bold 16px Georgia, serif";
          ctx.fillText(sec.title.toUpperCase(), bx, cy, bw);
          cy += 22;

          ctx.strokeStyle = tpl.accent;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(bx, cy);
          ctx.lineTo(bx + bw, cy);
          ctx.stroke();
          cy += 14;
        }

        for (const item of sec.items) {
          if (cy > H - 135) break;

          // Compute right-hand price block width first so text & badges never collide
          const priceStr = `${currency}${item.price}`;
          ctx.font = "bold 14.5px Georgia, serif";
          const priceW = ctx.measureText(priceStr).width;
          let totalPriceBlockW = priceW;
          let oldStr = "";
          let oldW = 0;
          if (item.oldPrice && item.oldPrice.trim()) {
            oldStr = `${currency}${item.oldPrice.trim()}`;
            ctx.font = "500 11.5px Georgia, serif";
            oldW = ctx.measureText(oldStr).width;
            totalPriceBlockW += oldW + 10;
          }

          // Compute tag & offer badge widths
          let tagW = 0;
          const tagText = item.tag?.trim().toUpperCase() || "";
          if (tagText) {
            ctx.font = "bold 9.5px monospace";
            tagW = ctx.measureText(tagText).width + 10;
          }
          let offerW = 0;
          const offText = item.offer?.trim().toUpperCase() || "";
          if (offText) {
            ctx.font = "bold 9px monospace";
            offerW = ctx.measureText(offText).width + 10;
          }

          const badgesSpace = (tagW ? tagW + 6 : 0) + (offerW ? offerW + 6 : 0);
          const maxNameW = Math.max(80, bw - totalPriceBlockW - badgesSpace - 18);

          ctx.textAlign = "left";
          ctx.fillStyle = tpl.text;
          ctx.font = "bold 14px system-ui, sans-serif";
          const nameWidth = ctx.measureText(item.name).width;
          const clampedNameW = Math.min(nameWidth, maxNameW);
          ctx.fillText(item.name, bx, cy, maxNameW);

          // Styled dietary & offer badge pills
          let afterNameX = bx + clampedNameW + 8;
          if (tagText && afterNameX + tagW < bx + bw - totalPriceBlockW - 6) {
            ctx.font = "bold 9.5px monospace";
            ctx.fillStyle = tpl.isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.06)";
            ctx.fillRect(afterNameX, cy + 2, tagW, 15);
            ctx.strokeStyle = tpl.accent;
            ctx.lineWidth = 1;
            ctx.strokeRect(afterNameX, cy + 2, tagW, 15);
            ctx.fillStyle = tpl.primary;
            ctx.textAlign = "center";
            ctx.fillText(tagText, afterNameX + tagW / 2, cy + 4.5);
            afterNameX += tagW + 6;
          }
          if (offText && afterNameX + offerW < bx + bw - totalPriceBlockW - 6) {
            ctx.font = "bold 9px monospace";
            ctx.fillStyle = offerBgOverride || tpl.primary;
            ctx.fillRect(afterNameX, cy + 2, offerW, 15);
            ctx.fillStyle = "#ffffff";
            ctx.textAlign = "center";
            ctx.fillText(offText, afterNameX + offerW / 2, cy + 4.5);
            afterNameX += offerW + 6;
          }

          // Price (and optional strikethrough oldPrice) on right
          ctx.textAlign = "right";
          ctx.fillStyle = tpl.primary;
          ctx.font = "bold 14.5px Georgia, serif";
          ctx.fillText(priceStr, bx + bw, cy);

          if (oldStr) {
            const oldRight = bx + bw - priceW - 8;
            ctx.font = "500 11.5px Georgia, serif";
            ctx.fillStyle = tpl.muted;
            ctx.fillText(oldStr, oldRight, cy + 2);
            ctx.strokeStyle = tpl.muted;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(oldRight - oldW - 2, cy + 9);
            ctx.lineTo(oldRight + 2, cy + 9);
            ctx.stroke();
          }

          // Dotted leader line between dish name and price
          const dotStart = afterNameX + 4;
          const dotEnd = bx + bw - totalPriceBlockW - 10;
          if (dotEnd - dotStart > 16) {
            ctx.save();
            ctx.setLineDash([2, 5]);
            ctx.strokeStyle = tpl.muted;
            ctx.globalAlpha = 0.45;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(dotStart, cy + 12);
            ctx.lineTo(dotEnd, cy + 12);
            ctx.stroke();
            ctx.restore();
          }

          cy += 21;

          if (item.desc.trim()) {
            ctx.textAlign = "left";
            ctx.fillStyle = tpl.muted;
            ctx.font = "italic 12px Georgia, serif";
            for (const line of wrapText(ctx, item.desc, bw - 16)) {
              ctx.fillText(line, bx, cy);
              cy += 16;
            }
          }
          cy += 13;
        }
        return cy + 12;
      };

      if (tpl.layout === "photo-showcase") {
        // Left menu list + Right 3 circular food photo frames
        const leftW = 370;
        let ly = y + 10;
        for (const sec of sections) {
          if (ly > H - 150) break;
          ly = drawSectionBlock(sec, pad, ly, leftW);
        }

        // Draw 3 circular photo showcases on right
        const cx = W - 185;
        const positions = [215, 505, 795];
        const radius = 104;
        positions.forEach((py, idx) => {
          ctx.save();
          // Outer concentric white rings
          ctx.strokeStyle = "rgba(255,255,255,0.85)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, py, radius + 12, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "rgba(255,255,255,0.35)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, py, radius + 20, 0, Math.PI * 2);
          ctx.stroke();

          // Photo clip
          ctx.beginPath();
          ctx.arc(cx, py, radius, 0, Math.PI * 2);
          ctx.clip();

          const img = foodImgs[idx];
          if (img) {
            const ratio = Math.max((radius * 2) / img.width, (radius * 2) / img.height);
            const dw = img.width * ratio;
            const dh = img.height * ratio;
            ctx.drawImage(img, cx - dw / 2, py - dh / 2, dw, dh);
          } else {
            ctx.fillStyle = "#1f2229";
            ctx.fillRect(cx - radius, py - radius, radius * 2, radius * 2);
            ctx.fillStyle = "rgba(255,255,255,0.45)";
            ctx.font = "bold 13px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(`FOOD PHOTO ${idx + 1}`, cx, py);
          }
          ctx.restore();

          // Floating orange price / offer pill
          const badge = foodBadges[idx] || "$9.99";
          ctx.save();
          const bx = cx + 40;
          const by = py + 58;
          ctx.fillStyle = tpl.primary;
          ctx.beginPath();
          ctx.roundRect(bx, by, 102, 46, 23);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.font = "900 15px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(badge, bx + 51, by + 24, 90);
          ctx.restore();
        });
      } else if ((tpl.layout === "two-column-grid" || tpl.layout === "brush-bistro") && sections.length >= 2) {
        const colW = (W - pad * 2 - 40) / 2;
        let leftY = y;
        let rightY = y;
        sections.forEach((sec, idx) => {
          if (idx % 2 === 0) {
            leftY = drawSectionBlock(sec, pad, leftY, colW);
          } else {
            rightY = drawSectionBlock(sec, pad + colW + 40, rightY, colW);
          }
        });
        // Subtle vertical column rule
        const maxColY = Math.min(Math.max(leftY, rightY) - 12, H - 130);
        ctx.save();
        ctx.strokeStyle = tpl.accent;
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(W / 2, y);
        ctx.lineTo(W / 2, maxColY);
        ctx.stroke();
        ctx.restore();
      } else {
        for (const sec of sections) {
          if (y > H - 150) break;
          y = drawSectionBlock(sec, pad, y, W - pad * 2);
        }
      }

      // Footer + optional framed QR Code
      const footY = H - 114;
      ctx.save();
      ctx.strokeStyle = tpl.accent;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad, footY - 12);
      ctx.lineTo(W - pad, footY - 12);
      ctx.stroke();
      ctx.restore();

      if (showQr && qrUrl.trim()) {
        try {
          const QRCode = await import("qrcode");
          const qrData = await QRCode.toDataURL(qrUrl.trim(), {
            width: 140,
            margin: 1,
            color: { dark: "#0f172a", light: "#ffffff" },
          });
          const qrImg = await loadImage(qrData);
          const qSize = 56;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(W - pad - qSize - 4, footY - 2, qSize + 8, qSize + 8);
          ctx.strokeStyle = tpl.accent;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(W - pad - qSize - 4, footY - 2, qSize + 8, qSize + 8);
          ctx.drawImage(qrImg, W - pad - qSize, footY + 2, qSize, qSize);

          ctx.textAlign = "right";
          ctx.fillStyle = tpl.muted;
          ctx.font = "bold 9px monospace";
          ctx.fillText("SCAN FOR MENU", W - pad - qSize - 12, footY + 24);
        } catch {
          // ignore
        }
      }

      ctx.textAlign = showQr ? "left" : "center";
      ctx.fillStyle = tpl.muted;
      ctx.font = "600 11.5px system-ui, sans-serif";
      ctx.fillText(
        footerInfo,
        showQr ? pad : W / 2,
        footY + 22,
        showQr ? W - pad * 2 - 165 : W - pad * 2
      );

      ctx.restore();
    },
    [activeTemplate, restaurantName, tagline, currency, footerInfo, qrUrl, showQr, showOfferBanner, offerBadge, offerText, offerBgOverride, foodImgs, foodBadges, sections]
  );

  useEffect(() => {
    if (canvasRef.current) void drawMenu(canvasRef.current, 1);
  }, [drawMenu]);

  const handleExportPdf = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const { jsPDF } = await import("jspdf");
      const off = document.createElement("canvas");
      await drawMenu(off, quality);
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.addImage(off.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
      doc.save(`restaurant-menu-${quality}x.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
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
      await drawMenu(off, quality);
      const mime =
        imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
      off.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `restaurant-menu-${quality}x.${imageFormat === "jpeg" ? "jpg" : imageFormat}`;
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
              Active Menu Design ·{" "}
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
            onClick={handleResetMenu}
            className="px-3 py-2 rounded-lg border border-border-base text-xs font-semibold text-text-secondary hover:text-danger cursor-pointer"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="btn-primary px-4 py-2 text-xs shrink-0"
          >
            Choose Template ({MENU_TEMPLATES.length} Designs)
          </button>
        </div>
      </div>

      {/* Portal Modal for 42 Templates */}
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
              aria-label="Choose Restaurant Menu Template"
              className="w-full max-w-5xl max-h-[85dvh] flex flex-col rounded-2xl bg-bg-surface border-2 border-border-strong shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 sm:px-6 py-3.5 border-b border-border-base bg-bg-warm flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-text-primary truncate">
                    Restaurant Menu Templates ({MENU_TEMPLATES.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary truncate">
                    Fine Dining, Cafe &amp; Bakery, Pizza &amp; Burger, Asian &amp; Indian, Bar &amp; Healthy menus.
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
                  placeholder="Search menu styles (e.g. Cafe, Pizza, Nepali, Fine Dining, Chalkboard, Sushi)..."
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
                        <MenuMiniPreview tpl={tpl} />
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
        <div className="lg:col-span-6 space-y-4 lg:max-h-[760px] lg:overflow-y-auto lg:pr-1.5">
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              Restaurant Header &amp; Footer
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-text-secondary mb-1">Restaurant / Cafe Name</label>
                <input type="text" value={restaurantName} onChange={(e) => setRestaurantName(e.target.value)} className="input h-9 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Tagline / Cuisine</label>
                <input type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} className="input h-9 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Currency Symbol</label>
                <input type="text" value={currency} onChange={(e) => setCurrency(e.target.value)} className="input h-9 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-text-secondary mb-1">Address / Hours / Phone</label>
                <input type="text" value={footerInfo} onChange={(e) => setFooterInfo(e.target.value)} className="input h-9 text-sm" />
              </div>
              <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary cursor-pointer">
                  <input type="checkbox" checked={showQr} onChange={(e) => setShowQr(e.target.checked)} className="accent-[var(--accent)]" />
                  Include Digital Menu QR
                </label>
                {showQr && (
                  <input
                    type="text"
                    value={qrUrl}
                    onChange={(e) => setQrUrl(e.target.value)}
                    placeholder="https://your-menu-link.com"
                    className="input h-8 text-xs flex-1 min-w-[180px]"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Discount & Special Offer Settings */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                Discount &amp; Offer Banner
              </h4>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-primary cursor-pointer">
                <input
                  type="checkbox"
                  checked={showOfferBanner}
                  onChange={(e) => setShowOfferBanner(e.target.checked)}
                  className="accent-[var(--accent)]"
                />
                Show Banner
              </label>
            </div>
            {showOfferBanner && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">Offer Badge</label>
                  <input
                    type="text"
                    value={offerBadge}
                    onChange={(e) => setOfferBadge(e.target.value)}
                    placeholder="20% OFF"
                    className="input h-8 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">Badge Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={offerBgOverride || activeTemplate.primary}
                      onChange={(e) => setOfferBgOverride(e.target.value)}
                      className="h-8 w-11 rounded border border-border-strong bg-bg-input p-0.5 cursor-pointer"
                    />
                    {offerBgOverride && (
                      <button
                        type="button"
                        onClick={() => setOfferBgOverride("")}
                        className="text-xs font-semibold text-accent hover:underline cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-text-secondary mb-1">Offer Details</label>
                  <input
                    type="text"
                    value={offerText}
                    onChange={(e) => setOfferText(e.target.value)}
                    placeholder="Happy Hour 4–7 PM on all starters & drinks"
                    className="input h-8 text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Featured Food Photos (for Photo Showcase templates) */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              Featured Food Photos (3 Circular Slots)
            </h4>
            <p className="text-[11.5px] text-text-tertiary">
              Upload up to 3 dish photos for the <strong>Dark Photo Showcase</strong> template with custom price/offer badges.
            </p>
            <div className="space-y-2">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="flex flex-wrap items-center gap-2 p-2 rounded-lg bg-bg-warm/60 border border-border-base">
                  <span className="text-xs font-bold text-text-primary w-14 shrink-0">Slot {idx + 1}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const r = new FileReader();
                      r.onload = () => {
                        if (typeof r.result === "string") {
                          setFoodPhotos((prev) => {
                            const next: [string | null, string | null, string | null] = [...prev] as [string | null, string | null, string | null];
                            next[idx] = r.result as string;
                            return next;
                          });
                        }
                      };
                      r.readAsDataURL(f);
                    }}
                    className="flex-1 min-w-[140px] text-[11px] text-text-secondary file:mr-2 file:py-1 file:px-2.5 file:rounded file:border file:border-border-strong file:text-[11px] file:font-semibold file:bg-bg-surface cursor-pointer"
                  />
                  <input
                    type="text"
                    value={foodBadges[idx]}
                    onChange={(e) => {
                      setFoodBadges((prev) => {
                        const next: [string, string, string] = [...prev] as [string, string, string];
                        next[idx] = e.target.value;
                        return next;
                      });
                    }}
                    className="input h-7 text-xs w-24"
                    placeholder="$7.49 OFF"
                  />
                  {foodPhotos[idx] && (
                    <button
                      type="button"
                      onClick={() => {
                        setFoodPhotos((prev) => {
                          const next: [string | null, string | null, string | null] = [...prev] as [string | null, string | null, string | null];
                          next[idx] = null;
                          return next;
                        });
                      }}
                      className="text-xs font-bold text-danger cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Menu Sections & Items */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                Menu Sections &amp; Dishes
              </h4>
              <button
                type="button"
                onClick={() =>
                  setSections([
                    ...sections,
                    { title: "New Category", items: [{ name: "Special Dish", price: "12.00", desc: "Freshly prepared daily" }] },
                  ])
                }
                className="text-xs font-bold text-accent hover:underline cursor-pointer"
              >
                + Add Section
              </button>
            </div>

            {sections.map((sec, sIdx) => (
              <div key={sIdx} className="p-3 rounded-lg bg-bg-warm/60 border border-border-base space-y-2.5">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={sec.title}
                    onChange={(e) => {
                      const next = [...sections];
                      next[sIdx].title = e.target.value;
                      setSections(next);
                    }}
                    className="input h-8 text-xs font-bold flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = [...sections];
                      next[sIdx].items.push({ name: "New Dish", price: "10.00", desc: "Description" });
                      setSections(next);
                    }}
                    className="text-xs font-bold text-accent hover:underline cursor-pointer shrink-0"
                  >
                    + Dish
                  </button>
                  <button
                    type="button"
                    onClick={() => setSections(sections.filter((_, i) => i !== sIdx))}
                    className="text-xs text-danger font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                {sec.items.map((item, iIdx) => (
                  <div key={iIdx} className="p-2 rounded bg-bg-surface border border-border-base space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => {
                          const next = [...sections];
                          next[sIdx].items[iIdx].name = e.target.value;
                          setSections(next);
                        }}
                        className="input h-7 text-xs font-semibold flex-1"
                        placeholder="Dish Name"
                      />
                      <input
                        type="text"
                        value={item.price}
                        onChange={(e) => {
                          const next = [...sections];
                          next[sIdx].items[iIdx].price = e.target.value;
                          setSections(next);
                        }}
                        className="input h-7 text-xs w-20"
                        placeholder="Price"
                      />
                      <input
                        type="text"
                        value={item.tag ?? ""}
                        onChange={(e) => {
                          const next = [...sections];
                          next[sIdx].items[iIdx].tag = e.target.value;
                          setSections(next);
                        }}
                        className="input h-7 text-xs w-14"
                        placeholder="V/GF"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...sections];
                          next[sIdx].items = next[sIdx].items.filter((_, i) => i !== iIdx);
                          setSections(next);
                        }}
                        className="text-xs text-danger font-bold px-1 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <input
                        type="text"
                        value={item.desc}
                        onChange={(e) => {
                          const next = [...sections];
                          next[sIdx].items[iIdx].desc = e.target.value;
                          setSections(next);
                        }}
                        className="input h-7 text-[11.5px] flex-1 min-w-[140px]"
                        placeholder="Short description..."
                      />
                      <input
                        type="text"
                        value={item.oldPrice ?? ""}
                        onChange={(e) => {
                          const next = [...sections];
                          next[sIdx].items[iIdx].oldPrice = e.target.value;
                          setSections(next);
                        }}
                        className="input h-7 text-[11px] w-20"
                        placeholder="Old Price"
                      />
                      <input
                        type="text"
                        value={item.offer ?? ""}
                        onChange={(e) => {
                          const next = [...sections];
                          next[sIdx].items[iIdx].offer = e.target.value;
                          setSections(next);
                        }}
                        className="input h-7 text-[11px] w-20"
                        placeholder="20% OFF"
                      />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Right Preview & Export */}
        <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-20">
          <div className="p-4 rounded-xl bg-bg-warm border border-border-base flex flex-col items-center">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-text-tertiary mb-2">
              Live A4 Menu Preview ({quality}×)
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
              <button type="button" disabled={exporting} onClick={() => void handleExportPdf()} className="btn-primary w-full py-2.5 text-xs">
                {exporting ? "Generating..." : `Download Menu PDF (${quality}×)`}
              </button>
              <button type="button" disabled={exporting} onClick={() => void handleExportImage()} className="btn-secondary w-full py-2.5 text-xs">
                Download {imageFormat === "jpeg" ? "JPG" : imageFormat.toUpperCase()} ({quality}×)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
