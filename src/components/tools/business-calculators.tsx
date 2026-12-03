"use client";

import { useMemo, useState } from "react";
import type { ToolUIProps } from "../tool-registry";

export type BusinessCalcKind =
  | "profit-margin"
  | "markup-calculator"
  | "break-even-calculator"
  | "revenue-calculator"
  | "commission-calculator"
  | "salary-calculator"
  | "roi-calculator"
  | "roas-calculator"
  | "conversion-rate"
  | "ctr-calculator"
  | "cpm-calculator"
  | "cpc-calculator"
  | "freelance-rate-calculator"
  | "simple-interest"
  | "vat-calculator"
  | "mortgage-calculator"
  | "compound-interest"
  | "loan-emi-calculator"
  | "discount-calculator"
  | "sales-tax-calculator"
  | "gst-calculator"
  | "cagr-calculator"
  | "payback-period"
  | "cac-calculator"
  | "ltv-calculator"
  | "churn-rate-calculator"
  | "mrr-arr-calculator"
  | "burn-rate-calculator"
  | "gross-net-pay"
  | "overtime-calculator"
  | "tip-split-calculator"
  | "currency-margin"
  | "unit-price-calculator"
  | "inventory-turnover"
  | "reorder-point"
  | "ebitda-calculator"
  | "ebay-etsy-fee-calculator"
  | "stripe-fee-calculator"
  | "daily-sales-reconciliation"
  | "break-even-roas"
  | "shopify-fee-calculator"
  | "amazon-fba-calculator"
  | "bundle-pricing-calculator"
  | "cash-flow-forecast"
  | "lease-vs-buy"
  | "employee-cost-calculator";

interface KpiItem {
  label: string;
  value: string;
  accent?: boolean;
}

function fmtMoney(n: number): string {
  if (!Number.isFinite(n)) return "$0.00";
  return n.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
}

function fmtNum(n: number, decimals = 2): string {
  if (!Number.isFinite(n)) return "0";
  return n.toLocaleString(undefined, { maximumFractionDigits: decimals });
}

function fmtPct(n: number): string {
  if (!Number.isFinite(n)) return "0.00%";
  return `${n.toFixed(2)}%`;
}

