import type { ToolGuide, ToolGuideMap } from "./types";

function bizDoc(summary: string, tip: string): ToolGuide {
  return {
    paragraphs: [
      summary,
      `${tip} All document layout and PDF generation run locally in your browser using jsPDF, so sensitive client, vendor, and payroll details never leave your device.`,
    ],
    faq: [
      { q: "Are generated PDFs watermark-free?", a: "Yes. Every PDF exports cleanly with zero watermarks and zero account requirements." },
      { q: "Is my client or financial data stored on a server?", a: "No. Everything stays in your browser memory and clears when you close or reset the page." },
    ],
  };
}

function bizCalc(summary: string, formulaNote: string): ToolGuide {
  return {
    paragraphs: [
      summary,
      `${formulaNote} All calculations update live in your browser as you adjust inputs, with zero data sent to external servers.`,
    ],
    faq: [
      { q: "Do calculations run locally in my browser?", a: "Yes. Every formula executes instantly on your device with no server requests." },
      { q: "Should I verify results before tax or accounting filing?", a: "Yes. Use these estimates for planning and double-check local tax rules, lender fees, or accounting standards before filing." },
    ],
  };
}

function bizUtil(summary: string, usageNote: string): ToolGuide {
  return {
    paragraphs: [
      summary,
      `${usageNote} Everything runs client-side in your browser so your contact details, links, and operational templates remain private.`,
    ],
    faq: [
      { q: "Can I use the output for commercial projects?", a: "Yes. Everything you generate or export is yours to use freely with no attribution required." },
    ],
  };
}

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
      "Live preview lets you double-check totals and dates before downloading the final PDF.",
    ],
    faq: [
      { q: "Are receipts saved on your servers?", a: "No. Everything is generated locally in your browser memory." },
    ],
  },
  "quote-generator": bizDoc("Prepare professional price estimates and project quotes with explicit validity dates, itemized pricing, and custom terms.", "Preview line items and tax before exporting a print-ready PDF."),
  "bill-generator": bizDoc("Quickly generate a straightforward customer bill with itemized goods or services, optional tax, and instant PDF download.", "Ideal for small shops, freelancers, and quick in-person billing."),
  "expense-report": bizDoc("Compile itemized business expenses for reimbursement or accounting.", "Add each expense line, quantity, and cost, then download a structured PDF report."),
  "packing-slip": bizDoc("Create clean shipment packing slips showing ship-from and ship-to addresses alongside item descriptions and quantities — intentionally omitting prices for customer deliveries.", "Helps warehouse teams and small stores verify package contents."),
  "profit-margin": bizCalc("Calculate gross profit, gross profit margin percentage, and markup percentage from your unit cost and selling price.", "Useful for retail, e-commerce, and SaaS pricing where margin and markup are often confused."),
  "markup-calculator": bizCalc("Determine the exact selling price, profit per unit, and resulting gross margin from your product cost and target markup percentage.", "Helps you price inventory consistently above cost."),
  "break-even-calculator": bizCalc("Find the exact number of units and total revenue required to cover your fixed and variable costs, along with your per-unit contribution margin.", "Essential before launching new products or adjusting unit pricing."),
  "revenue-calculator": bizCalc("Project monthly recurring or sales revenue over 1 to 60 months given a starting monthly revenue and compound monthly growth rate.", "Includes a month-by-month cumulative revenue table and annualized run rate."),
  "commission-calculator": bizCalc("Compute sales commission earned and total payout including base salary from total sales volume and commission rate.", "Useful for sales reps, managers, and compensation planning."),
  "salary-calculator": bizCalc("Convert seamlessly between hourly, weekly, bi-weekly, monthly, and annual compensation based on your actual hours per week and weeks per year.", "Switch input periods to compare job offers or contractor rates accurately."),
  "roi-calculator": bizCalc("Measure total Return on Investment (ROI), net profit, and compound annualized ROI over your holding period.", "Helps compare projects or investments across different time horizons."),
  "roas-calculator": bizCalc("Calculate Return on Ad Spend (ROAS) as both a multiplier (e.g. 4.00x) and percentage, alongside net attributed ad revenue.", "Compare campaign ROAS against your break-even ROAS to evaluate profitability."),
  "conversion-rate": bizCalc("Calculate your landing page or funnel conversion rate percentage and average visitors required per conversion.", "Track improvements across checkout, signup, and lead-capture pages."),
  "ctr-calculator": bizCalc("Measure ad and search snippet Click-Through Rate (CTR) from total impressions and clicks.", "Useful for evaluating ad creatives, email links, and organic search snippets."),
  "cpm-calculator": bizCalc("Calculate Cost Per Thousand Impressions (CPM) from your campaign budget and total impressions.", "Compare media buying efficiency across display and social placements."),
  "cpc-calculator": bizCalc("Determine your exact Cost Per Click (CPC) from total advertising spend and clicks received.", "Monitor paid search and social acquisition efficiency."),
  "invoice-hours": bizDoc("Turn billable hours and hourly rates into a clean, itemized timesheet invoice PDF ready to send to clients.", "Enter hours per task and your hourly rate to compute totals automatically."),
  "purchase-order": bizDoc("Generate formal Purchase Orders (POs) with buyer and vendor details, PO numbers, delivery dates, and line-item quantities for suppliers.", "Standardizes procurement records for small teams."),
  "proforma-invoice": bizDoc("Create preliminary Proforma Invoices for international quotes, customs declarations, and advance payment requests.", "Clearly marks the document as a preliminary proforma before final invoicing."),
  "credit-note": bizDoc("Issue formal Credit Notes for refunds, returned goods, or invoice corrections with automatic totals and PDF export.", "Keep clean audit trails when adjusting previously issued invoices."),
  "freelance-rate-calculator": bizCalc("Calculate the minimum hourly and 8-hour day rate you need to charge based on your target net income, annual business expenses, estimated tax rate, and billable days per year.", "Accounts for non-billable time, overhead, and taxes so you don't underprice."),
  "utm-builder": bizUtil("Build clean, properly URL-encoded campaign tracking links with utm_source, utm_medium, utm_campaign, utm_term, and utm_content parameters.", "Ensures consistent analytics attribution across ads, newsletters, and social posts."),
  "simple-interest": bizCalc("Calculate simple (non-compounding) interest and final balance from principal, annual interest rate, and time in years.", "Useful for short-term notes and straightforward interest agreements."),
  "vat-calculator": bizCalc("Quickly add VAT, GST, or sales tax to a net price, or extract the net price and tax component from a tax-inclusive gross total.", "Switch between Add Tax and Remove Tax modes in one click."),
  "mortgage-calculator": bizCalc("Calculate monthly mortgage payments, total interest paid over the life of the loan, and a year-by-year remaining balance amortization table.", "Helpful for comparing loan terms and interest rates."),
  "vcard-qr": bizUtil("Create a scannable vCard 3.0 business card QR code containing your name, company, job title, phone, email, and website. Export as PNG or SVG.", "Scanning opens the native Add Contact screen on iOS and Android."),
  "amount-in-words": bizUtil("Convert numeric currency amounts into properly formatted English words for cheques, invoices, and legal agreements across USD, EUR, GBP, INR, NPR, or plain numbers.", "Reduces transcription errors on cheques and formal contracts."),
  // 50 Additional Business Tools
  "delivery-note": bizDoc("Create printable PDF delivery notes with itemized quantities and recipient sign-off lines directly in your browser.", "Omits unit pricing by default for warehouse and courier handoffs."),
  "debit-note": bizDoc("Issue formal PDF debit notes for billing adjustments, returned goods, or supplier corrections without uploading data.", "Documents upward adjustments or vendor return charges cleanly."),
  "sales-order": bizDoc("Generate itemized PDF sales orders with order numbers, requested delivery dates, and tax calculations.", "Confirms customer order details before fulfillment or invoicing."),
  "work-order": bizDoc("Prepare PDF maintenance and service work orders detailing tasks, labor hours, and material costs.", "Useful for field technicians, agencies, and repair shops."),
  "service-agreement": bizDoc("Draft and export a printable PDF client service agreement with scope, fees, and signature blocks.", "Customize deliverables and payment terms before saving."),
  "nda-generator": bizDoc("Generate a clean Non-Disclosure Agreement PDF for confidential client, vendor, or hiring discussions.", "Includes party details, term dates, and signature lines."),
  "employment-offer-letter": bizDoc("Create formal PDF job offer letters with role, compensation, start date, and candidate acceptance lines.", "Streamlines hiring paperwork for small businesses."),
  "pay-stub-generator": bizDoc("Generate itemized employee PDF pay stubs showing gross earnings, deductions, and net take-home pay.", "Use negative rates for withholdings to compute exact net pay."),
  "mileage-log": bizDoc("Compile business mileage reimbursement logs with trip dates, distance, per-mile rate, and printable PDF export.", "Simplifies monthly expense submissions for drivers and sales teams."),
  "rent-receipt": bizDoc("Issue printable PDF rent receipts for landlords, property managers, and tenants.", "Records rental period, property details, and payment confirmation."),
  "donation-receipt": bizDoc("Generate charitable donation tax receipts with organization and donor details as clean PDFs.", "Includes standard acknowledgment wording for tax records."),
  "meeting-minutes": bizDoc("Record structured meeting minutes with attendees, key decisions, and action items and export to PDF.", "Keeps project stakeholders aligned after every call."),
  "compound-interest": bizCalc("Project investment or savings growth with monthly contributions and year-by-year compounding schedules.", "Visualizes how recurring deposits compound over 1 to 60 years."),
  "loan-emi-calculator": bizCalc("Calculate monthly loan EMI, total interest payable, and full repayment amount for business or personal loans.", "Compare financing offers by adjusting rate and tenure."),
  "discount-calculator": bizCalc("Compute sale prices, exact dollar savings, and final price after percentage discounts and optional tax.", "Useful for retail promotions and B2B quote discounts."),
  "sales-tax-calculator": bizCalc("Add sales tax to net prices or reverse-calculate pre-tax amounts from tax-inclusive totals.", "Supports custom state, county, and city tax rates."),
  "gst-calculator": bizCalc("Calculate exclusive or inclusive GST with automatic 50/50 CGST and SGST breakdown.", "Supports any custom GST slab such as 5%, 12%, 18%, or 28%."),
  "cagr-calculator": bizCalc("Compute Compound Annual Growth Rate (CAGR) and total percentage growth between two periods.", "Smooths multi-year revenue or portfolio growth into an annual rate."),
  "payback-period": bizCalc("Determine how many years and months an investment or project takes to recover its initial cost.", "Useful for evaluating equipment purchases and capital projects."),
  "cac-calculator": bizCalc("Calculate Customer Acquisition Cost (CAC) from total sales and marketing spend and new customers.", "Pair with Customer LTV to track unit economics health."),
  "ltv-calculator": bizCalc("Estimate SaaS or subscription Customer Lifetime Value (LTV) from ARPU, gross margin, and churn rate.", "Shows implied customer lifespan in months alongside total LTV."),
  "churn-rate-calculator": bizCalc("Measure monthly customer churn, retention rate, and implied annualized churn.", "Helps subscription teams spot compounding retention issues early."),
  "mrr-arr-calculator": bizCalc("Track Monthly Recurring Revenue (MRR), net new MRR, and Annualized Run Rate (ARR).", "Monitor subscription growth momentum from month to month."),
  "burn-rate-calculator": bizCalc("Calculate net monthly cash burn and remaining runway months from cash balance, revenue, and expenses.", "Gives founders immediate visibility into cash runway."),
  "gross-net-pay": bizCalc("Estimate monthly and annualized net take-home pay after effective taxes and pre-tax deductions.", "Helps employees and employers model net compensation."),
  "overtime-calculator": bizCalc("Calculate regular pay, 1.5x or 2x overtime earnings, and total gross pay.", "Adjust the multiplier to match local labor rules or shift differentials."),
  "tip-split-calculator": bizCalc("Calculate tip amounts, grand totals, and exact per-person splits for team meals and events.", "Eliminates manual math when splitting group bills."),
  "currency-margin": bizCalc("Compare bank or payment provider exchange rates against mid-market rates to uncover hidden FX fees.", "Shows exact percentage spread and currency lost on a transfer."),
  "unit-price-calculator": bizCalc("Compare two package sizes and prices side by side to find the lower cost per unit or gram.", "Helpful for wholesale purchasing and supply comparisons."),
  "inventory-turnover": bizCalc("Calculate inventory turnover ratio and Days Inventory Outstanding (DIO) from COGS and average inventory.", "Reveals how quickly stock converts into sales."),
  "reorder-point": bizCalc("Compute the exact inventory reorder point and safety stock units from daily sales and supplier lead time.", "Helps prevent stockouts during supplier delays."),
  "ebitda-calculator": bizCalc("Calculate operating profit (EBIT), EBITDA, and EBITDA margin percentage.", "Standard metric for comparing core operating profitability."),
  "ebay-etsy-fee-calculator": bizCalc("Calculate net profit and margin after marketplace commissions, payment fees, COGS, and shipping.", "Prevents underpricing on eBay, Etsy, and similar marketplaces."),
  "stripe-fee-calculator": bizCalc("Calculate card processing fees or reverse-calculate the exact gross amount to charge to net a target payout.", "Defaults to standard 2.9% + $0.30 rates and stays fully editable."),
  "email-signature": bizUtil("Design a clean HTML email signature with live preview and one-click copy for Gmail, Outlook, and Apple Mail.", "Generates inline-styled table HTML compatible with major email clients."),
  "privacy-policy-generator": bizUtil("Generate a customizable website or app Privacy Policy with cookie and analytics disclosures.", "Export directly as Markdown or copy into your site."),
  "terms-generator": bizUtil("Create clean Terms & Conditions for websites, SaaS products, and online stores.", "Customize governing jurisdiction, company details, and contact email."),
  "refund-policy-generator": bizUtil("Generate a clear e-commerce Return & Refund Policy with configurable return windows.", "Helps set clear customer expectations before checkout."),
  "invoice-number-generator": bizUtil("Generate sequential invoice numbers, PO numbers, or batch IDs with custom prefixes and zero padding.", "Export up to 200 formatted IDs at once as a text list."),
  "sku-generator": bizUtil("Generate consistent e-commerce SKU lists from category, brand, item, and variant codes.", "Standardizes product catalog naming across warehouses and stores."),
  "business-card-maker": bizUtil("Design a printable business card live on canvas and export a high-resolution 1050x600 PNG.", "Customize name, role, company, contact info, and accent color."),
  "id-card-generator": bizUtil("Design single or bulk business and employee ID cards using 24+ templates with custom photos, company logo, QR code, and barcode.", "Export high-resolution 1x/2x/3x PNG, JPG, WebP images or CR80 & A4 print-ready PDFs."),
  "marriage-card-generator": bizUtil("Create elegant marriage and wedding invitation cards with 32+ cultural and modern templates in 32+ languages including Hindi, Nepali, and English.", "Customize couple names, ceremony motifs, photo, date, venue, and export in 1x/2x/3x PNG, JPG, WebP, or print-ready PDF."),
  "email-templates": bizUtil("Access 42+ ready-to-use professional email templates for job applications, job offers, leave & WFH requests, daily standups, and client billing.", "Fill in dynamic placeholders once, customize the text, and copy or open directly in your email client."),
  "company-letterhead": bizUtil("Design corporate A4 letterheads with your company logo, contact header, footer, and optional watermark.", "Export blank printable stationery or a complete formatted letter as PDF or PNG."),
  "experience-letter": bizUtil("Generate official HR experience certificates, relieving letters, or combined letters with employee tenure and signatory details.", "Exports crisp A4 PDF or PNG documents in seconds."),
  "salary-slip-generator": bizUtil("Create itemized monthly employee salary slips and payslips with automatic gross, deduction, and net pay calculations.", "Export a clean corporate payslip as A4 PDF or PNG."),
  "resume-builder": bizUtil("Build a polished, ATS-friendly or modern executive resume/CV with live A4 preview.", "Add work history, education, and skills, then export to PDF or PNG with zero watermarks."),
  "resignation-letter": bizUtil("Generate formal or brief resignation letters using 24+ templates for two-week notice, immediate exit, career moves, or personal reasons.", "Copy with one click, launch your email app, or download as an A4 PDF."),
  "cover-letter": bizUtil("Write ATS-friendly, recruiter-verified cover letters using 24+ proven templates for tech, business, entry-level, and referral job applications.", "Customize your target role and key achievement, then copy, email, or export as A4 PDF."),
  "restaurant-menu-maker": bizUtil("Create printable restaurant, cafe, bakery, pizza, bar, and Asian/Nepali food menus with 42+ real-world templates and a digital QR code.", "Customize sections, dishes, prices, and dietary tags, then export in 1x/2x/3x PDF, PNG, JPG, or WebP."),
  "promotional-poster-maker": bizUtil("Design high-converting promotional posters, flash sale flyers, event banners, and social graphics with 30+ templates and a scan-to-claim QR code.", "Pick A4 Print, IG 4:5, Story 9:16, or Square 1:1 and export in 1x/2x/3x Print PDF, PNG, JPG, or WebP."),
  "wifi-qr-card": bizUtil("Create a scannable Wi-Fi guest QR code poster with network name, password, and encryption type as PNG or SVG.", "Lets guests or customers join Wi-Fi without typing long passwords."),
  "upi-qr-generator": bizUtil("Generate standard UPI payment QR codes with VPA, payee name, amount, and note as PNG or SVG.", "Works with standard UPI-compatible payment apps."),
  "whatsapp-link-generator": bizUtil("Build click-to-chat WhatsApp wa.me links with pre-filled messages and matching QR codes.", "Ideal for customer support pages, flyers, and packaging inserts."),
  "mailto-link-generator": bizUtil("Create pre-filled mailto: links with To, CC, Subject, Body, and scannable QR codes.", "Makes it effortless for visitors to email your team with structured subjects."),
  "sms-qr-generator": bizUtil("Generate pre-filled SMS links and QR codes for customer support and mobile campaigns.", "Opens the device's default messaging app with recipient and text pre-filled."),
  "calendar-ics-generator": bizUtil("Create downloadable .ics calendar event invites compatible with Google Calendar, Outlook, and Apple Calendar.", "Embed event title, location, date, time, and description cleanly."),
  "ab-test-calculator": bizUtil("Calculate A/B test conversion rates, relative lift, z-score, and 95% statistical significance.", "Helps marketers avoid calling split tests too early."),
  "email-subject-checker": bizUtil("Test email subject lines for character length, mobile truncation, and common spam trigger words.", "Shows a realistic 38-character mobile inbox preview."),
  "working-days-calculator": bizUtil("Count business working days between two dates while excluding weekends and custom holidays.", "Useful for SLA estimates, project timelines, and leave planning."),
  // 20 Daily Business Tools
  "timesheet-report": bizDoc("Log daily or weekly employee and contractor hours and export a printable PDF timesheet.", "Calculates total hours and optional pay automatically."),
  "leave-request-form": bizDoc("Create printable PDF employee PTO, vacation, or sick leave request forms with sign-off lines.", "Keeps HR approval records consistent and tidy."),
  "petty-cash-voucher": bizDoc("Record small office cash disbursements and generate printable PDF petty cash vouchers.", "Includes custodian, recipient, and approval signature lines."),
  "payment-voucher": bizDoc("Create formal printable PDF payment vouchers with payee details, itemized expenses, tax, and approval sign-off lines.", "Ideal for accounts payable, vendor settlements, and audit trails."),
  "payment-reminder": bizDoc("Issue polite, formal PDF overdue invoice payment reminder notices directly in your browser.", "Helps accounts receivable follow up professionally."),
  "certificate-of-completion": bizDoc("Generate printable PDF completion certificates for training, onboarding, or client milestones.", "Customize recipient, course/project title, and completion date."),
  "visitor-pass-badge": bizDoc("Create printable PDF visitor check-in records and temporary pass sheets for offices and events.", "Tracks host, visitor company, and access zone."),
  "daily-sales-reconciliation": bizCalc("Reconcile opening register float, cash sales, payouts, and counted drawer cash to spot over/short variance.", "Speeds up end-of-day retail register closing."),
  "break-even-roas": bizCalc("Calculate the exact minimum Return on Ad Spend (ROAS) needed to break even after COGS and fees.", "Shows both break-even ROAS multiplier and maximum allowable CPA."),
  "shopify-fee-calculator": bizCalc("Estimate net profit and margin on Shopify orders after payment processing, COGS, and shipping.", "Helps store owners verify margins before running discounts."),
  "amazon-fba-calculator": bizCalc("Calculate Amazon FBA net profit, total fees, and ROI per unit before launching a product.", "Factors in referral percentage and FBA fulfillment fees."),
  "bundle-pricing-calculator": bizCalc("Calculate combined COGS, bundle profit, and net margin when bundling two products together.", "Helps design profitable multi-item offers."),
  "cash-flow-forecast": bizCalc("Project 12 months of business cash inflows, outflows, and ending cash balance.", "Models monthly inflow growth to spot potential cash crunches early."),
  "lease-vs-buy": bizCalc("Compare the total net cost of leasing versus buying business equipment or vehicles.", "Factors in lease term, monthly payments, and equipment residual value."),
  "employee-cost-calculator": bizCalc("Calculate true annual and hourly employer cost including base salary, payroll taxes, benefits, and overhead.", "Gives hiring managers a realistic total-compensation view."),
  "meeting-agenda-builder": bizUtil("Build time-boxed meeting agendas with owners and durations, then copy or download as Markdown.", "Keeps recurring standups and client calls on schedule."),
  "okr-goal-tracker": bizUtil("Track Objectives and Key Results (OKRs) with live progress bars and overall completion score.", "Update current vs target metrics during weekly check-ins."),
  "swot-analysis-maker": bizUtil("Organize Strengths, Weaknesses, Opportunities, and Threats into a structured SWOT brief.", "Export cleanly to Markdown for strategy decks and planning docs."),
  "pomodoro-work-timer": bizUtil("Stay focused with a clean 25-minute work and 5-minute break countdown timer in your browser.", "Tracks completed focus sessions without distracting notifications."),
  "shipping-label-maker": bizUtil("Create clean printable shipping address labels with order number and weight and export as PNG.", "Renders a crisp high-contrast label ready for office printers."),
  "gst-invoice-checklist": bizUtil("Run through an interactive end-of-day store, register, and invoice closing checklist.", "Helps teams verify cash, card batches, invoices, and backups every evening."),
};

export default BUSINESS_GUIDES;
