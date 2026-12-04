"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ToolUIProps } from "@/components/tool-registry";

type LetterType = "experience" | "relieving" | "combined";

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const paras = text.split("\n");
  const out: string[] = [];
  for (const p of paras) {
    if (!p.trim()) {
      out.push("");
      continue;
    }
    const words = p.split(/\s+/);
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
  }
  return out;
}

export default function ExperienceLetterTool({ onProcessing, onError }: ToolUIProps) {
  const [letterType, setLetterType] = useState<LetterType>("combined");
  const [companyName, setCompanyName] = useState("Acme Technologies Pvt. Ltd.");
  const [companyAddress, setCompanyAddress] = useState("Suite 400, Enterprise Tower, Business District");
  const [refNumber, setRefNumber] = useState("HR/EXP/2026/084");
  const [issueDate, setIssueDate] = useState("December 4, 2026");

  const [employeeName, setEmployeeName] = useState("Alex Morgan");
  const [employeeId, setEmployeeId] = useState("EMP-1042");
  const [designation, setDesignation] = useState("Senior Software Engineer");
  const [department, setDepartment] = useState("Engineering");
  const [joiningDate, setJoiningDate] = useState("March 1, 2023");
  const [lastWorkingDate, setLastWorkingDate] = useState("November 30, 2026");
  const [conductNote, setConductNote] = useState(
    "During their tenure with us, they demonstrated exceptional technical expertise, professionalism, and dedication. All company assets and handover responsibilities have been cleared."
  );
  const [signatoryName, setSignatoryName] = useState("Priya Sharma");
  const [signatoryTitle, setSignatoryTitle] = useState("Head of Human Resources");
  const [exporting, setExporting] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const buildBodyText = useCallback(() => {
    if (letterType === "experience") {
      return `TO WHOM IT MAY CONCERN\n\nThis is to certify that ${employeeName} (Employee ID: ${employeeId}) was employed with ${companyName} as ${designation} in the ${department} department from ${joiningDate} to ${lastWorkingDate}.\n\n${conductNote}\n\nWe wish them continued success in all future endeavors.`;
    }
    if (letterType === "relieving") {
      return `Dear ${employeeName},\n\nWith reference to your resignation, we hereby accept your resignation and relieve you from your duties as ${designation} (Employee ID: ${employeeId}) in the ${department} department, effective close of business on ${lastWorkingDate}.\n\n${conductNote}\n\nYour full and final settlement has been processed as per company policy. We wish you every success ahead.`;
    }
    return `TO WHOM IT MAY CONCERN\n\nThis is to certify that ${employeeName} (Employee ID: ${employeeId}) worked with ${companyName} as ${designation} in the ${department} department from ${joiningDate} to ${lastWorkingDate}.\n\nFollowing their resignation, they are formally relieved from all duties and responsibilities effective ${lastWorkingDate}. ${conductNote}\n\nWe appreciate their valuable contributions and wish them every success in their future career.`;
  }, [letterType, employeeName, employeeId, companyName, designation, department, joiningDate, lastWorkingDate, conductNote]);

  const drawDocument = useCallback(
    (canvas: HTMLCanvasElement, scale: number) => {
      const W = 794;
      const H = 1123;
      canvas.width = W * scale;
      canvas.height = H * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.scale(scale, scale);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);

      // Top navy & blue header bar
      ctx.fillStyle = "#101A30";
      ctx.fillRect(0, 0, W, 16);
      ctx.fillStyle = "#087CF5";
      ctx.fillRect(0, 16, W, 5);

      const leftX = 64;
      const rightX = W - 64;

      // Company Header
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = "#101A30";
      ctx.font = "bold 24px system-ui, sans-serif";
      ctx.fillText(companyName, leftX, 48);

      ctx.fillStyle = "#475569";
      ctx.font = "500 12.5px system-ui, sans-serif";
      ctx.fillText(companyAddress, leftX, 80);

      ctx.strokeStyle = "#087CF5";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(leftX, 112);
      ctx.lineTo(rightX, 112);
      ctx.stroke();

      // Ref & Date
      ctx.fillStyle = "#334155";
      ctx.font = "600 13px system-ui, sans-serif";
      ctx.fillText(`Ref: ${refNumber}`, leftX, 134);
      ctx.textAlign = "right";
      ctx.fillText(`Date: ${issueDate}`, rightX, 134);

      // Letter Title
      const heading =
        letterType === "experience"
          ? "EXPERIENCE CERTIFICATE"
          : letterType === "relieving"
            ? "RELIEVING LETTER"
            : "EXPERIENCE & RELIEVING LETTER";

      ctx.textAlign = "center";
      ctx.fillStyle = "#101A30";
      ctx.font = "bold 20px Georgia, serif";
      ctx.fillText(heading, W / 2, 194);

      ctx.strokeStyle = "#101A30";
      ctx.lineWidth = 1.5;
      const titleW = ctx.measureText(heading).width;
      ctx.beginPath();
      ctx.moveTo(W / 2 - titleW / 2, 222);
      ctx.lineTo(W / 2 + titleW / 2, 222);
      ctx.stroke();

      // Body
      ctx.textAlign = "left";
      ctx.fillStyle = "#1e293b";
      ctx.font = "400 15px Georgia, serif";
      let ly = 264;
      for (const line of wrapText(ctx, buildBodyText(), rightX - leftX)) {
        ctx.fillText(line, leftX, ly);
        ly += line === "" ? 16 : 26;
      }

      // Signature block
      const sigY = Math.max(ly + 70, 760);
      ctx.fillStyle = "#0f172a";
      ctx.font = "600 14px system-ui, sans-serif";
      ctx.fillText(`For ${companyName}`, leftX, sigY);

      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(leftX, sigY + 68);
      ctx.lineTo(leftX + 200, sigY + 68);
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 14.5px system-ui, sans-serif";
      ctx.fillText(signatoryName, leftX, sigY + 76);

      ctx.fillStyle = "#475569";
      ctx.font = "500 12.5px system-ui, sans-serif";
      ctx.fillText(signatoryTitle, leftX, sigY + 96);

      // Footer
      ctx.fillStyle = "#101A30";
      ctx.fillRect(0, H - 14, W, 14);
      ctx.restore();
    },
    [companyName, companyAddress, refNumber, issueDate, letterType, buildBodyText, signatoryName, signatoryTitle]
  );

  useEffect(() => {
    if (canvasRef.current) drawDocument(canvasRef.current, 1);
  }, [drawDocument]);

  const handleExportPdf = async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const { jsPDF } = await import("jspdf");
      const off = document.createElement("canvas");
      drawDocument(off, 2);
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.addImage(off.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
      doc.save(`${letterType}-letter-${employeeName.toLowerCase().replace(/\s+/g, "-")}.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  };

  const handleExportPng = () => {
    const off = document.createElement("canvas");
    drawDocument(off, 2);
    off.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${letterType}-letter.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-bg-warm border border-border-base">
        {(
          [
            ["combined", "Combined Experience & Relieving"],
            ["experience", "Experience Certificate Only"],
            ["relieving", "Relieving Letter Only"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setLetterType(id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border-2 transition-colors cursor-pointer ${
              letterType === id
                ? "bg-accent text-text-on-accent border-accent"
                : "bg-bg-surface text-text-secondary border-border-base hover:text-text-primary"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            Employee &amp; Company Information
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Company Name</label>
              <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Reference No.</label>
              <input type="text" value={refNumber} onChange={(e) => setRefNumber(e.target.value)} className="input h-9 text-sm" />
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
              <label className="block text-xs font-medium text-text-secondary mb-1">Designation / Role</label>
              <input type="text" value={designation} onChange={(e) => setDesignation(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Department</label>
              <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Joining Date</label>
              <input type="text" value={joiningDate} onChange={(e) => setJoiningDate(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Last Working Day</label>
              <input type="text" value={lastWorkingDate} onChange={(e) => setLastWorkingDate(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Issue Date</label>
              <input type="text" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Authorized Signatory</label>
              <input type="text" value={signatoryName} onChange={(e) => setSignatoryName(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-secondary mb-1">Signatory Title</label>
              <input type="text" value={signatoryTitle} onChange={(e) => setSignatoryTitle(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-secondary mb-1">Conduct &amp; Clearance Remarks</label>
              <textarea
                rows={3}
                value={conductNote}
                onChange={(e) => setConductNote(e.target.value)}
                className="w-full rounded-lg border border-border-strong bg-bg-input p-2.5 text-xs leading-relaxed text-text-primary outline-none focus:border-accent"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="p-4 rounded-xl bg-bg-warm border border-border-base flex flex-col items-center">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-text-tertiary mb-2">
              Live Letter Preview (A4)
            </span>
            <canvas ref={canvasRef} className="w-full max-w-[440px] h-auto rounded-md shadow-md border border-black/15" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button type="button" disabled={exporting} onClick={handleExportPdf} className="btn-primary w-full py-2.5 text-xs">
              {exporting ? "Generating..." : "Download PDF (A4)"}
            </button>
            <button type="button" disabled={exporting} onClick={handleExportPng} className="btn-secondary w-full py-2.5 text-xs">
              Download PNG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
