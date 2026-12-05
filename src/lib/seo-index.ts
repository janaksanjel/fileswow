/**
 * Duplicate or internal utility slugs that should remain `noindex, follow`
 * and be excluded from sitemap.xml.
 */
export const NOINDEX_TOOL_SLUGS = new Set<string>([
  "pdf-to-word-2",
  "word-to-pdf-2",
  "image-to-pdf-image",
  "recent-tools",
  "command-palette",
]);

/**
 * High-priority flagship tool slugs given priority 0.8 in sitemap.xml
 * (all other indexable tools receive priority 0.7).
 */
export const CORE_INDEXED_TOOL_SLUGS = new Set<string>([
  // Flagship PDF tools
  "pdf-studio",
  "image-studio",
  "merge-pdf",
  "split-pdf",
  "compress-pdf",
  "pdf-to-word",
  "word-to-pdf",
  "jpg-to-pdf",
  "pdf-to-jpg",
  "sign-pdf",
  "watermark-pdf",
  "protect-pdf",
  "unlock-pdf",
  "organize-pdf",
  "rotate-pdf",
  "delete-pdf-pages",
  "extract-pdf-pages",
  "add-page-numbers-pdf",
  "edit-pdf",
  "ocr-pdf",
  // Flagship Word tools
  "merge-word",
  "split-word",
  "word-to-text",
  "compress-word",
  // Flagship Image tools
  "compress-image",
  "resize-image",
  "crop-image",
  "background-remove-image",
  "jpg-to-png",
  "png-to-jpg",
  "webp-to-jpg",
  // Flagship Text & Cross-format tools
  "unicode-to-preeti",
  "text-to-pdf",
  "p2p-text",
  "side-by-side-diff",
  "word-counter",
  "markdown-editor",
  // Flagship Business tools
  "qr-generator",
  "invoice-generator",
  "receipt-generator",
  "quote-generator",
  "credit-note",
  "delivery-note",
  "payment-voucher",
  "profit-margin",
  "salary-calculator",
  "roi-calculator",
  "vat-calculator",
  // Flagship Developer tools
  "json-formatter",
  "regex-tester",
  "diff-checker",
  "uuid-generator",
  "base64",
  "jwt-decoder",
  "hash-generator",
  "url-encoder",
  "timestamp-converter",
  "color-tools",
  "contrast-checker",
  "sql-formatter",
  "yaml-json",
  "cron-helper",
  "subnet-calculator",
  // Flagship Template tools
  "id-card-generator",
  "marriage-card-generator",
  "email-templates",
  "company-letterhead",
  "experience-letter",
  "salary-slip-generator",
  "resume-builder",
  "resignation-letter",
  "cover-letter",
  "restaurant-menu-maker",
  "promotional-poster-maker",
]);
