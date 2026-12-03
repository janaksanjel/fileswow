"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import type { ToolUIProps } from "../tool-registry";

export type BusinessMoreKind =
  | "email-signature"
  | "privacy-policy-generator"
  | "terms-generator"
  | "refund-policy-generator"
  | "invoice-number-generator"
  | "sku-generator"
  | "business-card-maker"
  | "wifi-qr-card"
  | "upi-qr-generator"
  | "whatsapp-link-generator"
  | "mailto-link-generator"
  | "sms-qr-generator"
  | "calendar-ics-generator"
  | "ab-test-calculator"
  | "email-subject-checker"
  | "working-days-calculator"
  | "meeting-agenda-builder"
  | "okr-goal-tracker"
  | "swot-analysis-maker"
  | "pomodoro-work-timer"
  | "shipping-label-maker"
  | "gst-invoice-checklist";

function CopyBtn({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="px-3 py-1.5 rounded-xs border-2 border-border-strong bg-bg-surface text-[12px] font-mono font-bold uppercase cursor-pointer hover:bg-bg-warm"
    >
      {copied ? "Copied!" : label}
    </button>
  );
}

function downloadText(filename: string, content: string, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function QrPreviewBox({ payload, filename }: { payload: string; filename: string }) {
  const [pngUrl, setPngUrl] = useState("");
  const [svgStr, setSvgStr] = useState("");

  useEffect(() => {
    let cancelled = false;
    if (!payload.trim()) {
      setPngUrl("");
      setSvgStr("");
      return;
    }
    QRCode.toDataURL(payload, { width: 360, margin: 2 })
      .then((u) => {
        if (!cancelled) setPngUrl(u);
      })
      .catch(() => {});
    QRCode.toString(payload, { type: "svg", width: 360, margin: 2 })
      .then((s) => {
        if (!cancelled) setSvgStr(s);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [payload]);

  return (
    <div className="p-4 rounded-xs border-2 border-border-strong bg-bg-surface flex flex-col items-center gap-3">
      {pngUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={pngUrl} alt="QR Code" className="w-44 h-44 border border-border-default bg-white p-1" />
      ) : (
        <div className="w-44 h-44 border border-dashed border-border-default flex items-center justify-center text-[12px] text-text-muted">
          Enter details
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {pngUrl && (
          <a
            href={pngUrl}
            download={`${filename}.png`}
            className="btn-primary text-[12px]"
          >
            Download PNG
          </a>
        )}
        {svgStr && (
          <button
            type="button"
            onClick={() => downloadText(`${filename}.svg`, svgStr, "image/svg+xml")}
            className="px-3 py-1.5 rounded-xs border-2 border-border-strong bg-bg-warm text-[12px] font-mono font-bold uppercase cursor-pointer"
          >
            Download SVG
          </button>
        )}
      </div>
    </div>
  );
}

export function BusinessMoreTool({ kind }: ToolUIProps & { kind: BusinessMoreKind }) {
  // Shared fields across tools
  const [name, setName] = useState("Alex Rivera");
  const [role, setRole] = useState("Product Manager");
  const [company, setCompany] = useState("Acme Studio");
  const [email, setEmail] = useState("alex@acme.example");
  const [phone, setPhone] = useState("+15551234567");
  const [website, setWebsite] = useState("https://acme.example");
  const [accent, setAccent] = useState("#dc2626");

  // Policy fields
  const [cookies, setCookies] = useState(true);
  const [analytics, setAnalytics] = useState(true);
  const [refundDays, setRefundDays] = useState(30);
  const [country, setCountry] = useState("United States");

  // Number / SKU generator
  const [prefix, setPrefix] = useState("INV-2026-");
  const [startNum, setStartNum] = useState(1001);
  const [count, setCount] = useState(15);
  const [padLen, setPadLen] = useState(4);
  const [skuCat, setSkuCat] = useState("APP");
  const [skuBrand, setSkuBrand] = useState("ACM");
  const [skuItem, setSkuItem] = useState("TEE");
  const [skuVars, setSkuVars] = useState("BLK-S, BLK-M, BLK-L, WHT-M, WHT-L");

  // QR & Link fields
  const [ssid, setSsid] = useState("GuestWiFi");
  const [wifiPass, setWifiPass] = useState("Welcome2026");
  const [wifiSec, setWifiSec] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [upiVpa, setUpiVpa] = useState("merchant@upi");
  const [upiAmount, setUpiAmount] = useState("250");
  const [msg, setMsg] = useState("Hi! I'd like to learn more about your services.");
  const [subject, setSubject] = useState("Quick question about our invoice");
  const [cc, setCc] = useState("");

  // Calendar ICS fields
  const [evTitle, setEvTitle] = useState("Q1 Strategy Sync");
  const [evLoc, setEvLoc] = useState("Google Meet / Boardroom A");
  const [evDate, setEvDate] = useState("2026-12-10");
  const [evStart, setEvStart] = useState("10:00");
  const [evEnd, setEvEnd] = useState("11:00");
  const [evDesc, setEvDesc] = useState("Review quarterly targets and milestones.");

  // A/B test fields
  const [visA, setVisA] = useState(5000);
  const [convA, setConvA] = useState(180);
  const [visB, setVisB] = useState(5000);
  const [convB, setConvB] = useState(225);

  // Email subject checker
  const [emailSubj, setEmailSubj] = useState("Your Q4 report is ready — 3 quick wins inside");

  // Working days calculator
  const [date1, setDate1] = useState("2026-12-01");
  const [date2, setDate2] = useState("2026-12-31");
  const [holidays, setHolidays] = useState("2026-12-25");

  // Meeting agenda
  const [agendaItems, setAgendaItems] = useState([
    { topic: "KPI & Sales Review", owner: "Alex", mins: 10 },
    { topic: "Sprint / Operations Blockers", owner: "Jordan", mins: 15 },
    { topic: "Next Week Priorities", owner: "Team", mins: 10 },
  ]);

  // OKR tracker
  const [okrObj, setOkrObj] = useState("Grow Monthly Recurring Revenue to $50k");
  const [krs, setKrs] = useState([
    { title: "New Paid Customers", current: 140, target: 200 },
    { title: "Trial-to-Paid Conversion %", current: 18, target: 25 },
    { title: "Monthly Churn % (lower is better)", current: 3, target: 5 },
  ]);

  // SWOT analysis
  const [swotS, setSwotS] = useState("Fast delivery, loyal repeat customers, zero-overhead workflow");
  const [swotW, setSwotW] = useState("Small marketing budget, manual inventory updates");
  const [swotO, setSwotO] = useState("B2B bulk orders, holiday bundles, referral program");
  const [swotT, setSwotT] = useState("Rising ad costs, new marketplace competitors");

  // Pomodoro timer
  const [timerSec, setTimerSec] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSessions, setTimerSessions] = useState(0);

  // Shipping label
  const [shipFrom, setShipFrom] = useState("Acme Studio\n120 Market St\nAustin, TX 78701");
  const [shipTo, setShipTo] = useState("Jordan Lee\n455 Oak Ave, Suite 4B\nSeattle, WA 98101");
  const [orderRef, setOrderRef] = useState("ORD-2026-8842");
  const [shipWeight, setShipWeight] = useState("1.4 kg");
  const labelCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Daily store closing checklist
  const [checks, setChecks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (kind !== "pomodoro-work-timer" || !timerRunning) return;
    const id = setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimerSessions((s) => s + 1);
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [kind, timerRunning]);

  useEffect(() => {
    if (kind !== "shipping-label-maker" || !labelCanvasRef.current) return;
    const canvas = labelCanvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = 800;
    const h = 540;
    canvas.width = w;
    canvas.height = h;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 6;
    ctx.strokeRect(16, 16, w - 32, h - 32);
    ctx.fillStyle = "#111111";
    ctx.fillRect(16, 16, w - 32, 66);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px monospace";
    ctx.fillText(`SHIPPING LABEL   ·   ${orderRef}`, 36, 58);
    ctx.fillStyle = "#444444";
    ctx.font = "bold 18px monospace";
    ctx.fillText("FROM:", 36, 120);
    ctx.fillStyle = "#111111";
    ctx.font = "22px monospace";
    shipFrom.split("\n").slice(0, 4).forEach((line, i) => ctx.fillText(line, 36, 152 + i * 28));
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(36, 275);
    ctx.lineTo(w - 36, 275);
    ctx.stroke();
    ctx.fillStyle = "#444444";
    ctx.font = "bold 18px monospace";
    ctx.fillText("SHIP TO:", 36, 315);
    ctx.fillStyle = "#111111";
    ctx.font = "bold 28px sans-serif";
    shipTo.split("\n").slice(0, 4).forEach((line, i) => ctx.fillText(line, 36, 354 + i * 36));
    ctx.fillStyle = "#111111";
    ctx.font = "bold 18px monospace";
    ctx.fillText(`WEIGHT: ${shipWeight}`, w - 230, 120);
  }, [kind, shipFrom, shipTo, orderRef, shipWeight]);

  const cardCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (kind !== "business-card-maker" || !cardCanvasRef.current) return;
    const canvas = cardCanvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = 1050;
    const h = 600;
    canvas.width = w;
    canvas.height = h;
    ctx.fillStyle = "#f4f0e6";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 10;
    ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.fillStyle = accent;
    ctx.fillRect(20, 20, 26, h - 40);
    ctx.fillStyle = "#111111";
    ctx.font = "bold 54px sans-serif";
    ctx.fillText(name || "Your Name", 90, 180);
    ctx.fillStyle = "#444444";
    ctx.font = "28px monospace";
    ctx.fillText(`${role}  ·  ${company}`, 90, 232);
    ctx.fillStyle = accent;
    ctx.fillRect(90, 270, 140, 6);
    ctx.fillStyle = "#111111";
    ctx.font = "26px monospace";
    ctx.fillText(`Email:   ${email}`, 90, 360);
    ctx.fillText(`Phone:   ${phone}`, 90, 410);
    ctx.fillText(`Web:     ${website}`, 90, 460);
  }, [kind, name, role, company, email, phone, website, accent]);

  const sigHtml = useMemo(() => {
    return `<table cellpadding="0" cellspacing="0" style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#111111;border-left:4px solid ${accent};padding-left:14px;">
  <tr><td style="font-weight:700;font-size:16px;color:#111111;">${name}</td></tr>
  <tr><td style="color:#555555;padding-bottom:6px;">${role} · <strong>${company}</strong></td></tr>
  <tr><td style="font-size:13px;"><a href="mailto:${email}" style="color:${accent};text-decoration:none;">${email}</a> · ${phone}</td></tr>
  <tr><td style="font-size:13px;"><a href="${website}" style="color:#111111;text-decoration:underline;">${website}</a></td></tr>
</table>`;
  }, [name, role, company, email, phone, website, accent]);

  if (kind === "email-signature") {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" />
          <input className="input" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Job Title" />
          <input className="input" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company" />
          <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
          <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" />
          <input className="input" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="Website URL" />
        </div>
        <div className="flex items-center gap-3">
          <label className="font-mono text-[12px] font-bold uppercase">Accent Color</label>
          <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="h-9 w-12 cursor-pointer border-2 border-border-strong" />
          <CopyBtn text={sigHtml} label="Copy HTML" />
        </div>
        <div className="p-6 rounded-xs border-2 border-border-strong bg-white text-[#111]" dangerouslySetInnerHTML={{ __html: sigHtml }} />
        <textarea className="input font-mono text-[12px] min-h-[120px]" readOnly value={sigHtml} />
      </div>
    );
  }

  if (kind === "privacy-policy-generator" || kind === "terms-generator" || kind === "refund-policy-generator") {
    const today = new Date().toISOString().slice(0, 10);
    const docText =
      kind === "privacy-policy-generator"
        ? `# Privacy Policy for ${company}\n\nEffective Date: ${today}\n\n${company} ("we", "our") operates ${website}. This Privacy Policy explains how we collect, use, and protect your personal information.\n\n## Information We Collect\n- Contact details you voluntarily submit (such as name and email address).\n${cookies ? "- Essential cookies to remember your preferences and session state.\n" : ""}${analytics ? "- Aggregated usage analytics to improve product reliability and performance.\n" : ""}\n## How We Use Information\nWe use collected data strictly to deliver our services, respond to support requests, and comply with legal obligations.\n\n## Contact Us\nFor privacy questions or data deletion requests, contact us at ${email}.`
        : kind === "terms-generator"
          ? `# Terms and Conditions for ${company}\n\nLast Updated: ${today}\n\nBy accessing ${website}, you agree to these Terms and Conditions governed by the laws of ${country}.\n\n## Use of Service\nYou agree to use our services lawfully and not attempt to disrupt, reverse-engineer, or abuse our systems.\n\n## Intellectual Property\nAll trademarks, software, and content provided by ${company} remain the property of ${company}.\n\n## Limitation of Liability\nServices are provided "as is" without warranties of any kind to the maximum extent permitted by law.\n\n## Contact\nQuestions about these Terms may be sent to ${email}.`
          : `# Return & Refund Policy for ${company}\n\nLast Updated: ${today}\n\n## ${refundDays}-Day Return Window\nWe offer a ${refundDays}-day return window from the date of delivery on ${website}.\n\n## Eligibility\nItems must be unused, in original condition, and accompanied by proof of purchase.\n\n## Refunds\nApproved refunds are processed back to your original payment method within 5–10 business days.\n\n## Contact\nTo initiate a return or refund, email ${email}.`;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input className="input" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company / Site Name" />
          <input className="input" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="Website URL" />
          <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Contact Email" />
        </div>
        {kind === "privacy-policy-generator" && (
          <div className="flex flex-wrap gap-4 text-[13px]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={cookies} onChange={(e) => setCookies(e.target.checked)} /> Uses Cookies
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} /> Uses Analytics
            </label>
          </div>
        )}
        {kind === "terms-generator" && (
          <input className="input max-w-xs" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Governing Country / State" />
        )}
        {kind === "refund-policy-generator" && (
          <div className="flex items-center gap-3">
            <label className="font-mono text-[12px] font-bold uppercase">Return Window (Days)</label>
            <input type="number" className="input w-28 font-mono" value={refundDays} onChange={(e) => setRefundDays(Number(e.target.value))} />
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <CopyBtn text={docText} label="Copy Markdown" />
          <button
            type="button"
            onClick={() => downloadText(`${kind}.md`, docText)}
            className="btn-primary text-[12px]"
          >
            Download .MD
          </button>
        </div>
        <textarea className="input font-mono text-[13px] min-h-[260px]" readOnly value={docText} />
      </div>
    );
  }

  if (kind === "invoice-number-generator" || kind === "sku-generator") {
    const output =
      kind === "invoice-number-generator"
        ? Array.from({ length: Math.min(200, Math.max(1, count)) }, (_, i) => {
            const n = startNum + i;
            return `${prefix}${String(n).padStart(padLen, "0")}`;
          }).join("\n")
        : skuVars
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean)
            .map((v, i) => `${skuCat}-${skuBrand}-${skuItem}-${v.toUpperCase()}-${String(i + 1).padStart(3, "0")}`)
            .join("\n");

    return (
      <div className="space-y-4">
        {kind === "invoice-number-generator" ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase mb-1">Prefix</label>
              <input className="input font-mono" value={prefix} onChange={(e) => setPrefix(e.target.value)} />
            </div>
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase mb-1">Start #</label>
              <input type="number" className="input font-mono" value={startNum} onChange={(e) => setStartNum(Number(e.target.value))} />
            </div>
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase mb-1">Padding</label>
              <input type="number" className="input font-mono" value={padLen} onChange={(e) => setPadLen(Number(e.target.value))} />
            </div>
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase mb-1">Count</label>
              <input type="number" className="input font-mono" value={count} onChange={(e) => setCount(Number(e.target.value))} />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input className="input font-mono" value={skuCat} onChange={(e) => setSkuCat(e.target.value)} placeholder="Category (APP)" />
            <input className="input font-mono" value={skuBrand} onChange={(e) => setSkuBrand(e.target.value)} placeholder="Brand (ACM)" />
            <input className="input font-mono" value={skuItem} onChange={(e) => setSkuItem(e.target.value)} placeholder="Item (TEE)" />
            <input className="input font-mono" value={skuVars} onChange={(e) => setSkuVars(e.target.value)} placeholder="Variants (comma-sep)" />
          </div>
        )}
        <div className="flex gap-2">
          <CopyBtn text={output} label="Copy List" />
          <button type="button" onClick={() => downloadText(`${kind}.txt`, output)} className="btn-primary text-[12px]">
            Download .TXT
          </button>
        </div>
        <textarea className="input font-mono text-[13px] min-h-[220px]" readOnly value={output} />
      </div>
    );
  }

  if (kind === "business-card-maker") {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" />
          <input className="input" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Job Title" />
          <input className="input" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company" />
          <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
          <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" />
          <input className="input" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="Website" />
        </div>
        <div className="flex items-center gap-3">
          <label className="font-mono text-[12px] font-bold uppercase">Accent</label>
          <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="h-9 w-12 border-2 border-border-strong cursor-pointer" />
          <button
            type="button"
            onClick={() => {
              const url = cardCanvasRef.current?.toDataURL("image/png");
              if (url) {
                const a = document.createElement("a");
                a.href = url;
                a.download = "business-card.png";
                a.click();
              }
            }}
            className="btn-primary text-[12px]"
          >
            Download PNG (1050×600)
          </button>
        </div>
        <canvas ref={cardCanvasRef} className="w-full max-w-[540px] border-2 border-border-strong rounded-xs" />
      </div>
    );
  }

  if (kind === "wifi-qr-card") {
    const payload = `WIFI:T:${wifiSec};S:${ssid};P:${wifiSec === "nopass" ? "" : wifiPass};;`;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
        <div className="space-y-3">
          <input className="input" value={ssid} onChange={(e) => setSsid(e.target.value)} placeholder="Network Name (SSID)" />
          <input className="input" value={wifiPass} onChange={(e) => setWifiPass(e.target.value)} placeholder="Wi-Fi Password" disabled={wifiSec === "nopass"} />
          <select className="input" value={wifiSec} onChange={(e) => setWifiSec(e.target.value as "WPA" | "WEP" | "nopass")}>
            <option value="WPA">WPA / WPA2 / WPA3</option>
            <option value="WEP">WEP</option>
            <option value="nopass">Open (No Password)</option>
          </select>
        </div>
        <QrPreviewBox payload={payload} filename="wifi-qr" />
      </div>
    );
  }

  if (kind === "upi-qr-generator") {
    const payload = `upi://pay?pa=${encodeURIComponent(upiVpa)}&pn=${encodeURIComponent(company)}&am=${encodeURIComponent(upiAmount)}&cu=INR&tn=${encodeURIComponent(msg)}`;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
        <div className="space-y-3">
          <input className="input font-mono" value={upiVpa} onChange={(e) => setUpiVpa(e.target.value)} placeholder="UPI ID / VPA (name@bank)" />
          <input className="input" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Payee Name" />
          <input className="input font-mono" value={upiAmount} onChange={(e) => setUpiAmount(e.target.value)} placeholder="Amount (optional)" />
          <input className="input" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Payment Note" />
        </div>
        <QrPreviewBox payload={payload} filename="upi-payment-qr" />
      </div>
    );
  }

  if (kind === "whatsapp-link-generator" || kind === "mailto-link-generator" || kind === "sms-qr-generator") {
    const cleanPhone = phone.replace(/[^\d+]/g, "");
    const link =
      kind === "whatsapp-link-generator"
        ? `https://wa.me/${cleanPhone.replace(/^\+/, "")}?text=${encodeURIComponent(msg)}`
        : kind === "mailto-link-generator"
          ? `mailto:${email}?subject=${encodeURIComponent(subject)}${cc ? `&cc=${encodeURIComponent(cc)}` : ""}&body=${encodeURIComponent(msg)}`
          : `sms:${cleanPhone}?body=${encodeURIComponent(msg)}`;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
        <div className="space-y-3">
          {kind === "mailto-link-generator" ? (
            <>
              <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="To Email" />
              <input className="input" value={cc} onChange={(e) => setCc(e.target.value)} placeholder="CC Email (optional)" />
              <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" />
            </>
          ) : (
            <input className="input font-mono" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone with country code (+15551234567)" />
          )}
          <textarea className="input min-h-[100px]" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Pre-filled message" />
          <div className="flex items-center gap-2">
            <input className="input font-mono text-[12px]" readOnly value={link} />
            <CopyBtn text={link} />
          </div>
        </div>
        <QrPreviewBox payload={link} filename={kind} />
      </div>
    );
  }

  if (kind === "calendar-ics-generator") {
    const dStr = evDate.replace(/-/g, "");
    const sStr = evStart.replace(":", "") + "00";
    const eStr = evEnd.replace(":", "") + "00";
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//FilesWow//Calendar Generator//EN",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@fileswow.com`,
      `DTSTAMP:${dStr}T${sStr}Z`,
      `DTSTART:${dStr}T${sStr}`,
      `DTEND:${dStr}T${eStr}`,
      `SUMMARY:${evTitle}`,
      `LOCATION:${evLoc}`,
      `DESCRIPTION:${evDesc.replace(/\n/g, "\\n")}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input className="input" value={evTitle} onChange={(e) => setEvTitle(e.target.value)} placeholder="Event Title" />
          <input className="input" value={evLoc} onChange={(e) => setEvLoc(e.target.value)} placeholder="Location / Meeting Link" />
          <input type="date" className="input font-mono" value={evDate} onChange={(e) => setEvDate(e.target.value)} />
          <div className="grid grid-cols-2 gap-2">
            <input type="time" className="input font-mono" value={evStart} onChange={(e) => setEvStart(e.target.value)} />
            <input type="time" className="input font-mono" value={evEnd} onChange={(e) => setEvEnd(e.target.value)} />
          </div>
        </div>
        <textarea className="input min-h-[80px]" value={evDesc} onChange={(e) => setEvDesc(e.target.value)} placeholder="Event Description" />
        <div className="flex gap-2">
          <button type="button" onClick={() => downloadText("event.ics", ics, "text/calendar;charset=utf-8")} className="btn-primary text-[12px]">
            Download .ICS Invite
          </button>
          <CopyBtn text={ics} label="Copy ICS" />
        </div>
      </div>
    );
  }

  if (kind === "ab-test-calculator") {
    const rateA = visA > 0 ? convA / visA : 0;
    const rateB = visB > 0 ? convB / visB : 0;
    const pooled = visA + visB > 0 ? (convA + convB) / (visA + visB) : 0;
    const se = Math.sqrt(pooled * (1 - pooled) * ((visA > 0 ? 1 / visA : 0) + (visB > 0 ? 1 / visB : 0)));
    const z = se > 0 ? Math.abs(rateB - rateA) / se : 0;
    const significant = z >= 1.96;
    const lift = rateA > 0 ? ((rateB - rateA) / rateA) * 100 : 0;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase mb-1">A Visitors</label>
            <input type="number" className="input font-mono" value={visA} onChange={(e) => setVisA(Number(e.target.value))} />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase mb-1">A Conversions</label>
            <input type="number" className="input font-mono" value={convA} onChange={(e) => setConvA(Number(e.target.value))} />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase mb-1">B Visitors</label>
            <input type="number" className="input font-mono" value={visB} onChange={(e) => setVisB(Number(e.target.value))} />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase mb-1">B Conversions</label>
            <input type="number" className="input font-mono" value={convB} onChange={(e) => setConvB(Number(e.target.value))} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-xs border-2 border-border-strong bg-bg-surface">
            <div className="font-mono text-[11px] uppercase text-text-muted">Relative Lift (B vs A)</div>
            <div className="text-[22px] font-bold font-mono text-primary">{lift >= 0 ? "+" : ""}{lift.toFixed(2)}%</div>
          </div>
          <div className="p-4 rounded-xs border-2 border-border-strong bg-bg-surface">
            <div className="font-mono text-[11px] uppercase text-text-muted">Conv. Rates</div>
            <div className="text-[18px] font-bold font-mono">{(rateA * 100).toFixed(2)}% vs {(rateB * 100).toFixed(2)}%</div>
          </div>
          <div className="p-4 rounded-xs border-2 border-border-strong bg-bg-surface">
            <div className="font-mono text-[11px] uppercase text-text-muted">95% Significance (z={z.toFixed(2)})</div>
            <div className="text-[18px] font-bold font-mono">{significant ? "Significant ✓" : "Not Significant"}</div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === "email-subject-checker") {
    const words = emailSubj.trim() ? emailSubj.trim().split(/\s+/).length : 0;
    const spamWords = ["free", "urgent", "100%", "guarantee", "act now", "click here", "winner", "cash"];
    const foundSpam = spamWords.filter((w) => emailSubj.toLowerCase().includes(w));
    return (
      <div className="space-y-4">
        <input className="input text-[15px]" value={emailSubj} onChange={(e) => setEmailSubj(e.target.value)} placeholder="Type your email subject line..." />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xs border-2 border-border-strong bg-bg-surface">
            <div className="font-mono text-[11px] uppercase text-text-muted">Characters</div>
            <div className="text-[20px] font-bold font-mono">{emailSubj.length} <span className="text-[12px] text-text-muted">/ 50 ideal</span></div>
          </div>
          <div className="p-3 rounded-xs border-2 border-border-strong bg-bg-surface">
            <div className="font-mono text-[11px] uppercase text-text-muted">Words</div>
            <div className="text-[20px] font-bold font-mono">{words}</div>
          </div>
          <div className="p-3 rounded-xs border-2 border-border-strong bg-bg-surface">
            <div className="font-mono text-[11px] uppercase text-text-muted">Mobile Preview</div>
            <div className="text-[13px] font-mono truncate">{emailSubj.slice(0, 38)}{emailSubj.length > 38 ? "…" : ""}</div>
          </div>
          <div className="p-3 rounded-xs border-2 border-border-strong bg-bg-surface">
            <div className="font-mono text-[11px] uppercase text-text-muted">Spam Triggers</div>
            <div className="text-[16px] font-bold font-mono">{foundSpam.length === 0 ? "Clean ✓" : foundSpam.join(", ")}</div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === "meeting-agenda-builder") {
    const totalMins = agendaItems.reduce((sum, i) => sum + (Number(i.mins) || 0), 0);
    const md = `# ${evTitle} — Agenda (${totalMins} min)\nDate: ${evDate}\n\n` + agendaItems.map((it, idx) => `${idx + 1}. **${it.topic}** (${it.mins} min) — Owner: ${it.owner}`).join("\n");
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input className="input" value={evTitle} onChange={(e) => setEvTitle(e.target.value)} placeholder="Meeting Title" />
          <input type="date" className="input font-mono" value={evDate} onChange={(e) => setEvDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          {agendaItems.map((it, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-[1fr_140px_90px_auto] gap-2">
              <input className="input" value={it.topic} onChange={(e) => setAgendaItems((prev) => prev.map((x, j) => (j === idx ? { ...x, topic: e.target.value } : x)))} placeholder="Topic" />
              <input className="input" value={it.owner} onChange={(e) => setAgendaItems((prev) => prev.map((x, j) => (j === idx ? { ...x, owner: e.target.value } : x)))} placeholder="Owner" />
              <input type="number" className="input font-mono" value={it.mins} onChange={(e) => setAgendaItems((prev) => prev.map((x, j) => (j === idx ? { ...x, mins: Number(e.target.value) } : x)))} placeholder="Mins" />
              <button type="button" onClick={() => setAgendaItems((prev) => prev.filter((_, j) => j !== idx))} className="px-3 py-1.5 rounded-xs border-2 border-border-strong font-mono text-[12px] cursor-pointer">✕</button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setAgendaItems((prev) => [...prev, { topic: "New Topic", owner: "Team", mins: 10 }])} className="px-3 py-1.5 rounded-xs border-2 border-border-strong bg-bg-warm font-mono text-[12px] font-bold uppercase cursor-pointer">+ Add Topic</button>
          <span className="font-mono text-[12px] font-bold px-2">Total: {totalMins} min</span>
          <CopyBtn text={md} label="Copy Markdown" />
          <button type="button" onClick={() => downloadText("meeting-agenda.md", md)} className="btn-primary text-[12px]">Download .MD</button>
        </div>
      </div>
    );
  }

  if (kind === "okr-goal-tracker") {
    const avgPct = krs.reduce((sum, kr) => sum + (kr.target > 0 ? Math.min(100, (kr.current / kr.target) * 100) : 0), 0) / Math.max(1, krs.length);
    return (
      <div className="space-y-4">
        <input className="input font-bold" value={okrObj} onChange={(e) => setOkrObj(e.target.value)} placeholder="Objective" />
        <div className="space-y-2.5">
          {krs.map((kr, idx) => {
            const pct = kr.target > 0 ? Math.min(100, (kr.current / kr.target) * 100) : 0;
            return (
              <div key={idx} className="p-3 rounded-xs border-2 border-border-strong bg-bg-surface space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_110px_110px] gap-2">
                  <input className="input" value={kr.title} onChange={(e) => setKrs((p) => p.map((x, j) => (j === idx ? { ...x, title: e.target.value } : x)))} />
                  <input type="number" className="input font-mono" value={kr.current} onChange={(e) => setKrs((p) => p.map((x, j) => (j === idx ? { ...x, current: Number(e.target.value) } : x)))} />
                  <input type="number" className="input font-mono" value={kr.target} onChange={(e) => setKrs((p) => p.map((x, j) => (j === idx ? { ...x, target: Number(e.target.value) } : x)))} />
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2.5 bg-bg-warm border border-border-strong overflow-hidden">
                    <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="font-mono text-[12px] font-bold">{pct.toFixed(0)}%</span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="p-4 rounded-xs border-2 border-border-strong bg-bg-surface flex items-center justify-between">
          <span className="font-mono text-[12px] font-bold uppercase">Overall Objective Score</span>
          <span className="text-[24px] font-bold font-mono text-primary">{avgPct.toFixed(1)}%</span>
        </div>
      </div>
    );
  }

  if (kind === "swot-analysis-maker") {
    const md = `# SWOT Analysis — ${company}\n\n## Strengths\n${swotS}\n\n## Weaknesses\n${swotW}\n\n## Opportunities\n${swotO}\n\n## Threats\n${swotT}`;
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <input className="input max-w-xs" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company / Project" />
          <CopyBtn text={md} label="Copy SWOT" />
          <button type="button" onClick={() => downloadText("swot-analysis.md", md)} className="btn-primary text-[12px]">Download .MD</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase mb-1">Strengths (Internal +)</label>
            <textarea className="input min-h-[110px]" value={swotS} onChange={(e) => setSwotS(e.target.value)} />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase mb-1">Weaknesses (Internal -)</label>
            <textarea className="input min-h-[110px]" value={swotW} onChange={(e) => setSwotW(e.target.value)} />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase mb-1">Opportunities (External +)</label>
            <textarea className="input min-h-[110px]" value={swotO} onChange={(e) => setSwotO(e.target.value)} />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase mb-1">Threats (External -)</label>
            <textarea className="input min-h-[110px]" value={swotT} onChange={(e) => setSwotT(e.target.value)} />
          </div>
        </div>
      </div>
    );
  }

  if (kind === "pomodoro-work-timer") {
    const mins = Math.floor(timerSec / 60);
    const secs = timerSec % 60;
    return (
      <div className="p-6 rounded-xs border-2 border-border-strong bg-bg-surface text-center space-y-5">
        <div className="font-mono text-[12px] font-bold uppercase text-text-muted">
          Focus Sessions Completed: {timerSessions}
        </div>
        <div className="text-[56px] font-bold font-mono tracking-tight tabular-nums">
          {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => setTimerRunning((r) => !r)} className="btn-primary">
            {timerRunning ? "Pause" : "Start Focus"}
          </button>
          <button type="button" onClick={() => { setTimerRunning(false); setTimerSec(25 * 60); }} className="px-4 py-2 rounded-xs border-2 border-border-strong bg-bg-warm font-mono text-[12px] font-bold uppercase cursor-pointer">
            25m Work
          </button>
          <button type="button" onClick={() => { setTimerRunning(false); setTimerSec(5 * 60); }} className="px-4 py-2 rounded-xs border-2 border-border-strong bg-bg-warm font-mono text-[12px] font-bold uppercase cursor-pointer">
            5m Break
          </button>
        </div>
      </div>
    );
  }

  if (kind === "shipping-label-maker") {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <textarea className="input font-mono min-h-[100px]" value={shipFrom} onChange={(e) => setShipFrom(e.target.value)} placeholder="From Address" />
          <textarea className="input font-mono min-h-[100px]" value={shipTo} onChange={(e) => setShipTo(e.target.value)} placeholder="Ship To Address" />
          <input className="input font-mono" value={orderRef} onChange={(e) => setOrderRef(e.target.value)} placeholder="Order / Tracking #" />
          <input className="input font-mono" value={shipWeight} onChange={(e) => setShipWeight(e.target.value)} placeholder="Package Weight" />
        </div>
        <button
          type="button"
          onClick={() => {
            const url = labelCanvasRef.current?.toDataURL("image/png");
            if (url) {
              const a = document.createElement("a");
              a.href = url;
              a.download = `shipping-label-${orderRef}.png`;
              a.click();
            }
          }}
          className="btn-primary text-[12px]"
        >
          Download Shipping Label PNG
        </button>
        <canvas ref={labelCanvasRef} className="w-full max-w-[520px] border-2 border-border-strong rounded-xs" />
      </div>
    );
  }

  if (kind === "gst-invoice-checklist") {
    const items = [
      "Count opening & closing register cash float",
      "Reconcile card/UPI terminal batch settlement",
      "Verify all customer invoices & tax numbers issued today",
      "File petty cash vouchers & supplier receipts",
      "Back up daily sales export (CSV / PDF)",
      "Confirm next-day inventory & packing orders",
    ];
    const doneCount = items.filter((it) => checks[it]).length;
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between p-3 rounded-xs border-2 border-border-strong bg-bg-surface">
          <span className="font-mono text-[12px] font-bold uppercase">Closing Progress: {doneCount} / {items.length}</span>
          <button type="button" onClick={() => setChecks({})} className="px-3 py-1 rounded-xs border border-border-strong font-mono text-[11px] uppercase cursor-pointer">
            Reset
          </button>
        </div>
        <div className="space-y-2">
          {items.map((item) => (
            <label key={item} className="flex items-center gap-3 p-3 rounded-xs border-2 border-border-strong bg-bg-surface cursor-pointer">
              <input type="checkbox" checked={Boolean(checks[item])} onChange={(e) => setChecks((p) => ({ ...p, [item]: e.target.checked }))} />
              <span className={checks[item] ? "line-through text-text-muted" : ""}>{item}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }

  // working-days-calculator
  const holidaySet = new Set(
    holidays
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean)
  );
  const start = new Date(date1 + "T00:00:00");
  const end = new Date(date2 + "T00:00:00");
  let bizDays = 0;
  let totalDays = 0;
  if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end >= start) {
    const cur = new Date(start);
    while (cur <= end && totalDays < 5000) {
      totalDays++;
      const day = cur.getDay();
      const iso = cur.toISOString().slice(0, 10);
      if (day !== 0 && day !== 6 && !holidaySet.has(iso)) bizDays++;
      cur.setDate(cur.getDate() + 1);
    }
  }
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase mb-1">Start Date</label>
          <input type="date" className="input font-mono" value={date1} onChange={(e) => setDate1(e.target.value)} />
        </div>
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase mb-1">End Date</label>
          <input type="date" className="input font-mono" value={date2} onChange={(e) => setDate2(e.target.value)} />
        </div>
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase mb-1">Holidays (YYYY-MM-DD)</label>
          <input className="input font-mono" value={holidays} onChange={(e) => setHolidays(e.target.value)} />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-xs border-2 border-border-strong bg-bg-surface">
          <div className="font-mono text-[11px] uppercase text-text-muted">Business Working Days</div>
          <div className="text-[24px] font-bold font-mono text-primary">{bizDays}</div>
        </div>
        <div className="p-4 rounded-xs border-2 border-border-strong bg-bg-surface">
          <div className="font-mono text-[11px] uppercase text-text-muted">Total Calendar Days</div>
          <div className="text-[24px] font-bold font-mono">{totalDays}</div>
        </div>
        <div className="p-4 rounded-xs border-2 border-border-strong bg-bg-surface">
          <div className="font-mono text-[11px] uppercase text-text-muted">Weekends + Holidays</div>
          <div className="text-[24px] font-bold font-mono">{Math.max(0, totalDays - bizDays)}</div>
        </div>
      </div>
    </div>
  );
}
