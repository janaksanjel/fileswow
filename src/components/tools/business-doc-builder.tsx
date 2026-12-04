"use client";

import { useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import type { ToolUIProps } from "../tool-registry";

export type BusinessDocKind =
  | "invoice-generator"
  | "receipt-generator"
  | "quote-generator"
  | "bill-generator"
  | "expense-report"
  | "packing-slip"
  | "invoice-hours"
  | "purchase-order"
  | "proforma-invoice"
  | "credit-note"
  | "delivery-note"
  | "payment-voucher"
  | "debit-note"
  | "sales-order"
  | "work-order"
  | "service-agreement"
  | "nda-generator"
  | "employment-offer-letter"
  | "pay-stub-generator"
  | "mileage-log"
  | "rent-receipt"
  | "donation-receipt"
  | "meeting-minutes"
  | "timesheet-report"
  | "leave-request-form"
  | "petty-cash-voucher"
  | "payment-reminder"
  | "certificate-of-completion"
  | "visitor-pass-badge";

interface LineItem {
  id: string;
  description: string;
  qty: number;
  rate: number;
}

const DOC_META: Record<
  BusinessDocKind,
  {
    heading: string;
    prefix: string;
    fromLabel: string;
    toLabel: string;
    date2Label: string;
    qtyLabel: string;
    rateLabel: string;
    hidePrices?: boolean;
    defaultNote: string;
  }
> = {
  "invoice-generator": {
    heading: "INVOICE",
    prefix: "INV-",
    fromLabel: "From (Your Business)",
    toLabel: "Bill To (Client)",
    date2Label: "Due Date",
    qtyLabel: "Qty",
    rateLabel: "Unit Price",
    defaultNote: "Thank you for your business. Please remit payment by the due date.",
  },
  "receipt-generator": {
    heading: "PAYMENT RECEIPT",
    prefix: "REC-",
    fromLabel: "Issued By",
    toLabel: "Received From",
    date2Label: "Payment Date",
    qtyLabel: "Qty",
    rateLabel: "Amount",
    defaultNote: "Payment received in full. Keep this receipt for your records.",
  },
  "quote-generator": {
    heading: "QUOTE / ESTIMATE",
    prefix: "QUO-",
    fromLabel: "Prepared By",
    toLabel: "Prepared For",
    date2Label: "Valid Until",
    qtyLabel: "Qty",
    rateLabel: "Unit Price",
    defaultNote: "This estimate is valid until the date shown above.",
  },
  "bill-generator": {
    heading: "CUSTOMER BILL",
    prefix: "BILL-",
    fromLabel: "Billed By",
    toLabel: "Customer",
    date2Label: "Due Date",
    qtyLabel: "Qty",
    rateLabel: "Price",
    defaultNote: "Thank you for your purchase.",
  },
  "expense-report": {
    heading: "EXPENSE REPORT",
    prefix: "EXP-",
    fromLabel: "Employee / Submitter",
    toLabel: "Department / Approver",
    date2Label: "Period End",
    qtyLabel: "Units",
    rateLabel: "Cost",
    defaultNote: "All listed expenses were incurred for business purposes.",
  },
  "packing-slip": {
    heading: "PACKING SLIP",
    prefix: "PKG-",
    fromLabel: "Ship From",
    toLabel: "Ship To",
    date2Label: "Ship Date",
    qtyLabel: "Qty",
    rateLabel: "Weight (kg)",
    hidePrices: true,
    defaultNote: "Please inspect package contents upon delivery.",
  },
  "invoice-hours": {
    heading: "TIMESHEET INVOICE",
    prefix: "TS-",
    fromLabel: "Contractor / Freelancer",
    toLabel: "Bill To (Client)",
    date2Label: "Due Date",
    qtyLabel: "Hours",
    rateLabel: "Hourly Rate",
    defaultNote: "Payment due within 14 days of invoice date.",
  },
  "purchase-order": {
    heading: "PURCHASE ORDER",
    prefix: "PO-",
    fromLabel: "Buyer",
    toLabel: "Supplier / Vendor",
    date2Label: "Delivery By",
    qtyLabel: "Qty",
    rateLabel: "Unit Cost",
    defaultNote: "Please reference this PO number on all correspondence and invoices.",
  },
  "proforma-invoice": {
    heading: "PROFORMA INVOICE",
    prefix: "PRO-",
    fromLabel: "Exporter / Seller",
    toLabel: "Importer / Buyer",
    date2Label: "Valid Until",
    qtyLabel: "Qty",
    rateLabel: "Unit Value",
    defaultNote: "Preliminary invoice for customs and quote confirmation.",
  },
  "credit-note": {
    heading: "CREDIT NOTE",
    prefix: "CN-",
    fromLabel: "Issued By",
    toLabel: "Credit To",
    date2Label: "Ref. Invoice Date",
    qtyLabel: "Qty",
    rateLabel: "Credit",
    defaultNote: "Credit applied toward future invoices or refund.",
  },
  "delivery-note": {
    heading: "DELIVERY NOTE",
    prefix: "DN-",
    fromLabel: "Sender / Warehouse",
    toLabel: "Delivered To",
    date2Label: "Delivery Date",
    qtyLabel: "Qty",
    rateLabel: "Weight (kg)",
    hidePrices: true,
    defaultNote: "Received in good condition. Recipient signature: _______________________",
  },
  "debit-note": {
    heading: "DEBIT NOTE",
    prefix: "DBN-",
    fromLabel: "Issued By",
    toLabel: "Debit To",
    date2Label: "Ref. Invoice Date",
    qtyLabel: "Qty",
    rateLabel: "Debit Amount",
    defaultNote: "Debit adjustment issued for returned goods or billing correction.",
  },
  "sales-order": {
    heading: "SALES ORDER",
    prefix: "SO-",
    fromLabel: "Seller / Company",
    toLabel: "Customer",
    date2Label: "Requested Delivery",
    qtyLabel: "Qty",
    rateLabel: "Unit Price",
    defaultNote: "Order confirmed. Please reference this Sales Order number on all inquiries.",
  },
  "work-order": {
    heading: "WORK ORDER",
    prefix: "WO-",
    fromLabel: "Service Provider",
    toLabel: "Client / Site",
    date2Label: "Completion Date",
    qtyLabel: "Hours / Qty",
    rateLabel: "Rate",
    defaultNote: "Work authorized by client. All labor and materials itemized above.",
  },
  "service-agreement": {
    heading: "SERVICE AGREEMENT",
    prefix: "SA-",
    fromLabel: "Service Provider",
    toLabel: "Client",
    date2Label: "Effective Until",
    qtyLabel: "Units / Phase",
    rateLabel: "Fee",
    defaultNote: "Both parties agree to the scope, deliverables, and payment terms above.\n\nProvider Signature: ___________________   Client Signature: ___________________",
  },
  "nda-generator": {
    heading: "NON-DISCLOSURE AGREEMENT",
    prefix: "NDA-",
    fromLabel: "Disclosing Party",
    toLabel: "Receiving Party",
    date2Label: "Term End Date",
    qtyLabel: "Clause #",
    rateLabel: "Confidentiality Term (Yrs)",
    hidePrices: true,
    defaultNote: "Receiving Party agrees to keep all proprietary, financial, and technical information strictly confidential.\n\nDisclosing Signature: _________________   Receiving Signature: _________________",
  },
  "employment-offer-letter": {
    heading: "EMPLOYMENT OFFER LETTER",
    prefix: "OFFER-",
    fromLabel: "Employer / HR",
    toLabel: "Candidate",
    date2Label: "Start Date",
    qtyLabel: "Months / Units",
    rateLabel: "Compensation",
    defaultNote: "We are pleased to offer you the position outlined above. Please sign and return by the start date.\n\nEmployer Signature: ___________________   Candidate Acceptance: ___________________",
  },
  "pay-stub-generator": {
    heading: "EARNINGS STATEMENT (PAY STUB)",
    prefix: "PAY-",
    fromLabel: "Employer",
    toLabel: "Employee",
    date2Label: "Pay Period End",
    qtyLabel: "Hours / Units",
    rateLabel: "Rate / Amount",
    defaultNote: "Use negative rates for tax withholdings or deductions. Net total reflects take-home pay.",
  },
  "mileage-log": {
    heading: "MILEAGE EXPENSE LOG",
    prefix: "MIL-",
    fromLabel: "Driver / Employee",
    toLabel: "Department / Approver",
    date2Label: "Period End",
    qtyLabel: "Miles / km",
    rateLabel: "Rate / Mile",
    defaultNote: "Business mileage log submitted for reimbursement at the agreed per-mile rate.",
  },
  "rent-receipt": {
    heading: "RENT RECEIPT",
    prefix: "RENT-",
    fromLabel: "Landlord / Property Manager",
    toLabel: "Tenant",
    date2Label: "Rental Period End",
    qtyLabel: "Months",
    rateLabel: "Rent Amount",
    defaultNote: "Rent payment received in full for the property and period listed above.",
  },
  "donation-receipt": {
    heading: "CHARITABLE DONATION RECEIPT",
    prefix: "DON-",
    fromLabel: "Organization (Nonprofit)",
    toLabel: "Donor",
    date2Label: "Tax Year / Date",
    qtyLabel: "Qty",
    rateLabel: "Contribution",
    defaultNote: "No goods or services were provided in exchange for this charitable contribution. Keep for tax records.",
  },
  "meeting-minutes": {
    heading: "MEETING MINUTES",
    prefix: "MIN-",
    fromLabel: "Organizer / Chair",
    toLabel: "Attendees / Team",
    date2Label: "Next Meeting",
    qtyLabel: "Item #",
    rateLabel: "Owner / Priority",
    hidePrices: true,
    defaultNote: "Key decisions, action items, and owners recorded above.",
  },
  "timesheet-report": {
    heading: "WEEKLY TIMESHEET",
    prefix: "TSW-",
    fromLabel: "Employee / Contractor",
    toLabel: "Manager / Client",
    date2Label: "Week Ending",
    qtyLabel: "Hours",
    rateLabel: "Hourly Rate",
    defaultNote: "Submitted hours verified. Employee Signature: ___________________",
  },
  "leave-request-form": {
    heading: "LEAVE REQUEST FORM",
    prefix: "LV-",
    fromLabel: "Employee Name",
    toLabel: "HR / Manager",
    date2Label: "Return Date",
    qtyLabel: "Days",
    rateLabel: "Leave Code",
    hidePrices: true,
    defaultNote: "Employee Signature: ___________________   Manager Approval: ___________________",
  },
  "petty-cash-voucher": {
    heading: "PETTY CASH VOUCHER",
    prefix: "PCV-",
    fromLabel: "Custodian / Cashier",
    toLabel: "Paid To",
    date2Label: "Approval Date",
    qtyLabel: "Qty",
    rateLabel: "Amount",
    defaultNote: "Approved by: ___________________   Received by: ___________________",
  },
  "payment-voucher": {
    heading: "PAYMENT VOUCHER",
    prefix: "PV-",
    fromLabel: "Paid By (Company)",
    toLabel: "Paid To (Payee / Vendor)",
    date2Label: "Payment Date",
    qtyLabel: "Qty",
    rateLabel: "Amount",
    defaultNote: "Payment Method: Bank Transfer / Cheque / Cash  |  Approved by: _______________  |  Receiver Signature: _______________",
  },
  "payment-reminder": {
    heading: "PAYMENT REMINDER NOTICE",
    prefix: "REM-",
    fromLabel: "Accounts Receivable",
    toLabel: "Customer / Client",
    date2Label: "Original Due Date",
    qtyLabel: "Qty",
    rateLabel: "Balance Due",
    defaultNote: "Friendly reminder: the invoice(s) above are past due. Please remit payment at your earliest convenience.",
  },
  "certificate-of-completion": {
    heading: "CERTIFICATE OF COMPLETION",
    prefix: "CERT-",
    fromLabel: "Issued By",
    toLabel: "Awarded To",
    date2Label: "Completion Date",
    qtyLabel: "Module / Phase",
    rateLabel: "Credits / Score",
    hidePrices: true,
    defaultNote: "Awarded in recognition of successful completion.\n\nAuthorized Signature: ___________________",
  },
  "visitor-pass-badge": {
    heading: "VISITOR / EVENT PASS",
    prefix: "VIS-",
    fromLabel: "Host / Facility",
    toLabel: "Visitor Name & Company",
    date2Label: "Valid Until",
    qtyLabel: "Pass #",
    rateLabel: "Access Zone",
    hidePrices: true,
    defaultNote: "Display this pass while on premises. Sign out at reception upon departure.",
  },
};

const CURRENCIES = [
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "INR", symbol: "INR " },
  { code: "NPR", symbol: "NPR " },
  { code: "CAD", symbol: "CA$" },
  { code: "AUD", symbol: "AU$" },
];

