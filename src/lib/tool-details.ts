import type { ToolDef } from "./catalog";

export interface ToolOperationalDetails {
  inputFormats: string[];
  outputFormats: string[];
  useCases: string[];
  limitations: string[];
  privacySummary: string;
}

const SPECIFIC_FORMATS: Record<string, { input: string[]; output: string[] }> = {
  "pdf-studio": { input: ["PDF", "JPG", "PNG", "WebP"], output: ["PDF"] },
  "image-studio": { input: ["JPG", "PNG", "WebP", "GIF", "SVG"], output: ["PNG", "JPG", "WebP", "PDF"] },
  "text-studio": { input: ["Text", "TXT", "MD", "CSV", "JSON", "HTML"], output: ["TXT", "MD", "HTML", "PDF", "DOCX"] },
  "jpg-to-pdf": { input: ["JPG", "JPEG"], output: ["PDF"] },
  "png-to-pdf": { input: ["PNG"], output: ["PDF"] },
  "images-to-pdf": { input: ["JPG", "JPEG", "PNG", "WebP"], output: ["PDF"] },
  "pdf-to-jpg": { input: ["PDF"], output: ["JPG", "ZIP (multi-page)"] },
  "pdf-to-png": { input: ["PDF"], output: ["PNG", "ZIP (multi-page)"] },
  "pdf-to-tiff": { input: ["PDF"], output: ["TIFF", "ZIP"] },
  "pdf-to-svg": { input: ["PDF"], output: ["SVG", "ZIP"] },
  "pdf-to-word": { input: ["PDF"], output: ["DOCX"] },
  "pdf-to-word-2": { input: ["PDF"], output: ["DOCX"] },
  "pdf-to-excel": { input: ["PDF"], output: ["XLSX"] },
  "pdf-to-powerpoint": { input: ["PDF"], output: ["PPTX"] },
  "pdf-to-text": { input: ["PDF"], output: ["TXT"] },
  "pdf-to-html": { input: ["PDF"], output: ["HTML"] },
  "pdf-to-markdown": { input: ["PDF"], output: ["MD (Markdown)"] },
  "pdf-to-csv": { input: ["PDF"], output: ["CSV"] },
  "pdf-to-json": { input: ["PDF"], output: ["JSON"] },
  "pdf-to-epub": { input: ["PDF"], output: ["EPUB"] },
  "pdf-to-rtf": { input: ["PDF"], output: ["RTF"] },
  "word-to-pdf": { input: ["DOCX", "DOC"], output: ["PDF"] },
  "word-to-pdf-2": { input: ["DOCX", "DOC"], output: ["PDF"] },
  "excel-to-pdf": { input: ["XLSX", "XLS", "CSV"], output: ["PDF"] },
  "powerpoint-to-pdf": { input: ["PPTX", "PPT"], output: ["PDF"] },
  "html-to-pdf": { input: ["HTML", "HTM"], output: ["PDF"] },
  "markdown-to-pdf": { input: ["MD", "TXT"], output: ["PDF"] },
  "text-to-pdf": { input: ["TXT", "Plain Text"], output: ["PDF"] },
  "epub-to-pdf": { input: ["EPUB"], output: ["PDF"] },
  "pdf-create-from-url": { input: ["Public HTTPS URL"], output: ["PDF"] },
  "extract-images-from-pdf": { input: ["PDF"], output: ["PNG", "JPG", "ZIP"] },
  "word-to-text": { input: ["DOCX"], output: ["TXT"] },
  "word-to-html": { input: ["DOCX"], output: ["HTML"] },
  "word-to-markdown": { input: ["DOCX"], output: ["MD"] },
  "word-to-images": { input: ["DOCX"], output: ["PNG", "JPG", "ZIP"] },
  "word-to-epub": { input: ["DOCX"], output: ["EPUB"] },
  "word-to-odt": { input: ["DOCX"], output: ["ODT"] },
  "word-to-powerpoint": { input: ["DOCX"], output: ["PPTX"] },
  "word-tables-to-excel": { input: ["DOCX"], output: ["XLSX"] },
  "text-to-word": { input: ["TXT"], output: ["DOCX"] },
  "p2p-text": { input: ["Plain Text", "Browser Clipboard"], output: ["Direct Peer-to-Peer Text"] },
  "image-to-ascii": { input: ["JPG", "PNG", "WebP"], output: ["ASCII Text", "TXT"] },
  "file-hash": { input: ["Any Local File"], output: ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] },
  "hex-viewer": { input: ["Any Local File"], output: ["Hex Dump + ASCII View"] },
  "app-icon-generator": { input: ["PNG", "JPG", "SVG"], output: ["PNG Icons (16px–512px)"] },
  "sprite-sheet-generator": { input: ["Multiple PNG/JPG Images"], output: ["Sprite Sheet PNG", "CSS Positions"] },
  "business-card-maker": { input: ["Contact Form Fields"], output: ["PNG (1050×600)"] },
  "id-card-generator": { input: ["Form Fields", "CSV Batch List", "Logo & Photo"], output: ["PNG / JPG / WebP (1x–3x)", "CR80 & A4 PDF", "Bulk ZIP"] },
  "marriage-card-generator": { input: ["Invitation Details", "32+ Languages", "Couple Photo"], output: ["PNG / JPG / WebP (1x–3x)", "Print-Ready 5×7 PDF"] },
  "email-templates": { input: ["42+ Templates", "Dynamic Placeholders"], output: ["Clipboard Copy", "Mailto Launch", ".TXT Download"] },
  "company-letterhead": { input: ["Company Info", "Logo", "Optional Body"], output: ["A4 PDF", "High-Res PNG"] },
  "experience-letter": { input: ["Employee & Tenure Details"], output: ["A4 PDF", "High-Res PNG"] },
  "salary-slip-generator": { input: ["Earnings & Deductions"], output: ["A4 Payslip PDF", "High-Res PNG"] },
  "resume-builder": { input: ["Experience, Education, Skills"], output: ["A4 Resume PDF", "High-Res PNG"] },
  "resignation-letter": { input: ["24+ Templates", "Notice Details"], output: ["Clipboard Copy", "A4 PDF", ".TXT", "Mailto"] },
  "cover-letter": { input: ["24+ Proven Templates", "Role & Metrics"], output: ["Clipboard Copy", "A4 PDF", ".TXT", "Mailto"] },
  "restaurant-menu-maker": { input: ["42+ Designs", "Menu Sections & Dishes", "QR Link"], output: ["A4 PDF (1x–3x)", "PNG / JPG / WebP"] },
  "promotional-poster-maker": { input: ["30+ Poster Designs", "A4 / Social Sizes", "QR Link"], output: ["Print PDF (1x–3x)", "PNG / JPG / WebP"] },
  "shipping-label-maker": { input: ["Address & Order Fields"], output: ["PNG Shipping Label"] },
  "calendar-ics-generator": { input: ["Event Details"], output: [".ICS Calendar Invite"] },
  "email-signature": { input: ["Contact Details"], output: ["HTML Email Signature"] },
};

