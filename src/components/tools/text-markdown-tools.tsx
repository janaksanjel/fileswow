"use client";

import { useMemo, useState } from "react";
import type { ToolUIProps } from "../tool-registry";

export type TextMarkdownKind =
  | "markdown-editor"
  | "markdown-preview"
  | "markdown-to-html"
  | "html-to-markdown"
  | "markdown-toc"
  | "markdown-link-extractor"
  | "markdown-formatter"
  | "text-diff"
  | "markdown-diff";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inlineMarkdown(text: string): string {
  let s = escapeHtml(text);
  s = s.replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 bg-bg-elevated border border-border-strong font-mono text-[0.9em]">$1</code>');
  s = s.replace(/!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g, '<img src="$2" alt="$1" class="max-w-full my-2 border-2 border-border-strong" />');
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|#[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-accent underline font-semibold">$1</a>');
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  s = s.replace(/~~([^~]+)~~/g, "<del>$1</del>");
  return s;
}

function markdownToSafeHtml(md: string): string {
  const lines = md.split(/\r?\n/);
  const out: string[] = [];
  let inCode = false;
  let inList = false;

  for (const raw of lines) {
    if (raw.trim().startsWith("```")) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      if (!inCode) {
        out.push('<pre class="p-3 my-3 bg-bg-warm border-2 border-border-strong font-mono text-[12.5px] overflow-x-auto"><code>');
        inCode = true;
      } else {
        out.push("</code></pre>");
        inCode = false;
      }
      continue;
    }

    if (inCode) {
      out.push(escapeHtml(raw) + "\n");
      continue;
    }

    const trimmed = raw.trim();
    if (!trimmed) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      continue;
    }

    const hMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (hMatch) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      const lvl = hMatch[1].length;
      const cls =
        lvl === 1
          ? "text-2xl font-bold mt-4 mb-2"
          : lvl === 2
            ? "text-xl font-bold mt-3.5 mb-2"
            : "text-lg font-bold mt-3 mb-1.5";
      out.push(`<h${lvl} class="${cls}">${inlineMarkdown(hMatch[2])}</h${lvl}>`);
      continue;
    }

    if (/^[-*_]{3,}$/.test(trimmed)) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push('<hr class="my-4 border-t-2 border-border-strong" />');
      continue;
    }

    if (trimmed.startsWith("> ")) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push(`<blockquote class="pl-3 border-l-4 border-accent italic my-2 text-text-secondary">${inlineMarkdown(trimmed.slice(2))}</blockquote>`);
      continue;
    }

    const liMatch = trimmed.match(/^[-*+]\s+(.+)$/);
    if (liMatch) {
      if (!inList) {
        out.push('<ul class="list-disc pl-6 my-2 space-y-1">');
        inList = true;
      }
      out.push(`<li>${inlineMarkdown(liMatch[1])}</li>`);
      continue;
    }

    if (inList) {
      out.push("</ul>");
      inList = false;
    }
    out.push(`<p class="my-2 leading-relaxed">${inlineMarkdown(trimmed)}</p>`);
  }

  if (inList) out.push("</ul>");
  if (inCode) out.push("</code></pre>");
  return out.join("\n");
}

