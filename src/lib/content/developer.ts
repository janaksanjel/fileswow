import type { ToolGuideMap } from "./types";

const DEVELOPER_GUIDES: ToolGuideMap = {
  // JSON, YAML, XML, SQL & Mock Data
  "json-formatter": {
    paragraphs: [
      "Format and beautify raw JSON with configurable indentation (2 spaces, 4 spaces, or tabs) directly in your browser. Invalid syntax is highlighted with clear error messages so you can fix malformed payloads fast.",
      "Everything runs locally on your device—no API keys, payloads, or configuration files are ever uploaded.",
    ],
  },
  "json-minifier": {
    paragraphs: [
      "Strip all unnecessary whitespace, indentation, and newlines from JSON payloads to reduce byte size for network transport, environment variables, or compact storage.",
    ],
  },
  "json-validator": {
    paragraphs: [
      "Validate JSON syntax against RFC 8259 rules and inspect root type, key count, nesting depth, and byte size.",
    ],
  },
  "json-viewer": {
    paragraphs: [
      "Explore nested JSON objects and arrays in an interactive tree view or formatted inspector without clutter.",
    ],
  },
  "json-studio": {
    paragraphs: [
      "Format, minify, sort keys, flatten, and inspect JSON payloads in a single multi-mode workspace.",
    ],
  },
  "json-sort-keys": {
    paragraphs: [
      "Recursively sort all object keys alphabetically so JSON config files, snapshots, and API responses are deterministic and easy to diff.",
    ],
  },
  "json-flatten": {
    paragraphs: [
      "Flatten deeply nested JSON objects and arrays into single-level dot-notation key/value pairs for flat configs, CSV exports, or i18n bundles.",
    ],
  },
  "json-unflatten": {
    paragraphs: [
      "Reconstruct nested JSON objects and arrays from dot-notation flat key/value maps.",
    ],
  },
  "json-escape": {
    paragraphs: [
      "Escape quotes, newlines, tabs, and backslashes so JSON or multi-line text can be safely embedded inside a JSON string literal.",
    ],
  },
  "json-unescape": {
    paragraphs: [
      "Unescape serialized JSON string literals back into readable text or structured JSON.",
    ],
  },
  "json-path": {
    paragraphs: [
      "Query JSON documents using dot and bracket path expressions (e.g., $.store.items[0].name or $.users[*].email) with instant live results.",
    ],
  },
  "json-to-typescript": {
    paragraphs: [
      "Infer clean TypeScript interfaces and type definitions from any sample JSON payload, handling nested objects, arrays, and primitive unions.",
    ],
  },
  "json-schema": {
    paragraphs: [
      "Generate a Draft 2020-12 JSON Schema from a sample JSON object or array, including inferred types, properties, and required fields.",
    ],
  },
  "json-diff": {
    paragraphs: [
      "Compare two JSON documents structurally—ignoring key ordering and whitespace—to spot added, removed, and changed paths.",
    ],
  },
  "yaml-formatter": {
    paragraphs: [
      "Normalize indentation and validate YAML configuration files for Kubernetes, Docker Compose, GitHub Actions, and CI pipelines.",
    ],
  },
  "yaml-json": {
    paragraphs: [
      "Convert bidirectionally between YAML and JSON right in the browser while preserving nested structures, lists, booleans, and numbers.",
    ],
  },
  "xml-formatter": {
    paragraphs: [
      "Pretty-print or minify XML documents with clean tag indentation and attribute preservation.",
    ],
  },
  "xml-validator": {
    paragraphs: [
      "Check XML documents for well-formedness, mismatched closing tags, and syntax errors using the browser's native XML parser.",
    ],
  },
  "sql-formatter": {
    paragraphs: [
      "Format messy SQL queries with uppercase keywords and structured line breaks across SELECT, FROM, WHERE, JOIN, GROUP BY, and ORDER BY clauses.",
    ],
  },
  "sql-minifier": {
    paragraphs: [
      "Compact multi-line SQL queries into a single clean line by stripping comments and collapsing redundant whitespace.",
    ],
  },
  "csv-to-sql": {
    paragraphs: [
      "Turn CSV rows with headers into ready-to-run SQL INSERT INTO statements with proper string quoting and NULL handling.",
    ],
  },
  "json-to-sql": {
    paragraphs: [
      "Convert an array of JSON objects into SQL CREATE TABLE and INSERT INTO statements.",
    ],
  },
  "sql-insert-generator": {
    paragraphs: [
      "Build multi-row SQL INSERT statements from JSON or tabular data with customizable table names.",
    ],
  },
  "sql-in-clause": {
    paragraphs: [
      "Convert a newline- or comma-separated list of IDs or strings into a properly quoted SQL IN (...) clause.",
    ],
  },
  "mock-data-generator": {
    paragraphs: [
      "Generate realistic synthetic user, order, and record datasets and export them as JSON, CSV, SQL INSERTs, or TypeScript arrays.",
    ],
  },
  "mock-json": {
    paragraphs: [
      "Quickly generate synthetic JSON arrays of mock records for frontend prototyping, API mocking, and test fixtures.",
    ],
  },
  "mock-csv": {
    paragraphs: [
      "Generate synthetic CSV datasets with headers for spreadsheet imports, database seeding, and QA testing.",
    ],
  },

  // Encoding, Crypto, IDs & Keys
  "base64": {
    paragraphs: [
      "Encode UTF-8 text into standard Base64 or URL-safe Base64 strings, or generate ready-to-use data URLs locally in your browser.",
    ],
  },
  "base64-decode": {
    paragraphs: [
      "Decode standard or URL-safe Base64 strings back into readable UTF-8 text without sending tokens or payloads to a server.",
    ],
  },
  "base32-encoder": {
    paragraphs: [
      "Encode and decode RFC 4648 Base32 strings commonly used for TOTP secrets, DNS records, and case-insensitive identifiers.",
    ],
  },
  "url-encoder": {
    paragraphs: [
      "Percent-encode URLs, query parameter values, and form payloads using encodeURIComponent or full-URL encoding.",
    ],
  },
  "url-decoder": {
    paragraphs: [
      "Decode percent-encoded URLs and query strings back into human-readable text.",
    ],
  },
  "html-entities": {
    paragraphs: [
      "Escape special characters (<, >, &, quotes) into safe HTML entities to prevent rendering issues or XSS in HTML templates.",
    ],
  },
  "html-decode": {
    paragraphs: [
      "Decode named and numeric HTML entities (&amp;, &#x27;, &lt;) back into plain text.",
    ],
  },
  "hex-encoder": {
    paragraphs: [
      "Convert UTF-8 text into space-separated or continuous hexadecimal byte representations.",
    ],
  },
  "hex-decoder": {
    paragraphs: [
      "Decode hexadecimal byte strings back into UTF-8 text.",
    ],
  },
  "binary-converter": {
    paragraphs: [
      "Convert text to 8-bit binary sequences and decode binary strings back into text.",
    ],
  },
  "ascii-converter": {
    paragraphs: [
      "Convert characters to decimal/hex ASCII codes and turn ASCII code lists back into readable text.",
    ],
  },
  "octal-converter": {
    paragraphs: [
      "Encode text bytes into base-8 octal values and decode octal sequences back to text.",
    ],
  },
  "unicode-converter": {
    paragraphs: [
      "Convert text to JavaScript/JSON \\uXXXX escape sequences or decode escaped Unicode strings.",
    ],
  },
  "code-point-converter": {
    paragraphs: [
      "Inspect and convert characters to U+XXXX Unicode code points and back, including multi-byte emoji.",
    ],
  },
  "rot13": {
    paragraphs: [
      "Apply or reverse the classic ROT13 letter substitution cipher on text.",
    ],
  },
  "morse-code": {
    paragraphs: [
      "Translate plain text into International Morse Code dots and dashes, or decode Morse back into text.",
    ],
  },
  "number-base-converter": {
    paragraphs: [
      "Convert integers seamlessly between Binary (base 2), Octal (base 8), Decimal (base 10), and Hexadecimal (base 16).",
    ],
  },
  "hash-generator": {
    paragraphs: [
      "Compute cryptographic SHA-1, SHA-256, SHA-384, SHA-512, and HMAC digests using the browser's Web Crypto API.",
    ],
  },
  "file-hash": {
    paragraphs: [
      "Drop any local file to compute its SHA-256, SHA-1, SHA-384, and SHA-512 checksums entirely offline in browser memory.",
    ],
  },
  "jwt-decoder": {
    paragraphs: [
      "Inspect JSON Web Token headers, claims, and expiration timestamps locally, and optionally verify HS256/HS384/HS512 HMAC signatures.",
    ],
  },
  "jwt-generator": {
    paragraphs: [
      "Create and sign HS256, HS384, or HS512 JSON Web Tokens directly in your browser using Web Crypto.",
    ],
  },
  "totp-generator": {
    paragraphs: [
      "Generate RFC 6238 6-digit or 8-digit TOTP authenticator codes from a Base32 secret with a live countdown timer.",
    ],
  },
  "uuid-generator": {
    paragraphs: [
      "Generate cryptographically random UUID v4 and time-ordered UUID v7 identifiers in bulk.",
    ],
  },
  "nanoid-generator": {
    paragraphs: [
      "Generate compact, URL-safe Nano IDs with customizable length and alphabet using crypto.getRandomValues.",
    ],
  },
  "random-string": {
    paragraphs: [
      "Generate cryptographically random strings with configurable character sets (alphanumeric, hex, symbols) and length.",
    ],
  },
  "secret-generator": {
    paragraphs: [
      "Generate high-entropy API keys, JWT secrets, and webhook signing tokens in hex or Base64URL formats.",
    ],
  },
  "key-pair-generator": {
    paragraphs: [
      "Generate asymmetric ECDSA (P-256) or RSA-OAEP PEM key pairs directly in your browser using Web Crypto.",
    ],
  },
  "ssh-key-generator": {
    paragraphs: [
      "Generate RSA or ECDSA key pairs in PEM/PKCS#8 and SPKI formats locally without touching a terminal.",
    ],
  },
  "rsa-key-generator": {
    paragraphs: [
      "Generate 2048-bit or 4096-bit RSA public and private keys in PEM format using the browser's Web Crypto API.",
    ],
  },
  "hex-viewer": {
    paragraphs: [
      "Inspect the raw hexadecimal bytes and ASCII representation of any local file in a classic 16-byte-per-row hex dump.",
    ],
  },

  // Web, CSS & Design
  "html-formatter": {
    paragraphs: [
      "Beautify minified or messy HTML markup with clean tag indentation and line breaks.",
    ],
  },
  "html-minifier": {
    paragraphs: [
      "Strip HTML comments and collapse redundant whitespace between tags to shrink HTML size.",
    ],
  },
  "css-formatter": {
    paragraphs: [
      "Format compressed CSS stylesheets into readable multi-line rules with consistent indentation.",
    ],
  },
  "css-minifier": {
    paragraphs: [
      "Remove CSS comments and unnecessary whitespace to produce compact production stylesheets.",
    ],
  },
  "html-playground": {
    paragraphs: [
      "Write HTML and CSS and see a live sandboxed iframe preview update as you type.",
    ],
  },
  "css-playground": {
    paragraphs: [
      "Experiment with CSS layouts, typography, and animations alongside editable HTML in a live sandboxed preview.",
    ],
  },
  "javascript-playground": {
    paragraphs: [
      "Run JavaScript snippets in an isolated client-side sandbox and inspect console.log, console.warn, and error output.",
    ],
  },
  "color-tools": {
    paragraphs: [
      "Pick any color and convert instantly between HEX, RGB, HSL, and HSV values with one-click copy.",
    ],
  },
  "contrast-checker": {
    paragraphs: [
      "Calculate the exact WCAG 2.1 contrast ratio between foreground and background colors and verify AA and AAA compliance for normal and large text.",
    ],
  },
  "clamp-generator": {
    paragraphs: [
      "Generate responsive CSS clamp(min, preferred, max) expressions for fluid typography and spacing between two viewport widths.",
    ],
  },
  "px-to-rem": {
    paragraphs: [
      "Convert pixel values to rem and em units (and back) based on your root font size.",
    ],
  },
  "viewport-calculator": {
    paragraphs: [
      "Convert between pixels and vw/vh viewport units for any target screen width or height.",
    ],
  },
  "grid-calculator": {
    paragraphs: [
      "Calculate exact CSS Grid track widths from container width, column count, gap, and padding.",
    ],
  },
  "golden-ratio": {
    paragraphs: [
      "Compute modular typographic and layout scales using the golden ratio (1.618) or custom scale multipliers.",
    ],
  },
  "code-to-image": {
    paragraphs: [
      "Turn code snippets into clean, high-resolution PNG cards with customizable themes, padding, and window chrome.",
    ],
  },
  "app-icon-generator": {
    paragraphs: [
      "Upload a square logo or artwork and export standard app icon sizes (16px to 512px) as PNGs directly from your browser.",
    ],
  },
  "sprite-sheet-generator": {
    paragraphs: [
      "Combine multiple local images into a single horizontal or grid PNG sprite sheet with matching CSS background-position coordinates.",
    ],
  },
  "placeholder-image": {
    paragraphs: [
      "Generate custom-sized placeholder PNG or SVG images with configurable dimensions, colors, and label text.",
    ],
  },
  "og-image-maker": {
    paragraphs: [
      "Design and export 1200x630 Open Graph social preview images for websites, blog posts, and documentation.",
    ],
  },

  // HTTP, URLs & Networking
  "http-client": {
    paragraphs: [
      "Compose HTTP requests with custom methods, headers, and bodies, inspect responses for CORS-enabled endpoints, or export as cURL and fetch.",
    ],
  },
  "curl-converter": {
    paragraphs: [
      "Paste any cURL command and convert it into clean JavaScript fetch, Axios, or Python requests code.",
    ],
  },
  "curl-generator": {
    paragraphs: [
      "Build properly quoted cURL commands visually by specifying URL, HTTP method, headers, and request body.",
    ],
  },
  "fetch-generator": {
    paragraphs: [
      "Generate ready-to-use JavaScript fetch() snippets with async/await, headers, and JSON body handling.",
    ],
  },
  "axios-generator": {
    paragraphs: [
      "Generate clean Axios request snippets with method, URL, headers, and payload configuration.",
    ],
  },
  "httpie-generator": {
    paragraphs: [
      "Generate concise HTTPie CLI commands from HTTP method, URL, headers, and JSON body inputs.",
    ],
  },
  "http-status": {
    paragraphs: [
      "Search and browse standard HTTP status codes from 1xx informational to 5xx server errors with clear explanations.",
    ],
  },
  "http-headers-reference": {
    paragraphs: [
      "Look up common HTTP request, response, caching, CORS, and security headers and see practical examples.",
    ],
  },
  "url-parser": {
    paragraphs: [
      "Break down any URL into protocol, hostname, port, pathname, hash fragment, and individual query parameters.",
    ],
  },
  "url-cleaner": {
    paragraphs: [
      "Strip utm_*, fbclid, gclid, mc_cid, and other tracking query parameters from links in one click.",
    ],
  },
  "utm-cleaner": {
    paragraphs: [
      "Remove UTM campaign tracking parameters from URLs while preserving essential query parameters.",
    ],
  },
  "query-string-builder": {
    paragraphs: [
      "Build properly encoded URL query strings interactively from key/value pairs and a base URL.",
    ],
  },
  "query-string-parser": {
    paragraphs: [
      "Parse raw query strings or full URLs into structured key/value tables and JSON.",
    ],
  },
  "subnet-calculator": {
    paragraphs: [
      "Calculate IPv4 network address, broadcast address, subnet mask, wildcard mask, usable host range, and total hosts from CIDR notation.",
    ],
  },
  "cidr-splitter": {
    paragraphs: [
      "Split a larger IPv4 CIDR block into smaller equal-sized subnets and inspect each block's range.",
    ],
  },
  "ip-range-to-cidr": {
    paragraphs: [
      "Convert a start and end IPv4 address range into the minimal list of covering CIDR blocks.",
    ],
  },
  "ipv6-calculator": {
    paragraphs: [
      "Expand shorthand IPv6 addresses to full 128-bit notation, compress to canonical RFC 5952 form, and inspect prefix details.",
    ],
  },
  "ip-converter": {
    paragraphs: [
      "Convert IPv4 addresses between dotted-decimal, 32-bit unsigned integer, hexadecimal, and binary formats.",
    ],
  },

  // Regex, Git, CLI & Reference
  "regex-tester": {
    paragraphs: [
      "Test regular expressions against sample text with live match highlighting, capture group inspection, flags (g, i, m, s, u), and replacement preview.",
    ],
  },
  "regex-library": {
    paragraphs: [
      "Browse and copy battle-tested regular expressions for emails, URLs, IPv4 addresses, ISO dates, semantic versions, hex colors, and UUIDs.",
    ],
  },
  "regex-escape": {
    paragraphs: [
      "Escape special regular expression metacharacters so literal strings can be safely embedded inside new RegExp(...).",
    ],
  },
  "regex-splitter": {
    paragraphs: [
      "Split text using any regular expression pattern and inspect each resulting token.",
    ],
  },
  "regex-match-extractor": {
    paragraphs: [
      "Extract every match or capture group from a block of text as a clean newline-separated list or JSON array.",
    ],
  },
  "diff-checker": {
    paragraphs: [
      "Compare two blocks of text, code, or configuration side by side and highlight added and removed lines.",
    ],
  },
  "cron-helper": {
    paragraphs: [
      "Parse 5-field cron expressions into plain English descriptions and preview upcoming run times.",
    ],
  },
  "chmod-calculator": {
    paragraphs: [
      "Toggle owner, group, and public read/write/execute permissions to compute numeric (e.g. 755) and symbolic (rwxr-xr-x) chmod values.",
    ],
  },
  "git-commands": {
    paragraphs: [
      "Quick searchable cheat sheet of everyday and recovery Git commands for branching, rebasing, stashing, and undoing commits.",
    ],
  },
  "gitignore-generator": {
    paragraphs: [
      "Combine clean .gitignore templates for Node.js, Next.js, Python, Go, Rust, macOS, Windows, and IDEs.",
    ],
  },
  "conventional-commit": {
    paragraphs: [
      "Compose valid Conventional Commits messages with type, optional scope, breaking change flag, subject, and body.",
    ],
  },
  "git-branch-name": {
    paragraphs: [
      "Generate clean, standardized Git branch names from ticket IDs, prefixes (feat/, fix/, chore/), and issue titles.",
    ],
  },
  "semver-calculator": {
    paragraphs: [
      "Compare two Semantic Versioning strings and increment major, minor, or patch versions cleanly.",
    ],
  },
  "semver-parser": {
    paragraphs: [
      "Parse a SemVer string into major, minor, patch, prerelease identifiers, and build metadata.",
    ],
  },
  "github-url-parser": {
    paragraphs: [
      "Extract owner, repository name, branch or tag, file path, and issue/PR number from any GitHub URL.",
    ],
  },
  "mime-lookup": {
    paragraphs: [
      "Look up MIME Content-Type headers by file extension or find standard file extensions for any MIME type.",
    ],
  },
  "user-agent": {
    paragraphs: [
      "Parse HTTP User-Agent strings to inspect browser engine, version, operating system, and device type.",
    ],
  },
  "browser-info": {
    paragraphs: [
      "Inspect your current browser's viewport dimensions, device pixel ratio, color scheme, language, and Web API capabilities locally.",
    ],
  },
  "keyboard-tester": {
    paragraphs: [
      "Press any key to inspect its live JavaScript KeyboardEvent properties: event.key, event.code, keyCode, and modifier flags.",
    ],
  },
  "ascii-table": {
    paragraphs: [
      "Searchable reference table of all 128 ASCII characters with decimal, hexadecimal, octal, and control-character descriptions.",
    ],
  },
  "timestamp-converter": {
    paragraphs: [
      "Convert between Unix epoch timestamps (seconds or milliseconds), ISO 8601 strings, and local or UTC human-readable dates.",
    ],
  },
  "unix-timestamp": {
    paragraphs: [
      "View the live current Unix epoch timestamp in seconds and milliseconds and convert any epoch value to UTC and local time.",
    ],
  },
};

export default DEVELOPER_GUIDES;
