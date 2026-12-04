"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

export type ProDocKind =
  | "work-order"
  | "sales-order"
  | "debit-note"
  | "delivery-note"
  | "proforma-invoice"
  | "purchase-order"
  | "packing-slip";

type DocLayout =
  | "corporate-band"
  | "left-stripe"
  | "double-frame"
  | "split-banner"
  | "executive-gold"
  | "minimal-swiss";

type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;

interface DocLineItem {
  description: string;
  col2: string; // Type / SKU / Ordered Qty
  qty: number;  // Qty or Delivered Qty
  rate: number; // Rate (or unused for delivery-note)
  note: string; // Condition / Remarks for delivery-note
}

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

interface KindConfig {
  defaultHeading: string;
  prefix: string;
  fromLabel: string;
  toLabel: string;
  date1Label: string;
  date2Label: string;
  meta1Label: string;
  meta1Default: string;
  meta2Label: string;
  meta2Default: string;
  meta3Label: string;
  meta3Default: string;
  col2Label: string;
  qtyLabel: string;
  rateLabel: string;
  totalLabel: string;
  hidePrices?: boolean;
  defaultIssuer: string;
  defaultIssuerInfo: string;
  defaultParty: string;
  defaultPartyInfo: string;
  defaultItems: DocLineItem[];
  defaultNotes: string;
  sig1Role: string;
  sig2Role: string;
  categories: string[];
  templateNames: string[];
}

