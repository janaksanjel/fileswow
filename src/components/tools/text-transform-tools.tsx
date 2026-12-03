"use client";

import { useMemo, useState } from "react";
import type { ToolUIProps } from "../tool-registry";

export type TextTransformKind =
  | "case-converter"
  | "camel-case"
  | "pascal-case"
  | "snake-case"
  | "kebab-case"
  | "constant-case"
  | "dot-case"
  | "path-case"
  | "lowercase"
  | "uppercase"
  | "title-case"
  | "sentence-case"
  | "slug-generator"
  | "text-cleaner"
  | "remove-duplicate-lines"
  | "sort-lines"
  | "reverse-lines"
  | "shuffle-lines"
  | "remove-empty-lines"
  | "trim-whitespace"
  | "remove-extra-spaces"
  | "strip-html-tags"
  | "smart-quotes"
  | "line-numbers"
  | "find-replace"
  | "text-redactor"
  | "extract-urls"
  | "extract-emails"
  | "extract-hashtags"
  | "extract-mentions"
  | "extract-numbers"
  | "extract-phone-numbers";

function splitWords(input: string): string[] {
  return input
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_\-./]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function toTitleCase(input: string): string {
  return input.replace(/\b([a-zA-Z])([a-zA-Z']*)/g, (_, a, b) => a.toUpperCase() + b.toLowerCase());
}

function toSentenceCase(input: string): string {
  return input
    .toLowerCase()
    .replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, (m) => m.toUpperCase());
}

function toSlug(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

type CaseMode =
  | "upper"
  | "lower"
  | "title"
  | "sentence"
  | "camel"
  | "pascal"
  | "snake"
  | "kebab"
  | "constant"
  | "dot"
  | "path";

function applyCase(input: string, mode: CaseMode): string {
  if (mode === "upper") return input.toUpperCase();
  if (mode === "lower") return input.toLowerCase();
  if (mode === "title") return toTitleCase(input);
  if (mode === "sentence") return toSentenceCase(input);
  return input
    .split(/\r?\n/)
    .map((line) => {
      const words = splitWords(line);
      if (words.length === 0) return "";
      if (mode === "camel") {
        return words
          .map((w, i) =>
            i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
          )
          .join("");
      }
      if (mode === "pascal") {
        return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join("");
      }
      if (mode === "snake") return words.map((w) => w.toLowerCase()).join("_");
      if (mode === "kebab") return words.map((w) => w.toLowerCase()).join("-");
      if (mode === "constant") return words.map((w) => w.toUpperCase()).join("_");
      if (mode === "dot") return words.map((w) => w.toLowerCase()).join(".");
      return words.map((w) => w.toLowerCase()).join("/");
    })
    .join("\n");
}

export function TextTransformTool({
  kind,
}: ToolUIProps & { kind: TextTransformKind }) {
  const [input, setInput] = useState(() => {
    if (kind === "strip-html-tags") {
      return "<h1>FilesWow</h1><p>Fast <strong>client-side</strong> tools &amp; utilities.</p>";
    }
    if (kind === "smart-quotes") {
      return "\u201CHello, world!\u201D she said \u2014 it\u2019s working.";
    }
    if (kind === "text-redactor" || kind === "extract-emails" || kind === "extract-phone-numbers") {
      return "Contact Jane Doe at jane@example.com or +1 (555) 234-5678.\nBackup: support@fileswow.com | Card: 4532-1122-3344-5566";
    }
    if (kind === "extract-urls") {
      return "Check https://fileswow.com/pdf-tools and http://example.org/docs?id=42 for details.";
    }
    if (kind === "extract-hashtags" || kind === "extract-mentions") {
      return "Launching #FilesWow today with @alex and @team! #Productivity #WebTools";
    }
    if (kind === "extract-numbers") {
      return "Invoice #104: 3 items at $45.50 each, shipping $12, total $148.50.";
    }
    if (kind === "sort-lines" || kind === "remove-duplicate-lines" || kind === "reverse-lines" || kind === "shuffle-lines" || kind === "remove-empty-lines") {
      return "Banana\nApple\nCherry\nApple\n\nDate\nElderberry";
    }
    return "Hello World from FilesWow Tools\nConvert and clean text instantly";
  });

  const [caseMode, setCaseMode] = useState<CaseMode>(() => {
    if (kind === "camel-case") return "camel";
    if (kind === "pascal-case") return "pascal";
    if (kind === "snake-case") return "snake";
    if (kind === "kebab-case") return "kebab";
    if (kind === "constant-case") return "constant";
    if (kind === "dot-case") return "dot";
    if (kind === "path-case") return "path";
    if (kind === "lowercase") return "lower";
    if (kind === "uppercase") return "upper";
    if (kind === "title-case") return "title";
    if (kind === "sentence-case") return "sentence";
    return "title";
  });

  const [sortMode, setSortMode] = useState<"az" | "za" | "natural" | "len">("az");
  const [lineNumMode, setLineNumMode] = useState<"add" | "remove">("add");
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [copied, setCopied] = useState(false);

  // Text Cleaner toggles
  const [cleanTrim, setCleanTrim] = useState(true);
  const [cleanExtraSpaces, setCleanExtraSpaces] = useState(true);
  const [cleanEmptyLines, setCleanEmptyLines] = useState(true);
  const [cleanDedupe, setCleanDedupe] = useState(false);
  const [cleanSort, setCleanSort] = useState(false);

  // Find & Replace
  const [findStr, setFindStr] = useState("FilesWow");
  const [replaceStr, setReplaceStr] = useState("FilesWow Studio");
  const [useRegex, setUseRegex] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(false);

  // Redactor
  const [redactEmails, setRedactEmails] = useState(true);
  const [redactPhones, setRedactPhones] = useState(true);
  const [redactCards, setRedactCards] = useState(true);
  const [redactUrls, setRedactUrls] = useState(false);

  const output = useMemo(() => {
    switch (kind) {
      case "case-converter":
      case "camel-case":
      case "pascal-case":
      case "snake-case":
      case "kebab-case":
      case "constant-case":
      case "dot-case":
      case "path-case":
      case "lowercase":
      case "uppercase":
      case "title-case":
      case "sentence-case":
        return applyCase(input, caseMode);

      case "slug-generator":
        return input
          .split(/\r?\n/)
          .map((l) => toSlug(l))
          .join("\n");

      case "text-cleaner": {
        let lines = input.split(/\r?\n/);
        if (cleanTrim) lines = lines.map((l) => l.trim());
        if (cleanExtraSpaces) lines = lines.map((l) => l.replace(/[ \t]{2,}/g, " "));
        if (cleanEmptyLines) lines = lines.filter((l) => l.trim().length > 0);
        if (cleanDedupe) lines = Array.from(new Set(lines));
        if (cleanSort) lines = [...lines].sort((a, b) => a.localeCompare(b));
        return lines.join("\n");
      }

      case "remove-duplicate-lines":
        return Array.from(new Set(input.split(/\r?\n/))).join("\n");

      case "sort-lines": {
        const lines = input.split(/\r?\n/);
        if (sortMode === "az") return [...lines].sort((a, b) => a.localeCompare(b)).join("\n");
        if (sortMode === "za") return [...lines].sort((a, b) => b.localeCompare(a)).join("\n");
        if (sortMode === "natural") {
          return [...lines].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).join("\n");
        }
        return [...lines].sort((a, b) => a.length - b.length).join("\n");
      }

      case "reverse-lines":
        return input.split(/\r?\n/).reverse().join("\n");

      case "shuffle-lines": {
        void shuffleSeed;
        const arr = input.split(/\r?\n/);
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr.join("\n");
      }

      case "remove-empty-lines":
        return input
          .split(/\r?\n/)
          .filter((l) => l.trim().length > 0)
          .join("\n");

      case "trim-whitespace":
        return input
          .split(/\r?\n/)
          .map((l) => l.trim())
          .join("\n");

      case "remove-extra-spaces":
        return input
          .split(/\r?\n/)
          .map((l) => l.replace(/[ \t]{2,}/g, " "))
          .join("\n");

      case "strip-html-tags": {
        if (typeof window === "undefined") return input.replace(/<[^>]*>/g, "");
        const doc = new DOMParser().parseFromString(input, "text/html");
        return doc.body.textContent ?? "";
      }

      case "smart-quotes":
        return input
          .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
          .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
          .replace(/[\u2013\u2014]/g, "-")
          .replace(/\u2026/g, "...");

      case "line-numbers":
        return input
          .split(/\r?\n/)
          .map((l, idx) =>
            lineNumMode === "add" ? `${idx + 1}. ${l}` : l.replace(/^\s*\d+[.):\-\s]+/, "")
          )
          .join("\n");

      case "find-replace": {
        if (!findStr) return input;
        try {
          const flags = caseSensitive ? "g" : "gi";
          const pattern = useRegex
            ? new RegExp(findStr, flags)
            : new RegExp(findStr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), flags);
          return input.replace(pattern, replaceStr);
        } catch {
          return input;
        }
      }

      case "text-redactor": {
        let res = input;
        if (redactEmails) {
          res = res.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[EMAIL REDACTED]");
        }
        if (redactPhones) {
          res = res.replace(/(\+?\d{1,3}[\s.-]?)?(\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}/g, "[PHONE REDACTED]");
        }
        if (redactCards) {
          res = res.replace(/\b(?:\d[ -]*?){13,19}\b/g, "[CARD REDACTED]");
        }
        if (redactUrls) {
          res = res.replace(/https?:\/\/[^\s]+/g, "[URL REDACTED]");
        }
        return res;
      }

      case "extract-urls":
        return Array.from(new Set(input.match(/https?:\/\/[^\s<>"{}|\\^`[\]]+/g) ?? [])).join("\n");

      case "extract-emails":
        return Array.from(
          new Set(input.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) ?? [])
        ).join("\n");

      case "extract-hashtags":
        return Array.from(new Set(input.match(/#[a-zA-Z0-9_]+/g) ?? [])).join("\n");

      case "extract-mentions":
        return Array.from(new Set(input.match(/@[a-zA-Z0-9_.]+/g) ?? [])).join("\n");

      case "extract-numbers":
        return (input.match(/-?\d+(?:\.\d+)?/g) ?? []).join("\n");

      case "extract-phone-numbers":
        return Array.from(
          new Set(input.match(/(\+?\d{1,3}[\s.-]?)?(\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}/g) ?? [])
        ).join("\n");
    }
  }, [
    kind,
    input,
    caseMode,
    sortMode,
    lineNumMode,
    shuffleSeed,
    cleanTrim,
    cleanExtraSpaces,
    cleanEmptyLines,
    cleanDedupe,
    cleanSort,
    findStr,
    replaceStr,
    useRegex,
    caseSensitive,
    redactEmails,
    redactPhones,
    redactCards,
    redactUrls,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="space-y-4">
      {/* Contextual toolbars */}
      {kind === "case-converter" && (
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["upper", "UPPER"],
              ["lower", "lower"],
              ["title", "Title Case"],
              ["sentence", "Sentence case"],
              ["camel", "camelCase"],
              ["pascal", "PascalCase"],
              ["snake", "snake_case"],
              ["kebab", "kebab-case"],
              ["constant", "CONSTANT_CASE"],
              ["dot", "dot.case"],
              ["path", "path/case"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setCaseMode(id)}
              className={`px-2.5 py-1 rounded-xs border-2 border-border-strong font-mono text-[11.5px] font-bold cursor-pointer ${
                caseMode === id ? "bg-text-primary text-bg-surface" : "bg-bg-warm text-text-primary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {kind === "sort-lines" && (
        <div className="inline-flex flex-wrap p-1 rounded-xs bg-bg-warm border-2 border-border-strong">
          {(
            [
              ["az", "A → Z"],
              ["za", "Z → A"],
              ["natural", "Natural"],
              ["len", "By Length"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSortMode(id)}
              className={`px-3 py-1 rounded-xs font-mono text-[11.5px] font-bold uppercase cursor-pointer ${
                sortMode === id ? "bg-text-primary text-bg-surface" : "text-text-secondary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {kind === "line-numbers" && (
        <div className="inline-flex p-1 rounded-xs bg-bg-warm border-2 border-border-strong">
          <button
            type="button"
            onClick={() => setLineNumMode("add")}
            className={`px-3 py-1 rounded-xs font-mono text-[11.5px] font-bold uppercase cursor-pointer ${
              lineNumMode === "add" ? "bg-text-primary text-bg-surface" : "text-text-secondary"
            }`}
          >
            Add Numbers
          </button>
          <button
            type="button"
            onClick={() => setLineNumMode("remove")}
            className={`px-3 py-1 rounded-xs font-mono text-[11.5px] font-bold uppercase cursor-pointer ${
              lineNumMode === "remove" ? "bg-text-primary text-bg-surface" : "text-text-secondary"
            }`}
          >
            Remove Numbers
          </button>
        </div>
      )}

      {kind === "shuffle-lines" && (
        <button
          type="button"
          onClick={() => setShuffleSeed((s) => s + 1)}
          className="btn-secondary !min-h-9 px-4 py-1.5 text-[12.5px]"
        >
          Shuffle Again
        </button>
      )}

      {kind === "text-cleaner" && (
        <div className="flex flex-wrap gap-3 p-3 rounded-xs bg-bg-warm border-2 border-border-strong text-[13px] font-medium">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={cleanTrim} onChange={(e) => setCleanTrim(e.target.checked)} />
            <span>Trim lines</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={cleanExtraSpaces} onChange={(e) => setCleanExtraSpaces(e.target.checked)} />
            <span>Collapse spaces</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={cleanEmptyLines} onChange={(e) => setCleanEmptyLines(e.target.checked)} />
            <span>Remove blank lines</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={cleanDedupe} onChange={(e) => setCleanDedupe(e.target.checked)} />
            <span>Deduplicate</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={cleanSort} onChange={(e) => setCleanSort(e.target.checked)} />
            <span>Sort A–Z</span>
          </label>
        </div>
      )}

      {kind === "find-replace" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xs bg-bg-warm border-2 border-border-strong">
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
              Find
            </label>
            <input
              type="text"
              value={findStr}
              onChange={(e) => setFindStr(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
              Replace with
            </label>
            <input
              type="text"
              value={replaceStr}
              onChange={(e) => setReplaceStr(e.target.value)}
              className="input"
            />
          </div>
          <div className="sm:col-span-2 flex flex-wrap gap-4 text-[13px] font-medium">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={useRegex} onChange={(e) => setUseRegex(e.target.checked)} />
              <span>Regular Expression</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} />
              <span>Case Sensitive</span>
            </label>
          </div>
        </div>
      )}

      {kind === "text-redactor" && (
        <div className="flex flex-wrap gap-4 p-3 rounded-xs bg-bg-warm border-2 border-border-strong text-[13px] font-medium">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={redactEmails} onChange={(e) => setRedactEmails(e.target.checked)} />
            <span>Emails</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={redactPhones} onChange={(e) => setRedactPhones(e.target.checked)} />
            <span>Phone Numbers</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={redactCards} onChange={(e) => setRedactCards(e.target.checked)} />
            <span>Card Numbers</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={redactUrls} onChange={(e) => setRedactUrls(e.target.checked)} />
            <span>URLs</span>
          </label>
        </div>
      )}

      {/* Side-by-side Input & Output */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="font-mono text-[11px] font-bold uppercase text-text-secondary">
              Input
            </label>
            <button
              type="button"
              onClick={() => setInput("")}
              className="font-mono text-[11px] font-bold uppercase text-accent hover:underline cursor-pointer"
            >
              Clear
            </button>
          </div>
          <textarea
            rows={8}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste or type input text..."
            className="input !min-h-[210px] font-mono text-[13px]"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">
              Output
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="btn-primary !min-h-7 px-3 py-0.5 text-[11.5px]"
            >
              {copied ? "Copied ✓" : "Copy Output"}
            </button>
          </div>
          <textarea
            rows={8}
            readOnly
            value={output}
            aria-label="Output text"
            className="input !min-h-[210px] font-mono text-[13px] bg-bg-warm"
          />
        </div>
      </div>
    </div>
  );
}