export function BusinessDocBuilder({
  kind,
  onProcessing,
}: ToolUIProps & { kind: BusinessDocKind }) {
  const meta = DOC_META[kind];
  const today = new Date().toISOString().slice(0, 10);
  const inTwoWeeks = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);

  const [docNumber, setDocNumber] = useState(`${meta.prefix}1001`);
  const [issueDate, setIssueDate] = useState(today);
  const [dueDate, setDueDate] = useState(inTwoWeeks);
  const [currency, setCurrency] = useState(CURRENCIES[0]);

  const [fromName, setFromName] = useState("Acme Studio LLC");
  const [fromDetails, setFromDetails] = useState("123 Market St, Suite 400\nbilling@acmestudio.com");
  const [toName, setToName] = useState("Northwind Corp");
  const [toDetails, setToDetails] = useState("450 Pine Ave\naccounts@northwind.example");

  const [items, setItems] = useState<LineItem[]>([
    {
      id: "1",
      description:
        kind === "invoice-hours"
          ? "Frontend UI/UX Engineering"
          : kind === "packing-slip"
            ? "Wireless Ergonomic Keyboard (SKU-104)"
            : "Design & Development Retainer",
      qty: kind === "invoice-hours" ? 12 : 1,
      rate: kind === "invoice-hours" ? 85 : kind === "packing-slip" ? 1 : 950,
    },
    {
      id: "2",
      description:
        kind === "invoice-hours"
          ? "QA & Performance Audit"
          : kind === "packing-slip"
            ? "USB-C Braided Cable (SKU-209)"
            : "Technical Consulting",
      qty: kind === "invoice-hours" ? 4 : 2,
      rate: kind === "invoice-hours" ? 85 : kind === "packing-slip" ? 1 : 200,
    },
  ]);

  const [taxRate, setTaxRate] = useState(meta.hidePrices ? 0 : 10);
  const [discountRate, setDiscountRate] = useState(0);
  const [notes, setNotes] = useState(meta.defaultNote);
  const [viewMode, setViewMode] = useState<"edit" | "preview">("edit");

  const subtotal = useMemo(
    () => items.reduce((sum, it) => sum + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0),
    [items]
  );
  const discountAmt = (subtotal * (Number(discountRate) || 0)) / 100;
  const taxable = Math.max(0, subtotal - discountAmt);
  const taxAmt = (taxable * (Number(taxRate) || 0)) / 100;
  const total = taxable + taxAmt;

  const fmt = (n: number) => `${currency.symbol}${n.toFixed(2)}`;

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: String(Date.now()), description: "New item", qty: 1, rate: meta.hidePrices ? 1 : 100 },
    ]);
  };

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((it) => it.id !== id) : prev));
  };

  const handleDownloadPdf = () => {
    onProcessing?.(true);
    try {
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const pageW = doc.internal.pageSize.getWidth();
      const margin = 44;
      let y = 52;

      // Top red accent bar
      doc.setFillColor(220, 38, 38);
      doc.rect(0, 0, pageW, 8, "F");

      // Heading
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(17, 17, 17);
      doc.text(meta.heading, margin, y);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(80, 80, 80);
      doc.text(`# ${docNumber}`, pageW - margin, y - 6, { align: "right" });
      doc.text(`Date: ${issueDate}`, pageW - margin, y + 8, { align: "right" });
      doc.text(`${meta.date2Label}: ${dueDate}`, pageW - margin, y + 22, { align: "right" });

      y += 42;
      doc.setDrawColor(17, 17, 17);
      doc.setLineWidth(1.2);
      doc.line(margin, y, pageW - margin, y);
      y += 22;

      // From / To columns
      const col2X = pageW / 2 + 12;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(110, 110, 110);
      doc.text(meta.fromLabel.toUpperCase(), margin, y);
      doc.text(meta.toLabel.toUpperCase(), col2X, y);
      y += 14;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(17, 17, 17);
      doc.text(fromName || "—", margin, y);
      doc.text(toName || "—", col2X, y);
      y += 14;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(60, 60, 60);
      const fromLines = doc.splitTextToSize(fromDetails, pageW / 2 - margin - 16);
      const toLines = doc.splitTextToSize(toDetails, pageW / 2 - margin - 16);
      doc.text(fromLines, margin, y);
      doc.text(toLines, col2X, y);
      y += Math.max(fromLines.length, toLines.length) * 13 + 22;

      // Table Header
      doc.setFillColor(17, 17, 17);
      doc.rect(margin, y, pageW - margin * 2, 24, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(250, 247, 240);
      doc.text("DESCRIPTION", margin + 10, y + 16);
      if (meta.hidePrices) {
        doc.text(meta.qtyLabel.toUpperCase(), pageW - margin - 10, y + 16, { align: "right" });
      } else {
        doc.text(meta.qtyLabel.toUpperCase(), pageW - margin - 165, y + 16, { align: "right" });
        doc.text(meta.rateLabel.toUpperCase(), pageW - margin - 90, y + 16, { align: "right" });
        doc.text("TOTAL", pageW - margin - 10, y + 16, { align: "right" });
      }
      y += 32;

      // Table Rows
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      for (const item of items) {
        if (y > 720) {
          doc.addPage();
          y = 52;
        }
        doc.setTextColor(17, 17, 17);
        const descLines = doc.splitTextToSize(item.description || "Item", meta.hidePrices ? 380 : 260);
        doc.text(descLines, margin + 10, y + 10);
        if (meta.hidePrices) {
          doc.text(String(item.qty), pageW - margin - 10, y + 10, { align: "right" });
        } else {
          const lineTotal = (Number(item.qty) || 0) * (Number(item.rate) || 0);
          doc.text(String(item.qty), pageW - margin - 165, y + 10, { align: "right" });
          doc.text(fmt(Number(item.rate) || 0), pageW - margin - 90, y + 10, { align: "right" });
          doc.text(fmt(lineTotal), pageW - margin - 10, y + 10, { align: "right" });
        }
        const rowH = Math.max(22, descLines.length * 13 + 8);
        doc.setDrawColor(210, 205, 195);
        doc.setLineWidth(0.5);
        doc.line(margin, y + rowH, pageW - margin, y + rowH);
        y += rowH + 6;
      }

      // Totals
      if (!meta.hidePrices) {
        y += 14;
        const labelX = pageW - margin - 110;
        const valX = pageW - margin - 10;
        doc.setFontSize(10);
        doc.setTextColor(70, 70, 70);
        doc.text("Subtotal:", labelX, y, { align: "right" });
        doc.text(fmt(subtotal), valX, y, { align: "right" });
        y += 16;

        if (discountRate > 0) {
          doc.text(`Discount (${discountRate}%):`, labelX, y, { align: "right" });
          doc.text(`-${fmt(discountAmt)}`, valX, y, { align: "right" });
          y += 16;
        }
        if (taxRate > 0) {
          doc.text(`Tax (${taxRate}%):`, labelX, y, { align: "right" });
          doc.text(fmt(taxAmt), valX, y, { align: "right" });
          y += 16;
        }

        doc.setDrawColor(17, 17, 17);
        doc.setLineWidth(1.2);
        doc.line(labelX - 60, y - 4, valX, y - 4);
        y += 12;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(13);
        doc.setTextColor(220, 38, 38);
        doc.text("TOTAL:", labelX, y, { align: "right" });
        doc.text(fmt(total), valX, y, { align: "right" });
      }

      // Notes
      if (notes.trim()) {
        y += 36;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text("NOTES / TERMS", margin, y);
        y += 13;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(50, 50, 50);
        const noteLines = doc.splitTextToSize(notes, pageW - margin * 2);
        doc.text(noteLines, margin, y);
      }

      doc.save(`${docNumber || kind}.pdf`);
    } finally {
      onProcessing?.(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Edit / Preview Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b-2 border-border-strong">
        <div className="inline-flex p-1 rounded-xs bg-bg-warm border-2 border-border-strong" role="tablist" aria-label="Document view mode">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "edit"}
            onClick={() => setViewMode("edit")}
            className={`px-4 py-1.5 rounded-xs font-mono text-[12px] font-bold uppercase transition-colors cursor-pointer ${
              viewMode === "edit" ? "bg-text-primary text-bg-surface" : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Edit Details
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "preview"}
            onClick={() => setViewMode("preview")}
            className={`px-4 py-1.5 rounded-xs font-mono text-[12px] font-bold uppercase transition-colors cursor-pointer ${
              viewMode === "preview" ? "bg-text-primary text-bg-surface" : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Preview
          </button>
        </div>

        <button
          type="button"
          onClick={handleDownloadPdf}
          className="btn-primary !min-h-9 px-4 py-1.5 text-[12.5px]"
        >
          Download {meta.heading} PDF
        </button>
      </div>

      {viewMode === "preview" ? (
        <div className="rounded-xs border-2 border-border-strong bg-white text-[#111111] shadow-[4px_4px_0px_var(--shadow-color)] overflow-hidden">
          {/* Top red accent bar mirroring PDF */}
          <div className="h-2 bg-[#dc2626] w-full" />
          <div className="p-6 sm:p-10 space-y-8">
            {/* Document Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b-2 border-[#111111]">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
                  {meta.heading}
                </h2>
              </div>
              <div className="sm:text-right font-mono text-[12px] text-[#444444] space-y-0.5">
                <p className="font-bold text-[#111111]"># {docNumber || "—"}</p>
                <p>Date: {issueDate}</p>
                <p>{meta.date2Label}: {dueDate}</p>
              </div>
            </div>

            {/* From / To */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <p className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#666666] mb-1">
                  {meta.fromLabel}
                </p>
                <p className="text-[15px] font-bold text-[#111111]">{fromName || "—"}</p>
                <p className="text-[13px] text-[#444444] whitespace-pre-line mt-1 leading-relaxed">
                  {fromDetails}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#666666] mb-1">
                  {meta.toLabel}
                </p>
                <p className="text-[15px] font-bold text-[#111111]">{toName || "—"}</p>
                <p className="text-[13px] text-[#444444] whitespace-pre-line mt-1 leading-relaxed">
                  {toDetails}
                </p>
              </div>
            </div>

            {/* Items Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#111111] text-[#faf7f0]">
                    <th className="px-3.5 py-2.5 font-mono text-[11px] font-bold uppercase">Description</th>
                    <th className="px-3.5 py-2.5 font-mono text-[11px] font-bold uppercase text-right">{meta.qtyLabel}</th>
                    {!meta.hidePrices && (
                      <>
                        <th className="px-3.5 py-2.5 font-mono text-[11px] font-bold uppercase text-right">{meta.rateLabel}</th>
                        <th className="px-3.5 py-2.5 font-mono text-[11px] font-bold uppercase text-right">Total</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d4cfc4]">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-3.5 py-3 text-[13.5px] text-[#111111]">
                        {item.description || "Item"}
                      </td>
                      <td className="px-3.5 py-3 font-mono text-[13px] text-[#111111] text-right">
                        {item.qty}
                      </td>
                      {!meta.hidePrices && (
                        <>
                          <td className="px-3.5 py-3 font-mono text-[13px] text-[#444444] text-right">
                            {fmt(Number(item.rate) || 0)}
                          </td>
                          <td className="px-3.5 py-3 font-mono text-[13px] font-bold text-[#111111] text-right">
                            {fmt((Number(item.qty) || 0) * (Number(item.rate) || 0))}
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            {!meta.hidePrices && (
              <div className="flex justify-end">
                <div className="w-full max-w-xs space-y-2 pt-2">
                  <div className="flex justify-between text-[13px] text-[#444444]">
                    <span>Subtotal</span>
                    <span className="font-mono font-semibold text-[#111111]">{fmt(subtotal)}</span>
                  </div>
                  {discountRate > 0 && (
                    <div className="flex justify-between text-[13px] text-[#444444]">
                      <span>Discount ({discountRate}%)</span>
                      <span className="font-mono font-semibold text-[#111111]">-{fmt(discountAmt)}</span>
                    </div>
                  )}
                  {taxRate > 0 && (
                    <div className="flex justify-between text-[13px] text-[#444444]">
                      <span>Tax ({taxRate}%)</span>
                      <span className="font-mono font-semibold text-[#111111]">{fmt(taxAmt)}</span>
                    </div>
                  )}
                  <div className="pt-2.5 border-t-2 border-[#111111] flex justify-between items-baseline">
                    <span className="font-mono text-[12px] font-bold uppercase text-[#111111]">Total</span>
                    <span className="font-mono text-[22px] font-bold text-[#dc2626]">{fmt(total)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Notes */}
            {notes.trim() && (
              <div className="pt-4 border-t border-[#d4cfc4]">
                <p className="font-mono text-[10.5px] font-bold uppercase text-[#666666] mb-1">
                  Notes / Terms
                </p>
                <p className="text-[13px] text-[#444444] whitespace-pre-line leading-relaxed">
                  {notes}
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
      {/* Top Meta Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
            Document #
          </label>
          <input
            type="text"
            value={docNumber}
            onChange={(e) => setDocNumber(e.target.value)}
            className="input"
          />
        </div>
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
            Issue Date
          </label>
          <input
            type="date"
            value={issueDate}
            onChange={(e) => setIssueDate(e.target.value)}
            className="input"
          />
        </div>
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
            {meta.date2Label}
          </label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="input"
          />
        </div>
        {!meta.hidePrices && (
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
              Currency
            </label>
            <select
              value={currency.code}
              onChange={(e) =>
                setCurrency(CURRENCIES.find((c) => c.code === e.target.value) ?? CURRENCIES[0])
              }
              className="input"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol.trim()})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* From / To Parties */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong space-y-2.5">
          <p className="font-mono text-[11px] font-bold uppercase text-text-secondary">
            {meta.fromLabel}
          </p>
          <input
            type="text"
            value={fromName}
            onChange={(e) => setFromName(e.target.value)}
            placeholder="Company or Name"
            className="input"
          />
          <textarea
            rows={2}
            value={fromDetails}
            onChange={(e) => setFromDetails(e.target.value)}
            placeholder="Address, email, tax ID..."
            className="input !min-h-[64px]"
          />
        </div>

        <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong space-y-2.5">
          <p className="font-mono text-[11px] font-bold uppercase text-text-secondary">
            {meta.toLabel}
          </p>
          <input
            type="text"
            value={toName}
            onChange={(e) => setToName(e.target.value)}
            placeholder="Client or Recipient"
            className="input"
          />
          <textarea
            rows={2}
            value={toDetails}
            onChange={(e) => setToDetails(e.target.value)}
            placeholder="Client address, email..."
            className="input !min-h-[64px]"
          />
        </div>
      </div>

      {/* Line Items */}
      <div className="rounded-xs border-2 border-border-strong bg-bg-surface overflow-hidden">
        <div className="px-4 py-2.5 bg-bg-warm border-b-2 border-border-strong flex items-center justify-between">
          <span className="font-mono text-[11px] font-bold uppercase text-text-primary">
            Line Items ({items.length})
          </span>
          <button
            type="button"
            onClick={addItem}
            className="btn-secondary !min-h-8 px-3 py-1 text-[12px]"
          >
            + Add Row
          </button>
        </div>

        <div className="divide-y-2 divide-border-strong">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-3 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
            >
              <div className={meta.hidePrices ? "sm:col-span-9" : "sm:col-span-6"}>
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => updateItem(item.id, { description: e.target.value })}
                  placeholder="Item or service description"
                  className="input !min-h-9 text-[13.5px]"
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={item.qty}
                  onChange={(e) => updateItem(item.id, { qty: Number(e.target.value) })}
                  aria-label={meta.qtyLabel}
                  placeholder={meta.qtyLabel}
                  className="input !min-h-9 text-[13.5px] font-mono"
                />
              </div>
              {!meta.hidePrices && (
                <>
                  <div className="sm:col-span-2">
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={item.rate}
                      onChange={(e) => updateItem(item.id, { rate: Number(e.target.value) })}
                      aria-label={meta.rateLabel}
                      placeholder={meta.rateLabel}
                      className="input !min-h-9 text-[13.5px] font-mono"
                    />
                  </div>
                  <div className="sm:col-span-1 text-right font-mono text-[13px] font-bold text-text-primary">
                    {fmt((Number(item.qty) || 0) * (Number(item.rate) || 0))}
                  </div>
                </>
              )}
              <div className="sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  disabled={items.length <= 1}
                  aria-label="Remove item"
                  className="w-8 h-8 rounded-xs border border-border-strong bg-bg-warm hover:bg-accent hover:text-text-on-accent disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tax / Discount / Notes + Totals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 space-y-3">
          {!meta.hidePrices && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
                  Tax (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="any"
                  value={taxRate}
                  onChange={(e) => setTaxRate(Number(e.target.value))}
                  className="input font-mono"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
                  Discount (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="any"
                  value={discountRate}
                  onChange={(e) => setDiscountRate(Number(e.target.value))}
                  className="input font-mono"
                />
              </div>
            </div>
          )}
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
              Notes / Terms
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="input !min-h-[68px]"
            />
          </div>
        </div>

        <div className="lg:col-span-5 p-4 rounded-xs bg-bg-warm border-2 border-border-strong shadow-[3px_3px_0px_var(--shadow-color)] space-y-2.5">
          {!meta.hidePrices ? (
            <>
              <div className="flex justify-between text-[13.5px] text-text-secondary">
                <span>Subtotal</span>
                <span className="font-mono font-semibold text-text-primary">{fmt(subtotal)}</span>
              </div>
              {discountRate > 0 && (
                <div className="flex justify-between text-[13.5px] text-text-secondary">
                  <span>Discount ({discountRate}%)</span>
                  <span className="font-mono font-semibold text-text-primary">-{fmt(discountAmt)}</span>
                </div>
              )}
              {taxRate > 0 && (
                <div className="flex justify-between text-[13.5px] text-text-secondary">
                  <span>Tax ({taxRate}%)</span>
                  <span className="font-mono font-semibold text-text-primary">{fmt(taxAmt)}</span>
                </div>
              )}
              <div className="pt-2.5 border-t-2 border-border-strong flex justify-between items-baseline">
                <span className="font-mono text-[12px] font-bold uppercase text-text-primary">
                  Total
                </span>
                <span className="font-mono text-[22px] font-bold text-accent">{fmt(total)}</span>
              </div>
            </>
          ) : (
            <div className="flex justify-between items-baseline">
              <span className="font-mono text-[12px] font-bold uppercase text-text-primary">
                Total Units
              </span>
              <span className="font-mono text-[22px] font-bold text-accent">
                {items.reduce((s, it) => s + (Number(it.qty) || 0), 0)}
              </span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2 mt-2">
            <button
              type="button"
              onClick={() => setViewMode("preview")}
              className="btn-secondary flex-1"
            >
              Preview
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="btn-primary flex-1"
            >
              Download PDF
            </button>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
}