const KIND_CONFIG: Record<ProDocKind, KindConfig> = {
  "work-order": {
    defaultHeading: "WORK ORDER",
    prefix: "WO",
    fromLabel: "SERVICE PROVIDER / CONTRACTOR",
    toLabel: "CLIENT / SITE LOCATION",
    date1Label: "Order Date",
    date2Label: "Scheduled Date",
    meta1Label: "Technician",
    meta1Default: "Marcus Vance (Lead Tech)",
    meta2Label: "Priority",
    meta2Default: "High • Same-Day",
    meta3Label: "Asset / Job ID",
    meta3Default: "HVAC-UNIT-04B",
    col2Label: "TYPE",
    qtyLabel: "QTY/HRS",
    rateLabel: "RATE",
    totalLabel: "ESTIMATED TOTAL",
    defaultIssuer: "Acme Field & Technical Services",
    defaultIssuerInfo: "450 Industrial Pkwy, Austin, TX • dispatch@acmefield.com",
    defaultParty: "Northstar Commercial Plaza",
    defaultPartyInfo: "Building B, Floor 3 • Contact: Jordan Blake",
    defaultItems: [
      { description: "HVAC Compressor Diagnostic & Pressure Test", col2: "Labor", qty: 2, rate: 95, note: "" },
      { description: "Replacement Condenser Fan Motor (OEM)", col2: "Parts", qty: 1, rate: 240, note: "" },
      { description: "Refrigerant Top-Up & System Calibration", col2: "Service", qty: 1, rate: 110, note: "" },
    ],
    defaultNotes: "All parts carry a 90-day warranty. Work completed subject to client walkthrough sign-off.",
    sig1Role: "Technician Signature",
    sig2Role: "Client Acceptance",
    categories: ["Maintenance & HVAC", "IT & Field Tech", "Auto & Fleet", "Construction", "Facility Ops", "Minimalist & Clean"],
    templateNames: [
      "HVAC Service Navy", "Mechanical Royal", "Facility Emerald", "Site Slate",
      "IT Field Electric", "Network Indigo", "Cloud Ops Violet", "Tech Support Cyan",
      "Auto Repair Amber", "Fleet Rust", "Garage Green", "Workshop Cobalt",
      "Build Site Coral", "Contractor Magenta", "Plumbing Teal", "Trade Warm",
      "Exec Navy Gold", "Commercial Ivory", "Industrial Burgundy", "Audit Charcoal",
      "Swiss Clean", "Monochrome Ink", "Nordic Ice", "Botanical Sage",
    ],
  },
  "sales-order": {
    defaultHeading: "SALES ORDER",
    prefix: "SO",
    fromLabel: "SELLER / SUPPLIER",
    toLabel: "CUSTOMER / SHIP TO",
    date1Label: "Order Date",
    date2Label: "Delivery Date",
    meta1Label: "Customer PO #",
    meta1Default: "PO-2026-7731",
    meta2Label: "Shipping Method",
    meta2Default: "Express Freight",
    meta3Label: "Payment Terms",
    meta3Default: "Net 15 Days",
    col2Label: "SKU",
    qtyLabel: "QTY",
    rateLabel: "UNIT PRICE",
    totalLabel: "ORDER TOTAL",
    defaultIssuer: "Acme Wholesale & Distribution",
    defaultIssuerInfo: "742 Logistics Way, Chicago, IL • orders@acmewholesale.com",
    defaultParty: "Northstar Retail Group",
    defaultPartyInfo: "1200 Market St, San Francisco, CA • Jordan Blake",
    defaultItems: [
      { description: "Ergonomic Aluminum Laptop Stand", col2: "SKU-104", qty: 15, rate: 48, note: "" },
      { description: "USB-C 8-in-1 Docking Station", col2: "SKU-209", qty: 10, rate: 75, note: "" },
      { description: "Mechanical Wireless Keyboard (Pro)", col2: "SKU-312", qty: 8, rate: 110, note: "" },
    ],
    defaultNotes: "Goods will be dispatched on or before the requested delivery date. Inspect packages upon arrival.",
    sig1Role: "Sales Representative",
    sig2Role: "Customer Approval",
    categories: ["B2B Wholesale", "E-Commerce", "Manufacturing", "Tech & Hardware", "Retail Supply", "Minimalist & Clean"],
    templateNames: [
      "Wholesale Navy", "Enterprise Royal", "Supply Emerald", "Trade Slate",
      "E-Com Electric", "SaaS Indigo", "Digital Violet", "Cloud Cyan",
      "Factory Amber", "Heavy Rust", "Plant Green", "Industrial Cobalt",
      "Hardware Coral", "Tech Magenta", "Distribution Teal", "Studio Warm",
      "Exec Navy Gold", "Boardroom Ivory", "Corporate Burgundy", "Audit Charcoal",
      "Swiss Clean", "Monochrome Ink", "Nordic Ice", "Botanical Sage",
    ],
  },
  "debit-note": {
    defaultHeading: "DEBIT NOTE",
    prefix: "DN",
    fromLabel: "ISSUED BY (BUYER / CREDITOR)",
    toLabel: "ISSUED TO (VENDOR / DEBTOR)",
    date1Label: "Debit Date",
    date2Label: "Orig. Bill Date",
    meta1Label: "Orig. Invoice #",
    meta1Default: "BILL-2026-4410",
    meta2Label: "Reason for Debit",
    meta2Default: "Shortage / Damaged Goods",
    meta3Label: "Settlement",
    meta3Default: "Deduct from Next Bill",
    col2Label: "REF / SKU",
    qtyLabel: "QTY",
    rateLabel: "RATE",
    totalLabel: "TOTAL DEBIT",
    defaultIssuer: "Acme Studio & Retail LLC",
    defaultIssuerInfo: "450 Market Street, San Francisco, CA • accounts@acmestudio.com",
    defaultParty: "Apex Packaging Suppliers",
    defaultPartyInfo: "890 Supply Blvd, Newark, NJ • billing@apexpack.com",
    defaultItems: [
      { description: "Damaged Corrugated Shipping Boxes (Batch #42)", col2: "BOX-L", qty: 50, rate: 3.5, note: "" },
      { description: "Short-Delivered Protective Foam Rolls", col2: "FOAM-2", qty: 4, rate: 28, note: "" },
    ],
    defaultNotes: "Please adjust your accounts receivable accordingly and issue a corresponding credit note.",
    sig1Role: "Accounts Payable",
    sig2Role: "Authorized Signatory",
    categories: ["Accounting & Tax", "Vendor & Supply", "Freight & Customs", "B2B Adjustments", "Executive & Legal", "Minimalist & Clean"],
    templateNames: [
      "Accounting Navy", "Treasury Royal", "Audit Emerald", "Ledger Slate",
      "Supplier Electric", "Vendor Indigo", "Trade Violet", "Ops Cyan",
      "Freight Amber", "Customs Rust", "Cargo Green", "Import Cobalt",
      "B2B Coral", "Claim Magenta", "Settlement Teal", "Office Warm",
      "Exec Navy Gold", "Ivory Bronze", "Legal Burgundy", "Compliance Charcoal",
      "Swiss Clean", "Monochrome Ink", "Nordic Ice", "Botanical Sage",
    ],
  },
  "delivery-note": {
    defaultHeading: "DELIVERY NOTE",
    prefix: "DEL",
    fromLabel: "DISPATCHED BY (SENDER)",
    toLabel: "DELIVERED TO (RECIPIENT)",
    date1Label: "Dispatch Date",
    date2Label: "Delivery Date",
    meta1Label: "Order / PO #",
    meta1Default: "ORD-2026-8841",
    meta2Label: "Carrier / Driver",
    meta2Default: "FastTrack Express • Van #14",
    meta3Label: "Total Packages",
    meta3Default: "6 Cartons (42 kg)",
    col2Label: "ORDERED",
    qtyLabel: "DELIVERED",
    rateLabel: "CONDITION",
    totalLabel: "TOTAL UNITS",
    hidePrices: true,
    defaultIssuer: "Acme Fulfillment & Logistics",
    defaultIssuerInfo: "742 Evergreen Way, Austin, TX • dispatch@acmefield.com",
    defaultParty: "Northstar Retail Store #4",
    defaultPartyInfo: "1200 Market St, San Francisco, CA • Receiving Dock B",
    defaultItems: [
      { description: "Wireless Ergonomic Mouse (Black)", col2: "20 pcs", qty: 20, rate: 0, note: "Intact ✓" },
      { description: "USB-C Multiport Hub (Silver)", col2: "12 pcs", qty: 12, rate: 0, note: "Intact ✓" },
      { description: "27-inch 4K IPS Monitor", col2: "4 pcs", qty: 4, rate: 0, note: "Sealed ✓" },
    ],
    defaultNotes: "Received in good order and condition. Report any discrepancies within 24 hours of delivery.",
    sig1Role: "Dispatched By (Driver)",
    sig2Role: "Received By (Recipient)",
    categories: ["Courier & Logistics", "Warehouse & Freight", "Retail Dispatch", "Construction & Site", "Cold Chain & Food", "Minimalist & Clean"],
    templateNames: [
      "Courier Navy", "Express Royal", "Fleet Emerald", "Dispatch Slate",
      "Warehouse Electric", "Freight Indigo", "Dock Violet", "Logistics Cyan",
      "Retail Amber", "Store Rust", "Parcel Green", "Supply Cobalt",
      "Site Coral", "Material Magenta", "Delivery Teal", "Cargo Warm",
      "Exec Navy Gold", "Priority Ivory", "Sealed Burgundy", "Manifest Charcoal",
      "Swiss Clean", "Monochrome Ink", "Nordic Ice", "Botanical Sage",
    ],
  },
  "proforma-invoice": {
    defaultHeading: "PROFORMA INVOICE",
    prefix: "PI",
    fromLabel: "EXPORTER / SELLER",
    toLabel: "CONSIGNEE / BUYER",
    date1Label: "Issue Date",
    date2Label: "Valid Until",
    meta1Label: "Incoterms",
    meta1Default: "CIF • Port of Los Angeles",
    meta2Label: "Country of Origin",
    meta2Default: "United States",
    meta3Label: "Payment Terms",
    meta3Default: "T/T 30% Advance, 70% B/L",
    col2Label: "HS / SKU",
    qtyLabel: "QTY",
    rateLabel: "UNIT PRICE",
    totalLabel: "PROFORMA TOTAL",
    defaultIssuer: "Acme Global Exports LLC",
    defaultIssuerInfo: "450 Harbor Blvd, Long Beach, CA • exports@acmeglobal.com",
    defaultParty: "Nordic Trade Imports AB",
    defaultPartyInfo: "Kungsgatan 44, Stockholm, Sweden • import@nordictrade.se",
    defaultItems: [
      { description: "Industrial IoT Sensor Array (Model X4)", col2: "8543.70", qty: 50, rate: 120, note: "" },
      { description: "Weatherproof Aluminum Enclosures", col2: "7616.99", qty: 50, rate: 28, note: "" },
      { description: "Export Crating & Ocean Freight Insurance", col2: "FREIGHT", qty: 1, rate: 480, note: "" },
    ],
    defaultNotes: "This is a preliminary proforma invoice for customs clearance and quote confirmation. Not a final tax demand.",
    sig1Role: "Authorized Exporter",
    sig2Role: "Buyer Confirmation",
    categories: ["International Trade", "Customs & Freight", "Wholesale Export", "Manufacturing", "Executive", "Minimalist & Clean"],
    templateNames: [
      "Export Navy", "Customs Royal", "Global Emerald", "Trade Slate",
      "Tech Export Electric", "Logistics Indigo", "Air Freight Violet", "Maritime Cyan",
      "Cargo Amber", "Port Rust", "Eco Export Green", "Carrier Cobalt",
      "Retail Coral", "Global Magenta", "Supply Teal", "Warm Trade",
      "Exec Navy Gold", "Chamber Ivory", "Consular Burgundy", "Manifest Charcoal",
      "Swiss Clean", "Monochrome Ink", "Nordic Ice", "Botanical Sage",
    ],
  },
  "purchase-order": {
    defaultHeading: "PURCHASE ORDER",
    prefix: "PO",
    fromLabel: "BUYER / COMPANY",
    toLabel: "VENDOR / SUPPLIER",
    date1Label: "PO Date",
    date2Label: "Required By",
    meta1Label: "Requisitioner",
    meta1Default: "Elena Vance (Procurement)",
    meta2Label: "Ship Via",
    meta2Default: "FedEx Freight Priority",
    meta3Label: "Payment Terms",
    meta3Default: "Net 30 Days",
    col2Label: "PART / SKU",
    qtyLabel: "QTY",
    rateLabel: "UNIT COST",
    totalLabel: "PO TOTAL",
    defaultIssuer: "Acme Technologies Pvt. Ltd.",
    defaultIssuerInfo: "450 Market Street, San Francisco, CA • procurement@acmetech.com",
    defaultParty: "Apex Hardware & Components Inc.",
    defaultPartyInfo: "890 Industrial Way, Newark, NJ • orders@apexhw.com",
    defaultItems: [
      { description: "27-inch 4K IPS Developer Monitors", col2: "MON-4K27", qty: 12, rate: 340, note: "" },
      { description: "Thunderbolt 4 Pro Docking Stations", col2: "DOCK-TB4", qty: 12, rate: 165, note: "" },
      { description: "Cat6A Shielded Patch Cables (10-Pack)", col2: "CAB-6A10", qty: 10, rate: 28, note: "" },
    ],
    defaultNotes: "Please reference the PO # on all invoices, packing slips, and shipping labels.",
    sig1Role: "Procurement Officer",
    sig2Role: "Finance Approval",
    categories: ["Corporate Procurement", "Manufacturing", "Tech & IT", "Retail Inventory", "Construction", "Minimalist & Clean"],
    templateNames: [
      "Procurement Navy", "Enterprise Royal", "Supply Emerald", "Vendor Slate",
      "IT Order Electric", "SaaS Indigo", "Hardware Violet", "Cloud Cyan",
      "Factory Amber", "Materials Rust", "Plant Green", "Trade Cobalt",
      "Retail Coral", "Merch Magenta", "Inventory Teal", "Studio Warm",
      "Exec Navy Gold", "Boardroom Ivory", "Corporate Burgundy", "Audit Charcoal",
      "Swiss Clean", "Monochrome Ink", "Nordic Ice", "Botanical Sage",
    ],
  },
  "packing-slip": {
    defaultHeading: "PACKING SLIP",
    prefix: "PKG",
    fromLabel: "SHIPPER / WAREHOUSE",
    toLabel: "SHIP TO (RECIPIENT)",
    date1Label: "Ship Date",
    date2Label: "Est. Arrival",
    meta1Label: "Order / PO #",
    meta1Default: "ORD-2026-8841",
    meta2Label: "Carrier & Tracking",
    meta2Default: "UPS Ground • 1Z999AA101",
    meta3Label: "Packages & Weight",
    meta3Default: "3 Cartons • 18.5 kg",
    col2Label: "SKU / BIN",
    qtyLabel: "QTY SHIPPED",
    rateLabel: "STATUS",
    totalLabel: "TOTAL ITEMS",
    hidePrices: true,
    defaultIssuer: "Acme Fulfillment Center",
    defaultIssuerInfo: "742 Evergreen Logistics Way, Austin, TX • shipping@acmefield.com",
    defaultParty: "Jordan Blake — Northstar Studio",
    defaultPartyInfo: "1200 Market St, Suite 450, San Francisco, CA",
    defaultItems: [
      { description: "Wireless Ergonomic Mouse (Matte Black)", col2: "SKU-101", qty: 10, rate: 0, note: "Packed ✓" },
      { description: "Aluminum Laptop Riser Stand", col2: "SKU-204", qty: 5, rate: 0, note: "Packed ✓" },
      { description: "USB-C Braided Cable (2m)", col2: "SKU-309", qty: 20, rate: 0, note: "Packed ✓" },
    ],
    defaultNotes: "No prices shown. Inspect carton seals upon delivery and report shortages within 48 hours.",
    sig1Role: "Packed By",
    sig2Role: "Checked / Received By",
    categories: ["E-Commerce & D2C", "Warehouse & 3PL", "Wholesale Freight", "Retail Transfer", "Fragile & Special", "Minimalist & Clean"],
    templateNames: [
      "Fulfillment Navy", "3PL Royal", "Eco Pack Emerald", "Warehouse Slate",
      "D2C Electric", "Shopify Indigo", "Boutique Violet", "Dispatch Cyan",
      "Parcel Amber", "Freight Rust", "Box Green", "Carrier Cobalt",
      "Gift Coral", "Studio Magenta", "Express Teal", "Kraft Warm",
      "Exec Navy Gold", "VIP Ivory", "Sealed Burgundy", "Manifest Charcoal",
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
        <div className="space-y-1 border border-slate-200 rounded-xs p-1.5">
          <div className="flex justify-between">
            <span className="w-10 h-1 rounded-full bg-slate-400" />
            <span className="w-4 h-1 rounded-full bg-slate-600" />
          </div>
          <div className="flex justify-between">
            <span className="w-12 h-1 rounded-full bg-slate-300" />
            <span className="w-4 h-1 rounded-full bg-slate-500" />
          </div>
          <div className="flex justify-between">
            <span className="w-8 h-1 rounded-full bg-slate-300" />
            <span className="w-4 h-1 rounded-full bg-slate-500" />
          </div>
        </div>
      </div>

      <div
        className={`rounded-xs p-1.5 flex items-center justify-between ${tpl.layout === "left-stripe" ? "ml-2" : ""}`}
        style={{ backgroundColor: tpl.primary }}
      >
        <span className="w-8 h-1.5 rounded-full bg-white/80" />
        <span className="w-6 h-2 rounded-full" style={{ backgroundColor: tpl.accent }} />
      </div>
    </div>
  );
}

export function ProDocSuiteTool({
  kind,
  onProcessing,
  onError,
}: ToolUIProps & { kind: ProDocKind }) {
  const cfg = KIND_CONFIG[kind];
  const draftKey = `fileswow-pro-doc-${kind}-v1`;

  const templates = useMemo<DocTemplate[]>(() => {
    return PALETTES.map((pal, idx) => ({
      id: `${kind}-tpl-${idx + 1}`,
      name: cfg.templateNames[idx] || `Template ${idx + 1}`,
      category: cfg.categories[Math.floor(idx / 4)] || cfg.categories[0],
      ...pal,
    }));
  }, [kind, cfg]);

  const [templateId, setTemplateId] = useState<string>(templates[0].id);
  const [heading, setHeading] = useState(cfg.defaultHeading);
  const [issuerName, setIssuerName] = useState(cfg.defaultIssuer);
  const [issuerInfo, setIssuerInfo] = useState(cfg.defaultIssuerInfo);
  const [partyName, setPartyName] = useState(cfg.defaultParty);
  const [partyInfo, setPartyInfo] = useState(cfg.defaultPartyInfo);

  const [docNo, setDocNo] = useState(`${cfg.prefix}-2026-1042`);
  const [date1, setDate1] = useState(() => new Date().toISOString().slice(0, 10));
  const [date2, setDate2] = useState(() => new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const [meta1, setMeta1] = useState(cfg.meta1Default);
  const [meta2, setMeta2] = useState(cfg.meta2Default);
  const [meta3, setMeta3] = useState(cfg.meta3Default);
  const [currency, setCurrency] = useState("$");

  const [items, setItems] = useState<DocLineItem[]>(cfg.defaultItems);
  const [taxRate, setTaxRate] = useState<number>(8.5);
  const [discount, setDiscount] = useState<number>(0);

  const [sig1Name, setSig1Name] = useState("Elena Vance");
  const [sig2Name, setSig2Name] = useState("Jordan Blake");
  const [notes, setNotes] = useState(cfg.defaultNotes);
  const [showQr, setShowQr] = useState(true);
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [sigSrc, setSigSrc] = useState<string | null>(null);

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
    () => templates.find((t) => t.id === templateId) || templates[0],
    [templates, templateId]
  );

  const subtotal = useMemo(
    () => items.reduce((acc, it) => acc + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0),
    [items]
  );
  const totalUnits = useMemo(
    () => items.reduce((acc, it) => acc + (Number(it.qty) || 0), 0),
    [items]
  );
  const taxAmount = useMemo(() => (subtotal * (Number(taxRate) || 0)) / 100, [subtotal, taxRate]);
  const grandTotal = Math.max(0, subtotal + taxAmount - (Number(discount) || 0));

  const fmt = useCallback(
    (v: number) =>
      `${currency}${v.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
    [currency]
  );

  // Hydrate draft
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(draftKey);
      if (raw) {
        const p = JSON.parse(raw);
        if (p.templateId) setTemplateId(p.templateId);
        if (typeof p.heading === "string") setHeading(p.heading);
        if (typeof p.issuerName === "string") setIssuerName(p.issuerName);
        if (typeof p.issuerInfo === "string") setIssuerInfo(p.issuerInfo);
        if (typeof p.partyName === "string") setPartyName(p.partyName);
        if (typeof p.partyInfo === "string") setPartyInfo(p.partyInfo);
        if (typeof p.docNo === "string") setDocNo(p.docNo);
        if (typeof p.date1 === "string") setDate1(p.date1);
        if (typeof p.date2 === "string") setDate2(p.date2);
        if (typeof p.meta1 === "string") setMeta1(p.meta1);
        if (typeof p.meta2 === "string") setMeta2(p.meta2);
        if (typeof p.meta3 === "string") setMeta3(p.meta3);
        if (typeof p.currency === "string") setCurrency(p.currency);
        if (Array.isArray(p.items)) setItems(p.items);
        if (typeof p.taxRate === "number") setTaxRate(p.taxRate);
        if (typeof p.discount === "number") setDiscount(p.discount);
        if (typeof p.sig1Name === "string") setSig1Name(p.sig1Name);
        if (typeof p.sig2Name === "string") setSig2Name(p.sig2Name);
        if (typeof p.notes === "string") setNotes(p.notes);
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

  // Auto-save draft
  useEffect(() => {
    if (!hydratedRef.current) return;
    const timer = setTimeout(() => {
      try {
        window.localStorage.setItem(
          draftKey,
          JSON.stringify({
            templateId,
            heading,
            issuerName,
            issuerInfo,
            partyName,
            partyInfo,
            docNo,
            date1,
            date2,
            meta1,
            meta2,
            meta3,
            currency,
            items,
            taxRate,
            discount,
            sig1Name,
            sig2Name,
            notes,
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
    issuerName,
    issuerInfo,
    partyName,
    partyInfo,
    docNo,
    date1,
    date2,
    meta1,
    meta2,
    meta3,
    currency,
    items,
    taxRate,
    discount,
    sig1Name,
    sig2Name,
    notes,
    showQr,
    logoSrc,
    sigSrc,
  ]);

  const handleReset = () => {
    setTemplateId(templates[0].id);
    setHeading(cfg.defaultHeading);
    setIssuerName(cfg.defaultIssuer);
    setIssuerInfo(cfg.defaultIssuerInfo);
    setPartyName(cfg.defaultParty);
    setPartyInfo(cfg.defaultPartyInfo);
    setDocNo(`${cfg.prefix}-2026-1042`);
    setDate1(new Date().toISOString().slice(0, 10));
    setDate2(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
    setMeta1(cfg.meta1Default);
    setMeta2(cfg.meta2Default);
    setMeta3(cfg.meta3Default);
    setCurrency("$");
    setItems(cfg.defaultItems);
    setTaxRate(8.5);
    setDiscount(0);
    setSig1Name("Elena Vance");
    setSig2Name("Jordan Blake");
    setNotes(cfg.defaultNotes);
    setShowQr(true);
    setLogoSrc(null);
    setSigSrc(null);
    setSavedAt(null);
    try {
      window.localStorage.removeItem(draftKey);
    } catch {
      // ignore
    }
  };

  const generateDocNo = () => {
    const num = Math.floor(1000 + Math.random() * 9000);
    setDocNo(`${cfg.prefix}-${new Date().getFullYear()}-${num}`);
  };

  const handleImageUpload = (file: File | null, setter: (v: string | null) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const drawDocument = useCallback(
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
          await QRCode.toCanvas(
            qrCanvas,
            `${cfg.prefix}:${docNo}|DATE:${date1}|PARTY:${partyName}`,
            {
              width: 84,
              margin: 1,
              color: { dark: "#0f172a", light: "#ffffff" },
            }
          );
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
        ctx.fillRect(0, 0, W, 124);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(0, 124, W, 5);
      } else {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(pad, 114, W - pad * 2, 2.5);
      }

      const darkHdr =
        tpl.layout === "corporate-band" ||
        tpl.layout === "split-banner" ||
        tpl.layout === "executive-gold";

      let textX = pad;
      if (logoImg) {
        const r = Math.min(52 / logoImg.height, 96 / logoImg.width);
        ctx.drawImage(logoImg, pad, 36, logoImg.width * r, logoImg.height * r);
        textX = pad + logoImg.width * r + 16;
      }

      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = darkHdr ? "#ffffff" : tpl.primary;
      ctx.font = "bold 21px system-ui, sans-serif";
      ctx.fillText(issuerName || "Company Name", textX, 34, W - textX - 230);

      ctx.fillStyle = darkHdr ? "rgba(255,255,255,0.8)" : "#64748b";
      ctx.font = "500 12px system-ui, sans-serif";
      ctx.fillText(issuerInfo || "", textX, 66, W - textX - 230);

      ctx.textAlign = "right";
      ctx.fillStyle = tpl.accent;
      ctx.font = "bold 13px monospace";
      ctx.fillText(heading || cfg.defaultHeading, W - pad, 32);
      ctx.fillStyle = darkHdr ? "#ffffff" : tpl.primary;
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillText(docNo, W - pad, 54);
      ctx.fillStyle = darkHdr ? "rgba(255,255,255,0.8)" : "#64748b";
      ctx.font = "500 11.5px system-ui, sans-serif";
      ctx.fillText(`${cfg.date1Label}: ${date1}`, W - pad, 82);

      // Party & Metadata Box
      let y = 152;
      const boxW = W - pad * 2;
      ctx.fillStyle = tpl.tint;
      ctx.fillRect(pad, y, boxW, 112);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(pad, y, boxW, 112);

      ctx.textAlign = "left";
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 10.5px system-ui, sans-serif";
      ctx.fillText(cfg.toLabel, pad + 18, y + 16);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 15.5px system-ui, sans-serif";
      ctx.fillText(partyName || "Recipient", pad + 18, y + 36, 315);
      ctx.fillStyle = "#475569";
      ctx.font = "500 12px system-ui, sans-serif";
      ctx.fillText(partyInfo || "", pad + 18, y + 62, 315);

      const rightX = W / 2 + 24;
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 10.5px system-ui, sans-serif";
      ctx.fillText("DETAILS", rightX, y + 16);
      ctx.fillStyle = "#0f172a";
      ctx.font = "600 12px system-ui, sans-serif";
      ctx.fillText(`${cfg.date2Label}: ${date2}`, rightX, y + 36, 285);
      ctx.fillText(`${cfg.meta1Label}: ${meta1}`, rightX, y + 54, 285);
      ctx.fillText(`${cfg.meta2Label}: ${meta2}`, rightX, y + 72, 285);
      ctx.fillText(`${cfg.meta3Label}: ${meta3}`, rightX, y + 90, 285);

      // Line Items Table
      y += 138;
      ctx.fillStyle = tpl.primary;
      ctx.fillRect(pad, y, boxW, 38);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 11.5px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("DESCRIPTION", pad + 14, y + 13);
      ctx.fillText(cfg.col2Label, W - pad - 280, y + 13);
      ctx.textAlign = "right";
      ctx.fillText(cfg.qtyLabel, W - pad - 165, y + 13);
      ctx.fillText(cfg.rateLabel, W - pad - 85, y + 13);
      if (!cfg.hidePrices) {
        ctx.fillText("AMOUNT", W - pad - 14, y + 13);
      }

      y += 38;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const amt = (Number(it.qty) || 0) * (Number(it.rate) || 0);
        if (i % 2 === 1) {
          ctx.fillStyle = "#f8fafc";
          ctx.fillRect(pad, y, boxW, 36);
        }
        ctx.fillStyle = "#0f172a";
        ctx.font = "500 12.5px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(it.description || "-", pad + 14, y + 11, boxW - 310);

        ctx.fillStyle = "#475569";
        ctx.font = "600 11.5px system-ui, sans-serif";
        ctx.fillText(it.col2 || "-", W - pad - 280, y + 11, 80);

        ctx.textAlign = "right";
        ctx.fillStyle = "#0f172a";
        ctx.fillText(String(it.qty), W - pad - 165, y + 11);

        if (cfg.hidePrices) {
          ctx.fillStyle = "#059669";
          ctx.font = "bold 11.5px system-ui, sans-serif";
          ctx.fillText(it.note || "Intact ✓", W - pad - 14, y + 11);
        } else {
          ctx.font = "500 12px system-ui, sans-serif";
          ctx.fillText(fmt(Number(it.rate) || 0), W - pad - 85, y + 11);
          ctx.font = "bold 12.5px system-ui, sans-serif";
          ctx.fillText(fmt(amt), W - pad - 14, y + 11);
        }

        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad, y + 36);
        ctx.lineTo(W - pad, y + 36);
        ctx.stroke();
        y += 36;
      }

      // Totals
      y += 22;
      const totX = W - pad - 270;
      if (cfg.hidePrices) {
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(totX - 14, y, 284, 46);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(totX - 14, y, 6, 46);
        ctx.textAlign = "left";
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 12.5px system-ui, sans-serif";
        ctx.fillText(cfg.totalLabel, totX, y + 16);
        ctx.textAlign = "right";
        ctx.font = "bold 18px system-ui, sans-serif";
        ctx.fillText(`${totalUnits} Units`, W - pad - 12, y + 14);
      } else {
        const totRows: [string, string][] = [
          ["Subtotal", fmt(subtotal)],
          [`Tax (${taxRate}%)`, fmt(taxAmount)],
          ...(discount > 0 ? [["Discount", `-${fmt(discount)}`] as [string, string]] : []),
        ];
        for (const [k, v] of totRows) {
          ctx.textAlign = "left";
          ctx.fillStyle = "#64748b";
          ctx.font = "600 13px system-ui, sans-serif";
          ctx.fillText(k, totX, y);
          ctx.textAlign = "right";
          ctx.fillStyle = "#0f172a";
          ctx.font = "bold 13px system-ui, sans-serif";
          ctx.fillText(v, W - pad - 12, y);
          y += 22;
        }
        y += 6;
        ctx.fillStyle = tpl.primary;
        ctx.fillRect(totX - 14, y, 284, 48);
        ctx.fillStyle = tpl.accent;
        ctx.fillRect(totX - 14, y, 6, 48);
        ctx.textAlign = "left";
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 12.5px system-ui, sans-serif";
        ctx.fillText(cfg.totalLabel, totX, y + 17);
        ctx.textAlign = "right";
        ctx.font = "bold 20px system-ui, sans-serif";
        ctx.fillText(fmt(grandTotal), W - pad - 12, y + 13);
      }

      // Dual Signatures & QR
      const sigY = H - 175;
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
      ctx.fillText(sig1Name || cfg.sig1Role, pad, sigY + 10, sigW);
      ctx.fillStyle = "#64748b";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(cfg.sig1Role, pad, sigY + 26, sigW);

      const s2X = pad + sigW + 32;
      ctx.strokeStyle = "#94a3b8";
      ctx.beginPath();
      ctx.moveTo(s2X, sigY);
      ctx.lineTo(s2X + sigW, sigY);
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.fillText(sig2Name || cfg.sig2Role, s2X, sigY + 10, sigW);
      ctx.fillStyle = "#64748b";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(`${cfg.sig2Role}  |  Date: __________`, s2X, sigY + 26, sigW);

      if (qrCanvas) {
        ctx.drawImage(qrCanvas, W - pad - 84, sigY - 36, 84, 84);
      }

      ctx.textAlign = "center";
      ctx.fillStyle = "#64748b";
      ctx.font = "500 11px system-ui, sans-serif";
      for (const [idx, line] of wrapText(ctx, notes || "", boxW).slice(0, 2).entries()) {
        ctx.fillText(line, W / 2, H - 64 + idx * 15);
      }

      ctx.restore();
    },
    [
      activeTemplate,
      cfg,
      heading,
      issuerName,
      issuerInfo,
      partyName,
      partyInfo,
      docNo,
      date1,
      date2,
      meta1,
      meta2,
      meta3,
      items,
      subtotal,
      taxRate,
      taxAmount,
      discount,
      grandTotal,
      totalUnits,
      sig1Name,
      sig2Name,
      notes,
      showQr,
      logoSrc,
      sigSrc,
      fmt,
    ]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    (async () => {
      if (!cancelled) await drawDocument(canvas, 1);
    })();
    return () => {
      cancelled = true;
    };
  }, [drawDocument]);

  const handleExportImage = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const off = document.createElement("canvas");
      await drawDocument(off, quality);
      const mime =
        imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
      off.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `${kind}-${(docNo || "doc").toLowerCase()}-${quality}x.${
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
      await drawDocument(off, quality);
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.addImage(off.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
      doc.save(`${kind}-${(docNo || "doc").toLowerCase()}.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const categories = ["All", ...cfg.categories];

  const filteredModalTemplates = useMemo(() => {
    return templates.filter((t) => {
      const matchCat = modalCategory === "All" || t.category === modalCategory;
      const q = modalSearch.trim().toLowerCase();
      const matchSearch =
        !q || t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [templates, modalCategory, modalSearch]);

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
              Active {cfg.defaultHeading} Template ·{" "}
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
        {/* Scrollable Left Editor */}
        <div className="lg:col-span-5 lg:max-h-[750px] lg:overflow-y-auto lg:pr-1.5 space-y-4">
          {/* Header & Issuer */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <h3 className="text-sm font-bold text-text-primary">Document Title & Issuer</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                placeholder="Document Title"
                className={`px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs font-semibold text-text-primary focus:outline-hidden focus:border-[#087CF5] ${
                  cfg.hidePrices ? "col-span-2" : ""
                }`}
              />
              {!cfg.hidePrices && (
                <input
                  type="text"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  placeholder="Currency (e.g. $, €, ₹, NPR )"
                  className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              )}
            </div>
            <input
              type="text"
              value={issuerName}
              onChange={(e) => setIssuerName(e.target.value)}
              placeholder="Issuer Name"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <input
              type="text"
              value={issuerInfo}
              onChange={(e) => setIssuerInfo(e.target.value)}
              placeholder="Address / Email"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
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

          {/* Recipient & Metadata */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Recipient & Details</h3>
            <input
              type="text"
              value={partyName}
              onChange={(e) => setPartyName(e.target.value)}
              placeholder="Recipient / Client / Vendor"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-sm text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <input
              type="text"
              value={partyInfo}
              onChange={(e) => setPartyInfo(e.target.value)}
              placeholder="Address / Contact"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-medium text-text-secondary">{cfg.prefix} #</label>
                  <button
                    type="button"
                    onClick={generateDocNo}
                    className="text-[10px] font-semibold text-[#087CF5] hover:underline cursor-pointer"
                  >
                    Generate
                  </button>
                </div>
                <input
                  type="text"
                  value={docNo}
                  onChange={(e) => setDocNo(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-text-secondary mb-1">{cfg.date1Label}</label>
                <input
                  type="date"
                  value={date1}
                  onChange={(e) => setDate1(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-text-secondary mb-1">{cfg.date2Label}</label>
                <input
                  type="date"
                  value={date2}
                  onChange={(e) => setDate2(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-text-secondary mb-1">{cfg.meta1Label}</label>
                <input
                  type="text"
                  value={meta1}
                  onChange={(e) => setMeta1(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-text-secondary mb-1">{cfg.meta2Label}</label>
                <input
                  type="text"
                  value={meta2}
                  onChange={(e) => setMeta2(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-text-secondary mb-1">{cfg.meta3Label}</label>
                <input
                  type="text"
                  value={meta3}
                  onChange={(e) => setMeta3(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-text-primary">Line Items ({items.length})</h3>
              <button
                type="button"
                onClick={() =>
                  setItems((p) => [
                    ...p,
                    { description: "Item / Task", col2: cfg.hidePrices ? "1 pc" : "Std", qty: 1, rate: 50, note: "Intact ✓" },
                  ])
                }
                className="text-xs font-semibold text-[#087CF5] hover:underline cursor-pointer"
              >
                + Add Item
              </button>
            </div>
            {items.map((it, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                <input
                  type="text"
                  value={it.description}
                  onChange={(e) =>
                    setItems((p) => p.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)))
                  }
                  placeholder="Description"
                  className="col-span-5 px-2 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
                <input
                  type="text"
                  value={it.col2}
                  onChange={(e) =>
                    setItems((p) => p.map((x, i) => (i === idx ? { ...x, col2: e.target.value } : x)))
                  }
                  placeholder={cfg.col2Label}
                  className="col-span-2 px-2 py-1.5 rounded-lg bg-bg-base border border-border-base text-[11px] text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
                <input
                  type="number"
                  value={it.qty}
                  onChange={(e) =>
                    setItems((p) => p.map((x, i) => (i === idx ? { ...x, qty: Number(e.target.value) } : x)))
                  }
                  className="col-span-2 px-2 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-right text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                />
                {cfg.hidePrices ? (
                  <input
                    type="text"
                    value={it.note}
                    onChange={(e) =>
                      setItems((p) => p.map((x, i) => (i === idx ? { ...x, note: e.target.value } : x)))
                    }
                    placeholder="Condition"
                    className="col-span-2 px-2 py-1.5 rounded-lg bg-bg-base border border-border-base text-[11px] text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                  />
                ) : (
                  <input
                    type="number"
                    value={it.rate}
                    onChange={(e) =>
                      setItems((p) => p.map((x, i) => (i === idx ? { ...x, rate: Number(e.target.value) } : x)))
                    }
                    className="col-span-2 px-2 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-right text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                  />
                )}
                <button
                  type="button"
                  onClick={() => setItems((p) => p.filter((_, i) => i !== idx))}
                  className="col-span-1 text-xs text-danger font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>
            ))}
            {!cfg.hidePrices && (
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <div>
                  <label className="block text-[11px] text-text-secondary mb-1">Tax (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={taxRate}
                    onChange={(e) => setTaxRate(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-text-secondary mb-1">Discount ({currency})</label>
                  <input
                    type="number"
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Sign-Off & Notes */}
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-2.5">
            <h3 className="text-sm font-bold text-text-primary">Sign-Off & Notes</h3>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={sig1Name}
                onChange={(e) => setSig1Name(e.target.value)}
                placeholder={cfg.sig1Role}
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
              <input
                type="text"
                value={sig2Name}
                onChange={(e) => setSig2Name(e.target.value)}
                placeholder={cfg.sig2Role}
                className="px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5]"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e.target.files?.[0] || null, setSigSrc)}
                className="text-xs text-text-secondary file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#087CF5]/10 file:text-[#087CF5] cursor-pointer"
              />
              {sigSrc && (
                <button
                  type="button"
                  onClick={() => setSigSrc(null)}
                  className="text-xs text-danger font-semibold cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Footer Notes"
              className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border-base text-xs text-text-primary focus:outline-hidden focus:border-[#087CF5] resize-none"
            />
            <label className="flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
              <input
                type="checkbox"
                checked={showQr}
                onChange={(e) => setShowQr(e.target.checked)}
                className="rounded border-border-base accent-[#087CF5]"
              />
              Include Verification QR Code
            </label>
          </div>
        </div>

        {/* Sticky Right Live Preview & Export */}
        <div className="lg:col-span-7 lg:sticky lg:top-6 space-y-4">
          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-text-tertiary">
                Live {cfg.defaultHeading} Preview (A4 Portrait)
              </span>
              <span className="text-sm font-extrabold text-[#087CF5]">
                {cfg.hidePrices ? `${totalUnits} Units` : `${cfg.totalLabel}: ${fmt(grandTotal)}`}
              </span>
            </div>

            <div className="w-full bg-bg-base rounded-lg border border-border-base p-3 flex items-center justify-center overflow-hidden">
              <canvas ref={canvasRef} className="max-h-[580px] w-auto rounded shadow-md" />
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
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExportImage}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-border-base bg-bg-base text-text-primary hover:border-[#087CF5] transition-colors cursor-pointer disabled:opacity-50"
                >
                  Download {imageFormat.toUpperCase()}
                </button>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExportPdf}
                  className="btn-primary px-4 py-2 text-xs cursor-pointer disabled:opacity-50"
                >
                  {exporting ? "Generating..." : "Download A4 PDF"}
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
                    Choose {cfg.defaultHeading} Template ({templates.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Select any layout and color theme for your {cfg.defaultHeading.toLowerCase()}.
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
                      onClick={() => {
                        setTemplateId(tpl.id);
                        setShowTemplateModal(false);
                      }}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer hover:shadow-md ${
                        isActive
                          ? "border-[#087CF5] ring-2 ring-[#087CF5]/25 bg-[#087CF5]/5"
                          : "border-border-base bg-bg-base hover:border-[#087CF5]/50"
                      }`}
                    >
                      <MiniPreview tpl={tpl} />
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