export function BusinessCalculator({
  kind,
}: ToolUIProps & { kind: BusinessCalcKind }) {
  // Shared numeric states (initialized with realistic defaults)
  const [a, setA] = useState<number>(() => {
    switch (kind) {
      case "profit-margin":
      case "markup-calculator":
        return 60;
      case "break-even-calculator":
        return 10000;
      case "revenue-calculator":
        return 5000;
      case "commission-calculator":
        return 25000;
      case "salary-calculator":
        return 45;
      case "roi-calculator":
        return 5000;
      case "roas-calculator":
        return 1200;
      case "conversion-rate":
        return 10000;
      case "ctr-calculator":
        return 50000;
      case "cpm-calculator":
        return 450;
      case "cpc-calculator":
        return 600;
      case "freelance-rate-calculator":
        return 90000;
      case "simple-interest":
        return 10000;
      case "vat-calculator":
        return 100;
      case "mortgage-calculator":
        return 350000;
      case "compound-interest":
      case "loan-emi-calculator":
      case "cagr-calculator":
        return 10000;
      case "discount-calculator":
      case "sales-tax-calculator":
      case "gst-calculator":
      case "tip-split-calculator":
        return 120;
      case "payback-period":
      case "burn-rate-calculator":
        return 50000;
      case "cac-calculator":
      case "mrr-arr-calculator":
        return 15000;
      case "ltv-calculator":
        return 99;
      case "churn-rate-calculator":
        return 400;
      case "gross-net-pay":
        return 6000;
      case "overtime-calculator":
        return 30;
      case "currency-margin":
        return 1.085;
      case "unit-price-calculator":
        return 12.99;
      case "inventory-turnover":
        return 180000;
      case "reorder-point":
        return 25;
      case "ebitda-calculator":
        return 500000;
      case "ebay-etsy-fee-calculator":
        return 65;
      case "stripe-fee-calculator":
        return 100;
      case "daily-sales-reconciliation":
        return 200;
      case "break-even-roas":
      case "shopify-fee-calculator":
        return 80;
      case "amazon-fba-calculator":
        return 49;
      case "bundle-pricing-calculator":
        return 18;
      case "cash-flow-forecast":
        return 25000;
      case "lease-vs-buy":
        return 12000;
      case "employee-cost-calculator":
        return 65000;
    }
  });

  const [b, setB] = useState<number>(() => {
    switch (kind) {
      case "profit-margin":
        return 100;
      case "markup-calculator":
        return 50;
      case "break-even-calculator":
        return 25;
      case "revenue-calculator":
        return 8;
      case "commission-calculator":
        return 12;
      case "salary-calculator":
        return 40;
      case "roi-calculator":
        return 7200;
      case "roas-calculator":
        return 4800;
      case "conversion-rate":
        return 320;
      case "ctr-calculator":
        return 1250;
      case "cpm-calculator":
        return 100000;
      case "cpc-calculator":
        return 400;
      case "freelance-rate-calculator":
        return 12000;
      case "simple-interest":
        return 6;
      case "vat-calculator":
        return 13;
      case "mortgage-calculator":
        return 6.25;
      case "compound-interest":
        return 8;
      case "loan-emi-calculator":
        return 9.5;
      case "discount-calculator":
        return 25;
      case "sales-tax-calculator":
        return 8.25;
      case "gst-calculator":
        return 18;
      case "cagr-calculator":
        return 22500;
      case "payback-period":
        return 12500;
      case "cac-calculator":
        return 60;
      case "ltv-calculator":
        return 80;
      case "churn-rate-calculator":
        return 14;
      case "mrr-arr-calculator":
        return 2500;
      case "burn-rate-calculator":
        return 8000;
      case "gross-net-pay":
        return 22;
      case "overtime-calculator":
        return 40;
      case "tip-split-calculator":
        return 18;
      case "currency-margin":
        return 1.045;
      case "unit-price-calculator":
        return 500;
      case "inventory-turnover":
        return 32000;
      case "reorder-point":
        return 14;
      case "ebitda-calculator":
        return 340000;
      case "ebay-etsy-fee-calculator":
        return 18;
      case "stripe-fee-calculator":
        return 2.9;
      case "daily-sales-reconciliation":
        return 1450;
      case "break-even-roas":
        return 28;
      case "shopify-fee-calculator":
        return 24;
      case "amazon-fba-calculator":
        return 12;
      case "bundle-pricing-calculator":
        return 14;
      case "cash-flow-forecast":
        return 18000;
      case "lease-vs-buy":
        return 380;
      case "employee-cost-calculator":
        return 12;
    }
  });

  const [c, setC] = useState<number>(() => {
    switch (kind) {
      case "break-even-calculator":
        return 75;
      case "revenue-calculator":
        return 12;
      case "commission-calculator":
        return 2000;
      case "salary-calculator":
        return 52;
      case "roi-calculator":
        return 2;
      case "freelance-rate-calculator":
        return 22;
      case "simple-interest":
        return 3;
      case "mortgage-calculator":
        return 30;
      case "compound-interest":
        return 10;
      case "loan-emi-calculator":
        return 36;
      case "discount-calculator":
        return 8;
      case "cagr-calculator":
        return 5;
      case "ltv-calculator":
        return 3.5;
      case "mrr-arr-calculator":
        return 1200;
      case "burn-rate-calculator":
        return 14500;
      case "gross-net-pay":
        return 500;
      case "overtime-calculator":
        return 8;
      case "tip-split-calculator":
        return 4;
      case "currency-margin":
        return 10000;
      case "unit-price-calculator":
        return 21.99;
      case "inventory-turnover":
        return 28000;
      case "reorder-point":
        return 5;
      case "ebitda-calculator":
        return 25000;
      case "ebay-etsy-fee-calculator":
        return 13.25;
      case "stripe-fee-calculator":
        return 0.3;
      case "daily-sales-reconciliation":
        return 185;
      case "break-even-roas":
        return 12;
      case "shopify-fee-calculator":
        return 2.9;
      case "amazon-fba-calculator":
        return 15;
      case "bundle-pricing-calculator":
        return 75;
      case "cash-flow-forecast":
        return 14500;
      case "lease-vs-buy":
        return 36;
      case "employee-cost-calculator":
        return 6000;
      default:
        return 0;
    }
  });

  const [d, setD] = useState<number>(() => {
    if (kind === "freelance-rate-calculator") return 220;
    if (kind === "compound-interest") return 200;
    if (kind === "overtime-calculator") return 1.5;
    if (kind === "unit-price-calculator") return 1000;
    if (kind === "ebay-etsy-fee-calculator") return 8;
    if (kind === "daily-sales-reconciliation") return 1460;
    if (kind === "shopify-fee-calculator") return 8;
    if (kind === "amazon-fba-calculator") return 6.5;
    if (kind === "cash-flow-forecast") return 4;
    if (kind === "lease-vs-buy") return 2000;
    if (kind === "employee-cost-calculator") return 3000;
    return 0;
  });

  const [mode, setMode] = useState<string>("add");
  const [salaryPeriod, setSalaryPeriod] = useState<"hour" | "week" | "month" | "year">("hour");

  const result = useMemo<{
    kpis: KpiItem[];
    rows?: Array<{ col1: string; col2: string; col3: string }>;
    headers?: [string, string, string];
  }>(() => {
    switch (kind) {
      case "profit-margin": {
        const cost = a;
        const price = b;
        const profit = price - cost;
        const margin = price > 0 ? (profit / price) * 100 : 0;
        const markup = cost > 0 ? (profit / cost) * 100 : 0;
        return {
          kpis: [
            { label: "Gross Profit", value: fmtMoney(profit), accent: true },
            { label: "Gross Margin", value: fmtPct(margin) },
            { label: "Markup", value: fmtPct(markup) },
          ],
        };
      }
      case "markup-calculator": {
        const cost = a;
        const markupPct = b;
        const profit = cost * (markupPct / 100);
        const price = cost + profit;
        const margin = price > 0 ? (profit / price) * 100 : 0;
        return {
          kpis: [
            { label: "Selling Price", value: fmtMoney(price), accent: true },
            { label: "Profit / Unit", value: fmtMoney(profit) },
            { label: "Gross Margin", value: fmtPct(margin) },
          ],
        };
      }
      case "break-even-calculator": {
        const fixed = a;
        const variable = b;
        const price = c;
        const contrib = price - variable;
        const units = contrib > 0 ? Math.ceil(fixed / contrib) : 0;
        const revenue = units * price;
        return {
          kpis: [
            { label: "Break-even Units", value: contrib > 0 ? fmtNum(units, 0) : "N/A", accent: true },
            { label: "Break-even Revenue", value: contrib > 0 ? fmtMoney(revenue) : "N/A" },
            { label: "Contribution Margin", value: fmtMoney(contrib) },
          ],
        };
      }
      case "revenue-calculator": {
        const startRev = a;
        const growthPct = b;
        const months = Math.min(60, Math.max(1, Math.round(c)));
        let curr = startRev;
        let total = 0;
        const rows: Array<{ col1: string; col2: string; col3: string }> = [];
        for (let m = 1; m <= months; m++) {
          total += curr;
          rows.push({
            col1: `Month ${m}`,
            col2: fmtMoney(curr),
            col3: fmtMoney(total),
          });
          curr = curr * (1 + growthPct / 100);
        }
        const finalMonthly = startRev * Math.pow(1 + growthPct / 100, months - 1);
        return {
          kpis: [
            { label: `Month ${months} Revenue`, value: fmtMoney(finalMonthly), accent: true },
            { label: `${months}-Month Cumulative`, value: fmtMoney(total) },
            { label: "Annualized Run Rate", value: fmtMoney(finalMonthly * 12) },
          ],
          headers: ["Period", "Monthly Revenue", "Cumulative"],
          rows,
        };
      }
      case "commission-calculator": {
        const sales = a;
        const commPct = b;
        const base = c;
        const comm = sales * (commPct / 100);
        const total = base + comm;
        return {
          kpis: [
            { label: "Commission Earned", value: fmtMoney(comm), accent: true },
            { label: "Total Earnings", value: fmtMoney(total) },
            { label: "Base Pay", value: fmtMoney(base) },
          ],
        };
      }
      case "salary-calculator": {
        const hoursPerWeek = Math.max(1, b);
        const weeksPerYear = Math.max(1, c);
        const annualHours = hoursPerWeek * weeksPerYear;
        let annual = 0;
        if (salaryPeriod === "hour") annual = a * annualHours;
        if (salaryPeriod === "week") annual = a * weeksPerYear;
        if (salaryPeriod === "month") annual = a * 12;
        if (salaryPeriod === "year") annual = a;
        const hourly = annual / annualHours;
        const weekly = annual / weeksPerYear;
        const biweekly = weekly * 2;
        const monthly = annual / 12;
        return {
          kpis: [
            { label: "Annual Salary", value: fmtMoney(annual), accent: true },
            { label: "Monthly Pay", value: fmtMoney(monthly) },
            { label: "Hourly Rate", value: fmtMoney(hourly) },
          ],
          headers: ["Pay Period", "Gross Amount", "Basis"],
          rows: [
            { col1: "Hourly", col2: fmtMoney(hourly), col3: `${hoursPerWeek} hrs/wk` },
            { col1: "Weekly", col2: fmtMoney(weekly), col3: `${weeksPerYear} wks/yr` },
            { col1: "Bi-weekly", col2: fmtMoney(biweekly), col3: "2 weeks" },
            { col1: "Monthly", col2: fmtMoney(monthly), col3: "12 months" },
            { col1: "Annual", col2: fmtMoney(annual), col3: `${fmtNum(annualHours, 0)} hrs/yr` },
          ],
        };
      }
      case "roi-calculator": {
        const invested = a;
        const returned = b;
        const years = Math.max(0.1, c);
        const profit = returned - invested;
        const roi = invested > 0 ? (profit / invested) * 100 : 0;
        const annualized =
          invested > 0 && returned > 0
            ? (Math.pow(returned / invested, 1 / years) - 1) * 100
            : 0;
        return {
          kpis: [
            { label: "Total ROI", value: fmtPct(roi), accent: true },
            { label: "Net Profit", value: fmtMoney(profit) },
            { label: "Annualized ROI", value: fmtPct(annualized) },
          ],
        };
      }
      case "roas-calculator": {
        const spend = a;
        const rev = b;
        const roas = spend > 0 ? rev / spend : 0;
        const roasPct = roas * 100;
        const net = rev - spend;
        return {
          kpis: [
            { label: "ROAS Ratio", value: `${roas.toFixed(2)}x`, accent: true },
            { label: "ROAS %", value: fmtPct(roasPct) },
            { label: "Net Ad Revenue", value: fmtMoney(net) },
          ],
        };
      }
      case "conversion-rate": {
        const visitors = a;
        const conv = b;
        const rate = visitors > 0 ? (conv / visitors) * 100 : 0;
        const perConv = conv > 0 ? visitors / conv : 0;
        return {
          kpis: [
            { label: "Conversion Rate", value: fmtPct(rate), accent: true },
            { label: "Visitors / Conversion", value: fmtNum(perConv, 1) },
            { label: "Total Conversions", value: fmtNum(conv, 0) },
          ],
        };
      }
      case "ctr-calculator": {
        const impressions = a;
        const clicks = b;
        const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
        return {
          kpis: [
            { label: "Click-Through Rate", value: fmtPct(ctr), accent: true },
            { label: "Total Clicks", value: fmtNum(clicks, 0) },
            { label: "Impressions", value: fmtNum(impressions, 0) },
          ],
        };
      }
      case "cpm-calculator": {
        const cost = a;
        const impressions = b;
        const cpm = impressions > 0 ? (cost / impressions) * 1000 : 0;
        return {
          kpis: [
            { label: "CPM (Per 1,000)", value: fmtMoney(cpm), accent: true },
            { label: "Total Cost", value: fmtMoney(cost) },
            { label: "Impressions", value: fmtNum(impressions, 0) },
          ],
        };
      }
      case "cpc-calculator": {
        const cost = a;
        const clicks = b;
        const cpc = clicks > 0 ? cost / clicks : 0;
        return {
          kpis: [
            { label: "Cost Per Click", value: fmtMoney(cpc), accent: true },
            { label: "Total Spend", value: fmtMoney(cost) },
            { label: "Total Clicks", value: fmtNum(clicks, 0) },
          ],
        };
      }
      case "freelance-rate-calculator": {
        const targetNet = a;
        const expenses = b;
        const taxPct = Math.min(80, Math.max(0, c));
        const billableDays = Math.max(1, d);
        const grossNeeded = (targetNet + expenses) / Math.max(0.1, 1 - taxPct / 100);
        const dayRate = grossNeeded / billableDays;
        const hourlyRate = dayRate / 8;
        return {
          kpis: [
            { label: "Hourly Rate", value: fmtMoney(hourlyRate), accent: true },
            { label: "Day Rate (8h)", value: fmtMoney(dayRate) },
            { label: "Annual Gross Goal", value: fmtMoney(grossNeeded) },
          ],
        };
      }
      case "simple-interest": {
        const principal = a;
        const rate = b;
        const years = c;
        const interest = principal * (rate / 100) * years;
        const total = principal + interest;
        return {
          kpis: [
            { label: "Total Interest", value: fmtMoney(interest), accent: true },
            { label: "Final Amount", value: fmtMoney(total) },
            { label: "Principal", value: fmtMoney(principal) },
          ],
        };
      }
      case "vat-calculator": {
        const amount = a;
        const rate = b;
        let net = amount;
        let tax = 0;
        let gross = amount;
        if (mode === "add") {
          net = amount;
          tax = amount * (rate / 100);
          gross = net + tax;
        } else {
          gross = amount;
          net = amount / (1 + rate / 100);
          tax = gross - net;
        }
        return {
          kpis: [
            { label: mode === "add" ? "Gross Total" : "Net Price", value: fmtMoney(mode === "add" ? gross : net), accent: true },
            { label: `Tax (${rate}%)`, value: fmtMoney(tax) },
            { label: mode === "add" ? "Net Price" : "Gross Total", value: fmtMoney(mode === "add" ? net : gross) },
          ],
        };
      }
      case "mortgage-calculator": {
        const principal = Math.max(0, a);
        const annualRate = Math.max(0, b);
        const years = Math.max(1, Math.min(50, Math.round(c)));
        const r = annualRate / 100 / 12;
        const n = years * 12;
        const monthly =
          r > 0
            ? (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
            : principal / n;
        const totalPaid = monthly * n;
        const totalInterest = totalPaid - principal;

        const rows: Array<{ col1: string; col2: string; col3: string }> = [];
        let balance = principal;
        for (let yr = 1; yr <= years; yr++) {
          let yrInterest = 0;
          let yrPrincipal = 0;
          for (let m = 0; m < 12; m++) {
            const intPay = balance * r;
            const prinPay = Math.min(balance, monthly - intPay);
            yrInterest += intPay;
            yrPrincipal += prinPay;
            balance = Math.max(0, balance - prinPay);
          }
          rows.push({
            col1: `Year ${yr}`,
            col2: fmtMoney(yrPrincipal + yrInterest),
            col3: fmtMoney(balance),
          });
        }
        return {
          kpis: [
            { label: "Monthly Payment", value: fmtMoney(monthly), accent: true },
            { label: "Total Interest", value: fmtMoney(totalInterest) },
            { label: "Total Cost", value: fmtMoney(totalPaid) },
          ],
          headers: ["Year", "Annual Payments", "Remaining Balance"],
          rows,
        };
      }
      case "compound-interest": {
        const principal = a;
        const rate = b / 100;
        const years = Math.min(60, Math.max(1, Math.round(c)));
        const monthlyContrib = d;
        let bal = principal;
        let totalContrib = principal;
        const rows: Array<{ col1: string; col2: string; col3: string }> = [];
        const mr = rate / 12;
        for (let y = 1; y <= years; y++) {
          for (let m = 0; m < 12; m++) {
            bal = bal * (1 + mr) + monthlyContrib;
            totalContrib += monthlyContrib;
          }
          rows.push({
            col1: `Year ${y}`,
            col2: fmtMoney(totalContrib),
            col3: fmtMoney(bal),
          });
        }
        const interest = bal - totalContrib;
        return {
          kpis: [
            { label: "Future Value", value: fmtMoney(bal), accent: true },
            { label: "Total Contributions", value: fmtMoney(totalContrib) },
            { label: "Total Interest Earned", value: fmtMoney(interest) },
          ],
          headers: ["Year", "Principal + Contrib", "Balance"],
          rows,
        };
      }
      case "loan-emi-calculator": {
        const principal = a;
        const r = b / 100 / 12;
        const months = Math.max(1, Math.round(c));
        const emi =
          r === 0
            ? principal / months
            : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
        const total = emi * months;
        const interest = total - principal;
        return {
          kpis: [
            { label: "Monthly EMI", value: fmtMoney(emi), accent: true },
            { label: "Total Interest", value: fmtMoney(interest) },
            { label: "Total Repayment", value: fmtMoney(total) },
          ],
        };
      }
      case "discount-calculator": {
        const orig = a;
        const discPct = b;
        const taxPct = c;
        const saved = orig * (discPct / 100);
        const afterDisc = orig - saved;
        const tax = afterDisc * (taxPct / 100);
        const finalPrice = afterDisc + tax;
        return {
          kpis: [
            { label: "Final Price", value: fmtMoney(finalPrice), accent: true },
            { label: "You Save", value: fmtMoney(saved) },
            { label: "Sale Price (Pre-Tax)", value: fmtMoney(afterDisc) },
          ],
        };
      }
      case "sales-tax-calculator":
      case "gst-calculator": {
        const amount = a;
        const rate = b;
        if (mode === "add") {
          const tax = amount * (rate / 100);
          const gross = amount + tax;
          return {
            kpis: [
              { label: "Total (Tax Included)", value: fmtMoney(gross), accent: true },
              { label: kind === "gst-calculator" ? "GST Amount" : "Tax Amount", value: fmtMoney(tax) },
              { label: kind === "gst-calculator" ? "CGST / SGST (50/50)" : "Pre-Tax Price", value: kind === "gst-calculator" ? `${fmtMoney(tax / 2)} each` : fmtMoney(amount) },
            ],
          };
        }
        const net = amount / (1 + rate / 100);
        const tax = amount - net;
        return {
          kpis: [
            { label: "Pre-Tax Price", value: fmtMoney(net), accent: true },
            { label: kind === "gst-calculator" ? "GST Amount" : "Tax Amount", value: fmtMoney(tax) },
            { label: kind === "gst-calculator" ? "CGST / SGST (50/50)" : "Gross Total", value: kind === "gst-calculator" ? `${fmtMoney(tax / 2)} each` : fmtMoney(amount) },
          ],
        };
      }
      case "cagr-calculator": {
        const begin = a;
        const end = b;
        const years = Math.max(0.01, c);
        const cagr = begin > 0 && end > 0 ? (Math.pow(end / begin, 1 / years) - 1) * 100 : 0;
        const absGrowth = begin > 0 ? ((end - begin) / begin) * 100 : 0;
        return {
          kpis: [
            { label: "CAGR", value: fmtPct(cagr), accent: true },
            { label: "Total Growth", value: fmtPct(absGrowth) },
            { label: "Net Gain", value: fmtMoney(end - begin) },
          ],
        };
      }
      case "payback-period": {
        const inv = a;
        const annualCf = b;
        const years = annualCf > 0 ? inv / annualCf : 0;
        const wholeYears = Math.floor(years);
        const remMonths = Math.round((years - wholeYears) * 12);
        return {
          kpis: [
            { label: "Payback Period", value: annualCf > 0 ? `${wholeYears}y ${remMonths}m` : "N/A", accent: true },
            { label: "Exact Years", value: fmtNum(years, 2) },
            { label: "Annual Return %", value: inv > 0 ? fmtPct((annualCf / inv) * 100) : "0%" },
          ],
        };
      }
      case "cac-calculator": {
        const spend = a;
        const customers = b;
        const cac = customers > 0 ? spend / customers : 0;
        return {
          kpis: [
            { label: "Customer Acquisition Cost", value: fmtMoney(cac), accent: true },
            { label: "Customers Acquired", value: fmtNum(customers, 0) },
            { label: "Total Spend", value: fmtMoney(spend) },
          ],
        };
      }
      case "ltv-calculator": {
        const arpu = a;
        const margin = b / 100;
        const churn = c / 100;
        const ltv = churn > 0 ? (arpu * margin) / churn : 0;
        const lifespanMonths = churn > 0 ? 1 / churn : 0;
        return {
          kpis: [
            { label: "Customer LTV", value: fmtMoney(ltv), accent: true },
            { label: "Avg Lifespan (Months)", value: fmtNum(lifespanMonths, 1) },
            { label: "Monthly Gross Profit", value: fmtMoney(arpu * margin) },
          ],
        };
      }
      case "churn-rate-calculator": {
        const startCust = a;
        const lostCust = b;
        const monthlyChurn = startCust > 0 ? (lostCust / startCust) * 100 : 0;
        const retention = Math.max(0, 100 - monthlyChurn);
        const annualChurn = (1 - Math.pow(1 - monthlyChurn / 100, 12)) * 100;
        return {
          kpis: [
            { label: "Monthly Churn Rate", value: fmtPct(monthlyChurn), accent: true },
            { label: "Retention Rate", value: fmtPct(retention) },
            { label: "Implied Annual Churn", value: fmtPct(annualChurn) },
          ],
        };
      }
      case "mrr-arr-calculator": {
        const baseMrr = a;
        const newMrr = b;
        const churnedMrr = c;
        const netNew = newMrr - churnedMrr;
        const endingMrr = baseMrr + netNew;
        const arr = endingMrr * 12;
        return {
          kpis: [
            { label: "Ending MRR", value: fmtMoney(endingMrr), accent: true },
            { label: "Annualized Run Rate (ARR)", value: fmtMoney(arr) },
            { label: "Net New MRR", value: fmtMoney(netNew) },
          ],
        };
      }
      case "burn-rate-calculator": {
        const cash = a;
        const monthlyRev = b;
        const monthlyExp = c;
        const netBurn = monthlyExp - monthlyRev;
        const runway = netBurn > 0 ? cash / netBurn : Infinity;
        return {
          kpis: [
            { label: "Net Monthly Burn", value: fmtMoney(netBurn), accent: true },
            { label: "Cash Runway", value: Number.isFinite(runway) ? `${fmtNum(runway, 1)} months` : "Cash-Flow Positive" },
            { label: "Gross Burn", value: fmtMoney(monthlyExp) },
          ],
        };
      }
      case "gross-net-pay": {
        const gross = a;
        const taxPct = b;
        const preTax = c;
        const taxable = Math.max(0, gross - preTax);
        const tax = taxable * (taxPct / 100);
        const net = gross - preTax - tax;
        return {
          kpis: [
            { label: "Net Take-Home Pay", value: fmtMoney(net), accent: true },
            { label: "Estimated Tax", value: fmtMoney(tax) },
            { label: "Annualized Net Pay", value: fmtMoney(net * 12) },
          ],
        };
      }
      case "overtime-calculator": {
        const rate = a;
        const regHours = b;
        const otHours = c;
        const mult = d || 1.5;
        const regPay = rate * regHours;
        const otPay = rate * mult * otHours;
        const total = regPay + otPay;
        return {
          kpis: [
            { label: "Total Gross Pay", value: fmtMoney(total), accent: true },
            { label: "Regular Pay", value: fmtMoney(regPay) },
            { label: "Overtime Pay", value: fmtMoney(otPay) },
          ],
        };
      }
      case "tip-split-calculator": {
        const bill = a;
        const tipPct = b;
        const people = Math.max(1, Math.round(c));
        const tip = bill * (tipPct / 100);
        const total = bill + tip;
        const perPerson = total / people;
        return {
          kpis: [
            { label: "Per Person Total", value: fmtMoney(perPerson), accent: true },
            { label: "Tip Amount", value: fmtMoney(tip) },
            { label: "Grand Total", value: fmtMoney(total) },
          ],
        };
      }
      case "currency-margin": {
        const midRate = a;
        const offeredRate = b;
        const amount = c;
        const spreadPct = midRate > 0 ? ((midRate - offeredRate) / midRate) * 100 : 0;
        const fairConverted = amount * midRate;
        const actualConverted = amount * offeredRate;
        const hiddenFee = fairConverted - actualConverted;
        return {
          kpis: [
            { label: "Hidden FX Markup", value: fmtPct(spreadPct), accent: true },
            { label: "FX Cost on Transfer", value: fmtNum(hiddenFee, 2) },
            { label: "You Receive", value: fmtNum(actualConverted, 2) },
          ],
        };
      }
      case "unit-price-calculator": {
        const p1 = a;
        const q1 = b;
        const p2 = c;
        const q2 = d;
        const u1 = q1 > 0 ? p1 / q1 : 0;
        const u2 = q2 > 0 ? p2 / q2 : 0;
        const winner = u1 > 0 && u2 > 0 ? (u1 < u2 ? "Option A is cheaper" : u2 < u1 ? "Option B is cheaper" : "Equal unit price") : "Enter quantities";
        return {
          kpis: [
            { label: "Best Value", value: winner, accent: true },
            { label: "Option A / Unit", value: `$${fmtNum(u1, 4)}` },
            { label: "Option B / Unit", value: `$${fmtNum(u2, 4)}` },
          ],
        };
      }
      case "inventory-turnover": {
        const cogs = a;
        const beginInv = b;
        const endInv = c;
        const avgInv = (beginInv + endInv) / 2;
        const turnover = avgInv > 0 ? cogs / avgInv : 0;
        const dio = turnover > 0 ? 365 / turnover : 0;
        return {
          kpis: [
            { label: "Inventory Turnover", value: `${fmtNum(turnover, 2)}x`, accent: true },
            { label: "Days Inventory (DIO)", value: `${fmtNum(dio, 1)} days` },
            { label: "Average Inventory", value: fmtMoney(avgInv) },
          ],
        };
      }
      case "reorder-point": {
        const dailySales = a;
        const leadDays = b;
        const safetyDays = c;
        const safetyStock = dailySales * safetyDays;
        const rop = dailySales * leadDays + safetyStock;
        return {
          kpis: [
            { label: "Reorder Point (Units)", value: fmtNum(Math.ceil(rop), 0), accent: true },
            { label: "Lead Time Demand", value: fmtNum(Math.ceil(dailySales * leadDays), 0) },
            { label: "Safety Stock", value: fmtNum(Math.ceil(safetyStock), 0) },
          ],
        };
      }
      case "ebitda-calculator": {
        const rev = a;
        const opEx = b;
        const da = c;
        const operatingIncome = rev - opEx;
        const ebitda = operatingIncome + da;
        const margin = rev > 0 ? (ebitda / rev) * 100 : 0;
        return {
          kpis: [
            { label: "EBITDA", value: fmtMoney(ebitda), accent: true },
            { label: "EBITDA Margin", value: fmtPct(margin) },
            { label: "Operating Profit (EBIT)", value: fmtMoney(operatingIncome) },
          ],
        };
      }
      case "ebay-etsy-fee-calculator": {
        const sale = a;
        const cogs = b;
        const feePct = c;
        const shipping = d;
        const fees = sale * (feePct / 100);
        const netProfit = sale - cogs - fees - shipping;
        const margin = sale > 0 ? (netProfit / sale) * 100 : 0;
        return {
          kpis: [
            { label: "Net Profit", value: fmtMoney(netProfit), accent: true },
            { label: "Platform Fees", value: fmtMoney(fees) },
            { label: "Net Margin", value: fmtPct(margin) },
          ],
        };
      }
      case "stripe-fee-calculator": {
        const targetAmount = a;
        const pct = b / 100;
        const fixed = c;
        const standardFee = targetAmount * pct + fixed;
        const netAfterFee = targetAmount - standardFee;
        const grossToCharge = pct < 1 ? (targetAmount + fixed) / (1 - pct) : targetAmount;
        return {
          kpis: [
            { label: "Processing Fee", value: fmtMoney(standardFee), accent: true },
            { label: "You Net (If Charging Input)", value: fmtMoney(netAfterFee) },
            { label: "Charge to Net Exact Input", value: fmtMoney(grossToCharge) },
          ],
        };
      }
      case "daily-sales-reconciliation": {
        const opening = a;
        const cashSales = b;
        const payouts = c;
        const counted = d;
        const expected = opening + cashSales - payouts;
        const variance = counted - expected;
        return {
          kpis: [
            { label: "Expected Drawer Cash", value: fmtMoney(expected), accent: true },
            { label: "Counted Cash", value: fmtMoney(counted) },
            { label: variance === 0 ? "Exact Match" : variance > 0 ? "Cash Over" : "Cash Short", value: fmtMoney(variance) },
          ],
        };
      }
      case "break-even-roas": {
        const price = a;
        const cogs = b;
        const fees = c;
        const profit = price - cogs - fees;
        const margin = price > 0 ? profit / price : 0;
        const beRoas = margin > 0 ? 1 / margin : 0;
        return {
          kpis: [
            { label: "Break-Even ROAS", value: beRoas > 0 ? `${fmtNum(beRoas, 2)}x` : "N/A", accent: true },
            { label: "Gross Margin", value: fmtPct(margin * 100) },
            { label: "Max CPA / Order", value: fmtMoney(Math.max(0, profit)) },
          ],
        };
      }
      case "shopify-fee-calculator": {
        const order = a;
        const cogs = b;
        const feePct = c;
        const shipping = d;
        const fees = order * (feePct / 100) + 0.3;
        const net = order - cogs - shipping - fees;
        const margin = order > 0 ? (net / order) * 100 : 0;
        return {
          kpis: [
            { label: "Net Profit", value: fmtMoney(net), accent: true },
            { label: "Payment Fees", value: fmtMoney(fees) },
            { label: "Net Margin", value: fmtPct(margin) },
          ],
        };
      }
      case "amazon-fba-calculator": {
        const sale = a;
        const cost = b;
        const refPct = c;
        const fbaFee = d;
        const refFee = sale * (refPct / 100);
        const net = sale - cost - refFee - fbaFee;
        const roi = cost > 0 ? (net / cost) * 100 : 0;
        return {
          kpis: [
            { label: "Net Profit / Unit", value: fmtMoney(net), accent: true },
            { label: "Total Amazon Fees", value: fmtMoney(refFee + fbaFee) },
            { label: "ROI on Cost", value: fmtPct(roi) },
          ],
        };
      }
      case "bundle-pricing-calculator": {
        const costA = a;
        const costB = b;
        const bundlePrice = c;
        const totalCost = costA + costB;
        const profit = bundlePrice - totalCost;
        const margin = bundlePrice > 0 ? (profit / bundlePrice) * 100 : 0;
        return {
          kpis: [
            { label: "Bundle Profit", value: fmtMoney(profit), accent: true },
            { label: "Bundle Margin", value: fmtPct(margin) },
            { label: "Combined COGS", value: fmtMoney(totalCost) },
          ],
        };
      }
      case "cash-flow-forecast": {
        const startCash = a;
        const inflow = b;
        const outflow = c;
        const growthPct = d;
        let cash = startCash;
        let curIn = inflow;
        const rows: Array<{ col1: string; col2: string; col3: string }> = [];
        for (let m = 1; m <= 12; m++) {
          const net = curIn - outflow;
          cash += net;
          rows.push({
            col1: `Month ${m}`,
            col2: fmtMoney(net),
            col3: fmtMoney(cash),
          });
          curIn = curIn * (1 + growthPct / 100);
        }
        return {
          kpis: [
            { label: "Month 12 Ending Cash", value: fmtMoney(cash), accent: true },
            { label: "Month 1 Net Cash Flow", value: fmtMoney(inflow - outflow) },
            { label: "12-Month Net Change", value: fmtMoney(cash - startCash) },
          ],
          headers: ["Month", "Net Cash Flow", "Ending Balance"],
          rows,
        };
      }
      case "lease-vs-buy": {
        const buyPrice = a;
        const monthlyLease = b;
        const months = Math.max(1, Math.round(c));
        const residual = d;
        const totalLease = monthlyLease * months;
        const netBuy = buyPrice - residual;
        const diff = totalLease - netBuy;
        return {
          kpis: [
            { label: diff > 0 ? "Buying Saves" : "Leasing Saves", value: fmtMoney(Math.abs(diff)), accent: true },
            { label: "Total Lease Cost", value: fmtMoney(totalLease) },
            { label: "Net Buy Cost (After Residual)", value: fmtMoney(netBuy) },
          ],
        };
      }
      case "employee-cost-calculator": {
        const salary = a;
        const taxPct = b;
        const benefits = c;
        const overhead = d;
        const taxes = salary * (taxPct / 100);
        const totalCost = salary + taxes + benefits + overhead;
        const hourly = totalCost / 2080;
        return {
          kpis: [
            { label: "Total Annual Employer Cost", value: fmtMoney(totalCost), accent: true },
            { label: "Monthly Cost", value: fmtMoney(totalCost / 12) },
            { label: "True Hourly Cost (2080h)", value: fmtMoney(hourly) },
          ],
        };
      }
    }
  }, [kind, a, b, c, d, mode, salaryPeriod]);

  const inputMeta = useMemo(() => {
    switch (kind) {
      case "profit-margin":
        return { l1: "Cost ($)", l2: "Selling Price ($)" };
      case "markup-calculator":
        return { l1: "Cost ($)", l2: "Markup (%)" };
      case "break-even-calculator":
        return { l1: "Fixed Costs ($)", l2: "Variable Cost / Unit ($)", l3: "Selling Price / Unit ($)" };
      case "revenue-calculator":
        return { l1: "Starting Monthly Revenue ($)", l2: "Monthly Growth (%)", l3: "Months to Project" };
      case "commission-calculator":
        return { l1: "Sales Amount ($)", l2: "Commission Rate (%)", l3: "Base Pay ($)" };
      case "salary-calculator":
        return { l1: "Pay Amount ($)", l2: "Hours / Week", l3: "Weeks / Year" };
      case "roi-calculator":
        return { l1: "Amount Invested ($)", l2: "Final Value ($)", l3: "Years Held" };
      case "roas-calculator":
        return { l1: "Ad Spend ($)", l2: "Attributed Revenue ($)" };
      case "conversion-rate":
        return { l1: "Total Visitors", l2: "Total Conversions" };
      case "ctr-calculator":
        return { l1: "Impressions", l2: "Clicks" };
      case "cpm-calculator":
        return { l1: "Campaign Cost ($)", l2: "Total Impressions" };
      case "cpc-calculator":
        return { l1: "Total Ad Spend ($)", l2: "Total Clicks" };
      case "freelance-rate-calculator":
        return { l1: "Target Net Income ($)", l2: "Annual Expenses ($)", l3: "Estimated Tax (%)", l4: "Billable Days / Year" };
      case "simple-interest":
        return { l1: "Principal ($)", l2: "Annual Rate (%)", l3: "Time (Years)" };
      case "vat-calculator":
        return { l1: "Amount ($)", l2: "Tax Rate (%)" };
      case "mortgage-calculator":
        return { l1: "Loan Amount ($)", l2: "Interest Rate (%)", l3: "Loan Term (Years)" };
      case "compound-interest":
        return { l1: "Initial Principal ($)", l2: "Annual Rate (%)", l3: "Years", l4: "Monthly Deposit ($)" };
      case "loan-emi-calculator":
        return { l1: "Loan Principal ($)", l2: "Annual Interest (%)", l3: "Tenure (Months)" };
      case "discount-calculator":
        return { l1: "Original Price ($)", l2: "Discount (%)", l3: "Sales Tax (%)" };
      case "sales-tax-calculator":
      case "gst-calculator":
        return { l1: "Amount ($)", l2: "Tax Rate (%)" };
      case "cagr-calculator":
        return { l1: "Beginning Value ($)", l2: "Ending Value ($)", l3: "Years" };
      case "payback-period":
        return { l1: "Initial Investment ($)", l2: "Annual Cash Inflow ($)" };
      case "cac-calculator":
        return { l1: "Sales & Marketing Spend ($)", l2: "New Customers Acquired" };
      case "ltv-calculator":
        return { l1: "Monthly ARPU ($)", l2: "Gross Margin (%)", l3: "Monthly Churn (%)" };
      case "churn-rate-calculator":
        return { l1: "Customers at Start", l2: "Customers Lost" };
      case "mrr-arr-calculator":
        return { l1: "Starting MRR ($)", l2: "New + Expansion MRR ($)", l3: "Churned MRR ($)" };
      case "burn-rate-calculator":
        return { l1: "Cash Balance ($)", l2: "Monthly Revenue ($)", l3: "Monthly Expenses ($)" };
      case "gross-net-pay":
        return { l1: "Monthly Gross Pay ($)", l2: "Effective Tax Rate (%)", l3: "Pre-Tax Deductions ($)" };
      case "overtime-calculator":
        return { l1: "Hourly Rate ($)", l2: "Regular Hours", l3: "Overtime Hours", l4: "Overtime Multiplier" };
      case "tip-split-calculator":
        return { l1: "Bill Amount ($)", l2: "Tip (%)", l3: "Split Between (People)" };
      case "currency-margin":
        return { l1: "Mid-Market Rate", l2: "Provider Rate", l3: "Transfer Amount" };
      case "unit-price-calculator":
        return { l1: "Option A Price ($)", l2: "Option A Units/g", l3: "Option B Price ($)", l4: "Option B Units/g" };
      case "inventory-turnover":
        return { l1: "Annual COGS ($)", l2: "Beginning Inventory ($)", l3: "Ending Inventory ($)" };
      case "reorder-point":
        return { l1: "Avg Daily Sales (Units)", l2: "Supplier Lead Time (Days)", l3: "Safety Stock (Days)" };
      case "ebitda-calculator":
        return { l1: "Revenue ($)", l2: "Operating Expenses ($)", l3: "Depreciation & Amort. ($)" };
      case "ebay-etsy-fee-calculator":
        return { l1: "Sale Price ($)", l2: "Item Cost / COGS ($)", l3: "Platform + Payment Fee (%)", l4: "Shipping Cost ($)" };
      case "stripe-fee-calculator":
        return { l1: "Amount ($)", l2: "Processing Fee (%)", l3: "Fixed Fee ($)" };
      case "daily-sales-reconciliation":
        return { l1: "Opening Float ($)", l2: "Cash Sales ($)", l3: "Cash Payouts ($)", l4: "Counted Drawer ($)" };
      case "break-even-roas":
        return { l1: "Order Price ($)", l2: "Product COGS ($)", l3: "Shipping & Fees ($)" };
      case "shopify-fee-calculator":
        return { l1: "Order Total ($)", l2: "COGS ($)", l3: "Card Fee (%)", l4: "Shipping Cost ($)" };
      case "amazon-fba-calculator":
        return { l1: "Sale Price ($)", l2: "Product Cost ($)", l3: "Referral Fee (%)", l4: "FBA Fee ($)" };
      case "bundle-pricing-calculator":
        return { l1: "Item A Cost ($)", l2: "Item B Cost ($)", l3: "Bundle Price ($)" };
      case "cash-flow-forecast":
        return { l1: "Starting Cash ($)", l2: "Monthly Inflows ($)", l3: "Monthly Outflows ($)", l4: "Inflow Growth (%/mo)" };
      case "lease-vs-buy":
        return { l1: "Purchase Price ($)", l2: "Monthly Lease ($)", l3: "Lease Term (Months)", l4: "Residual Value ($)" };
      case "employee-cost-calculator":
        return { l1: "Annual Base Salary ($)", l2: "Employer Payroll Tax (%)", l3: "Annual Benefits ($)", l4: "Equipment & Overhead ($)" };
    }
  }, [kind]);

  return (
    <div className="space-y-6">
      {/* Mode switchers for Tax & Salary */}
      {(kind === "vat-calculator" || kind === "sales-tax-calculator" || kind === "gst-calculator") && (
        <div className="inline-flex p-1 rounded-xs bg-bg-warm border-2 border-border-strong" role="group">
          <button
            type="button"
            onClick={() => setMode("add")}
            className={`px-3.5 py-1.5 rounded-xs font-mono text-[12px] font-bold uppercase cursor-pointer ${
              mode === "add" ? "bg-text-primary text-bg-surface" : "text-text-secondary"
            }`}
          >
            Add Tax
          </button>
          <button
            type="button"
            onClick={() => setMode("remove")}
            className={`px-3.5 py-1.5 rounded-xs font-mono text-[12px] font-bold uppercase cursor-pointer ${
              mode === "remove" ? "bg-text-primary text-bg-surface" : "text-text-secondary"
            }`}
          >
            Remove Tax
          </button>
        </div>
      )}

      {kind === "salary-calculator" && (
        <div className="inline-flex flex-wrap p-1 rounded-xs bg-bg-warm border-2 border-border-strong" role="group">
          {(["hour", "week", "month", "year"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setSalaryPeriod(p)}
              className={`px-3.5 py-1.5 rounded-xs font-mono text-[12px] font-bold uppercase cursor-pointer ${
                salaryPeriod === p ? "bg-text-primary text-bg-surface" : "text-text-secondary"
              }`}
            >
              Per {p}
            </button>
          ))}
        </div>
      )}

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
            {inputMeta.l1}
          </label>
          <input
            type="number"
            step="any"
            value={a}
            onChange={(e) => setA(Number(e.target.value))}
            className="input font-mono"
          />
        </div>
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
            {inputMeta.l2}
          </label>
          <input
            type="number"
            step="any"
            value={b}
            onChange={(e) => setB(Number(e.target.value))}
            className="input font-mono"
          />
        </div>
        {inputMeta.l3 && (
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
              {inputMeta.l3}
            </label>
            <input
              type="number"
              step="any"
              value={c}
              onChange={(e) => setC(Number(e.target.value))}
              className="input font-mono"
            />
          </div>
        )}
        {inputMeta.l4 && (
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
              {inputMeta.l4}
            </label>
            <input
              type="number"
              step="any"
              value={d}
              onChange={(e) => setD(Number(e.target.value))}
              className="input font-mono"
            />
          </div>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {result.kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong shadow-[3px_3px_0px_var(--shadow-color)]"
          >
            <p className="font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
              {kpi.label}
            </p>
            <p
              className={`font-mono text-[24px] font-bold tracking-tight ${
                kpi.accent ? "text-accent" : "text-text-primary"
              }`}
            >
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Breakdown Table (when applicable) */}
      {result.rows && result.headers && (
        <div className="rounded-xs border-2 border-border-strong overflow-hidden">
          <div className="max-h-72 overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-bg-warm border-b-2 border-border-strong">
                <tr>
                  {result.headers.map((h) => (
                    <th
                      key={h}
                      className="px-4 py-2.5 font-mono text-[11px] font-bold uppercase text-text-primary"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-strong bg-bg-surface">
                {result.rows.map((r) => (
                  <tr key={r.col1} className="hover:bg-bg-warm/60">
                    <td className="px-4 py-2 font-mono text-[12.5px] font-semibold text-text-primary">
                      {r.col1}
                    </td>
                    <td className="px-4 py-2 font-mono text-[12.5px] text-text-primary">
                      {r.col2}
                    </td>
                    <td className="px-4 py-2 font-mono text-[12.5px] text-text-secondary">
                      {r.col3}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
