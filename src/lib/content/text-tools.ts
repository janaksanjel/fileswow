// lib/content/text-tools.ts
//
// Editorial guides and FAQs for all Text tools.

import type { ToolGuide, ToolGuideMap } from "./types";

function enrichTextGuide(
  summary: string,
  detail: string,
  faq: { q: string; a: string }[]
): ToolGuide {
  return {
    paragraphs: [
      summary,
      `${detail} All text processing executes immediately in your browser memory using JavaScript—nothing is uploaded, logged, or stored on external servers.`,
    ],
    faq,
  };
}

const TEXT_GUIDES: ToolGuideMap = {
  "p2p-text": {
    paragraphs: [
      `Getting a paragraph from your phone to your laptop shouldn't require emailing yourself — yet that's still the reflex for most people, complete with a sent-folder full of "draft" messages to one's own address. P2P Text replaces the ritual with a four-character code: open this page on both devices, create a room on one, join on the other, and type.`,
      `The connection is genuinely peer-to-peer: WebRTC data channels link the two browsers directly, encrypted with DTLS end to end. A public broker performs only the introduction — matching the two devices by their shared code — and never sees a single message afterward. If a direct path is blocked by strict network NATs, a relay steps in automatically, still without any storage on our side.`,
      `Practical notes from real use: large pastes work (messages chunk automatically up to ~200,000 characters), and the session exists only while both tabs stay open — close them and the room, and everything in it, ceases to exist. For files rather than text, the Transfer page moves documents up to 50 GB with the same direct-device architecture.`,
    ],
    faq: [
      { q: "Where does the text go when I close the tab?", a: "Nowhere — there's no server-side storage at all. The conversation lives only in the two open browsers; closing either ends it permanently." },
      { q: "Can a third device join the room?", a: "Rooms are two-party by design; a code holder joining while a session is active starts a fresh pairing instead." },
      { q: "Is it truly serverless?", a: "The handshake uses a public signaling broker (as any WebRTC connection requires), but message data flows device-to-device only, encrypted." },
    ],
  },
  "word-counter": enrichTextGuide(
    "Count words, characters, sentences, paragraphs, and estimated reading time in real time as you type or paste any draft.",
    "Useful for hitting essay word limits, optimizing blog post length, and checking copy before publishing.",
    [
      { q: "How are hyphenated words counted?", a: "Standard whitespace boundaries separate words so counts stay consistent with common web editors and CMS tools." },
      { q: "Is there a character or word limit?", a: "No fixed limit — your browser handles essays, articles, and long transcripts locally." },
    ]
  ),
  "character-counter": enrichTextGuide(
    "Measure exact character counts with and without spaces alongside UTF-8 byte length for social posts, SEO meta tags, and database fields.",
    "Seeing both character count and UTF-8 byte size helps prevent unexpected truncation when storing emoji or accented text.",
    [
      { q: "Why is UTF-8 byte length different from character count?", a: "Standard ASCII letters take 1 byte, while accented characters, CJK text, and emoji use 2 to 4 bytes each." },
    ]
  ),
  "reading-time": enrichTextGuide(
    "Estimate reading and speaking durations for articles, scripts, and presentations with an adjustable words-per-minute slider.",
    "Most adults read silently around 200–250 words per minute and speak clearly around 130–150 words per minute.",
    [
      { q: "Can I adjust the reading speed?", a: "Yes — change the words-per-minute (WPM) setting to match technical documentation or fast-paced speeches." },
    ]
  ),
  "text-analyzer": enrichTextGuide(
    "Inspect word, sentence, and paragraph counts alongside top keyword frequency for any pasted draft.",
    "Reviewing word frequency helps writers spot overused terms and verify topic coverage without manual counting.",
    [
      { q: "Does Text Analyzer ignore common stop words?", a: "Yes, frequency analysis highlights meaningful repeated words so you can spot genuine repetition quickly." },
    ]
  ),
  "sentence-counter": enrichTextGuide(
    "Count sentences and calculate average words per sentence to keep your writing clear, scannable, and easy to read.",
    "Shorter average sentence lengths generally improve readability on mobile screens and technical documentation.",
    [
      { q: "How are sentences detected?", a: "Sentences are split at terminal punctuation marks such as periods, exclamation points, and question marks." },
    ]
  ),
  "paragraph-counter": enrichTextGuide(
    "Count paragraphs and average words per paragraph across essays, articles, and documentation.",
    "Useful for checking structural pacing in long-form writing and online guides.",
    [
      { q: "How are paragraphs separated?", a: "Non-empty blocks separated by line breaks or blank lines are counted as distinct paragraphs." },
    ]
  ),
  "line-counter": enrichTextGuide(
    "Count total lines, non-empty lines, blank lines, and longest line length for logs, CSVs, and code.",
    "Handy when verifying export row counts or checking whether a file has trailing blank lines.",
    [
      { q: "Does Line Counter handle Windows (CRLF) and Unix (LF) line endings?", a: "Yes, both CRLF and LF line breaks are normalized accurately." },
    ]
  ),
  "duplicate-word-finder": enrichTextGuide(
    "Spot accidental consecutive duplicate words like 'the the' and review your most frequently repeated words.",
    "A fast proofreading pass before submitting reports, essays, or client proposals.",
    [
      { q: "Is matching case-sensitive?", a: "Consecutive duplicate detection catches repeated words regardless of capitalization." },
    ]
  ),
  "repeated-phrase-finder": enrichTextGuide(
    "Identify repeated 2-word and 3-word phrases in your writing to eliminate unintentional repetition.",
    "Great for tightening marketing copy, product descriptions, and academic drafts.",
    [
      { q: "What phrase lengths are checked?", a: "Both 2-word bigrams and 3-word trigrams are scanned and ranked by frequency." },
    ]
  ),
  "whitespace-visualizer": enrichTextGuide(
    "Reveal invisible characters including tabs, non-breaking spaces, trailing spaces, and zero-width characters.",
    "Invisible Unicode spaces copied from PDFs or chat apps often break code, CSV imports, and URLs.",
    [
      { q: "Which hidden characters can it spot?", a: "Regular spaces, tabs, non-breaking spaces (NBSP), and zero-width joiners/spaces are highlighted clearly." },
    ]
  ),
  "unicode-inspector": enrichTextGuide(
    "Inspect the Unicode code point, UTF-8 hex bytes, and character category for every character in a string.",
    "Essential for debugging homoglyph lookalike characters, emoji sequences, and encoding mismatches.",
    [
      { q: "Does it support multi-byte emoji?", a: "Yes, surrogate pairs and multi-code-point emoji are decoded into their exact U+XXXX code points." },
    ]
  ),
  "text-studio": enrichTextGuide(
    "All-in-one text studio combining line cleanup, case conversion, regex find & replace, URL/email/phone extraction, PII redaction, live Markdown preview, line diffing, and TXT/MD/HTML/PDF/DOCX export.",
    "Replaces dozens of single-purpose tabs with one fast, locally auto-saved workbench with Undo/Redo and Fullscreen mode.",
    [
      { q: "Does Text Studio save my work if I reload the page?", a: "Yes — your text and filename are auto-saved locally in your browser." },
      { q: "Which export formats are supported?", a: "Export directly as .txt, .md, .html, .pdf, or .docx with zero server uploads." },
    ]
  ),
  "unicode-to-preeti": enrichTextGuide(
    "Convert modern Nepali Unicode (Mangal & Nirmala UI) to Preeti font instantly — or swap to convert Preeti back to Unicode — with Nepali voice typing and .docx export.",
    "Essential for Nepali typing in Microsoft Word, Adobe Photoshop, InDesign, and government or print layouts that require Preeti font without broken characters.",
    [
      { q: "Does it handle Nepali conjuncts and hraswo eekar (ि) properly?", a: "Yes — hraswo eekar (ि), repha (र्), half-letters, and conjuncts like क्ष, त्र, ज्ञ, श्र, रु, and रू are automatically reordered for Preeti font." },
      { q: "Can I download the converted text as a Word (.docx) file?", a: "Yes — use the Download Word menu to export either Unicode (.docx) or Preeti-formatted (.docx) directly in your browser." },
    ]
  ),
  "case-converter": enrichTextGuide(
    "Switch text between UPPER, lower, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, dot.case, and path/case.",
    "Ideal for converting headings, refactoring variable names, and normalizing messy spreadsheet labels.",
    [
      { q: "Can it convert multiple lines at once?", a: "Yes — paste multi-line lists and copy the converted output in one click." },
    ]
  ),
  "camel-case": enrichTextGuide("Convert words or identifiers into clean camelCase for JavaScript, TypeScript, and JSON keys.", "Spaces, hyphens, underscores, and punctuation are normalized into camelCase boundaries.", [{ q: "Does it handle snake_case and kebab-case inputs?", a: "Yes, existing delimiters are automatically split and converted." }]),
  "pascal-case": enrichTextGuide("Convert words or identifiers into PascalCase for class names, React components, and TypeScript interfaces.", "Every word boundary is capitalized and delimiters are removed cleanly.", [{ q: "How is PascalCase different from camelCase?", a: "PascalCase capitalizes the very first letter as well as subsequent word boundaries." }]),
  "snake-case": enrichTextGuide("Convert phrases or identifiers into lowercase snake_case for Python variables, SQL columns, and filenames.", "Delimiters and camelCase boundaries are converted into underscores.", [{ q: "Can I convert space-separated headings?", a: "Yes, spaces and punctuation are replaced with single underscores." }]),
  "kebab-case": enrichTextGuide("Convert phrases into lowercase kebab-case for CSS classes, URLs, and CLI flags.", "Words are lowercased and joined with single hyphens.", [{ q: "Is kebab-case safe for URLs?", a: "Yes, lowercase hyphenated strings are standard for readable URLs and slugs." }]),
  "constant-case": enrichTextGuide("Convert text into UPPER_SNAKE_CASE (CONSTANT_CASE) for environment variables and constants.", "Useful when turning config labels into .env variable names.", [{ q: "Are numbers preserved?", a: "Yes, digits remain intact inside the uppercase underscore format." }]),
  "dot-case": enrichTextGuide("Convert words or keys into dot.case for configuration paths, Java properties, and i18n keys.", "Delimiters are normalized into lowercase dot-separated segments.", [{ q: "Does it collapse repeated dots?", a: "Yes, consecutive separators collapse into a single dot." }]),
  "path-case": enrichTextGuide("Convert words into slash-separated path/case for routes and directory structures.", "Helpful for mapping nested resource names into clean URL or folder paths.", [{ q: "Does it use forward slashes?", a: "Yes, segments are joined with standard forward slashes (/)." }]),
  "lowercase": enrichTextGuide("Convert all characters in your text to lowercase instantly in the browser.", "Useful for normalizing tags, email lists, and database keys.", [{ q: "Does it preserve line breaks and punctuation?", a: "Yes, only letter casing changes; formatting and spacing stay intact." }]),
  "uppercase": enrichTextGuide("Convert all characters in your text to UPPERCASE instantly in the browser.", "Helpful for headings, shipping labels, and acronym formatting.", [{ q: "Are accented Unicode letters supported?", a: "Yes, standard Unicode uppercase rules are applied." }]),
  "title-case": enrichTextGuide("Format headings, blog titles, and labels into clean Title Case.", "Fixes all-caps or all-lowercase titles in one click.", [{ q: "Can I paste multiple titles at once?", a: "Yes, every line in your input is converted cleanly." }]),
  "sentence-case": enrichTextGuide("Normalize all-caps or messy text into proper Sentence case.", "Capitalizes the first letter of each sentence while lowercasing the rest.", [{ q: "Does it fix accidental CAPS LOCK text?", a: "Yes, pasted all-caps paragraphs are converted back to readable sentence casing." }]),
  "slug-generator": enrichTextGuide("Turn any article title or product name into a clean, ASCII-only, hyphenated URL slug.", "Strips accents, special punctuation, and duplicate hyphens automatically.", [{ q: "Are diacritics and accents removed?", a: "Yes, characters like é or ü are normalized to ASCII equivalents before slugifying." }]),
  "text-cleaner": enrichTextGuide("Trim whitespace, collapse extra spaces, remove blank lines, deduplicate, and sort lines in one place.", "Ideal for cleaning copied lists, logs, and messy spreadsheet exports.", [{ q: "Can I toggle individual cleanup steps?", a: "Yes, combine only the cleanup rules you need for your text." }]),
  "remove-duplicate-lines": enrichTextGuide("Keep only the first occurrence of every repeated line while preserving original order.", "Great for deduplicating email lists, URLs, and log entries.", [{ q: "Does it preserve the original line order?", a: "Yes, the first occurrence of each unique line stays in place." }]),
  "sort-lines": enrichTextGuide("Sort lines alphabetically (A–Z or Z–A), naturally (numeric-aware), or by character length.", "Natural sort orders item2 before item10 properly.", [{ q: "What is natural sorting?", a: "Natural sort compares embedded numbers numerically instead of purely lexicographically." }]),
  "reverse-lines": enrichTextGuide("Flip the order of lines from bottom to top in one click.", "Handy for reversing chronological logs or numbered lists.", [{ q: "Does it alter characters within each line?", a: "No, only the vertical order of lines is reversed." }]),
  "shuffle-lines": enrichTextGuide("Randomize the order of lines locally using Fisher-Yates shuffling.", "Useful for randomizing quiz items, winner draws, or test datasets.", [{ q: "Is the shuffle unbiased?", a: "Yes, Fisher-Yates gives every permutation an equal probability." }]),
  "remove-empty-lines": enrichTextGuide("Delete all blank and whitespace-only lines from any text block.", "Cleans up pasted code, transcripts, and double-spaced exports.", [{ q: "Are lines containing only spaces removed?", a: "Yes, whitespace-only lines are treated as empty and removed." }]),
  "trim-whitespace": enrichTextGuide("Strip leading and trailing spaces or tabs from every line.", "Prevents subtle indentation mismatches when pasting into forms or code.", [{ q: "Does it affect spaces inside a sentence?", a: "No, only leading and trailing whitespace on each line is removed." }]),
  "remove-extra-spaces": enrichTextGuide("Collapse runs of multiple spaces or tabs into a single space.", "Fixes uneven spacing from OCR output or copied PDF text.", [{ q: "Does it preserve line breaks?", a: "Yes, line structure is kept intact while horizontal spaces collapse." }]),
  "strip-html-tags": enrichTextGuide("Extract clean plain text from HTML markup using the browser's DOMParser.", "Decodes HTML entities into readable text without leaving raw tags behind.", [{ q: "Does it execute scripts inside pasted HTML?", a: "No, DOMParser parses markup safely without running embedded scripts." }]),
  "smart-quotes": enrichTextGuide("Convert curly typographic quotes, apostrophes, em-dashes, and ellipses into plain straight ASCII characters.", "Prevents syntax errors when pasting text from word processors into code or JSON.", [{ q: "Which characters are normalized?", a: "Curly single/double quotes, en/em dashes, and ellipsis characters are converted to straight ASCII." }]),
  "line-numbers": enrichTextGuide("Add sequential line numbers or strip existing line numbers from code and lists.", "Useful when sharing snippets or cleaning numbered text copied from docs.", [{ q: "Can I remove existing line numbers?", a: "Yes, switch to strip mode to remove leading numbers and separators." }]),
  "find-replace": enrichTextGuide("Search and replace text with plain substring or Regular Expression matching and case-sensitivity options.", "Preview replacements instantly before copying the updated text.", [{ q: "Are regex capture groups supported?", a: "Yes, standard JavaScript replacement patterns like $1 and $2 work in regex mode." }]),
  "text-redactor": enrichTextGuide("Redact sensitive emails, phone numbers, credit card numbers, and URLs locally before sharing logs or transcripts.", "Helps teams sanitize support tickets and screenshots without manual editing.", [{ q: "Is any unredacted text sent to a server?", a: "No, pattern matching and replacement happen strictly in your browser." }]),
  "extract-urls": enrichTextGuide("Pull every unique http/https URL out of any text, email, or log.", "Outputs a clean deduplicated list ready to copy or inspect.", [{ q: "Are duplicate URLs removed?", a: "Yes, each unique URL appears once in the extracted list." }]),
  "extract-emails": enrichTextGuide("Find and extract all unique email addresses from unstructured text.", "Great for gathering contact lists from notes or raw logs.", [{ q: "Are extracted emails sorted or deduplicated?", a: "Duplicate email addresses are automatically removed." }]),
  "extract-hashtags": enrichTextGuide("Collect unique #hashtags from social media posts and captions.", "Quickly audit or reuse tags from campaign drafts.", [{ q: "Are duplicates removed?", a: "Yes, each unique hashtag is listed once." }]),
  "extract-mentions": enrichTextGuide("Extract unique @mentions from posts, comments, and threads.", "Useful for tracking collaborators or participants in long discussions.", [{ q: "Does it keep the @ prefix?", a: "Yes, extracted handles retain their @ prefix for easy copying." }]),
  "extract-numbers": enrichTextGuide("Pull every integer and decimal number out of text.", "Useful for extracting prices, IDs, or metrics from unstructured notes.", [{ q: "Are negative and decimal numbers supported?", a: "Yes, both decimals and signed numbers are recognized." }]),
  "extract-phone-numbers": enrichTextGuide("Find and extract phone numbers from documents, notes, and contacts.", "Matches common international and domestic phone formatting.", [{ q: "Are formatting variations handled?", a: "Yes, numbers with spaces, dashes, parentheses, and + country codes are matched." }]),
  "markdown-editor": enrichTextGuide("Write Markdown with a live, sanitized side-by-side HTML preview directly in your browser.", "Supports headings, lists, tables, code blocks, and links with instant preview.", [{ q: "Is the preview sanitized?", a: "Yes, unsafe HTML and script tags are stripped from the rendered preview." }]),
  "markdown-preview": enrichTextGuide("Render Markdown full-width with clean typography and sanitized HTML output.", "Ideal for proofreading README files and documentation drafts.", [{ q: "Can I paste GitHub-flavored Markdown?", a: "Yes, headings, lists, links, blockquotes, and fenced code blocks render cleanly." }]),
  "markdown-to-html": enrichTextGuide("Convert Markdown syntax into clean, sanitized HTML markup ready to copy.", "Paste into CMS editors, email templates, or static HTML pages.", [{ q: "Does it output clean semantic HTML tags?", a: "Yes, headings, paragraphs, lists, and code elements map to standard HTML tags." }]),
  "html-to-markdown": enrichTextGuide("Convert HTML markup back into clean Markdown headings, lists, links, and code blocks.", "Handy when migrating web articles or CMS content into Markdown files.", [{ q: "Are links and headings preserved?", a: "Yes, anchor tags, headings, emphasis, and lists convert to standard Markdown." }]),
  "markdown-toc": enrichTextGuide("Generate a nested Markdown Table of Contents with GitHub-compatible #anchor links.", "Saves time when maintaining long READMEs and technical guides.", [{ q: "Which heading levels are included?", a: "Headings from H1 through H6 are parsed into nested Markdown list items." }]),
  "markdown-link-extractor": enrichTextGuide("Extract every inline link and image reference from any Markdown document.", "Useful for auditing broken references or collecting citations.", [{ q: "Does it separate links and images?", a: "Yes, standard Markdown links and image syntax are extracted cleanly." }]),
  "markdown-formatter": enrichTextGuide("Normalize Markdown headings, bullet markers, trailing spaces, and extra blank lines.", "Keeps documentation consistent across contributors.", [{ q: "Does it modify code blocks?", a: "Basic formatting normalization preserves your content structure cleanly." }]),
  "text-diff": enrichTextGuide("Compare two versions of any text line by line with highlighted additions and deletions.", "Quickly spot edits between drafts without installing diff utilities.", [{ q: "Does it show added and removed lines?", a: "Yes, additions and deletions are highlighted side by side." }]),
  "markdown-diff": enrichTextGuide("Compare two revisions of a Markdown document line by line.", "Ideal for reviewing documentation updates before committing.", [{ q: "Are whitespace and heading edits highlighted?", a: "Yes, every changed line between Revision A and Revision B is marked." }]),
  "fancy-text-generator": enrichTextGuide("Generate 30 Unicode text styles — bold, italic, script, gothic, circled, squared, strikethrough, upside-down, and more — that paste anywhere.", "Uses standard Unicode mathematical and enclosed alphanumeric characters rather than HTML.", [{ q: "Why can I paste these styles into plain-text social bios?", a: "They are real Unicode characters, not CSS styling, so most platforms preserve them." }]),
  "bold-text-generator": enrichTextGuide("Convert plain letters into bold Unicode characters for social bios, posts, and headings.", "Works in places where rich-text formatting isn't supported.", [{ q: "Do screen readers treat styled Unicode differently?", a: "Mathematical Unicode letters can sound different in screen readers, so use them sparingly for short labels." }]),
  "italic-text-generator": enrichTextGuide("Convert plain text into italic Unicode characters that work in plain-text fields.", "Great for subtle emphasis in plain-text comments or bios.", [{ q: "Are numbers converted too?", a: "Standard ASCII letters map to Unicode italic glyphs while punctuation stays intact." }]),
  "cursive-text-generator": enrichTextGuide("Transform text into flowing script and cursive Unicode characters.", "Popular for display names, invitations, and social headers.", [{ q: "Will cursive Unicode work on mobile?", a: "Yes, modern iOS, Android, macOS, and Windows fonts render mathematical script characters." }]),
  "strikethrough-text": enrichTextGuide("Add combining strikethrough marks to any text so it pastes with a line through it.", "Useful for showing completed tasks or price edits in plain text.", [{ q: "How does plain-text strikethrough work?", a: "It inserts the Unicode combining long stroke overlay (U+0336) after each character." }]),
  "upside-down-text": enrichTextGuide("Flip text upside down using mirrored Unicode characters.", "Reverses character order and substitutes inverted Unicode equivalents.", [{ q: "Do all symbols have upside-down equivalents?", a: "Letters, digits, and common punctuation map cleanly; rare symbols stay unchanged." }]),
  "small-caps-text": enrichTextGuide("Convert lowercase letters into crisp Unicode small caps.", "Gives headings and labels a clean editorial look in plain text.", [{ q: "Are uppercase letters kept?", a: "Uppercase letters stay uppercase while lowercase letters map to small-cap glyphs." }]),
  "bubble-text": enrichTextGuide("Turn letters into circled (bubble) or squared Unicode characters.", "Fun for badges, numbered steps, and profile highlights.", [{ q: "Does it support both letters and numbers?", a: "Yes, A–Z, a–z, and digits map to enclosed Unicode characters." }]),
  "fancy-to-plain-text": enrichTextGuide("Normalize styled Unicode text back into standard plain ASCII characters.", "Useful for cleaning stylized usernames or copied bio text for search and databases.", [{ q: "Which fancy styles can it normalize?", a: "Bold, italic, script, fraktur, monospace, circled, and small-cap variants are mapped back to ASCII." }]),
  "lorem-ipsum": enrichTextGuide("Generate placeholder Lorem Ipsum paragraphs, sentences, or words for layouts and mockups.", "Adjust counts and copy clean filler text in one click.", [{ q: "Can I generate an exact word or paragraph count?", a: "Yes, choose paragraphs, sentences, or words and set the exact quantity." }]),
  "image-to-ascii": enrichTextGuide("Convert any image into ASCII art using the HTML5 Canvas API with adjustable width and brightness inversion.", "Great for README banners, terminal art, and retro graphics.", [{ q: "What image formats work?", a: "Any format your browser decodes, including JPG, PNG, and WebP." }]),
  "encrypt-text": enrichTextGuide("Encrypt any message with a password using AES-256-GCM and PBKDF2 in your browser's Web Crypto API, outputting a portable Base64 string.", "Each encryption uses a fresh random salt and IV so identical messages produce different ciphertexts.", [{ q: "Can FilesWow recover my password if I forget it?", a: "No — encryption and key derivation run locally in your browser with zero server storage." }]),
  "decrypt-text": enrichTextGuide("Decrypt Base64 messages created with Encrypt Text locally using your password and the Web Crypto API.", "If the password or payload is incorrect, AES-GCM authentication catches tampering immediately.", [{ q: "Does decryption work offline?", a: "Yes, once the page is loaded, Web Crypto runs entirely on your device." }]),
};

export default TEXT_GUIDES;
