"use client";

import { useMemo, useState } from "react";
import type { ToolUIProps } from "../tool-registry";

export function UtmBuilderTool({}: ToolUIProps) {
  const [baseUrl, setBaseUrl] = useState("https://fileswow.com");
  const [source, setSource] = useState("newsletter");
  const [medium, setMedium] = useState("email");
  const [campaign, setCampaign] = useState("spring_launch");
  const [term, setTerm] = useState("");
  const [content, setContent] = useState("");
  const [copied, setCopied] = useState(false);

  const builtUrl = useMemo(() => {
    const raw = baseUrl.trim();
    if (!raw) return "";
    try {
      const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
      const u = new URL(normalized);
      if (source.trim()) u.searchParams.set("utm_source", source.trim());
      if (medium.trim()) u.searchParams.set("utm_medium", medium.trim());
      if (campaign.trim()) u.searchParams.set("utm_campaign", campaign.trim());
      if (term.trim()) u.searchParams.set("utm_term", term.trim());
      if (content.trim()) u.searchParams.set("utm_content", content.trim());
      return u.toString();
    } catch {
      return "";
    }
  }, [baseUrl, source, medium, campaign, term, content]);

  const handleCopy = async () => {
    if (!builtUrl) return;
    try {
      await navigator.clipboard.writeText(builtUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
          Website URL *
        </label>
        <input
          type="url"
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          placeholder="https://example.com/landing-page"
          className="input"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
            utm_source *
          </label>
          <input
            type="text"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="google, newsletter, linkedin"
            className="input"
          />
        </div>
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
            utm_medium *
          </label>
          <input
            type="text"
            value={medium}
            onChange={(e) => setMedium(e.target.value)}
            placeholder="cpc, email, social"
            className="input"
          />
        </div>
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
            utm_campaign *
          </label>
          <input
            type="text"
            value={campaign}
            onChange={(e) => setCampaign(e.target.value)}
            placeholder="summer_sale"
            className="input"
          />
        </div>
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
            utm_term (optional)
          </label>
          <input
            type="text"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="paid keywords"
            className="input"
          />
        </div>
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
            utm_content (optional)
          </label>
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="banner_top, cta_red"
            className="input"
          />
        </div>
      </div>

      <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong shadow-[3px_3px_0px_var(--shadow-color)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">
            Generated Campaign URL
          </span>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!builtUrl}
            className="btn-primary !min-h-8 px-4 py-1 text-[12px]"
          >
            {copied ? "Copied ✓" : "Copy URL"}
          </button>
        </div>
        <p className="font-mono text-[13px] break-all text-text-primary bg-bg-surface p-3 rounded-xs border border-border-strong">
          {builtUrl || "Enter a valid destination URL above."}
        </p>
      </div>
    </div>
  );
}

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const SCALES = ["", "Thousand", "Million", "Billion", "Trillion"];

function underThousandToWords(n: number): string {
  const parts: string[] = [];
  const hundreds = Math.floor(n / 100);
  const rem = n % 100;
  if (hundreds > 0) parts.push(`${ONES[hundreds]} Hundred`);
  if (rem > 0) {
    if (rem < 20) {
      parts.push(ONES[rem]);
    } else {
      const t = Math.floor(rem / 10);
      const o = rem % 10;
      parts.push(o > 0 ? `${TENS[t]}-${ONES[o]}` : TENS[t]);
    }
  }
  return parts.join(" ");
}

function integerToWords(num: number): string {
  if (num === 0) return "Zero";
  let n = Math.floor(Math.abs(num));
  const groups: string[] = [];
  let scaleIdx = 0;
  while (n > 0 && scaleIdx < SCALES.length) {
    const chunk = n % 1000;
    if (chunk > 0) {
      const words = underThousandToWords(chunk);
      groups.unshift(SCALES[scaleIdx] ? `${words} ${SCALES[scaleIdx]}` : words);
    }
    n = Math.floor(n / 1000);
    scaleIdx++;
  }
  return groups.join(" ");
}

const CURRENCY_UNITS: Record<string, { major: string; minor: string }> = {
  USD: { major: "Dollars", minor: "Cents" },
  EUR: { major: "Euros", minor: "Cents" },
  GBP: { major: "Pounds", minor: "Pence" },
  INR: { major: "Rupees", minor: "Paise" },
  NPR: { major: "Rupees", minor: "Paisa" },
  NONE: { major: "", minor: "" },
};

export function AmountInWordsTool({}: ToolUIProps) {
  const [amountStr, setAmountStr] = useState("12450.75");
  const [currency, setCurrency] = useState("USD");
  const [copied, setCopied] = useState(false);

  const words = useMemo(() => {
    const parsed = Number(amountStr.replace(/,/g, ""));
    if (!Number.isFinite(parsed) || parsed < 0 || parsed >= 1e15) {
      return "Enter a valid non-negative amount below 1 quadrillion.";
    }
    const whole = Math.floor(parsed);
    const cents = Math.round((parsed - whole) * 100);
    const unit = CURRENCY_UNITS[currency] ?? CURRENCY_UNITS.USD;

    if (currency === "NONE") {
      return cents > 0
        ? `${integerToWords(whole)} Point ${String(cents).padStart(2, "0")}`
        : integerToWords(whole);
    }

    const wholePart = `${integerToWords(whole)} ${unit.major}`;
    const centPart = cents > 0 ? ` and ${integerToWords(cents)} ${unit.minor}` : "";
    return `${wholePart}${centPart} Only`;
  }, [amountStr, currency]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(words);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="sm:col-span-2">
          <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
            Numeric Amount
          </label>
          <input
            type="text"
            inputMode="decimal"
            value={amountStr}
            onChange={(e) => setAmountStr(e.target.value)}
            placeholder="12450.75"
            className="input font-mono text-[18px]"
          />
        </div>
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
            Currency Format
          </label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="input"
          >
            <option value="USD">USD (Dollars / Cents)</option>
            <option value="EUR">EUR (Euros / Cents)</option>
            <option value="GBP">GBP (Pounds / Pence)</option>
            <option value="INR">INR (Rupees / Paise)</option>
            <option value="NPR">NPR (Rupees / Paisa)</option>
            <option value="NONE">Plain Number</option>
          </select>
        </div>
      </div>

      <div className="p-5 rounded-xs bg-bg-warm border-2 border-border-strong shadow-[3px_3px_0px_var(--shadow-color)] space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">
            Written Amount
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="btn-primary !min-h-8 px-4 py-1 text-[12px]"
          >
            {copied ? "Copied ✓" : "Copy Words"}
          </button>
        </div>
        <p className="text-[19px] font-bold text-text-primary leading-snug">
          {words}
        </p>
      </div>
    </div>
  );
}
