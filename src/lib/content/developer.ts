import type { ToolGuide, ToolGuideMap } from "./types";

function devGuide(
  summary: string,
  detail: string,
  faq: { q: string; a: string }[]
): ToolGuide {
  return {
    paragraphs: [
      summary,
      `${detail} Everything runs locally inside your browser—API keys, JSON payloads, tokens, and source snippets never leave your device.`,
    ],
    faq,
  };
}

const DEVELOPER_GUIDES: ToolGuideMap = {
  // JSON, YAML, XML, SQL & Mock Data
  "json-formatter": devGuide(
    "Format and beautify raw JSON with configurable indentation (2 spaces, 4 spaces, or tabs) directly in your browser. Invalid syntax is highlighted with clear error messages so you can fix malformed payloads fast.",
    "Ideal for inspecting API responses, package manifests, and nested configuration files.",
    [
      { q: "Does JSON Formatter validate syntax too?", a: "Yes. Trailing commas, missing quotes, and bracket mismatches are reported with parse error details." },
      { q: "Is my JSON payload sent to a server?", a: "No. Parsing and formatting run entirely in browser memory." },
    ]
  ),
  "json-minifier": devGuide(
    "Strip all unnecessary whitespace, indentation, and newlines from JSON payloads to reduce byte size for network transport, environment variables, or compact storage.",
    "Displays the compacted output ready for single-line copy.",
    [{ q: "Does minifying alter JSON keys or values?", a: "No, only whitespace outside strings is removed; data remains identical." }]
  ),
  "json-validator": devGuide(
    "Validate JSON syntax against RFC 8259 rules and inspect root type, key count, nesting depth, and byte size.",
    "Helps catch invalid comments or trailing commas before deploying configs.",
    [{ q: "Are JSON5 comments allowed in strict JSON?", a: "No, RFC 8259 strict JSON does not permit comments or trailing commas, and the validator flags them." }]
  ),
  "json-viewer": devGuide(
    "Explore nested JSON objects and arrays in a clean formatted inspector without clutter.",
    "Makes deep API responses easier to read and copy.",
    [{ q: "Can it handle large nested objects?", a: "Yes, standard browser JSON parsing handles multi-megabyte payloads cleanly." }]
  ),
  "json-studio": devGuide(
    "Format, minify, sort keys, flatten, and inspect JSON payloads in a single multi-mode workspace.",
    "Switch transformations without re-pasting your JSON.",
    [{ q: "Can I chain formatting and key sorting?", a: "Yes, switch modes directly inside the studio." }]
  ),
  "json-sort-keys": devGuide(
    "Recursively sort all object keys alphabetically so JSON config files, snapshots, and API responses are deterministic and easy to diff.",
    "Useful before comparing two JSON files in Git or Diff Checker.",
    [{ q: "Does sorting keys change array element order?", a: "No, array item order is preserved while object keys at every depth are sorted." }]
  ),
  "json-flatten": devGuide(
    "Flatten deeply nested JSON objects and arrays into single-level dot-notation key/value pairs for flat configs, CSV exports, or i18n bundles.",
    "Turns nested structures into clean flat key maps.",
    [{ q: "How are array indices represented?", a: "Array items are indexed using dot notation such as items.0.name." }]
  ),
  "json-unflatten": devGuide(
    "Reconstruct nested JSON objects and arrays from dot-notation flat key/value maps.",
    "Useful when importing flat translation or environment tables back into JSON.",
    [{ q: "Does it rebuild nested arrays?", a: "Numeric path segments are reconstructed cleanly into nested structures." }]
  ),
  "json-escape": devGuide(
    "Escape quotes, newlines, tabs, and backslashes so JSON or multi-line text can be safely embedded inside a JSON string literal.",
    "Saves manual escaping when writing curl bodies or environment variables.",
    [{ q: "Does it wrap or just escape the string?", a: "Special characters are escaped cleanly so the result drops straight into a JSON string." }]
  ),
  "json-unescape": devGuide(
    "Unescape serialized JSON string literals back into readable text or structured JSON.",
    "Handy when logs contain double-encoded JSON strings.",
    [{ q: "Can I format the unescaped JSON afterward?", a: "Yes, copy the unescaped output straight into JSON Formatter." }]
  ),
  "json-path": devGuide(
    "Query JSON documents using dot and bracket path expressions (e.g., $.store.items[0].name or $.users[*].email) with instant live results.",
    "Test path selectors before writing backend or jq-style filters.",
    [{ q: "Are wildcard [*] selectors supported?", a: "Yes, wildcard array traversal works across nested objects." }]
  ),
  "json-to-typescript": devGuide(
    "Infer clean TypeScript interfaces and type definitions from any sample JSON payload, handling nested objects, arrays, and primitive unions.",
    "Speeds up typing third-party API responses.",
    [{ q: "Does it generate nested interfaces?", a: "Yes, nested objects are extracted into clean TypeScript types." }]
  ),
  "json-schema": devGuide(
    "Generate a Draft 2020-12 JSON Schema from a sample JSON object or array, including inferred types, properties, and required fields.",
    "Great starting point for API request validation.",
    [{ q: "Which JSON Schema draft does it target?", a: "Draft 2020-12 with standard type, properties, and items keywords." }]
  ),
  "json-diff": devGuide(
    "Compare two JSON documents structurally—ignoring key ordering and whitespace—to spot added, removed, and changed paths.",
    "Avoids false positives caused by reordered object keys.",
    [{ q: "Does key order trigger a diff?", a: "No, structural comparison compares keys and values regardless of key order." }]
  ),
  "yaml-formatter": devGuide(
    "Normalize indentation and validate YAML configuration files for Kubernetes, Docker Compose, GitHub Actions, and CI pipelines.",
    "Catches indentation mistakes before pushing workflow files.",
    [{ q: "Does it convert tabs or normalize spacing?", a: "Yes, output uses consistent 2-space YAML indentation." }]
  ),
  "yaml-json": devGuide(
    "Convert bidirectionally between YAML and JSON right in the browser while preserving nested structures, lists, booleans, and numbers.",
    "Switch between YAML → JSON and JSON → YAML in one click.",
    [{ q: "Are booleans and numbers preserved?", a: "Yes, numeric and boolean scalars convert cleanly without turning into strings." }]
  ),
  "xml-formatter": devGuide(
    "Pretty-print or minify XML documents with clean tag indentation and attribute preservation.",
    "Makes SOAP payloads, SVG files, and sitemaps easy to read.",
    [{ q: "Are XML attributes preserved?", a: "Yes, tag attributes and text nodes remain intact." }]
  ),
  "xml-validator": devGuide(
    "Check XML documents for well-formedness, mismatched closing tags, and syntax errors using the browser's native XML parser.",
    "Reports exact parser errors when tags are unclosed or malformed.",
    [{ q: "Does it use the browser DOMParser?", a: "Yes, native application/xml parsing validates well-formedness locally." }]
  ),
  "sql-formatter": devGuide(
    "Format messy SQL queries with uppercase keywords and structured line breaks across SELECT, FROM, WHERE, JOIN, GROUP BY, and ORDER BY clauses.",
    "Makes long ad-hoc queries readable for code reviews and debugging.",
    [{ q: "Are string literals inside queries preserved?", a: "Yes, keyword formatting targets SQL clauses cleanly." }]
  ),
  "sql-minifier": devGuide(
    "Compact multi-line SQL queries into a single clean line by stripping comments and collapsing redundant whitespace.",
    "Useful when embedding SQL in config files or CLI commands.",
    [{ q: "Does it strip SQL comments?", a: "Yes, single-line -- and block /* */ comments are removed." }]
  ),
  "csv-to-sql": devGuide(
    "Turn CSV rows with headers into ready-to-run SQL INSERT INTO statements with proper string quoting and NULL handling.",
    "Quickly seed local or staging database tables from spreadsheet exports.",
    [{ q: "How are single quotes in CSV values handled?", a: "Single quotes are escaped as '' for standard SQL compatibility." }]
  ),
  "json-to-sql": devGuide(
    "Convert an array of JSON objects into SQL CREATE TABLE and INSERT INTO statements.",
    "Infers column names and SQL types from your JSON keys.",
    [{ q: "What input shape is expected?", a: "A JSON array of objects, where keys become table columns." }]
  ),
  "sql-insert-generator": devGuide(
    "Build multi-row SQL INSERT statements from JSON or tabular data with customizable table names.",
    "Reduces manual quoting errors when preparing seed scripts.",
    [{ q: "Can I customize the target table name?", a: "Yes, enter any table name before copying the INSERT output." }]
  ),
  "sql-in-clause": devGuide(
    "Convert a newline- or comma-separated list of IDs or strings into a properly quoted SQL IN (...) clause.",
    "Saves repetitive manual quoting when querying dozens of IDs.",
    [{ q: "Does it support numeric and string IDs?", a: "Yes, choose quoted strings or unquoted numeric values." }]
  ),
  "mock-data-generator": devGuide(
    "Generate realistic synthetic user, order, and record datasets and export them as JSON, CSV, SQL INSERTs, or TypeScript arrays.",
    "Ideal for UI prototyping, pagination testing, and database seeding.",
    [{ q: "Is any real personal data used?", a: "No, all names, emails, and records are synthetically generated." }]
  ),
  "mock-json": devGuide(
    "Quickly generate synthetic JSON arrays of mock records for frontend prototyping, API mocking, and test fixtures.",
    "Copy or download realistic sample JSON in seconds.",
    [{ q: "Can I adjust the row count?", a: "Yes, generate the exact number of mock records your test needs." }]
  ),
  "mock-csv": devGuide(
    "Generate synthetic CSV datasets with headers for spreadsheet imports, database seeding, and QA testing.",
    "Includes properly formatted CSV headers and rows.",
    [{ q: "Can I open the output in Excel or Google Sheets?", a: "Yes, standard comma-separated CSV opens directly in any spreadsheet app." }]
  ),

  // Encoding, Crypto, IDs & Keys
  "base64": devGuide(
    "Encode UTF-8 text into standard Base64 or URL-safe Base64 strings, or generate ready-to-use data URLs locally in your browser.",
    "Handles multi-byte Unicode and emoji cleanly via TextEncoder.",
    [{ q: "Does it support UTF-8 and emoji?", a: "Yes, text is encoded via UTF-8 bytes before Base64 conversion so non-ASCII characters never fail." }]
  ),
  "base64-decode": devGuide(
    "Decode standard or URL-safe Base64 strings back into readable UTF-8 text without sending tokens or payloads to a server.",
    "Automatically handles missing padding and URL-safe -/_ characters.",
    [{ q: "Does it support Base64URL without = padding?", a: "Yes, URL-safe Base64 variants decode cleanly." }]
  ),
  "base32-encoder": devGuide(
    "Encode and decode RFC 4648 Base32 strings commonly used for TOTP secrets, DNS records, and case-insensitive identifiers.",
    "Switch between encode and decode modes instantly.",
    [{ q: "Which alphabet does Base32 use?", a: "Standard RFC 4648 A–Z and 2–7 characters." }]
  ),
  "url-encoder": devGuide(
    "Percent-encode URLs, query parameter values, and form payloads using encodeURIComponent or full-URL encoding.",
    "Prevents broken query parameters when passing URLs or special symbols.",
    [{ q: "When should I use encodeURIComponent vs encodeURI?", a: "Use encodeURIComponent for query parameter values; use encodeURI for complete URLs." }]
  ),
  "url-decoder": devGuide(
    "Decode percent-encoded URLs and query strings back into human-readable text.",
    "Helpful when inspecting analytics URLs, redirects, and OAuth callbacks.",
    [{ q: "Does it decode + spaces or %20?", a: "Standard %XX sequences are decoded cleanly back to UTF-8 text." }]
  ),
  "html-entities": devGuide(
    "Escape special characters (<, >, &, quotes) into safe HTML entities to prevent rendering issues or XSS in HTML templates.",
    "Useful when embedding code snippets inside HTML pages.",
    [{ q: "Which characters are escaped?", a: "Ampersands, angle brackets, double quotes, and single quotes are converted to standard entities." }]
  ),
  "html-decode": devGuide(
    "Decode named and numeric HTML entities (&amp;, &#x27;, &lt;) back into plain text.",
    "Cleans up scraped or API-escaped HTML strings.",
    [{ q: "Are numeric entities like &#39; supported?", a: "Yes, both named and numeric HTML entities decode accurately." }]
  ),
  "hex-encoder": devGuide(
    "Convert UTF-8 text into space-separated or continuous hexadecimal byte representations.",
    "Useful for inspecting raw byte sequences in protocols and payloads.",
    [{ q: "Does it encode UTF-8 bytes?", a: "Yes, each byte is formatted as a two-digit hex value." }]
  ),
  "hex-decoder": devGuide(
    "Decode hexadecimal byte strings back into UTF-8 text.",
    "Ignores spaces and 0x prefixes cleanly when pasting hex dumps.",
    [{ q: "Can I paste space-separated hex?", a: "Yes, whitespace between hex bytes is handled automatically." }]
  ),
  "binary-converter": devGuide(
    "Convert text to 8-bit binary sequences and decode binary strings back into text.",
    "Great for CS coursework, bit-level debugging, and encoding demos.",
    [{ q: "Are bytes padded to 8 bits?", a: "Yes, each byte is represented as an 8-bit binary group." }]
  ),
  "ascii-converter": devGuide(
    "Convert characters to decimal/hex ASCII codes and turn ASCII code lists back into readable text.",
    "Quickly inspect or reconstruct character code arrays.",
    [{ q: "Can I convert space- or comma-separated ASCII codes?", a: "Yes, numeric code lists convert cleanly back to text." }]
  ),
  "octal-converter": devGuide(
    "Encode text bytes into base-8 octal values and decode octal sequences back to text.",
    "Helpful when working with Unix escapes and legacy byte formats.",
    [{ q: "How are octal values separated?", a: "Bytes are formatted as space-separated base-8 values." }]
  ),
  "unicode-converter": devGuide(
    "Convert text to JavaScript/JSON \\uXXXX escape sequences or decode escaped Unicode strings.",
    "Useful for debugging escaped strings in JSON configs and source code.",
    [{ q: "Does it handle surrogate pairs?", a: "Yes, full Unicode characters convert cleanly between escaped and raw forms." }]
  ),
  "code-point-converter": devGuide(
    "Inspect and convert characters to U+XXXX Unicode code points and back, including multi-byte emoji.",
    "Verify exact Unicode scalar values without guessing.",
    [{ q: "Are emoji above U+FFFF supported?", a: "Yes, astral plane code points like U+1F680 are supported." }]
  ),
  "rot13": devGuide(
    "Apply or reverse the classic ROT13 letter substitution cipher on text.",
    "Since ROT13 is its own inverse, encoding and decoding use the same transform.",
    [{ q: "Is ROT13 encryption secure?", a: "No — ROT13 is a simple obfuscation cipher for spoilers or puzzles, not security." }]
  ),
  "morse-code": devGuide(
    "Translate plain text into International Morse Code dots and dashes, or decode Morse back into text.",
    "Supports letters, digits, and standard punctuation.",
    [{ q: "How are words separated in Morse output?", a: "Letters are separated by spaces and words by slashes (/)." }]
  ),
  "number-base-converter": devGuide(
    "Convert integers seamlessly between Binary (base 2), Octal (base 8), Decimal (base 10), and Hexadecimal (base 16).",
    "Edit any base field to see all other bases update simultaneously.",
    [{ q: "Does it support large integers?", a: "Yes, standard integer conversions update live across all four bases." }]
  ),
  "hash-generator": devGuide(
    "Compute cryptographic SHA-1, SHA-256, SHA-384, SHA-512, and HMAC digests using the browser's Web Crypto API.",
    "Compare checksums or verify webhook HMAC signatures locally.",
    [{ q: "Are secrets ever sent over the network?", a: "No, Web Crypto subtle.digest and subtle.sign run strictly inside your browser." }]
  ),
  "file-hash": devGuide(
    "Drop any local file to compute its SHA-256, SHA-1, SHA-384, and SHA-512 checksums entirely offline in browser memory.",
    "Verify downloaded installers, ISO images, or release archives without uploading them.",
    [{ q: "Is the file uploaded to verify its checksum?", a: "No, the browser reads the file locally via File.arrayBuffer() and hashes it on your device." }]
  ),
  "jwt-decoder": devGuide(
    "Inspect JSON Web Token headers, claims, and expiration timestamps locally, and optionally verify HS256/HS384/HS512 HMAC signatures.",
    "Highlights expired tokens and formats iat/exp timestamps in human-readable form.",
    [{ q: "Is it safe to paste production JWTs here?", a: "Decoding and HMAC verification run 100% locally in browser memory with zero network logging." }]
  ),
  "jwt-generator": devGuide(
    "Create and sign HS256, HS384, or HS512 JSON Web Tokens directly in your browser using Web Crypto.",
    "Useful for testing local API auth middleware and webhook consumers.",
    [{ q: "Which signing algorithms are supported?", a: "HMAC-SHA256 (HS256), HS384, and HS512 via Web Crypto." }]
  ),
  "totp-generator": devGuide(
    "Generate RFC 6238 6-digit or 8-digit TOTP authenticator codes from a Base32 secret with a live countdown timer.",
    "Handy for testing 2FA flows during development.",
    [{ q: "Is my TOTP secret stored anywhere?", a: "No, codes are computed locally every second using Web Crypto HMAC-SHA1." }]
  ),
  "uuid-generator": devGuide(
    "Generate cryptographically random UUID v4 and time-ordered UUID v7 identifiers in bulk.",
    "UUID v7 embeds a 48-bit millisecond timestamp for database-friendly index sorting.",
    [{ q: "When should I pick UUID v7 over v4?", a: "Use v7 for primary keys that benefit from chronological sorting; use v4 for purely random IDs." }]
  ),
  "nanoid-generator": devGuide(
    "Generate compact, URL-safe Nano IDs with customizable length and alphabet using crypto.getRandomValues.",
    "Shorter than UUIDs while maintaining strong collision resistance.",
    [{ q: "Are generated Nano IDs cryptographically random?", a: "Yes, randomness comes from the browser's crypto.getRandomValues API." }]
  ),
  "random-string": devGuide(
    "Generate cryptographically random strings with configurable character sets (alphanumeric, hex, symbols) and length.",
    "Useful for test passwords, tokens, and unique fixtures.",
    [{ q: "Does it use Math.random()?", a: "No, it uses crypto.getRandomValues for uniform cryptographic randomness." }]
  ),
  "secret-generator": devGuide(
    "Generate high-entropy API keys, JWT secrets, and webhook signing tokens in hex or Base64URL formats.",
    "Ideal for populating .env files locally.",
    [{ q: "How many bits of entropy should I use for JWT secrets?", a: "At least 256 bits (32 bytes) is recommended for HS256 signing keys." }]
  ),
  "key-pair-generator": devGuide(
    "Generate asymmetric ECDSA (P-256) or RSA-OAEP PEM key pairs directly in your browser using Web Crypto.",
    "Exports standard SPKI public and PKCS#8 private PEM blocks.",
    [{ q: "Are private keys generated offline on my device?", a: "Yes, crypto.subtle.generateKey runs locally in your browser." }]
  ),
  "ssh-key-generator": devGuide(
    "Generate RSA or ECDSA key pairs in PEM/PKCS#8 and SPKI formats locally without touching a terminal.",
    "Copy or download public and private keys immediately.",
    [{ q: "Does FilesWow store generated keys?", a: "No, keys exist only in your current browser tab." }]
  ),
  "rsa-key-generator": devGuide(
    "Generate 2048-bit or 4096-bit RSA public and private keys in PEM format using the browser's Web Crypto API.",
    "2048-bit generates near-instantly; 4096-bit provides extra key strength.",
    [{ q: "Which PEM headers are exported?", a: "Standard PUBLIC KEY (SPKI) and PRIVATE KEY (PKCS#8) PEM blocks." }]
  ),
  "hex-viewer": devGuide(
    "Inspect the raw hexadecimal bytes and ASCII representation of any local file in a classic 16-byte-per-row hex dump.",
    "Great for checking magic bytes, file headers, and binary signatures.",
    [{ q: "Can I inspect binary files like PNG or PDF?", a: "Yes, any local file can be inspected byte by byte." }]
  ),

  // Web, CSS & Design
  "html-formatter": devGuide(
    "Beautify minified or messy HTML markup with clean tag indentation and line breaks.",
    "Makes template debugging and code review faster.",
    [{ q: "Does formatting change rendered HTML text?", a: "Indentation is added cleanly between tags without altering tag attributes." }]
  ),
  "html-minifier": devGuide(
    "Strip HTML comments and collapse redundant whitespace between tags to shrink HTML size.",
    "Shows compacted output ready for production templates.",
    [{ q: "Does it remove HTML comments?", a: "Yes, standard <!-- ... --> comments are stripped." }]
  ),
  "css-formatter": devGuide(
    "Format compressed CSS stylesheets into readable multi-line rules with consistent indentation.",
    "Helpful when inspecting bundled or minified CSS.",
    [{ q: "Are media queries and selectors preserved?", a: "Yes, selectors, rules, and values stay intact." }]
  ),
  "css-minifier": devGuide(
    "Remove CSS comments and unnecessary whitespace to produce compact production stylesheets.",
    "Reduces CSS payload size for inline styles and static pages.",
    [{ q: "Does it strip /* ... */ CSS comments?", a: "Yes, comments and redundant spaces are removed cleanly." }]
  ),
  "html-playground": devGuide(
    "Write HTML and CSS and see a live sandboxed iframe preview update as you type.",
    "Quickly prototype email snippets, cards, and UI components without setting up a project.",
    [{ q: "Is the preview isolated?", a: "Yes, it renders inside a sandboxed iframe." }]
  ),
  "css-playground": devGuide(
    "Experiment with CSS layouts, typography, and animations alongside editable HTML in a live sandboxed preview.",
    "Test Flexbox, Grid, and custom properties interactively.",
    [{ q: "Does CSS update live as I type?", a: "Yes, the sandboxed preview updates immediately." }]
  ),
  "javascript-playground": devGuide(
    "Run JavaScript snippets in an isolated client-side sandbox and inspect console.log, console.warn, and error output.",
    "Handy for testing array transforms, regexes, and quick algorithms.",
    [{ q: "Where does console.log output appear?", a: "Captured log, warn, and error messages display directly in the output panel." }]
  ),
  "color-tools": devGuide(
    "Pick any color and convert instantly between HEX, RGB, HSL, and HSV values with one-click copy.",
    "Helpful for matching brand palettes across CSS and design tools.",
    [{ q: "Can I paste a HEX code directly?", a: "Yes, edit any channel or HEX string and the others update automatically." }]
  ),
  "contrast-checker": devGuide(
    "Calculate the exact WCAG 2.1 contrast ratio between foreground and background colors and verify AA and AAA compliance for normal and large text.",
    "Helps ensure accessible typography and UI buttons.",
    [{ q: "What contrast ratio is required for WCAG AA normal text?", a: "At least 4.5:1 for normal text and 3:1 for large text (18pt+ or 14pt+ bold)." }]
  ),
  "clamp-generator": devGuide(
    "Generate responsive CSS clamp(min, preferred, max) expressions for fluid typography and spacing between two viewport widths.",
    "Eliminates abrupt media-query font-size jumps.",
    [{ q: "What units does the generated clamp() use?", a: "Outputs clean rem and vw values ready to paste into CSS." }]
  ),
  "px-to-rem": devGuide(
    "Convert pixel values to rem and em units (and back) based on your root font size.",
    "Includes a quick reference scale from a configurable base (default 16px).",
    [{ q: "Can I change the root 16px base size?", a: "Yes, adjust the base pixel size to match your stylesheet." }]
  ),
  "viewport-calculator": devGuide(
    "Convert between pixels and vw/vh viewport units for any target screen width or height.",
    "Useful for full-bleed hero sections and fluid layouts.",
    [{ q: "Can I test custom viewport dimensions?", a: "Yes, enter any target width or height in pixels." }]
  ),
  "grid-calculator": devGuide(
    "Calculate exact CSS Grid track widths from container width, column count, gap, and padding.",
    "Saves manual math when aligning design-system grids.",
    [{ q: "Does it account for outer padding and column gaps?", a: "Yes, both container padding and inter-column gaps are subtracted before dividing tracks." }]
  ),
  "golden-ratio": devGuide(
    "Compute modular typographic and layout scales using the golden ratio (1.618) or custom scale multipliers.",
    "Generates harmonious heading sizes from a single base font size.",
    [{ q: "Can I use other type scale ratios?", a: "Yes, adjust the scale ratio to compare 1.25, 1.414, or 1.618." }]
  ),
  "code-to-image": devGuide(
    "Turn code snippets into clean, high-resolution PNG cards with customizable themes, padding, and window chrome.",
    "Great for documentation, presentations, and developer blog posts.",
    [{ q: "Is the PNG rendered locally?", a: "Yes, HTML5 Canvas renders and exports the PNG directly in your browser." }]
  ),
  "app-icon-generator": devGuide(
    "Upload a square logo or artwork and export standard app icon sizes (16px to 512px) as PNGs directly from your browser.",
    "Generates web favicons, PWA icons, and mobile icon sizes in one pass.",
    [{ q: "What source image size works best?", a: "A square PNG or SVG at 512x512 or 1024x1024 produces the sharpest downscaled icons." }]
  ),
  "sprite-sheet-generator": devGuide(
    "Combine multiple local images into a single horizontal or grid PNG sprite sheet with matching CSS background-position coordinates.",
    "Reduces HTTP requests for icon sets and 2D game sprites.",
    [{ q: "Does it output matching CSS coordinates?", a: "Yes, copy the generated CSS classes right alongside the PNG sprite." }]
  ),
  "placeholder-image": devGuide(
    "Generate custom-sized placeholder PNG or SVG images with configurable dimensions, colors, and label text.",
    "Useful for wireframes, CMS previews, and responsive layout testing.",
    [{ q: "Can I download both PNG and SVG?", a: "Yes, export either format at your exact target dimensions." }]
  ),
  "og-image-maker": devGuide(
    "Design and export 1200x630 Open Graph social preview images for websites, blog posts, and documentation.",
    "Standard 1200x630 aspect ratio fits Twitter/X, LinkedIn, Slack, and Discord previews.",
    [{ q: "Why 1200x630?", a: "1200x630 (1.91:1) is the recommended Open Graph image size across major social platforms." }]
  ),

  // HTTP, URLs & Networking
  "http-client": devGuide(
    "Compose HTTP requests with custom methods, headers, and bodies, inspect responses for CORS-enabled endpoints, or export as cURL and fetch.",
    "Note that browser security requires target servers to allow CORS for live responses.",
    [{ q: "Why do some endpoints fail with a CORS error?", a: "Browsers block reading responses from servers that don't send Access-Control-Allow-Origin headers; use the generated cURL command in your terminal for non-CORS APIs." }]
  ),
  "curl-converter": devGuide(
    "Paste any cURL command and convert it into clean JavaScript fetch, Axios, or Python requests code.",
    "Extracts HTTP method, URL, headers, and request body automatically.",
    [{ q: "Does it handle -H headers and -d data flags?", a: "Yes, standard cURL method, header, and data flags are parsed cleanly." }]
  ),
  "curl-generator": devGuide(
    "Build properly quoted cURL commands visually by specifying URL, HTTP method, headers, and request body.",
    "Avoids shell-quoting mistakes when sharing API reproduction steps.",
    [{ q: "Is the output safe to paste into bash/zsh?", a: "Yes, values are quoted cleanly for terminal execution." }]
  ),
  "fetch-generator": devGuide(
    "Generate ready-to-use JavaScript fetch() snippets with async/await, headers, and JSON body handling.",
    "Copy directly into Next.js, Node 18+, or browser scripts.",
    [{ q: "Does it include response error checking?", a: "Yes, generated snippets follow clean async/await fetch patterns." }]
  ),
  "axios-generator": devGuide(
    "Generate clean Axios request snippets with method, URL, headers, and payload configuration.",
    "Useful for Node and frontend projects standardized on Axios.",
    [{ q: "Are custom headers included?", a: "Yes, every header pair is added to the Axios config object." }]
  ),
  "httpie-generator": devGuide(
    "Generate concise HTTPie CLI commands from HTTP method, URL, headers, and JSON body inputs.",
    "Formats headers with : and JSON fields cleanly for HTTPie.",
    [{ q: "Does it support GET, POST, PUT, and DELETE?", a: "Yes, select any standard HTTP method." }]
  ),
  "http-status": devGuide(
    "Search and browse standard HTTP status codes from 1xx informational to 5xx server errors with clear explanations.",
    "Quickly distinguish between 301 vs 308, 401 vs 403, or 429 rate-limit responses.",
    [{ q: "Can I search by code number or keyword?", a: "Yes, filter by code (e.g. 404, 502) or description." }]
  ),
  "http-headers-reference": devGuide(
    "Look up common HTTP request, response, caching, CORS, and security headers and see practical examples.",
    "Covers Cache-Control, CSP, HSTS, CORS, and content negotiation headers.",
    [{ q: "Are security headers included?", a: "Yes, headers like Strict-Transport-Security and Content-Security-Policy are documented." }]
  ),
  "url-parser": devGuide(
    "Break down any URL into protocol, hostname, port, pathname, hash fragment, and individual query parameters.",
    "Uses the browser's native WHATWG URL parser.",
    [{ q: "Does it decode query parameter values?", a: "Yes, each query key and decoded value is listed separately." }]
  ),
  "url-cleaner": devGuide(
    "Strip utm_*, fbclid, gclid, mc_cid, and other tracking query parameters from links in one click.",
    "Preserves functional query parameters like search queries or video timestamps.",
    [{ q: "Does it modify functional query parameters?", a: "No, only known tracking parameters are removed." }]
  ),
  "utm-cleaner": devGuide(
    "Remove UTM campaign tracking parameters from URLs while preserving essential query parameters.",
    "Keeps shared links clean and readable.",
    [{ q: "Which UTM parameters are stripped?", a: "utm_source, utm_medium, utm_campaign, utm_term, and utm_content." }]
  ),
  "query-string-builder": devGuide(
    "Build properly encoded URL query strings interactively from key/value pairs and a base URL.",
    "Uses URLSearchParams for RFC-compliant percent encoding.",
    [{ q: "Are spaces and special characters encoded automatically?", a: "Yes, URLSearchParams encodes all keys and values safely." }]
  ),
  "query-string-parser": devGuide(
    "Parse raw query strings or full URLs into structured key/value tables and JSON.",
    "Great for debugging OAuth redirects and analytics beacons.",
    [{ q: "Can I paste just ?a=1&b=2 without a domain?", a: "Yes, both raw query strings and full URLs work." }]
  ),
  "subnet-calculator": devGuide(
    "Calculate IPv4 network address, broadcast address, subnet mask, wildcard mask, usable host range, and total hosts from CIDR notation.",
    "Handles /0 through /32 IPv4 prefixes accurately using bitwise math.",
    [{ q: "Does /31 point-to-point or /32 host work?", a: "Yes, edge prefix lengths are calculated cleanly." }]
  ),
  "cidr-splitter": devGuide(
    "Split a larger IPv4 CIDR block into smaller equal-sized subnets and inspect each block's range.",
    "Useful when carving VPC, VLAN, or office subnets.",
    [{ q: "How many subnets can I split into?", a: "Split any CIDR block into powers of two up to your target prefix." }]
  ),
  "ip-range-to-cidr": devGuide(
    "Convert a start and end IPv4 address range into the minimal list of covering CIDR blocks.",
    "Ideal for writing firewall allowlists and security group rules.",
    [{ q: "Are non-aligned ranges split into multiple CIDRs?", a: "Yes, the minimal exact set of covering CIDR blocks is computed." }]
  ),
  "ipv6-calculator": devGuide(
    "Expand shorthand IPv6 addresses to full 128-bit notation, compress to canonical RFC 5952 form, and inspect prefix details.",
    "Uses BigInt arithmetic for exact 128-bit IPv6 calculations.",
    [{ q: "Does it follow RFC 5952 compression?", a: "Yes, the longest run of zero hextets is compressed cleanly." }]
  ),
  "ip-converter": devGuide(
    "Convert IPv4 addresses between dotted-decimal, 32-bit unsigned integer, hexadecimal, and binary formats.",
    "Useful for firewall debugging and database IP integer storage.",
    [{ q: "Can it convert an integer back to dotted-decimal?", a: "Yes, enter an IPv4 address or 32-bit integer to inspect all formats." }]
  ),

  // Regex, Git, CLI & Reference
  "regex-tester": devGuide(
    "Test regular expressions against sample text with live match highlighting, capture group inspection, flags (g, i, m, s, u), and replacement preview.",
    "Uses the browser's native JavaScript RegExp engine.",
    [{ q: "Are capture groups shown separately?", a: "Yes, every match lists its full match, index, and numbered capture groups." }]
  ),
  "regex-library": devGuide(
    "Browse and copy battle-tested regular expressions for emails, URLs, IPv4 addresses, ISO dates, semantic versions, hex colors, and UUIDs.",
    "Includes clear descriptions and test examples for each pattern.",
    [{ q: "Can I test a pattern right away?", a: "Copy any pattern straight into Regex Tester to test against your own data." }]
  ),
  "regex-escape": devGuide(
    "Escape special regular expression metacharacters so literal strings can be safely embedded inside new RegExp(...).",
    "Prevents dots, brackets, and plus signs from acting as wildcards.",
    [{ q: "Which characters are escaped?", a: "All standard RegExp metacharacters including . * + ? ^ $ { } ( ) | [ ] \\." }]
  ),
  "regex-splitter": devGuide(
    "Split text using any regular expression pattern and inspect each resulting token.",
    "Useful for splitting messy delimited logs or multi-separator strings.",
    [{ q: "Can I split on whitespace or multiple delimiters?", a: "Yes, any valid JavaScript RegExp pattern works." }]
  ),
  "regex-match-extractor": devGuide(
    "Extract every match or capture group from a block of text as a clean newline-separated list or JSON array.",
    "Great for pulling IDs, tokens, or codes out of raw logs.",
    [{ q: "Can I extract only a specific capture group?", a: "Yes, choose full match or capture group output." }]
  ),
  "diff-checker": devGuide(
    "Compare two blocks of text, code, or configuration side by side and highlight added and removed lines.",
    "Uses line-based LCS diffing locally in your browser.",
    [{ q: "Is my code uploaded for comparison?", a: "No, diffing runs 100% in your browser memory." }]
  ),
  "cron-helper": devGuide(
    "Parse 5-field cron expressions into plain English descriptions and preview upcoming run times.",
    "Helps verify minute, hour, day-of-month, month, and weekday schedules before deploying.",
    [{ q: "Which cron format is supported?", a: "Standard 5-field Unix cron expressions (minute hour day month weekday)." }]
  ),
  "chmod-calculator": devGuide(
    "Toggle owner, group, and public read/write/execute permissions to compute numeric (e.g. 755) and symbolic (rwxr-xr-x) chmod values.",
    "Includes quick presets for common file (644) and directory/script (755) permissions.",
    [{ q: "What is the difference between 644 and 755?", a: "644 gives the owner read/write and others read-only; 755 adds execute permission for directories and scripts." }]
  ),
  "git-commands": devGuide(
    "Quick searchable cheat sheet of everyday and recovery Git commands for branching, rebasing, stashing, and undoing commits.",
    "Includes safe copyable recipes for common workflow situations.",
    [{ q: "Are undo/reset commands explained?", a: "Yes, soft reset, revert, and reflog recovery commands are clearly labeled." }]
  ),
  "gitignore-generator": devGuide(
    "Combine clean .gitignore templates for Node.js, Next.js, Python, Go, Rust, macOS, Windows, and IDEs.",
    "Merge multiple stack templates into a single deduplicated .gitignore file.",
    [{ q: "Can I select multiple languages and OS templates?", a: "Yes, toggle as many stacks as your repo uses." }]
  ),
  "conventional-commit": devGuide(
    "Compose valid Conventional Commits messages with type, optional scope, breaking change flag, subject, and body.",
    "Follows the Conventional Commits 1.0.0 specification for automated changelogs and SemVer.",
    [{ q: "Which commit types are included?", a: "feat, fix, docs, style, refactor, perf, test, build, ci, chore, and revert." }]
  ),
  "git-branch-name": devGuide(
    "Generate clean, standardized Git branch names from ticket IDs, prefixes (feat/, fix/, chore/), and issue titles.",
    "Automatically strips unsafe characters and normalizes hyphens.",
    [{ q: "Does it output a ready-to-run git checkout command?", a: "Yes, copy either the branch name or full git checkout -b command." }]
  ),
  "semver-calculator": devGuide(
    "Compare two Semantic Versioning strings and increment major, minor, or patch versions cleanly.",
    "Follows SemVer 2.0.0 precedence rules including prerelease tags.",
    [{ q: "How are prerelease versions ordered?", a: "1.0.0-alpha.1 is treated as lower precedence than 1.0.0 per SemVer 2.0.0." }]
  ),
  "semver-parser": devGuide(
    "Parse a SemVer string into major, minor, patch, prerelease identifiers, and build metadata.",
    "Validates strict Semantic Versioning syntax.",
    [{ q: "Are v-prefixed strings handled?", a: "Yes, optional leading v prefixes are parsed cleanly." }]
  ),
  "github-url-parser": devGuide(
    "Extract owner, repository name, branch or tag, file path, and issue/PR number from any GitHub URL.",
    "Also derives raw content, git clone, and archive ZIP URLs.",
    [{ q: "Does it support blob, tree, issues, and pull URLs?", a: "Yes, common GitHub URL paths are parsed automatically." }]
  ),
  "mime-lookup": devGuide(
    "Look up MIME Content-Type headers by file extension or find standard file extensions for any MIME type.",
    "Helpful when configuring S3, Nginx, Express, or CloudFront headers.",
    [{ q: "Can I search by either extension or MIME string?", a: "Yes, type .json, application/pdf, or image/webp to filter instantly." }]
  ),
  "user-agent": devGuide(
    "Parse HTTP User-Agent strings to inspect browser engine, version, operating system, and device type.",
    "Useful for debugging analytics logs and browser-specific bug reports.",
    [{ q: "Can I inspect my current browser's User-Agent?", a: "Yes, it loads your active User-Agent by default and lets you paste any other UA string." }]
  ),
  "browser-info": devGuide(
    "Inspect your current browser's viewport dimensions, device pixel ratio, color scheme, language, and Web API capabilities locally.",
    "Helpful when reproducing responsive layout or hardware-concurrency issues.",
    [{ q: "Is any fingerprint data sent to a server?", a: "No, all Navigator and Screen properties stay in your browser." }]
  ),
  "keyboard-tester": devGuide(
    "Press any key to inspect its live JavaScript KeyboardEvent properties: event.key, event.code, keyCode, and modifier flags.",
    "Useful for building keyboard shortcuts and testing mechanical keyboards.",
    [{ q: "Does it show modifier keys like Shift, Ctrl, and Meta?", a: "Yes, all modifier flags update live on every keydown." }]
  ),
  "ascii-table": devGuide(
    "Searchable reference table of all 128 ASCII characters with decimal, hexadecimal, octal, and control-character descriptions.",
    "Filter by character, hex code, or control name.",
    [{ q: "Are non-printable control characters included?", a: "Yes, codes 0–31 and 127 are listed with their standard control names." }]
  ),
  "timestamp-converter": devGuide(
    "Convert between Unix epoch timestamps (seconds or milliseconds), ISO 8601 strings, and local or UTC human-readable dates.",
    "Automatically detects 10-digit seconds vs 13-digit millisecond timestamps.",
    [{ q: "How do I know if a timestamp is in seconds or milliseconds?", a: "Current epoch timestamps are ~10 digits in seconds and ~13 digits in milliseconds." }]
  ),
  "unix-timestamp": devGuide(
    "View the live current Unix epoch timestamp in seconds and milliseconds and convert any epoch value to UTC and local time.",
    "Includes one-click copy for the current Unix timestamp.",
    [{ q: "Is Unix time affected by time zones?", a: "No, Unix epoch time is always counted in UTC seconds since January 1, 1970." }]
  ),
};

export default DEVELOPER_GUIDES;
