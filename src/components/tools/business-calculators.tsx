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
  | "mortgage-calculator";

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
      default:
        return 0;
    }
  });

  const [d, setD] = useState<number>(() => {
    if (kind === "freelance-rate-calculator") return 220;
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
    }
  }, [kind]);

  return (
    <div className="space-y-6">
      {/* Mode switchers for VAT & Salary */}
      {kind === "vat-calculator" && (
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
