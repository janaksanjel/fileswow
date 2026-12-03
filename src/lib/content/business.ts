import type { ToolGuideMap } from "./types";

const BUSINESS_GUIDES: ToolGuideMap = {
  "qr-generator": {
    paragraphs: [
      "Generate crisp QR codes for URLs, plain text, Wi-Fi networks, email addresses, and phone numbers directly in your browser. Customize foreground and background colors and export as high-resolution PNG or infinitely scalable SVG.",
      "All encoding runs locally on your device with zero server requests, making it safe for private Wi-Fi credentials and internal links.",
    ],
    faq: [
      { q: "Should I download PNG or SVG?", a: "Use SVG for print materials, signage, and design tools since it scales cleanly to any size; use PNG for quick sharing on the web or messaging apps." },
    ],
  },
  "invoice-generator": {
    paragraphs: [
      "Create clean, itemized PDF invoices with custom business and client details, currency selection, tax rates, and discounts. Totals update live as you edit line items.",
      "Your invoice data never leaves your browser and exports without watermarks.",
    ],
    faq: [
      { q: "Can I add tax and discounts?", a: "Yes. Set both a percentage discount and a percentage tax rate, and the PDF automatically shows subtotal, discount, tax, and final total." },
    ],
  },
  "receipt-generator": {
    paragraphs: [
      "Issue printable PDF payment receipts for customers and clients in seconds. Record payer details, itemized charges, tax, and payment notes without uploading sensitive transaction data.",
    ],
    faq: [
      { q: "Are receipts saved on your servers?", a: "No. Everything is generated locally in your browser memory." },
    ],
  },
  "quote-generator": {
    paragraphs: [
      "Prepare professional price estimates and project quotes with explicit validity dates, itemized pricing, and custom terms. Export directly to a print-ready PDF.",
    ],
  },
  "bill-generator": {
    paragraphs: [
      "Quickly generate a straightforward customer bill with itemized goods or services, optional tax, and instant PDF download.",
    ],
  },
  "expense-report": {
    paragraphs: [
      "Compile itemized business expenses for reimbursement or accounting. Add each expense line, quantity, and cost, then download a structured PDF report.",
    ],
  },
  "packing-slip": {
    paragraphs: [
      "Create clean shipment packing slips showing ship-from and ship-to addresses alongside item descriptions and quantities — intentionally omitting prices for customer deliveries.",
    ],
  },
  "profit-margin": {
    paragraphs: [
      "Calculate gross profit, gross profit margin percentage, and markup percentage from your unit cost and selling price. Useful for retail, e-commerce, and SaaS pricing.",
    ],
  },
  "markup-calculator": {
    paragraphs: [
      "Determine the exact selling price, profit per unit, and resulting gross margin from your product cost and target markup percentage.",
    ],
  },
  "break-even-calculator": {
    paragraphs: [
      "Find the exact number of units and total revenue required to cover your fixed and variable costs, along with your per-unit contribution margin.",
    ],
  },
  "revenue-calculator": {
    paragraphs: [
      "Project monthly recurring or sales revenue over 1 to 60 months given a starting monthly revenue and compound monthly growth rate.",
    ],
  },
  "commission-calculator": {
    paragraphs: [
      "Compute sales commission earned and total payout including base salary from total sales volume and commission rate.",
    ],
  },
  "salary-calculator": {
    paragraphs: [
      "Convert seamlessly between hourly, weekly, bi-weekly, monthly, and annual compensation based on your actual hours per week and weeks per year.",
    ],
  },
  "roi-calculator": {
    paragraphs: [
      "Measure total Return on Investment (ROI), net profit, and compound annualized ROI over your holding period.",
    ],
  },
  "roas-calculator": {
    paragraphs: [
      "Calculate Return on Ad Spend (ROAS) as both a multiplier (e.g. 4.00x) and percentage, alongside net attributed ad revenue.",
    ],
  },
  "conversion-rate": {
    paragraphs: [
      "Calculate your landing page or funnel conversion rate percentage and average visitors required per conversion.",
    ],
  },
  "ctr-calculator": {
    paragraphs: [
      "Measure ad and search snippet Click-Through Rate (CTR) from total impressions and clicks.",
    ],
  },
  "cpm-calculator": {
    paragraphs: [
      "Calculate Cost Per Thousand Impressions (CPM) from your campaign budget and total impressions.",
    ],
  },
  "cpc-calculator": {
    paragraphs: [
      "Determine your exact Cost Per Click (CPC) from total advertising spend and clicks received.",
    ],
  },
  "invoice-hours": {
    paragraphs: [
      "Turn billable hours and hourly rates into a clean, itemized timesheet invoice PDF ready to send to clients.",
    ],
  },
  "purchase-order": {
    paragraphs: [
      "Generate formal Purchase Orders (POs) with buyer and vendor details, PO numbers, delivery dates, and line-item quantities for suppliers.",
    ],
  },
  "proforma-invoice": {
    paragraphs: [
      "Create preliminary Proforma Invoices for international quotes, customs declarations, and advance payment requests.",
    ],
  },
  "credit-note": {
    paragraphs: [
      "Issue formal Credit Notes for refunds, returned goods, or invoice corrections with automatic totals and PDF export.",
    ],
  },
  "freelance-rate-calculator": {
    paragraphs: [
      "Calculate the minimum hourly and 8-hour day rate you need to charge based on your target net income, annual business expenses, estimated tax rate, and billable days per year.",
    ],
  },
  "utm-builder": {
    paragraphs: [
      "Build clean, properly URL-encoded campaign tracking links with utm_source, utm_medium, utm_campaign, utm_term, and utm_content parameters.",
    ],
  },
  "simple-interest": {
    paragraphs: [
      "Calculate simple (non-compounding) interest and final balance from principal, annual interest rate, and time in years.",
    ],
  },
  "vat-calculator": {
    paragraphs: [
      "Quickly add VAT, GST, or sales tax to a net price, or extract the net price and tax component from a tax-inclusive gross total.",
    ],
  },
  "mortgage-calculator": {
    paragraphs: [
      "Calculate monthly mortgage payments, total interest paid over the life of the loan, and a year-by-year remaining balance amortization table.",
    ],
  },
  "vcard-qr": {
    paragraphs: [
      "Create a scannable vCard 3.0 business card QR code containing your name, company, job title, phone, email, and website. Export as PNG or SVG.",
    ],
  },
  "amount-in-words": {
    paragraphs: [
      "Convert numeric currency amounts into properly formatted English words for cheques, invoices, and legal agreements across USD, EUR, GBP, INR, NPR, or plain numbers.",
    ],
  },
};

export default BUSINESS_GUIDES;