function inferImageFormats(slug: string): { input: string[]; output: string[] } {
  const formats = ["jpg", "png", "webp", "svg", "gif", "bmp", "tiff", "avif", "ico"];
  const toMatch = slug.match(/^([a-z0-9]+)-to-([a-z0-9-]+)$/);
  if (toMatch) {
    const src = toMatch[1].toUpperCase();
    const dst = toMatch[2].toUpperCase();
    if (formats.includes(toMatch[1]) || toMatch[1] === "base64") {
      return {
        input: [src === "BASE64" ? "Base64 String" : src],
        output: [dst === "BASE64" ? "Base64 String" : dst],
      };
    }
  }
  if (slug.includes("background-remove")) {
    return { input: ["JPG", "PNG", "WebP"], output: ["PNG (transparent)"] };
  }
  return {
    input: ["JPG", "PNG", "WebP"],
    output: ["PNG", "JPG", "WebP"],
  };
}

function getBusinessFormats(tool: ToolDef): { input: string[]; output: string[] } {
  if (tool.subCategory === "documents") {
    return { input: ["Line Items & Business Details"], output: ["Printable PDF", "Live Preview"] };
  }
  if (tool.subCategory === "finance") {
    return { input: ["Numeric Values & Rates"], output: ["Live KPI Breakdown", "Amortization / Projection Table"] };
  }
  if (tool.slug.includes("qr") || tool.slug.includes("link-generator")) {
    return { input: ["URL, Contact, Wi-Fi, or Payment Details"], output: ["PNG", "SVG", "Shareable Link"] };
  }
  if (tool.slug.includes("policy") || tool.slug === "terms-generator" || tool.slug === "meeting-agenda-builder" || tool.slug === "swot-analysis-maker") {
    return { input: ["Structured Form Fields"], output: ["Markdown (.md)", "Copyable Text"] };
  }
  return { input: ["Business Inputs & Text"], output: ["Formatted Output", "Copy / Download"] };
}