function htmlToMd(html: string): string {
  if (typeof window === "undefined") return html;
  const doc = new DOMParser().parseFromString(html, "text/html");
  function walk(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const inner = Array.from(el.childNodes).map(walk).join("");
    if (tag === "h1") return `# ${inner.trim()}\n\n`;
    if (tag === "h2") return `## ${inner.trim()}\n\n`;
    if (tag === "h3") return `### ${inner.trim()}\n\n`;
    if (tag === "h4") return `#### ${inner.trim()}\n\n`;
    if (tag === "p") return `${inner.trim()}\n\n`;
    if (tag === "strong" || tag === "b") return `**${inner}**`;
    if (tag === "em" || tag === "i") return `*${inner}*`;
    if (tag === "code") return el.parentElement?.tagName.toLowerCase() === "pre" ? inner : `\`${inner}\``;
    if (tag === "pre") return `\`\`\`\n${inner.trim()}\n\`\`\`\n\n`;
    if (tag === "a") return `[${inner}](${el.getAttribute("href") ?? ""})`;
    if (tag === "img") return `![${el.getAttribute("alt") ?? ""}](${el.getAttribute("src") ?? ""})`;
    if (tag === "li") return `- ${inner.trim()}\n`;
    if (tag === "ul" || tag === "ol") return `${inner}\n`;
    if (tag === "blockquote") return `> ${inner.trim()}\n\n`;
    if (tag === "hr") return `---\n\n`;
    if (tag === "br") return `\n`;
    return inner;
  }
  return walk(doc.body).replace(/\n{3,}/g, "\n\n").trim();
}

function computeLineDiff(aText: string, bText: string) {
  const a = aText.split(/\r?\n/);
  const b = bText.split(/\r?\n/);
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const rows: Array<{ type: "same" | "add" | "del"; line: string }> = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      rows.push({ type: "same", line: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rows.push({ type: "del", line: a[i] });
      i++;
    } else {
      rows.push({ type: "add", line: b[j] });
      j++;
    }
  }
  while (i < m) rows.push({ type: "del", line: a[i++] });
  while (j < n) rows.push({ type: "add", line: b[j++] });
  return rows;
}

const SAMPLE_MD = `# FilesWow Markdown
Fast **client-side** document tools in your browser.

## Key Features
- Zero server uploads
- Instant live preview
- [Visit FilesWow](https://fileswow.com)

### Quick Note
> Privacy comes first.`;

