"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ToolUIProps } from "@/components/tool-registry";

interface LineItem {
  label: string;
  amount: number;
}

export default function SalarySlipGeneratorTool({ onProcessing, onError }: ToolUIProps) {
  const [companyName, setCompanyName] = useState("Acme Technologies Pvt. Ltd.");
  const [companyAddress, setCompanyAddress] = useState("Suite 400, Enterprise Tower, Business District");
  const [payPeriod, setPayPeriod] = useState("November 2026");
  const [currency, setCurrency] = useState("$");

  const [employeeName, setEmployeeName] = useState("Alex Morgan");
  const [employeeId, setEmployeeId] = useState("EMP-1042");
  const [designation, setDesignation] = useState("Senior Product Designer");
  const [department, setDepartment] = useState("Product & Design");
  const [bankAccount, setBankAccount] = useState("XXXX-XXXX-4821");
  const [taxId, setTaxId] = useState("ABCDE1234F");
  const [paidDays, setPaidDays] = useState("30");
  const [lopDays, setLopDays] = useState("0");

  const [earnings, setEarnings] = useState<LineItem[]>([
    { label: "Basic Salary", amount: 4500 },
    { label: "House Rent Allowance (HRA)", amount: 1500 },
    { label: "Conveyance Allowance", amount: 300 },
    { label: "Special / Performance Bonus", amount: 700 },
  ]);

  const [deductions, setDeductions] = useState<LineItem[]>([
    { label: "Provident Fund (PF)", amount: 450 },
    { label: "Professional Tax", amount: 50 },
    { label: "Income Tax (TDS)", amount: 620 },
  ]);

  const [exporting, setExporting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const grossPay = useMemo(
    () => earnings.reduce((acc, e) => acc + (Number(e.amount) || 0), 0),
    [earnings]
  );
  const totalDeductions = useMemo(
    () => deductions.reduce((acc, d) => acc + (Number(d.amount) || 0), 0),
    [deductions]
  );
  const netPay = grossPay - totalDeductions;

  const drawPayslip = useCallback(
    (canvas: HTMLCanvasElement, scale: number) => {
      const W = 794;
      const H = 1040;
      canvas.width = W * scale;
      canvas.height = H * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.scale(scale, scale);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);

      // Header band
      ctx.fillStyle = "#101A30";
      ctx.fillRect(0, 0, W, 110);
      ctx.fillStyle = "#087CF5";
      ctx.fillRect(0, 110, W, 5);

      const pad = 48;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 24px system-ui, sans-serif";
      ctx.fillText(companyName, pad, 26);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 12.5px system-ui, sans-serif";
      ctx.fillText(companyAddress, pad, 60);

      ctx.textAlign = "right";
      ctx.fillStyle = "#36B9FF";
      ctx.font = "bold 14px monospace";
      ctx.fillText("SALARY SLIP / PAYSLIP", W - pad, 30);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillText(payPeriod, W - pad, 56);

      // Employee Info Grid
      let y = 140;
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(pad, y, W - pad * 2, 134);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(pad, y, W - pad * 2, 134);

      const col1 = pad + 18;
      const col2 = W / 2 + 12;
      const infoRows: [string, string, number, number][] = [
        ["Employee Name", employeeName, col1, y + 14],
        ["Employee ID", employeeId, col2, y + 14],
        ["Designation", designation, col1, y + 44],
        ["Department", department, col2, y + 44],
        ["Bank Account", bankAccount, col1, y + 74],
        ["Tax / PAN ID", taxId, col2, y + 74],
        ["Paid Days", paidDays, col1, y + 104],
        ["LOP Days", lopDays, col2, y + 104],
      ];

      ctx.textAlign = "left";
      for (const [k, v, rx, ry] of infoRows) {
        ctx.fillStyle = "#64748b";
        ctx.font = "600 12px system-ui, sans-serif";
        ctx.fillText(`${k}:`, rx, ry);
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 12.5px system-ui, sans-serif";
        ctx.fillText(v, rx + 115, ry, 200);
      }

      // Earnings & Deductions Table
      y = 304;
      const halfW = (W - pad * 2 - 20) / 2;
      const leftX = pad;
      const rightX = pad + halfW + 20;

      // Table headers
      ctx.fillStyle = "#101A30";
      ctx.fillRect(leftX, y, halfW, 34);
      ctx.fillRect(rightX, y, halfW, 34);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 12.5px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("EARNINGS", leftX + 14, y + 10);
      ctx.fillText("DEDUCTIONS", rightX + 14, y + 10);
      ctx.textAlign = "right";
      ctx.fillText("AMOUNT", leftX + halfW - 14, y + 10);
      ctx.fillText("AMOUNT", rightX + halfW - 14, y + 10);

      const rowCount = Math.max(earnings.length, deductions.length);
      let ty = y + 34;
      for (let i = 0; i < rowCount; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#f8fafc";
        ctx.fillRect(leftX, ty, halfW, 34);
        ctx.fillRect(rightX, ty, halfW, 34);

        const e = earnings[i];
        if (e) {
          ctx.textAlign = "left";
          ctx.fillStyle = "#1e293b";
          ctx.font = "500 13px system-ui, sans-serif";
          ctx.fillText(e.label, leftX + 14, ty + 10, halfW - 110);
          ctx.textAlign = "right";
          ctx.font = "bold 13px monospace";
          ctx.fillText(`${currency}${Number(e.amount || 0).toLocaleString()}`, leftX + halfW - 14, ty + 10);
        }

        const d = deductions[i];
        if (d) {
          ctx.textAlign = "left";
          ctx.fillStyle = "#1e293b";
          ctx.font = "500 13px system-ui, sans-serif";
          ctx.fillText(d.label, rightX + 14, ty + 10, halfW - 110);
          ctx.textAlign = "right";
          ctx.font = "bold 13px monospace";
          ctx.fillText(`${currency}${Number(d.amount || 0).toLocaleString()}`, rightX + halfW - 14, ty + 10);
        }
        ty += 34;
      }

      // Totals Row
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(leftX, ty, halfW, 38);
      ctx.fillRect(rightX, ty, halfW, 38);

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 13.5px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("Gross Earnings", leftX + 14, ty + 11);
      ctx.fillText("Total Deductions", rightX + 14, ty + 11);
      ctx.textAlign = "right";
      ctx.font = "bold 14px monospace";
      ctx.fillText(`${currency}${grossPay.toLocaleString()}`, leftX + halfW - 14, ty + 11);
      ctx.fillText(`${currency}${totalDeductions.toLocaleString()}`, rightX + halfW - 14, ty + 11);

      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(leftX, y, halfW, ty + 38 - y);
      ctx.strokeRect(rightX, y, halfW, ty + 38 - y);

      // Net Pay Highlight Box
      const netY = ty + 68;
      ctx.fillStyle = "#f0f7ff";
      ctx.fillRect(pad, netY, W - pad * 2, 76);
      ctx.strokeStyle = "#087CF5";
      ctx.lineWidth = 2;
      ctx.strokeRect(pad, netY, W - pad * 2, 76);

      ctx.textAlign = "left";
      ctx.fillStyle = "#087CF5";
      ctx.font = "bold 12px monospace";
      ctx.fillText("NET SALARY PAYABLE", pad + 20, netY + 16);
      ctx.fillStyle = "#475569";
      ctx.font = "500 12.5px system-ui, sans-serif";
      ctx.fillText(`Credited to Account: ${bankAccount}`, pad + 20, netY + 38);

      ctx.textAlign = "right";
      ctx.fillStyle = "#101A30";
      ctx.font = "bold 28px monospace";
      ctx.fillText(`${currency}${netPay.toLocaleString()}`, W - pad - 20, netY + 22);

      // Footer note
      ctx.textAlign = "center";
      ctx.fillStyle = "#64748b";
      ctx.font = "italic 12px system-ui, sans-serif";
      ctx.fillText(
        "This is a computer-generated salary slip and does not require a physical signature.",
        W / 2,
        H - 56
      );

      ctx.restore();
    },
    [
      companyName,
      companyAddress,
      payPeriod,
      currency,
      employeeName,
      employeeId,
      designation,
      department,
      bankAccount,
      taxId,
      paidDays,
      lopDays,
      earnings,
      deductions,
      grossPay,
      totalDeductions,
      netPay,
    ]
  );

  useEffect(() => {
    if (canvasRef.current) drawPayslip(canvasRef.current, 1);
  }, [drawPayslip]);

  const handleExportPdf = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const { jsPDF } = await import("jspdf");
      const off = document.createElement("canvas");
      drawPayslip(off, 2);
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.addImage(off.toDataURL("image/png"), "PNG", 0, 0, 210, 275, undefined, "FAST");
      doc.save(`salary-slip-${employeeId.toLowerCase()}.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const handleExportPng = () => {
    const off = document.createElement("canvas");
    drawPayslip(off, 2);
    off.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `salary-slip-${employeeId.toLowerCase()}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-6 space-y-4">
        <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            Company &amp; Employee Details
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Company Name</label>
              <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Pay Period</label>
              <input type="text" value={payPeriod} onChange={(e) => setPayPeriod(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-secondary mb-1">Company Address</label>
              <input type="text" value={companyAddress} onChange={(e) => setCompanyAddress(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Employee Name</label>
              <input type="text" value={employeeName} onChange={(e) => setEmployeeName(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Employee ID</label>
              <input type="text" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Designation</label>
              <input type="text" value={designation} onChange={(e) => setDesignation(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Department</label>
              <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Bank Account</label>
              <input type="text" value={bankAccount} onChange={(e) => setBankAccount(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Tax / PAN ID</label>
              <input type="text" value={taxId} onChange={(e) => setTaxId(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Paid Days / LOP</label>
              <div className="grid grid-cols-2 gap-2">
                <input type="text" value={paidDays} onChange={(e) => setPaidDays(e.target.value)} className="input h-9 text-sm" aria-label="Paid Days" />
                <input type="text" value={lopDays} onChange={(e) => setLopDays(e.target.value)} className="input h-9 text-sm" aria-label="LOP Days" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Currency Symbol</label>
              <input type="text" value={currency} onChange={(e) => setCurrency(e.target.value)} className="input h-9 text-sm" />
            </div>
          </div>
        </div>

        {/* Earnings & Deductions */}
        <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              Earnings ({currency}{grossPay.toLocaleString()})
            </h4>
            <button
              type="button"
              onClick={() => setEarnings([...earnings, { label: "Allowance", amount: 0 }])}
              className="text-xs font-bold text-accent hover:underline cursor-pointer"
            >
              + Add Earning
            </button>
          </div>
          {earnings.map((e, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={e.label}
                onChange={(ev) => {
                  const next = [...earnings];
                  next[idx].label = ev.target.value;
                  setEarnings(next);
                }}
                className="input h-8 text-xs flex-1"
              />
              <input
                type="number"
                value={e.amount}
                onChange={(ev) => {
                  const next = [...earnings];
                  next[idx].amount = Number(ev.target.value);
                  setEarnings(next);
                }}
                className="input h-8 text-xs w-28"
              />
              <button
                type="button"
                onClick={() => setEarnings(earnings.filter((_, i) => i !== idx))}
                className="text-xs text-danger font-bold px-1.5 cursor-pointer"
              >
                ✕
              </button>
            </div>
          ))}

          <div className="flex items-center justify-between pt-2 border-t border-border-base">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              Deductions ({currency}{totalDeductions.toLocaleString()})
            </h4>
            <button
              type="button"
              onClick={() => setDeductions([...deductions, { label: "Deduction", amount: 0 }])}
              className="text-xs font-bold text-accent hover:underline cursor-pointer"
            >
              + Add Deduction
            </button>
          </div>
          {deductions.map((d, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={d.label}
                onChange={(ev) => {
                  const next = [...deductions];
                  next[idx].label = ev.target.value;
                  setDeductions(next);
                }}
                className="input h-8 text-xs flex-1"
              />
              <input
                type="number"
                value={d.amount}
                onChange={(ev) => {
                  const next = [...deductions];
                  next[idx].amount = Number(ev.target.value);
                  setDeductions(next);
                }}
                className="input h-8 text-xs w-28"
              />
              <button
                type="button"
                onClick={() => setDeductions(deductions.filter((_, i) => i !== idx))}
                className="text-xs text-danger font-bold px-1.5 cursor-pointer"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="p-4 rounded-xl bg-bg-warm border border-border-base flex flex-col items-center">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-text-tertiary mb-2">
            Net Pay: {currency}{netPay.toLocaleString()}
          </span>
          <canvas ref={canvasRef} className="w-full max-w-[440px] h-auto rounded-md shadow-md border border-black/15" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button type="button" disabled={exporting} onClick={handleExportPdf} className="btn-primary w-full py-2.5 text-xs">
            {exporting ? "Generating..." : "Download Payslip PDF"}
          </button>
          <button type="button" disabled={exporting} onClick={handleExportPng} className="btn-secondary w-full py-2.5 text-xs">
            Download Payslip PNG
          </button>
        </div>
      </div>
    </div>
  );
}