function getDeveloperFormats(tool: ToolDef): { input: string[]; output: string[] } {
  if (tool.subCategory === "json_data") {
    return { input: ["JSON", "YAML", "XML", "CSV", "SQL"], output: ["Formatted / Converted Text", "JSON", "TypeScript", "SQL"] };
  }
  if (tool.subCategory === "encoding_crypto") {
    return { input: ["UTF-8 Text", "Base64", "Hex", "JWT"], output: ["Encoded / Decoded Text", "SHA / HMAC Digests", "PEM Keys", "UUID / NanoID"] };
  }
  if (tool.subCategory === "web_css") {
    return { input: ["HTML", "CSS", "JavaScript", "Color / Layout Values"], output: ["Formatted Code", "CSS clamp()", "Live Preview", "PNG / SVG"] };
  }
  if (tool.subCategory === "http_url") {
    return { input: ["URLs", "cURL Commands", "IPv4 / IPv6 CIDR"], output: ["Parsed Params", "fetch / Axios / HTTPie Code", "Subnet Ranges"] };
  }
  return { input: ["Regex Patterns", "Timestamps", "Text / Diff Inputs", "SemVer"], output: ["Matches & Groups", "Unix / ISO Dates", "Diffs", "Config Snippets"] };
}

function getFormats(tool: ToolDef): { input: string[]; output: string[] } {
  if (SPECIFIC_FORMATS[tool.slug]) {
    return SPECIFIC_FORMATS[tool.slug];
  }
  if (tool.category === "pdf") return { input: ["PDF"], output: ["PDF"] };
  if (tool.category === "word") return { input: ["DOCX"], output: ["DOCX"] };
  if (tool.category === "image") return inferImageFormats(tool.slug);
  if (tool.category === "text") {
    if (tool.slug.includes("markdown")) return { input: ["Markdown (.md)", "Plain Text"], output: ["Rendered HTML", "Markdown"] };
    if (tool.slug.includes("csv")) return { input: ["CSV", "Delimited Text"], output: ["Cleaned CSV / Text"] };
    return { input: ["Plain Text (UTF-8)"], output: ["Transformed Text", "Clipboard / TXT"] };
  }
  if (tool.category === "business") return getBusinessFormats(tool);
  if (tool.category === "developer") return getDeveloperFormats(tool);
  return { input: ["PDF", "DOCX", "Images"], output: ["PDF", "DOCX", "Images"] };
}

function getUseCases(tool: ToolDef): string[] {
  if (tool.category === "pdf") {
    if (tool.subCategory === "organize") {
      return [
        "Preparing multi-part reports, invoices, or application packets for email or portal submission.",
        "Removing cover sheets, blank pages, or outdated sections before sharing a document.",
      ];
    }
    if (tool.subCategory === "convert") {
      return [
        "Turning documents into a format suitable for editing, archiving, or web publishing.",
        "Sharing files with recipients who need a specific format without installing desktop software.",
      ];
    }
    if (tool.subCategory === "security" || tool.subCategory === "sign") {
      return [
        "Adding signatures, watermarks, or access controls to contracts and internal drafts.",
        "Reviewing or cleaning document metadata before sending files outside your organization.",
      ];
    }
    return [
      "Quickly adjusting PDF pages, layout, or file size directly in the browser.",
      "Handling everyday document tasks on devices where desktop PDF editors are not installed.",
    ];
  }

  if (tool.category === "word") {
    return [
      "Preparing DOCX reports, letters, and templates for distribution or archival.",
      "Cleaning up formatting, inspecting document properties, or converting Word files in the browser.",
    ];
  }

  if (tool.category === "image") {
    return [
      "Optimizing photos and graphics for websites, emails, social posts, and document uploads.",
      "Adjusting dimensions, aspect ratios, colors, or file formats without opening a desktop editor.",
    ];
  }

  if (tool.category === "business") {
    if (tool.subCategory === "documents") {
      return [
        "Issuing branded, watermark-free PDF invoices, receipts, quotes, and agreements for clients.",
        "Keeping sensitive billing, payroll, and HR paperwork strictly on your own device.",
      ];
    }
    if (tool.subCategory === "finance") {
      return [
        "Evaluating product pricing, margins, loan EMIs, SaaS unit economics, and cash runway before making decisions.",
        "Comparing marketplace fees, tax breakdowns, and break-even targets in seconds.",
      ];
    }
    return [
      "Creating scannable QR codes, email signatures, legal policy drafts, and calendar invites for daily operations.",
      "Standardizing SKUs, invoice numbering, and marketing campaign links without spreadsheets.",
    ];
  }

  if (tool.category === "developer") {
    if (tool.subCategory === "json_data") {
      return [
        "Formatting, validating, and transforming API payloads, database seeds, and config files without sending secrets to third-party servers.",
        "Generating TypeScript interfaces, JSON Schemas, or SQL INSERT statements from sample data.",
      ];
    }
    if (tool.subCategory === "encoding_crypto") {
      return [
        "Inspecting JWT claims, computing Web Crypto SHA/HMAC digests, and generating UUIDs or PEM key pairs locally.",
        "Encoding or decoding Base64, URLs, HTML entities, Hex, and Unicode escapes while debugging.",
      ];
    }
    if (tool.subCategory === "http_url") {
      return [
        "Converting cURL commands to fetch/Axios snippets, stripping UTM tracking parameters, and inspecting query strings.",
        "Planning IPv4/IPv6 CIDR subnets and checking HTTP status codes or header references.",
      ];
    }
    return [
      "Testing regular expressions, comparing code diffs, building cron schedules, and previewing HTML/CSS/JS snippets.",
      "Converting Unix timestamps, calculating chmod permissions, and checking WCAG color contrast.",
    ];
  }

  if (tool.slug === "p2p-text") {
    return [
      "Sharing short text snippets or links quickly between two devices on any network.",
      "Transferring notes without signing into cloud messaging apps.",
    ];
  }

  return [
    "Cleaning, formatting, counting, and transforming text, logs, Markdown, or CSV snippets directly in the browser.",
    "Redacting sensitive emails/phone numbers or extracting URLs and patterns without installing scripts.",
  ];
}