export function TextMarkdownTool({
  kind,
}: ToolUIProps & { kind: TextMarkdownKind }) {
  const [md, setMd] = useState(() =>
    kind === "html-to-markdown"
      ? "<h1>FilesWow</h1><p>Fast <strong>browser-based</strong> tools.</p><ul><li>Private</li><li>Free</li></ul>"
      : SAMPLE_MD
  );
  const [rightText, setRightText] = useState(
    "# FilesWow Markdown\nFast **client-side** document & business tools in your browser.\n\n## Key Features\n- Zero server uploads\n- 100% Free\n- [Visit FilesWow](https://fileswow.com)"
  );
  const [previewOnlyEdit, setPreviewOnlyEdit] = useState(false);
  const [copied, setCopied] = useState(false);

  const safeHtml = useMemo(() => markdownToSafeHtml(md), [md]);

  const textOutput = useMemo(() => {
    if (kind === "markdown-to-html") return safeHtml;
    if (kind === "html-to-markdown") return htmlToMd(md);
    if (kind === "markdown-toc") {
      return md
        .split(/\r?\n/)
        .map((l) => l.trim().match(/^(#{1,6})\s+(.+)$/))
        .filter((m): m is RegExpMatchArray => Boolean(m))
        .map((m) => {
          const indent = "  ".repeat(m[1].length - 1);
          const title = m[2].trim();
          const anchor = title
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, "")
            .trim()
            .replace(/\s+/g, "-");
          return `${indent}- [${title}](#${anchor})`;
        })
        .join("\n");
    }
    if (kind === "markdown-link-extractor") {
      const matches = [...md.matchAll(/(!?\[[^\]]*\]\([^)]+\))/g)].map((m) => m[1]);
      return Array.from(new Set(matches)).join("\n");
    }
    if (kind === "markdown-formatter") {
      return md
        .split(/\r?\n/)
        .map((l) =>
          l
            .replace(/\s+$/, "")
            .replace(/^(#{1,6})([^#\s])/, "$1 $2")
            .replace(/^(\s*)[*+]\s+/, "$1- ")
        )
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    }
    return "";
  }, [kind, md, safeHtml]);

  const diffRows = useMemo(() => {
    if (kind !== "text-diff" && kind !== "markdown-diff") return [];
    return computeLineDiff(md, rightText);
  }, [kind, md, rightText]);

  const handleCopy = async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard errors
    }
  };

  if (kind === "text-diff" || kind === "markdown-diff") {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
              Original
            </label>
            <textarea
              rows={7}
              value={md}
              onChange={(e) => setMd(e.target.value)}
              className="input !min-h-[180px] font-mono text-[13px]"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
              Modified
            </label>
            <textarea
              rows={7}
              value={rightText}
              onChange={(e) => setRightText(e.target.value)}
              className="input !min-h-[180px] font-mono text-[13px]"
            />
          </div>
        </div>

        <div className="rounded-xs border-2 border-border-strong bg-bg-surface overflow-hidden">
          <div className="px-4 py-2 bg-bg-warm border-b-2 border-border-strong font-mono text-[11px] font-bold uppercase text-text-primary">
            Line Diff ({diffRows.filter((r) => r.type === "add").length} added ·{" "}
            {diffRows.filter((r) => r.type === "del").length} removed)
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-border-strong/30 font-mono text-[12.5px]">
            {diffRows.map((row, idx) => (
              <div
                key={idx}
                className={`px-3.5 py-1.5 whitespace-pre-wrap break-words ${
                  row.type === "add"
                    ? "bg-success/15 text-text-primary"
                    : row.type === "del"
                      ? "bg-accent/15 text-text-primary"
                      : "text-text-secondary"
                }`}
              >
                <span className="inline-block w-5 font-bold select-none">
                  {row.type === "add" ? "+" : row.type === "del" ? "-" : " "}
                </span>
                {row.line || " "}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === "markdown-preview") {
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setPreviewOnlyEdit((v) => !v)}
            className="btn-secondary !min-h-8 px-3.5 py-1 text-[12px]"
          >
            {previewOnlyEdit ? "Show Full Preview" : "Edit Markdown"}
          </button>
        </div>
        {previewOnlyEdit ? (
          <textarea
            rows={12}
            value={md}
            onChange={(e) => setMd(e.target.value)}
            className="input !min-h-[280px] font-mono text-[13px]"
          />
        ) : (
          <div
            className="p-6 rounded-xs border-2 border-border-strong bg-bg-surface text-text-primary"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        )}
      </div>
    );
  }

  if (kind === "markdown-editor") {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">
              Markdown
            </span>
            <button
              type="button"
              onClick={() => handleCopy(md)}
              className="btn-secondary !min-h-7 px-3 py-0.5 text-[11.5px]"
            >
              {copied ? "Copied ✓" : "Copy MD"}
            </button>
          </div>
          <textarea
            rows={12}
            value={md}
            onChange={(e) => setMd(e.target.value)}
            className="input !min-h-[300px] font-mono text-[13px]"
          />
        </div>
        <div>
          <span className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
            Sanitized Live Preview
          </span>
          <div
            className="p-4 rounded-xs border-2 border-border-strong bg-bg-warm min-h-[300px] max-h-[420px] overflow-y-auto text-text-primary"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div>
        <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
          Input
        </label>
        <textarea
          rows={10}
          value={md}
          onChange={(e) => setMd(e.target.value)}
          className="input !min-h-[240px] font-mono text-[13px]"
        />
      </div>
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">
            Output
          </span>
          <button
            type="button"
            onClick={() => handleCopy(textOutput)}
            className="btn-primary !min-h-7 px-3 py-0.5 text-[11.5px]"
          >
            {copied ? "Copied ✓" : "Copy Output"}
          </button>
        </div>
        <textarea
          rows={10}
          readOnly
          value={textOutput}
          aria-label="Output"
          className="input !min-h-[240px] font-mono text-[13px] bg-bg-warm"
        />
      </div>
    </div>
  );
}
