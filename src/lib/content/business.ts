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
  // 50 Additional Business Tools
  "delivery-note": { paragraphs: ["Create printable PDF delivery notes with itemized quantities and recipient sign-off lines directly in your browser."] },
  "debit-note": { paragraphs: ["Issue formal PDF debit notes for billing adjustments, returned goods, or supplier corrections without uploading data."] },
  "sales-order": { paragraphs: ["Generate itemized PDF sales orders with order numbers, requested delivery dates, and tax calculations."] },
  "work-order": { paragraphs: ["Prepare PDF maintenance and service work orders detailing tasks, labor hours, and material costs."] },
  "service-agreement": { paragraphs: ["Draft and export a printable PDF client service agreement with scope, fees, and signature blocks."] },
  "nda-generator": { paragraphs: ["Generate a clean Non-Disclosure Agreement PDF for confidential client, vendor, or hiring discussions."] },
  "employment-offer-letter": { paragraphs: ["Create formal PDF job offer letters with role, compensation, start date, and candidate acceptance lines."] },
  "pay-stub-generator": { paragraphs: ["Generate itemized employee PDF pay stubs showing gross earnings, deductions, and net take-home pay."] },
  "mileage-log": { paragraphs: ["Compile business mileage reimbursement logs with trip dates, distance, per-mile rate, and printable PDF export."] },
  "rent-receipt": { paragraphs: ["Issue printable PDF rent receipts for landlords, property managers, and tenants."] },
  "donation-receipt": { paragraphs: ["Generate charitable donation tax receipts with organization and donor details as clean PDFs."] },
  "meeting-minutes": { paragraphs: ["Record structured meeting minutes with attendees, key decisions, and action items and export to PDF."] },
  "compound-interest": { paragraphs: ["Project investment or savings growth with monthly contributions and year-by-year compounding schedules."] },
  "loan-emi-calculator": { paragraphs: ["Calculate monthly loan EMI, total interest payable, and full repayment amount for business or personal loans."] },
  "discount-calculator": { paragraphs: ["Compute sale prices, exact dollar savings, and final price after percentage discounts and optional tax."] },
  "sales-tax-calculator": { paragraphs: ["Add sales tax to net prices or reverse-calculate pre-tax amounts from tax-inclusive totals."] },
  "gst-calculator": { paragraphs: ["Calculate exclusive or inclusive GST with automatic 50/50 CGST and SGST breakdown."] },
  "cagr-calculator": { paragraphs: ["Compute Compound Annual Growth Rate (CAGR) and total percentage growth between two periods."] },
  "payback-period": { paragraphs: ["Determine how many years and months an investment or project takes to recover its initial cost."] },
  "cac-calculator": { paragraphs: ["Calculate Customer Acquisition Cost (CAC) from total sales and marketing spend and new customers."] },
  "ltv-calculator": { paragraphs: ["Estimate SaaS or subscription Customer Lifetime Value (LTV) from ARPU, gross margin, and churn rate."] },
  "churn-rate-calculator": { paragraphs: ["Measure monthly customer churn, retention rate, and implied annualized churn."] },
  "mrr-arr-calculator": { paragraphs: ["Track Monthly Recurring Revenue (MRR), net new MRR, and Annualized Run Rate (ARR)."] },
  "burn-rate-calculator": { paragraphs: ["Calculate net monthly cash burn and remaining runway months from cash balance, revenue, and expenses."] },
  "gross-net-pay": { paragraphs: ["Estimate monthly and annualized net take-home pay after effective taxes and pre-tax deductions."] },
  "overtime-calculator": { paragraphs: ["Calculate regular pay, 1.5x or 2x overtime earnings, and total gross pay."] },
  "tip-split-calculator": { paragraphs: ["Calculate tip amounts, grand totals, and exact per-person splits for team meals and events."] },
  "currency-margin": { paragraphs: ["Compare bank or payment provider exchange rates against mid-market rates to uncover hidden FX fees."] },
  "unit-price-calculator": { paragraphs: ["Compare two package sizes and prices side by side to find the lower cost per unit or gram."] },
  "inventory-turnover": { paragraphs: ["Calculate inventory turnover ratio and Days Inventory Outstanding (DIO) from COGS and average inventory."] },
  "reorder-point": { paragraphs: ["Compute the exact inventory reorder point and safety stock units from daily sales and supplier lead time."] },
  "ebitda-calculator": { paragraphs: ["Calculate operating profit (EBIT), EBITDA, and EBITDA margin percentage."] },
  "ebay-etsy-fee-calculator": { paragraphs: ["Calculate net profit and margin after marketplace commissions, payment fees, COGS, and shipping."] },
  "stripe-fee-calculator": { paragraphs: ["Calculate card processing fees or reverse-calculate the exact gross amount to charge to net a target payout."] },
  "email-signature": { paragraphs: ["Design a clean HTML email signature with live preview and one-click copy for Gmail, Outlook, and Apple Mail."] },
  "privacy-policy-generator": { paragraphs: ["Generate a customizable website or app Privacy Policy with cookie and analytics disclosures."] },
  "terms-generator": { paragraphs: ["Create clean Terms & Conditions for websites, SaaS products, and online stores."] },
  "refund-policy-generator": { paragraphs: ["Generate a clear e-commerce Return & Refund Policy with configurable return windows."] },
  "invoice-number-generator": { paragraphs: ["Generate sequential invoice numbers, PO numbers, or batch IDs with custom prefixes and zero padding."] },
  "sku-generator": { paragraphs: ["Generate consistent e-commerce SKU lists from category, brand, item, and variant codes."] },
  "business-card-maker": { paragraphs: ["Design a printable business card live on canvas and export a high-resolution 1050x600 PNG."] },
  "wifi-qr-card": { paragraphs: ["Create a scannable Wi-Fi guest QR code poster with network name, password, and encryption type as PNG or SVG."] },
  "upi-qr-generator": { paragraphs: ["Generate standard UPI payment QR codes with VPA, payee name, amount, and note as PNG or SVG."] },
  "whatsapp-link-generator": { paragraphs: ["Build click-to-chat WhatsApp wa.me links with pre-filled messages and matching QR codes."] },
  "mailto-link-generator": { paragraphs: ["Create pre-filled mailto: links with To, CC, Subject, Body, and scannable QR codes."] },
  "sms-qr-generator": { paragraphs: ["Generate pre-filled SMS links and QR codes for customer support and mobile campaigns."] },
  "calendar-ics-generator": { paragraphs: ["Create downloadable .ics calendar event invites compatible with Google Calendar, Outlook, and Apple Calendar."] },
  "ab-test-calculator": { paragraphs: ["Calculate A/B test conversion rates, relative lift, z-score, and 95% statistical significance."] },
  "email-subject-checker": { paragraphs: ["Test email subject lines for character length, mobile truncation, and common spam trigger words."] },
  "working-days-calculator": { paragraphs: ["Count business working days between two dates while excluding weekends and custom holidays."] },
  // 20 Daily Business Tools
  "timesheet-report": { paragraphs: ["Log daily or weekly employee and contractor hours and export a printable PDF timesheet."] },
  "leave-request-form": { paragraphs: ["Create printable PDF employee PTO, vacation, or sick leave request forms with sign-off lines."] },
  "petty-cash-voucher": { paragraphs: ["Record small office cash disbursements and generate printable PDF petty cash vouchers."] },
  "payment-reminder": { paragraphs: ["Issue polite, formal PDF overdue invoice payment reminder notices directly in your browser."] },
  "certificate-of-completion": { paragraphs: ["Generate printable PDF completion certificates for training, onboarding, or client milestones."] },
  "visitor-pass-badge": { paragraphs: ["Create printable PDF visitor check-in records and temporary pass sheets for offices and events."] },
  "daily-sales-reconciliation": { paragraphs: ["Reconcile opening register float, cash sales, payouts, and counted drawer cash to spot over/short variance."] },
  "break-even-roas": { paragraphs: ["Calculate the exact minimum Return on Ad Spend (ROAS) needed to break even after COGS and fees."] },
  "shopify-fee-calculator": { paragraphs: ["Estimate net profit and margin on Shopify orders after payment processing, COGS, and shipping."] },
  "amazon-fba-calculator": { paragraphs: ["Calculate Amazon FBA net profit, total fees, and ROI per unit before launching a product."] },
  "bundle-pricing-calculator": { paragraphs: ["Calculate combined COGS, bundle profit, and net margin when bundling two products together."] },
  "cash-flow-forecast": { paragraphs: ["Project 12 months of business cash inflows, outflows, and ending cash balance."] },
  "lease-vs-buy": { paragraphs: ["Compare the total net cost of leasing versus buying business equipment or vehicles."] },
  "employee-cost-calculator": { paragraphs: ["Calculate true annual and hourly employer cost including base salary, payroll taxes, benefits, and overhead."] },
  "meeting-agenda-builder": { paragraphs: ["Build time-boxed meeting agendas with owners and durations, then copy or download as Markdown."] },
  "okr-goal-tracker": { paragraphs: ["Track Objectives and Key Results (OKRs) with live progress bars and overall completion score."] },
  "swot-analysis-maker": { paragraphs: ["Organize Strengths, Weaknesses, Opportunities, and Threats into a structured SWOT brief."] },
  "pomodoro-work-timer": { paragraphs: ["Stay focused with a clean 25-minute work and 5-minute break countdown timer in your browser."] },
  "shipping-label-maker": { paragraphs: ["Create clean printable shipping address labels with order number and weight and export as PNG."] },
  "gst-invoice-checklist": { paragraphs: ["Run through an interactive end-of-day store, register, and invoice closing checklist."] },
};

export default BUSINESS_GUIDES;