function getLimitations(tool: ToolDef): string[] {
  const limits: string[] = [
    "Processing runs locally in your browser, so speed and maximum input size depend on your device's available RAM and CPU.",
  ];

  if (tool.category === "pdf") {
    limits.push(
      "Password-protected or encrypted PDFs must be unlocked before they can be modified (except in Unlock PDF)."
    );
    if (tool.slug === "ocr-pdf") {
      limits.push(
        "This browser tool creates a basic searchable PDF wrapper rather than running full multi-language optical character recognition on complex scans."
      );
    }
    if (tool.slug === "pdf-create-from-url") {
      limits.push(
        "Many websites block cross-origin browser requests (CORS), which can prevent external pages from loading in this client-side tool."
      );
    }
  } else if (tool.tier === 3 || tool.category === "word") {
    limits.push(
      "Client-side format conversion is best-effort: complex tables, custom fonts, floating text boxes, or tracked changes may shift compared to desktop office suites."
    );
  } else if (tool.category === "image") {
    limits.push(
      "Very high-resolution images (such as large RAW exports or 50+ megapixel photos) may take longer or hit browser canvas dimension limits."
    );
  } else if (tool.category === "business") {
    if (tool.subCategory === "documents" || tool.slug.includes("policy") || tool.slug === "terms-generator") {
      limits.push(
        "Generated business documents and policy templates are provided for convenience and should be reviewed for your local tax, accounting, or legal requirements."
      );
    } else if (tool.subCategory === "finance") {
      limits.push(
        "Calculator results are estimates based on your inputs and standard formulas; verify tax rates, lender fees, and accounting rules before filing."
      );
    }
  } else if (tool.category === "developer") {
    if (tool.slug === "http-client") {
      limits.push(
        "Browser requests are subject to target server CORS policies; endpoints without Access-Control-Allow-Origin headers cannot be read directly from a browser tab."
      );
    } else if (tool.slug === "javascript-playground") {
      limits.push(
        "Code executes inside your current browser sandbox; long-running infinite loops can freeze the tab."
      );
    } else {
      limits.push(
        "Very large payloads (tens of megabytes of raw JSON/text) may take a moment to parse or highlight in browser memory."
      );
    }
  } else if (tool.slug === "p2p-text") {
    limits.push(
      "Both sender and receiver tabs must remain open during pairing and transfer; closing the page ends the session."
    );
  }

  return limits;
}

function getPrivacySummary(tool: ToolDef): string {
  if (tool.slug === "p2p-text") {
    return "Uses the public PeerJS signaling broker (0.peerjs.com) solely to exchange the initial WebRTC connection handshake. Once paired, messages travel directly between your browsers over an encrypted WebRTC DataChannel and are not stored on FilesWow servers.";
  }
  if (tool.slug === "background-remove-image") {
    return "Your image is processed locally in your browser. On first use, the tool downloads its client-side machine-learning model assets into your browser cache; your photo itself is not uploaded to a FilesWow storage server.";
  }
  if (tool.slug === "pdf-create-from-url" || tool.slug === "http-client") {
    return "Your browser sends the request directly to the URL you specify. FilesWow does not proxy, log, or store your request headers, payloads, or responses on a server.";
  }
  if (tool.category === "business" || tool.category === "developer" || tool.category === "text") {
    return "All inputs, calculations, PDF generation, formatting, and cryptographic operations run locally in your browser memory. Nothing is uploaded to, logged on, or stored by FilesWow servers.";
  }
  return "Your files are read and processed locally in your web browser using JavaScript and WebAssembly. FilesWow does not upload, store, or retain copies of your documents on a server.";
}

export function getToolOperationalDetails(tool: ToolDef): ToolOperationalDetails {
  const { input, output } = getFormats(tool);
  return {
    inputFormats: input,
    outputFormats: output,
    useCases: getUseCases(tool),
    limitations: getLimitations(tool),
    privacySummary: getPrivacySummary(tool),
  };
}
