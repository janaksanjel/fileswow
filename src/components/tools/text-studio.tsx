"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";
import { useToolStep } from "@/components/tool-step-context";
import { useTheme } from "@/lib/theme-provider";
import { getRomanNepaliCandidates } from "@/components/tools/unicode-to-preeti";

type RibbonTab = "home" | "insert" | "layout" | "review" | "tools" | "view";
type SidePane = "none" | "find" | "tools" | "inspect" | "diff" | "outline";
type PageSize = "a4" | "letter";
type MarginPreset = "normal" | "narrow" | "wide";
type Orientation = "portrait" | "landscape";
type PageBorder = "none" | "thin" | "double";
type PageNumStyle = "arabic" | "roman-lower" | "roman-upper" | "alpha-lower" | "alpha-upper" | "page-of";
type PageNumPos = "bottom-center" | "bottom-right" | "bottom-left" | "top-center" | "top-right";

function toRoman(num: number): string {
  const map: [number, string][] = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
    [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
    [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  let n = Math.max(1, Math.floor(num));
  let res = "";
  for (const [val, sym] of map) {
    while (n >= val) {
      res += sym;
      n -= val;
    }
  }
  return res;
}

function toAlpha(num: number): string {
  let n = Math.max(1, Math.floor(num));
  let res = "";
  while (n > 0) {
    n -= 1;
    res = String.fromCharCode(65 + (n % 26)) + res;
    n = Math.floor(n / 26);
  }
  return res;
}

function formatPageNumber(
  pageIndex: number,
  totalPages: number,
  style: PageNumStyle,
  startAt: number,
  prefix: string,
  firstPageRoman: boolean
): string {
  const num = startAt + pageIndex - 1;
  if (firstPageRoman && pageIndex === 1) {
    return `${prefix}${toRoman(num).toLowerCase()}`;
  }
  const effectiveNum = firstPageRoman && pageIndex > 1 ? startAt + pageIndex - 2 : num;
  let core = String(effectiveNum);
  if (style === "roman-lower") core = toRoman(effectiveNum).toLowerCase();
  else if (style === "roman-upper") core = toRoman(effectiveNum);
  else if (style === "alpha-lower") core = toAlpha(effectiveNum).toLowerCase();
  else if (style === "alpha-upper") core = toAlpha(effectiveNum);
  else if (style === "page-of") core = `Page ${effectiveNum} of ${totalPages}`;
  return `${prefix}${core}`;
}
type ViewMode = "print" | "web";
type ExportFmt = "docx" | "pdf" | "html" | "md" | "txt";

const WORD_TEMPLATES: { id: string; label: string; title: string; html: string }[] = [
  {
    id: "blank",
    label: "Blank Document",
    title: "Document1",
    html: "<p><br></p>",
  },
  {
    id: "letter",
    label: "Official Letter",
    title: "Official_Letter",
    html: `<p style="text-align:right;"><strong>Date:</strong> ${new Date().toLocaleDateString()}</p><p><strong>To,</strong><br>The Manager / Concerned Authority<br>Organization Name<br>Address</p><p><strong>Subject:</strong> <u>Application / Official Request</u></p><p>Dear Sir/Madam,</p><p>I am writing to formally submit this letter regarding the matter mentioned above. Please find the necessary details below for your kind consideration.</p><p>Thank you for your time and support.</p><p>Sincerely,<br><strong>Your Name</strong><br>Contact / Phone</p>`,
  },
  {
    id: "resume",
    label: "Resume / CV",
    title: "Resume_CV",
    html: `<h1>YOUR FULL NAME</h1><p>Email: you@example.com · Phone: +977-9800000000 · Location: Kathmandu, Nepal</p><hr><h2>Professional Summary</h2><p>Results-driven professional with experience in project delivery, communication, and modern digital tools.</p><h2>Experience</h2><p><strong>Job Title — Company Name</strong> (2023 – Present)</p><ul><li>Led key initiatives and improved team efficiency by 25%.</li><li>Collaborated across departments to deliver projects on schedule.</li></ul><h2>Education</h2><p><strong>Bachelor's Degree</strong> — University Name</p><h2>Skills</h2><p>Microsoft Word, Project Management, Data Analysis, Communication</p>`,
  },
  {
    id: "minutes",
    label: "Meeting Minutes",
    title: "Meeting_Minutes",
    html: `<h1>Meeting Minutes</h1><p><strong>Date:</strong> ${new Date().toLocaleDateString()} &nbsp;|&nbsp; <strong>Location:</strong> Conference Room / Online</p><h2>Attendees</h2><ul><li>Member 1 (Chair)</li><li>Member 2 (Secretary)</li></ul><h2>Agenda &amp; Decisions</h2><table style="width:100%;border-collapse:collapse;table-fixed;"><tbody><tr><th style="border:1px solid #94a3b8;padding:6px 10px;background:#f1f5f9;">Topic</th><th style="border:1px solid #94a3b8;padding:6px 10px;background:#f1f5f9;">Decision / Action</th><th style="border:1px solid #94a3b8;padding:6px 10px;background:#f1f5f9;">Owner</th></tr><tr><td style="border:1px solid #cbd5e1;padding:6px 10px;">Project Timeline</td><td style="border:1px solid #cbd5e1;padding:6px 10px;">Approved Phase 1 launch</td><td style="border:1px solid #cbd5e1;padding:6px 10px;">Team Lead</td></tr></tbody></table>`,
  },
];

const STORAGE_KEY = "fileswow-text-studio-word-v2";

const FONT_FAMILIES = [
  "Calibri, Arial, sans-serif",
  "Arial, Helvetica, sans-serif",
  "Times New Roman, serif",
  "Georgia, serif",
  "Verdana, sans-serif",
  "Tahoma, sans-serif",
  "Courier New, monospace",
];

const FONT_LABELS: Record<string, string> = {
  "Calibri, Arial, sans-serif": "Calibri",
  "Arial, Helvetica, sans-serif": "Arial",
  "Times New Roman, serif": "Times New Roman",
  "Georgia, serif": "Georgia",
  "Verdana, sans-serif": "Verdana",
  "Tahoma, sans-serif": "Tahoma",
  "Courier New, monospace": "Courier New",
};

const FONT_SIZES = ["10", "11", "12", "14", "16", "18", "20", "24", "28", "36", "48", "72"];

const SYMBOLS = ["©", "®", "™", "§", "¶", "•", "—", "–", "→", "←", "✓", "✗", "★", "°", "±", "≠", "≤", "≥", "∞", "€", "£", "¥", "₹", "₨"];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function splitWords(str: string): string[] {
  return str
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[^a-zA-Z0-9\u0900-\u097F]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function toTitleCase(line: string): string {
  return line.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

function toSentenceCase(text: string): string {
  return text
    .toLowerCase()
    .replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g, (m) => m.toUpperCase());
}

function pxSizeToExecLevel(px: number): string {
  if (px <= 10) return "1";
  if (px <= 12) return "2";
  if (px <= 15) return "3";
  if (px <= 18) return "4";
  if (px <= 24) return "5";
  if (px <= 36) return "6";
  return "7";
}

function sanitizePastedHtml(rawHtml: string): string {
  if (typeof DOMParser === "undefined") return rawHtml;
  const doc = new DOMParser().parseFromString(rawHtml, "text/html");

  // Inline simple CSS rules from pasted <style> blocks before removing them
  const classRules = new Map<string, string>();
  doc.querySelectorAll("style").forEach((styleEl) => {
    const css = styleEl.textContent || "";
    const ruleRe = /([.#]?[a-zA-Z0-9_-]+)\s*\{([^}]+)\}/g;
    let m: RegExpExecArray | null;
    while ((m = ruleRe.exec(css)) !== null) {
      const sel = m[1].trim();
      const decl = m[2].trim();
      if (sel.startsWith(".")) {
        classRules.set(sel.slice(1), `${classRules.get(sel.slice(1)) || ""};${decl}`);
      }
    }
  });

  doc.querySelectorAll("script, style, meta, link, iframe, object, embed").forEach((el) => el.remove());
  doc.body.querySelectorAll<HTMLElement>("*").forEach((el) => {
    if (el.classList.length > 0) {
      let extra = "";
      el.classList.forEach((cls) => {
        const decl = classRules.get(cls);
        if (decl) extra += `;${decl}`;
      });
      if (extra) {
        el.setAttribute("style", `${extra};${el.getAttribute("style") || ""}`);
      }
    }
    const st = el.style;
    if (st) {
      if (st.position === "fixed" || st.position === "absolute") {
        st.position = "static";
      }
      st.removeProperty("top");
      st.removeProperty("left");
      st.removeProperty("right");
      st.removeProperty("bottom");
      st.removeProperty("z-index");
      if (st.marginTop.startsWith("-")) st.marginTop = "0";
      if (st.marginLeft.startsWith("-")) st.marginLeft = "0";
      if (st.marginRight.startsWith("-")) st.marginRight = "0";
      if (st.marginBottom.startsWith("-")) st.marginBottom = "0";
      if (el.tagName === "IMG") {
        st.maxWidth = "100%";
        st.height = "auto";
      }
      if (el.tagName === "TABLE") {
        el.removeAttribute("width");
        st.maxWidth = "100%";
        st.borderCollapse = "collapse";
      }
      if (el.tagName === "TD" || el.tagName === "TH" || el.tagName === "COL") {
        el.removeAttribute("width");
        st.removeProperty("min-width");
        st.overflowWrap = "anywhere";
        st.wordBreak = "break-word";
      }
    }
  });
  return doc.body.innerHTML || "<p><br></p>";
}

export default function TextStudioTool({ onError }: ToolUIProps) {
  const stepCtx = useToolStep();
  useEffect(() => {
    stepCtx?.setHasStepFlow(true);
    return () => stepCtx?.setHasStepFlow(false);
  }, [stepCtx]);

  const editorRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const paperRef = useRef<HTMLDivElement | null>(null);
  const deskRef = useRef<HTMLDivElement | null>(null);

  const [hydrated, setHydrated] = useState(false);
  const [visualPages, setVisualPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [fileName, setFileName] = useState("Document1");
  const [plainText, setPlainText] = useState("");
  const [htmlContent, setHtmlContent] = useState("<p><br></p>");
  const [history, setHistory] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);

  // Word Ribbon & Layout State
  const [ribbonTab, setRibbonTab] = useState<RibbonTab>("home");
  const [sidePane, setSidePane] = useState<SidePane>("none");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("print");
  const [pageSize, setPageSize] = useState<PageSize>("a4");
  const [orientation, setOrientation] = useState<Orientation>("portrait");
  const [margins, setMargins] = useState<MarginPreset>("normal");
  const [lineHeight, setLineHeight] = useState("1.5");
  const [zoom, setZoom] = useState(100);
  const [showRuler, setShowRuler] = useState(true);
  const [spellCheck, setSpellCheck] = useState(true);
  const { theme } = useTheme();
  const [pageBg, setPageBg] = useState<"#ffffff" | "#fdfbf7" | "#1e293b">("#ffffff");
  const [pageBgOverride, setPageBgOverride] = useState(false);

  useEffect(() => {
    if (pageBgOverride) return;
    setPageBg(theme === "dark" ? "#1e293b" : "#ffffff");
  }, [theme, pageBgOverride]);
  const [watermark, setWatermark] = useState("");
  const [pageBorder, setPageBorder] = useState<PageBorder>("none");
  const [showHeader, setShowHeader] = useState(false);
  const [showFooter, setShowFooter] = useState(false);
  const [headerText, setHeaderText] = useState("Document Header");
  const [footerText, setFooterText] = useState("Page 1 · Confidential");
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [pageNumEnabled, setPageNumEnabled] = useState(false);
  const [pageNumPanelOpen, setPageNumPanelOpen] = useState(false);
  const [pageNumStyle, setPageNumStyle] = useState<PageNumStyle>("arabic");
  const [pageNumPos, setPageNumPos] = useState<PageNumPos>("bottom-center");
  const [pageNumStart, setPageNumStart] = useState(1);
  const [pageNumPrefix, setPageNumPrefix] = useState("");
  const [pageNumFirstRoman, setPageNumFirstRoman] = useState(false);
  const [pageNumSkipFirst, setPageNumSkipFirst] = useState(false);
  const [painterStyle, setPainterStyle] = useState<{
    fontFamily: string;
    fontSize: string;
    color: string;
    bold: boolean;
    italic: boolean;
    underline: boolean;
  } | null>(null);

  // Active formatting state
  const [fontFamily, setFontFamily] = useState(FONT_FAMILIES[0]);
  const [fontSize, setFontSize] = useState("14");
  const [textColor, setTextColor] = useState("#111827");
  const [highlightColor, setHighlightColor] = useState("#fef08a");

  // Table picker & Export modal
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportFmt, setExportFmt] = useState<ExportFmt>("docx");
  const [exporting, setExporting] = useState(false);
  const [copied, setCopied] = useState(false);

  // Speech
  const [speaking, setSpeaking] = useState(false);
  const [dictating, setDictating] = useState(false);

  // Typing Language (English default, Nepali, Hindi) & Suggestions
  const [typingLang, setTypingLang] = useState<"en" | "ne" | "hi">("en");
  const [nepaliSug, setNepaliSug] = useState<{ word: string; candidates: string[] } | null>(null);
  const [nepaliIdx, setNepaliIdx] = useState(0);

  // Find & Replace
  const [findQuery, setFindQuery] = useState("");
  const [replaceQuery, setReplaceQuery] = useState("");
  const [useRegex, setUseRegex] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(false);

  // Advanced Tools / Diff
  const [compareText, setCompareText] = useState("");
  const [customRedact, setCustomRedact] = useState("");
  const [linePrefix, setLinePrefix] = useState("");
  const [lineSuffix, setLineSuffix] = useState("");

  const syncFromEditor = useCallback((pushHistory = true) => {
    const el = editorRef.current;
    if (!el) return;
    const nextHtml = el.innerHTML;
    const nextText = el.innerText || "";
    if (pushHistory && nextHtml !== htmlContent) {
      setHistory((h) => [...h.slice(-29), htmlContent]);
      setRedoStack([]);
    }
    setHtmlContent(nextHtml);
    setPlainText(nextText);
  }, [htmlContent]);

  // Restore saved document
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          html?: string;
          fileName?: string;
          pageSize?: PageSize;
          margins?: MarginPreset;
          orientation?: Orientation;
        };
        if (parsed.fileName) setFileName(parsed.fileName);
        if (parsed.pageSize) setPageSize(parsed.pageSize);
        if (parsed.margins) setMargins(parsed.margins);
        if (parsed.orientation) setOrientation(parsed.orientation);
        if (typeof parsed.html === "string" && editorRef.current) {
          const clean = sanitizePastedHtml(parsed.html);
          editorRef.current.innerHTML = clean;
          setHtmlContent(clean);
          setPlainText(editorRef.current.innerText || "");
        }
      }
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  // Auto-save
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ html: htmlContent, fileName, pageSize, margins, orientation })
      );
    } catch {
      // ignore quota
    }
  }, [htmlContent, fileName, pageSize, margins, orientation, hydrated]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      recognitionRef.current?.stop();
    };
  }, []);

  // Fullscreen Escape & body scroll lock
  useEffect(() => {
    if (!isFullscreen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isFullscreen]);

  const exec = (cmd: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    syncFromEditor(true);
  };

  const applyHtmlContent = (nextHtml: string) => {
    const el = editorRef.current;
    if (!el) return;
    setHistory((h) => [...h.slice(-29), el.innerHTML]);
    setRedoStack([]);
    el.innerHTML = nextHtml;
    setHtmlContent(nextHtml);
    setPlainText(el.innerText || "");
  };

  const applyPlainTransform = (nextText: string) => {
    const escaped = nextText
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .split(/\r?\n/)
      .map((l) => `<p>${l || "<br>"}</p>`)
      .join("");
    applyHtmlContent(escaped || "<p><br></p>");
  };

  const handleUndo = () => {
    if (history.length === 0 || !editorRef.current) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setRedoStack((r) => [...r, editorRef.current!.innerHTML]);
    editorRef.current.innerHTML = prev;
    setHtmlContent(prev);
    setPlainText(editorRef.current.innerText || "");
  };

  const handleRedo = () => {
    if (redoStack.length === 0 || !editorRef.current) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setHistory((h) => [...h, editorRef.current!.innerHTML]);
    editorRef.current.innerHTML = next;
    setHtmlContent(next);
    setPlainText(editorRef.current.innerText || "");
  };

  const handleFontSizeChange = (pxStr: string) => {
    setFontSize(pxStr);
    const level = pxSizeToExecLevel(Number(pxStr));
    exec("fontSize", level);
    if (editorRef.current) {
      const fonts = editorRef.current.querySelectorAll(`font[size="${level}"]`);
      fonts.forEach((f) => {
        const span = document.createElement("span");
        span.style.fontSize = `${pxStr}px`;
        span.innerHTML = f.innerHTML;
        f.replaceWith(span);
      });
      syncFromEditor(false);
    }
  };

  const insertHtmlAtCursor = (html: string) => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editor.contains(sel.anchorNode)) {
      const range = sel.getRangeAt(0);
      range.deleteContents();
      const frag = range.createContextualFragment(html);
      const lastNode = frag.lastChild;
      range.insertNode(frag);
      if (lastNode) {
        range.setStartAfter(lastNode);
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    } else {
      document.execCommand("insertHTML", false, html);
    }
    syncFromEditor(true);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const html = e.clipboardData.getData("text/html");
    if (html) {
      e.preventDefault();
      insertHtmlAtCursor(sanitizePastedHtml(html));
    }
  };

  const updateNepaliSuggestion = useCallback(() => {
    if (typingLang === "en" || !editorRef.current) {
      setNepaliSug(null);
      return;
    }
    const sel = window.getSelection();
    if (!sel || !sel.isCollapsed || sel.rangeCount === 0) {
      setNepaliSug(null);
      return;
    }
    const range = sel.getRangeAt(0);
    if (!editorRef.current.contains(range.startContainer) || range.startContainer.nodeType !== Node.TEXT_NODE) {
      setNepaliSug(null);
      return;
    }
    const before = (range.startContainer.textContent || "").slice(0, range.startOffset);
    const m = before.match(/([a-zA-Z]+)$/);
    if (!m) {
      setNepaliSug(null);
      return;
    }
    const word = m[1];
    const fallback = getRomanNepaliCandidates(word);
    if (fallback.length === 0) {
      setNepaliSug(null);
      return;
    }
    setNepaliSug({ word, candidates: fallback });
    setNepaliIdx(0);
    if (typingLang === "hi") {
      void fetch(
        `https://inputtools.google.com/request?text=${encodeURIComponent(word)}&itc=hi-t-i0-und&num=5&cp=0&cs=1&ie=utf-8&oe=utf-8`
      )
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data) && data[0] === "SUCCESS" && Array.isArray(data[1]?.[0]?.[1])) {
            const hiList = (data[1][0][1] as string[]).slice(0, 5);
            if (hiList.length > 0) setNepaliSug({ word, candidates: hiList });
          }
        })
        .catch(() => {
          // keep Devanagari fallback
        });
    }
  }, [typingLang]);

  const commitNepaliCandidate = useCallback(
    (cand: string, addSpace = true) => {
      if (!nepaliSug || !editorRef.current) return;
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      const range = sel.getRangeAt(0);
      if (range.startContainer.nodeType !== Node.TEXT_NODE) return;
      const textNode = range.startContainer as Text;
      const endOff = range.startOffset;
      const startOff = Math.max(0, endOff - nepaliSug.word.length);
      const insertText = `${cand}${addSpace ? " " : ""}`;
      const r = document.createRange();
      r.setStart(textNode, startOff);
      r.setEnd(textNode, endOff);
      r.deleteContents();
      const newNode = document.createTextNode(insertText);
      r.insertNode(newNode);
      const nextRange = document.createRange();
      nextRange.setStart(newNode, insertText.length);
      nextRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(nextRange);
      setNepaliSug(null);
      setNepaliIdx(0);
      syncFromEditor(true);
    },
    [nepaliSug, syncFromEditor]
  );

  const handlePainterClick = () => {
    if (painterStyle) {
      setPainterStyle(null);
      return;
    }
    const sel = window.getSelection();
    const node = sel?.anchorNode?.parentElement;
    if (!node) return;
    const cs = window.getComputedStyle(node);
    setPainterStyle({
      fontFamily: cs.fontFamily,
      fontSize: cs.fontSize,
      color: cs.color,
      bold: Number(cs.fontWeight) >= 600 || cs.fontWeight === "bold",
      italic: cs.fontStyle === "italic",
      underline: cs.textDecorationLine.includes("underline"),
    });
  };

  const applyPainterToSelection = () => {
    if (!painterStyle) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      setPainterStyle(null);
      return;
    }
    const text = sel.toString();
    const span = `<span style="font-family:${painterStyle.fontFamily};font-size:${painterStyle.fontSize};color:${painterStyle.color};font-weight:${painterStyle.bold ? "700" : "400"};font-style:${painterStyle.italic ? "italic" : "normal"};text-decoration:${painterStyle.underline ? "underline" : "none"};">${text.replace(/</g, "&lt;")}</span>`;
    insertHtmlAtCursor(span);
    setPainterStyle(null);
  };

  const transformSelectionCase = (mode: "upper" | "lower" | "title" | "sentence") => {
    const sel = window.getSelection();
    const selected = sel?.toString() || "";
    const target = selected || plainText;
    const out =
      mode === "upper"
        ? target.toUpperCase()
        : mode === "lower"
        ? target.toLowerCase()
        : mode === "title"
        ? target.split(/\r?\n/).map(toTitleCase).join("\n")
        : toSentenceCase(target);
    if (selected && sel && !sel.isCollapsed) {
      insertHtmlAtCursor(out.replace(/</g, "&lt;").replace(/\n/g, "<br>"));
    } else {
      applyPlainTransform(out);
    }
  };

  const modifyActiveTable = (action: "addRow" | "addCol" | "delRow" | "delCol") => {
    const sel = window.getSelection();
    const cell = sel?.anchorNode?.parentElement?.closest("td,th") as HTMLTableCellElement | null;
    const row = cell?.closest("tr") as HTMLTableRowElement | null;
    const table = row?.closest("table") as HTMLTableElement | null;
    if (!cell || !row || !table) {
      onError?.("Click inside a table cell first to modify rows or columns.");
      return;
    }
    const colIdx = cell.cellIndex;
    if (action === "addRow") {
      const newRow = table.insertRow(row.rowIndex + 1);
      for (let i = 0; i < row.cells.length; i++) {
        const td = newRow.insertCell(i);
        td.style.cssText = "border:1px solid #cbd5e1;padding:6px 10px;";
        td.textContent = "Cell";
      }
    } else if (action === "delRow") {
      if (table.rows.length > 1) table.deleteRow(row.rowIndex);
    } else if (action === "addCol") {
      Array.from(table.rows).forEach((r, idx) => {
        const c = r.insertCell(colIdx + 1);
        c.style.cssText =
          idx === 0
            ? "border:1px solid #94a3b8;padding:6px 10px;background:#f1f5f9;font-weight:700;"
            : "border:1px solid #cbd5e1;padding:6px 10px;";
        c.textContent = idx === 0 ? "Header" : "Cell";
      });
    } else if (action === "delCol") {
      if (row.cells.length > 1) {
        Array.from(table.rows).forEach((r) => {
          if (r.cells[colIdx]) r.deleteCell(colIdx);
        });
      }
    }
    syncFromEditor(true);
  };

  const headings = useMemo(() => {
    if (typeof DOMParser === "undefined") return [];
    const doc = new DOMParser().parseFromString(htmlContent, "text/html");
    return Array.from(doc.body.querySelectorAll("h1, h2, h3")).map((el, idx) => ({
      idx,
      tag: el.tagName,
      text: (el.textContent || "").trim() || "(Empty heading)",
    }));
  }, [htmlContent]);

  const insertTable = () => {
    const r = Math.max(1, Math.min(12, tableRows));
    const c = Math.max(1, Math.min(10, tableCols));
    let rowsHtml = "";
    for (let i = 0; i < r; i++) {
      let cells = "";
      for (let j = 0; j < c; j++) {
        cells +=
          i === 0
            ? `<th style="border:1px solid #94a3b8;padding:6px 10px;background:#f1f5f9;font-weight:700;text-align:left;">Header ${j + 1}</th>`
            : `<td style="border:1px solid #cbd5e1;padding:6px 10px;">Cell</td>`;
      }
      rowsHtml += `<tr>${cells}</tr>`;
    }
    insertHtmlAtCursor(
      `<table style="width:100%;border-collapse:collapse;margin:10px 0;"><tbody>${rowsHtml}</tbody></table><p><br></p>`
    );
  };

  const handleInsertImage = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        insertHtmlAtCursor(
          `<img src="${reader.result}" alt="Inserted image" style="max-width:100%;height:auto;margin:8px 0;border-radius:4px;" /><p><br></p>`
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLoadFile = async (file: File | null) => {
    if (!file) return;
    try {
      const lower = file.name.toLowerCase();
      setFileName(file.name.replace(/\.[^.]+$/, "") || "Document1");

      if (lower.endsWith(".docx")) {
        const mammoth = await import("mammoth");
        const buf = await file.arrayBuffer();
        const res = await mammoth.convertToHtml({ arrayBuffer: buf });
        const clean = sanitizePastedHtml(res.value || "<p><br></p>");
        applyHtmlContent(clean);
        setCompareText(editorRef.current?.innerText || "");
        return;
      }

      if (lower.endsWith(".pdf")) {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const buf = await file.arrayBuffer();
        const pdf = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
        const pageChunks: string[] = [];
        for (let p = 1; p <= pdf.numPages; p++) {
          const page = await pdf.getPage(p);
          const tc = await page.getTextContent();
          const line = tc.items
            .map((item) => ("str" in item ? item.str : ""))
            .join(" ")
            .replace(/\s{2,}/g, " ")
            .trim();
          pageChunks.push(
            `<p>${line.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</p>${
              p < pdf.numPages
                ? '<div style="border-top:2px dashed #94a3b8;margin:18px 0;text-align:center;font-size:10px;color:#64748b;page-break-after:always;">— PAGE BREAK —</div>'
                : ""
            }`
          );
        }
        applyHtmlContent(pageChunks.join("") || "<p><br></p>");
        setCompareText(editorRef.current?.innerText || "");
        return;
      }

      const content = await file.text();
      if (lower.endsWith(".html") || lower.endsWith(".htm")) {
        const doc = new DOMParser().parseFromString(content, "text/html");
        applyHtmlContent(sanitizePastedHtml(doc.body.innerHTML || "<p><br></p>"));
      } else {
        applyPlainTransform(content);
      }
      setCompareText(content);
    } catch {
      onError?.("Could not read document file. Supported: .docx, .pdf, .html, .md, .txt");
    }
  };

  const stats = useMemo(() => {
    const trimmed = plainText.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = plainText.length;
    const charsNoSpace = plainText.replace(/\s/g, "").length;
    const lines = plainText ? plainText.split(/\r?\n/).length : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
    const sentences = trimmed ? trimmed.split(/[.!?।॥]+/).filter((s) => s.trim()).length : 0;
    const readMin = Math.max(0, Math.ceil(words / 200));
    const byteLen = new Blob([plainText]).size;
    const pages = Math.max(1, Math.ceil(words / 350));
    return { words, chars, charsNoSpace, lines, paragraphs, sentences, readMin, byteLen, pages };
  }, [plainText]);

  const topKeywords = useMemo(() => {
    const words = plainText.toLowerCase().match(/[a-z0-9\u0900-\u097f]{2,}/g) || [];
    const counts = new Map<string, number>();
    for (const w of words) counts.set(w, (counts.get(w) || 0) + 1);
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [plainText]);

  const findMatchCount = useMemo(() => {
    if (!findQuery) return 0;
    try {
      const flags = caseSensitive ? "g" : "gi";
      const re = useRegex
        ? new RegExp(findQuery, flags)
        : new RegExp(findQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), flags);
      const matches = plainText.match(re);
      return matches ? matches.length : 0;
    } catch {
      return 0;
    }
  }, [plainText, findQuery, useRegex, caseSensitive]);

  const runReplaceAll = () => {
    if (!findQuery) return;
    try {
      const flags = caseSensitive ? "g" : "gi";
      const re = useRegex
        ? new RegExp(findQuery, flags)
        : new RegExp(findQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), flags);
      applyPlainTransform(plainText.replace(re, replaceQuery));
    } catch {
      onError?.("Invalid regular expression pattern.");
    }
  };

  const diffRows = useMemo(() => {
    if (!compareText) return [];
    const a = compareText.split(/\r?\n/);
    const b = plainText.split(/\r?\n/);
    const max = Math.max(a.length, b.length);
    const rows: { type: "same" | "add" | "del"; line: string }[] = [];
    for (let i = 0; i < max; i++) {
      const la = a[i];
      const lb = b[i];
      if (la === lb && la !== undefined) {
        rows.push({ type: "same", line: lb });
      } else {
        if (la !== undefined) rows.push({ type: "del", line: la });
        if (lb !== undefined) rows.push({ type: "add", line: lb });
      }
    }
    return rows;
  }, [compareText, plainText]);

  const toggleSpeak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      onError?.("Text-to-speech is not supported in this browser.");
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    if (!plainText.trim()) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(plainText);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const toggleDictate = () => {
    if (typeof window === "undefined") return;
    if (dictating) {
      recognitionRef.current?.stop();
      setDictating(false);
      return;
    }
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        continuous: boolean;
        interimResults: boolean;
        lang: string;
        onresult: ((e: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        continuous: boolean;
        interimResults: boolean;
        lang: string;
        onresult: ((e: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      onError?.("Voice dictation is not supported in this browser (try Chrome or Edge).");
      return;
    }
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = typingLang === "ne" ? "ne-NP" : typingLang === "hi" ? "hi-IN" : "en-US";
    rec.onresult = (e) => {
      let chunk = "";
      for (let i = 0; i < e.results.length; i++) {
        if (e.results[i].isFinal) chunk += `${e.results[i][0].transcript} `;
      }
      if (chunk.trim()) {
        insertHtmlAtCursor(`${chunk.trim()} `);
      }
    };
    rec.onerror = () => setDictating(false);
    rec.onend = () => setDictating(false);
    recognitionRef.current = rec;
    setDictating(true);
    rec.start();
  };

  const handleSha256 = async () => {
    try {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(plainText));
      const hex = Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      applyPlainTransform(hex);
    } catch {
      onError?.("SHA-256 hashing is unavailable.");
    }
  };

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(plainText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      onError?.("Clipboard copy failed.");
    }
  };

  const handlePrint = () => {
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) {
      window.print();
      return;
    }
    const marginCss = margins === "narrow" ? "0.4in" : margins === "wide" ? "1.2in" : "0.75in";
    const borderCss =
      pageBorder === "thin"
        ? "border:1px solid #64748b;padding:18px;"
        : pageBorder === "double"
        ? "border:4px double #475569;padding:18px;"
        : "";
    const watermarkHtml = watermark
      ? `<div style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:0;"><span style="font-size:64px;font-weight:800;letter-spacing:0.15em;text-transform:uppercase;transform:rotate(-35deg);opacity:0.09;color:#111827;">${watermark}</span></div>`
      : "";
    const headerHtml = showHeader
      ? `<div style="border-bottom:1px dashed #cbd5e1;padding-bottom:6px;margin-bottom:12px;font-size:12px;color:#64748b;">${headerText}</div>`
      : "";
    const footerHtml = showFooter
      ? `<div style="border-top:1px dashed #cbd5e1;padding-top:6px;margin-top:16px;font-size:12px;color:#64748b;text-align:center;">${footerText}</div>`
      : "";
    const pageNumHtml =
      pageNumEnabled && !pageNumSkipFirst
        ? `<div style="margin-top:10px;font-size:12px;font-family:monospace;color:#64748b;text-align:${pageNumPos.endsWith("center") ? "center" : pageNumPos.endsWith("right") ? "right" : "left"};">${formatPageNumber(1, visualPages, pageNumStyle, pageNumStart, pageNumPrefix, pageNumFirstRoman)}</div>`
        : "";
    win.document.write(
      `<!doctype html><html><head><title>${fileName}</title><style>@page{size:${pageSize} ${orientation};margin:${marginCss};}*{box-sizing:border-box;}body{font-family:${fontFamily};line-height:${lineHeight};font-size:15px;color:#111827;margin:0;${borderCss}}h1{font-size:30px;font-weight:800;margin:12px 0;}h2{font-size:24px;font-weight:700;margin:10px 0;}h3{font-size:20px;font-weight:600;margin:8px 0;}p{margin:0 0 8px 0;}ul{list-style:disc;padding-left:24px;}ol{list-style:decimal;padding-left:24px;}blockquote{border-left:4px solid #3b82f6;padding-left:12px;font-style:italic;margin:8px 0;}table{border-collapse:collapse;max-width:100%;margin:8px 0;}td,th{border:1px solid #cbd5e1;padding:6px 10px;overflow-wrap:anywhere;}img{max-width:100%;height:auto;}</style></head><body>${watermarkHtml}<div style="position:relative;z-index:1;">${headerHtml}${htmlContent}${footerHtml}${pageNumHtml}</div></body></html>`
    );
    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
      win.close();
    }, 250);
  };

  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      await runExport();
    } finally {
      setExporting(false);
    }
  };

  const runExport = async () => {
    const cleanName = fileName.trim() || "Document1";
    if (exportFmt === "pdf") {
      try {
        const [{ jsPDF }, html2canvasMod] = await Promise.all([
          import("jspdf"),
          import("html2canvas"),
        ]);
        const html2canvas = html2canvasMod.default;
        const el = paperRef.current;
        if (!el) {
          onError?.("Document canvas not ready for PDF export.");
          return;
        }
        const prevTransform = el.style.transform;
        el.style.transform = "none";
        const canvas = await html2canvas(el, {
          scale: 2.5,
          useCORS: true,
          backgroundColor: pageBg,
          logging: false,
          onclone: (clonedDoc) => {
            clonedDoc
              .querySelectorAll('style, link[rel="stylesheet"]')
              .forEach((node) => node.remove());
            clonedDoc
              .querySelectorAll('[data-pdf-skip="true"]')
              .forEach((node) => node.remove());
            const safeStyle = clonedDoc.createElement("style");
            safeStyle.textContent = `
              * { box-sizing: border-box; }
              body { margin: 0; background: ${pageBg}; color: ${pageBg === "#1e293b" ? "#f8fafc" : "#111827"}; font-family: ${fontFamily}; line-height: ${lineHeight}; }
              h1 { font-size: 30px; font-weight: 800; margin: 12px 0; }
              h2 { font-size: 24px; font-weight: 700; margin: 10px 0; }
              h3 { font-size: 20px; font-weight: 600; margin: 8px 0; }
              p { margin: 0 0 8px 0; }
              ul { list-style: disc; padding-left: 24px; margin: 6px 0; }
              ol { list-style: decimal; padding-left: 24px; margin: 6px 0; }
              blockquote { border-left: 4px solid #3b82f6; padding-left: 12px; font-style: italic; margin: 8px 0; }
              table { border-collapse: collapse; max-width: 100%; margin: 8px 0; }
              td, th { border: 1px solid #cbd5e1; padding: 6px 10px; overflow-wrap: anywhere; }
              img { max-width: 100%; height: auto; }
            `;
            clonedDoc.head.appendChild(safeStyle);
          },
        });
        el.style.transform = prevTransform;

        const doc = new jsPDF({ unit: "pt", format: pageSize, orientation, compress: true });
        const pdfW = doc.internal.pageSize.getWidth();
        const pdfH = doc.internal.pageSize.getHeight();
        const scale = pdfW / canvas.width;
        const pageSlicePx = Math.floor(pdfH / scale);
        const srcCtx = canvas.getContext("2d", { willReadFrequently: true });

        // Parse background RGB so we can detect blank rows between lines
        const bgHex = pageBg.replace("#", "");
        const bgR = parseInt(bgHex.slice(0, 2), 16) || 255;
        const bgG = parseInt(bgHex.slice(2, 4), 16) || 255;
        const bgB = parseInt(bgHex.slice(4, 6), 16) || 255;

        const findSafeCutRow = (startY: number, idealEndY: number): number => {
          if (!srcCtx || idealEndY >= canvas.height) return Math.min(idealEndY, canvas.height);
          const windowH = Math.min(140, Math.floor((idealEndY - startY) * 0.2));
          const searchTop = Math.max(startY + 40, idealEndY - windowH);
          const bandH = idealEndY - searchTop;
          if (bandH <= 4) return idealEndY;
          const img = srcCtx.getImageData(0, searchTop, canvas.width, bandH).data;
          const stride = canvas.width * 4;
          for (let row = bandH - 1; row >= 0; row--) {
            let blank = true;
            const rowOffset = row * stride;
            for (let x = 24; x < canvas.width - 24; x += 4) {
              const i = rowOffset + x * 4;
              if (
                Math.abs(img[i] - bgR) > 12 ||
                Math.abs(img[i + 1] - bgG) > 12 ||
                Math.abs(img[i + 2] - bgB) > 12
              ) {
                blank = false;
                break;
              }
            }
            if (blank) return searchTop + row;
          }
          return idealEndY;
        };

        let yOffset = 0;
        let pageIndex = 0;
        while (yOffset < canvas.height) {
          const idealEnd = Math.min(yOffset + pageSlicePx, canvas.height);
          const cutY = findSafeCutRow(yOffset, idealEnd);
          const sliceH = Math.max(1, cutY - yOffset);
          const sliceCanvas = document.createElement("canvas");
          sliceCanvas.width = canvas.width;
          sliceCanvas.height = sliceH;
          const ctx = sliceCanvas.getContext("2d");
          if (ctx) {
            ctx.fillStyle = pageBg;
            ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(
              canvas,
              0,
              yOffset,
              canvas.width,
              sliceH,
              0,
              0,
              canvas.width,
              sliceH
            );
          }
          const imgData = sliceCanvas.toDataURL("image/jpeg", 0.94);
          if (pageIndex > 0) doc.addPage();
          doc.addImage(imgData, "JPEG", 0, 0, pdfW, sliceH * scale, undefined, "FAST");
          yOffset = cutY;
          pageIndex += 1;
        }
        doc.save(`${cleanName}.pdf`);
        setExportOpen(false);
      } catch {
        onError?.("PDF export failed. Try using Print → Save as PDF.");
      }
      return;
    }
    if (exportFmt === "docx") {
      const {
        Document,
        Packer,
        Paragraph,
        TextRun,
        HeadingLevel,
        AlignmentType,
        Table,
        TableRow,
        TableCell,
        WidthType,
      } = await import("docx");

      const rgbToHex = (raw: string): string | undefined => {
        const m = raw.match(/\d+/g);
        if (!m || m.length < 3) return undefined;
        return m
          .slice(0, 3)
          .map((n) => Number(n).toString(16).padStart(2, "0"))
          .join("")
          .toUpperCase();
      };

      const collectRuns = (
        node: Node,
        fmt: {
          bold?: boolean;
          italics?: boolean;
          underline?: boolean;
          strike?: boolean;
          subScript?: boolean;
          superScript?: boolean;
          color?: string;
        } = {}
      ): InstanceType<typeof TextRun>[] => {
        if (node.nodeType === Node.TEXT_NODE) {
          const val = node.textContent || "";
          if (!val) return [];
          return [
            new TextRun({
              text: val,
              bold: fmt.bold,
              italics: fmt.italics,
              underline: fmt.underline ? {} : undefined,
              strike: fmt.strike,
              subScript: fmt.subScript,
              superScript: fmt.superScript,
              color: fmt.color,
              size: 24,
            }),
          ];
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return [];
        const el = node as HTMLElement;
        const tag = el.tagName;
        if (tag === "BR") return [new TextRun({ text: "", break: 1 })];
        const nextFmt = { ...fmt };
        if (tag === "B" || tag === "STRONG") nextFmt.bold = true;
        if (tag === "I" || tag === "EM") nextFmt.italics = true;
        if (tag === "U") nextFmt.underline = true;
        if (tag === "S" || tag === "STRIKE" || tag === "DEL") nextFmt.strike = true;
        if (tag === "SUB") nextFmt.subScript = true;
        if (tag === "SUP") nextFmt.superScript = true;
        if (el.style?.fontWeight === "bold" || Number(el.style?.fontWeight) >= 600) nextFmt.bold = true;
        if (el.style?.fontStyle === "italic") nextFmt.italics = true;
        if (el.style?.textDecoration?.includes("underline")) nextFmt.underline = true;
        if (el.style?.color) nextFmt.color = rgbToHex(el.style.color);

        const out: InstanceType<typeof TextRun>[] = [];
        el.childNodes.forEach((child) => {
          out.push(...collectRuns(child, nextFmt));
        });
        return out;
      };

      const getAlignment = (el: HTMLElement) => {
        const align = el.style?.textAlign || el.getAttribute("align") || "";
        if (align === "center") return AlignmentType.CENTER;
        if (align === "right") return AlignmentType.RIGHT;
        if (align === "justify") return AlignmentType.JUSTIFIED;
        return AlignmentType.LEFT;
      };

      const parsedDoc = new DOMParser().parseFromString(htmlContent, "text/html");
      const docChildren: Array<InstanceType<typeof Paragraph> | InstanceType<typeof Table>> = [];

      const pushBlock = (el: HTMLElement) => {
        const tag = el.tagName;
        if (tag === "TABLE") {
          const rows = Array.from(el.querySelectorAll("tr")).map((tr) => {
            const cells = Array.from(tr.children).map((cell) => {
              const runs = collectRuns(cell);
              return new TableCell({
                children: [
                  new Paragraph({
                    alignment: getAlignment(cell as HTMLElement),
                    children: runs.length ? runs : [new TextRun({ text: "" })],
                  }),
                ],
              });
            });
            return new TableRow({ children: cells });
          });
          if (rows.length) {
            docChildren.push(
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows,
              })
            );
          }
          return;
        }
        if (tag === "UL" || tag === "OL") {
          Array.from(el.children).forEach((li, idx) => {
            const runs = collectRuns(li);
            const prefix = tag === "OL" ? `${idx + 1}. ` : "• ";
            docChildren.push(
              new Paragraph({
                children: [new TextRun({ text: prefix, size: 24 }), ...runs],
              })
            );
          });
          return;
        }
        const heading =
          tag === "H1"
            ? HeadingLevel.HEADING_1
            : tag === "H2"
            ? HeadingLevel.HEADING_2
            : tag === "H3"
            ? HeadingLevel.HEADING_3
            : undefined;
        const runs = collectRuns(el, heading ? { bold: true } : {});
        docChildren.push(
          new Paragraph({
            heading,
            alignment: getAlignment(el),
            children: runs.length ? runs : [new TextRun({ text: "" })],
          })
        );
      };

      if (parsedDoc.body.children.length === 0) {
        docChildren.push(new Paragraph({ children: collectRuns(parsedDoc.body) }));
      } else {
        Array.from(parsedDoc.body.children).forEach((child) => pushBlock(child as HTMLElement));
      }

      const wordDoc = new Document({ sections: [{ children: docChildren }] });
      const blob = await Packer.toBlob(wordDoc);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${cleanName}.docx`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setExportOpen(false);
      return;
    }
    const content =
      exportFmt === "html"
        ? `<!doctype html><html><meta charset="utf-8"><title>${cleanName}</title><body style="max-width:800px;margin:40px auto;font-family:${fontFamily};line-height:${lineHeight};">${htmlContent}</body></html>`
        : plainText;
    const mime = exportFmt === "html" ? "text/html" : exportFmt === "md" ? "text/markdown" : "text/plain";
    const blob = new Blob([content], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${cleanName}.${exportFmt}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setExportOpen(false);
  };

  // Page dimensions
  const pageWidthPx =
    viewMode === "web"
      ? "100%"
      : orientation === "landscape"
      ? pageSize === "a4"
        ? 1123
        : 1056
      : pageSize === "a4"
      ? 794
      : 816;
  const pageMinHeightPx =
    viewMode === "web"
      ? 520
      : orientation === "landscape"
      ? pageSize === "a4"
        ? 794
        : 816
      : pageSize === "a4"
      ? 1123
      : 1056;
  const padPx = margins === "narrow" ? 36 : margins === "wide" ? 110 : 72;

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const updatePages = () => {
      if (viewMode !== "print") {
        setVisualPages(1);
        return;
      }
      const totalH = el.scrollHeight + padPx * 2;
      setVisualPages(Math.max(1, Math.ceil(totalH / pageMinHeightPx)));
    };
    updatePages();
    const ro = new ResizeObserver(updatePages);
    ro.observe(el);
    return () => ro.disconnect();
  }, [htmlContent, pageMinHeightPx, padPx, viewMode]);

  return (
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-[9990] w-screen max-w-full box-border bg-bg-base flex flex-col overflow-hidden"
          : "border-2 border-border-strong rounded-xs overflow-hidden bg-bg-surface shadow-[3px_3px_0px_var(--shadow-color)] flex flex-col"
      }
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const f = e.dataTransfer.files?.[0];
        if (f) void handleLoadFile(f);
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".docx,.pdf,.txt,.md,.html,.htm,.csv,.json,.log,text/*"
        className="hidden"
        onChange={(e) => {
          void handleLoadFile(e.target.files?.[0] || null);
          e.target.value = "";
        }}
      />
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleInsertImage(e.target.files?.[0] || null);
          e.target.value = "";
        }}
      />

      {/* 1. FilesWow Studio Title Bar */}
      <div className="bg-[#0f172a] text-white px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-white/10">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-xs font-extrabold tracking-tight px-1.5 py-0.5 rounded bg-accent text-white shrink-0">
            FW
          </span>
          <input
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            aria-label="Document title"
            className="bg-white/10 hover:bg-white/20 focus:bg-white focus:text-[#111827] text-white text-xs font-semibold px-2.5 py-1 rounded outline-none w-36 sm:w-52 transition-colors"
          />
          <button
            type="button"
            disabled={history.length === 0}
            onClick={handleUndo}
            title="Undo"
            className="px-1.5 py-1 rounded hover:bg-white/15 disabled:opacity-40 text-xs font-bold cursor-pointer"
          >
            ↶
          </button>
          <button
            type="button"
            disabled={redoStack.length === 0}
            onClick={handleRedo}
            title="Redo"
            className="px-1.5 py-1 rounded hover:bg-white/15 disabled:opacity-40 text-xs font-bold cursor-pointer"
          >
            ↷
          </button>
          <button
            type="button"
            onClick={handlePrint}
            title="Print Document"
            className="px-2 py-1 rounded hover:bg-white/15 text-[11px] font-semibold cursor-pointer"
          >
            Print
          </button>
        </div>

        <div className="flex items-center gap-1.5 ml-auto">
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="px-2.5 py-1 rounded bg-accent text-white hover:opacity-90 text-[11px] font-extrabold cursor-pointer"
          >
            Save / Export
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen((f) => !f)}
            className="px-2 py-1 rounded hover:bg-white/15 text-[11px] font-semibold cursor-pointer"
          >
            {isFullscreen ? "Exit" : "Fullscreen"}
          </button>
        </div>
      </div>

      {/* 1b. Quick Actions & Language Strip */}
      <div className="bg-[#1e293b] text-white px-3 py-1 flex flex-wrap items-center justify-between gap-2 border-b border-border-strong">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => applyHtmlContent("<p><br></p>")}
            title="New Blank Document"
            className="px-2 py-1 rounded hover:bg-white/15 text-[11px] font-semibold cursor-pointer"
          >
            New
          </button>
          <button
            type="button"
            onClick={() => setTemplatesOpen((t) => !t)}
            title="Document Templates"
            className="px-2 py-1 rounded hover:bg-white/15 text-[11px] font-semibold cursor-pointer"
          >
            Templates
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Open DOCX, PDF, HTML, MD, or TXT"
            className="px-2 py-1 rounded hover:bg-white/15 text-[11px] font-semibold cursor-pointer"
          >
            Open
          </button>
          <button
            type="button"
            onClick={() =>
              insertHtmlAtCursor(
                '<div style="border-top:2px dashed #94a3b8;margin:18px 0;text-align:center;font-size:10px;color:#64748b;page-break-after:always;">— PAGE BREAK —</div><p><br></p>'
              )
            }
            title="Add New Page"
            className="px-2 py-1 rounded hover:bg-white/15 text-[11px] font-semibold cursor-pointer"
          >
            + Page
          </button>
          <button
            type="button"
            onClick={() => {
              if (!pageNumEnabled) {
                setPageNumEnabled(true);
                setPageNumPanelOpen(true);
              } else {
                setPageNumPanelOpen((v) => !v);
              }
            }}
            title="One-Click Add & Customize Page Number"
            className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
              pageNumEnabled ? "bg-accent text-white" : "hover:bg-white/15"
            }`}
          >
            Page #
          </button>
          <select
            value={typingLang}
            onChange={(e) => {
              setTypingLang(e.target.value as "en" | "ne" | "hi");
              setNepaliSug(null);
            }}
            aria-label="Typing language"
            title="Choose typing language (English, Nepali, or Hindi)"
            className="px-2 py-1 rounded bg-white/15 text-white text-[11px] font-semibold outline-none cursor-pointer [&>option]:text-[#111827] [&>option]:bg-white"
          >
            <option value="en">Lang: English</option>
            <option value="ne">Lang: नेपाली (Nepali)</option>
            <option value="hi">Lang: हिन्दी (Hindi)</option>
          </select>
        </div>

        <div className="flex items-center gap-1 ml-auto">
          <button
            type="button"
            onClick={toggleSpeak}
            disabled={!plainText.trim() && !speaking}
            className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer disabled:opacity-40 ${
              speaking ? "bg-amber-400 text-black" : "hover:bg-white/15"
            }`}
          >
            {speaking ? "Stop Read" : "Read Aloud"}
          </button>
          <button
            type="button"
            onClick={toggleDictate}
            className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
              dictating ? "bg-red-500 text-white" : "hover:bg-white/15"
            }`}
          >
            {dictating ? "Listening..." : "Dictate"}
          </button>
          <button
            type="button"
            onClick={() => void handleCopyAll()}
            className="px-2 py-1 rounded hover:bg-white/15 text-[11px] font-semibold cursor-pointer"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      </div>

      {/* 2. Word Ribbon Tab Bar */}
      <div className="bg-bg-warm border-b border-border-base px-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-0.5 overflow-x-auto">
          {(
            [
              { id: "home", label: "Home" },
              { id: "insert", label: "Insert" },
              { id: "layout", label: "Layout" },
              { id: "review", label: "Review" },
              { id: "tools", label: "Tools & Code" },
              { id: "view", label: "View" },
            ] as { id: RibbonTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setRibbonTab(t.id)}
              className={`px-3 py-1.5 text-xs font-semibold border-b-2 cursor-pointer whitespace-nowrap transition-colors ${
                ribbonTab === t.id
                  ? "border-accent text-accent bg-bg-surface"
                  : "border-transparent text-text-secondary hover:text-text-primary hover:bg-bg-surface/60"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 py-1">
          <button
            type="button"
            onClick={() => setSidePane((p) => (p === "outline" ? "none" : "outline"))}
            className={`px-2 py-0.5 rounded text-[11px] font-semibold border cursor-pointer ${
              sidePane === "outline"
                ? "border-accent bg-accent text-white"
                : "border-border-base bg-bg-surface text-text-secondary hover:text-text-primary"
            }`}
          >
            Navigation
          </button>
          <button
            type="button"
            onClick={() => setSidePane((p) => (p === "find" ? "none" : "find"))}
            className={`px-2 py-0.5 rounded text-[11px] font-semibold border cursor-pointer ${
              sidePane === "find"
                ? "border-accent bg-accent text-white"
                : "border-border-base bg-bg-surface text-text-secondary hover:text-text-primary"
            }`}
          >
            Find &amp; Replace
          </button>
          <button
            type="button"
            onClick={() => setSidePane((p) => (p === "tools" ? "none" : "tools"))}
            className={`px-2 py-0.5 rounded text-[11px] font-semibold border cursor-pointer ${
              sidePane === "tools"
                ? "border-accent bg-accent text-white"
                : "border-border-base bg-bg-surface text-text-secondary hover:text-text-primary"
            }`}
          >
            Text Tools
          </button>
        </div>
      </div>

      {/* 3. Ribbon Commands Strip */}
      <div className="bg-bg-surface border-b-2 border-border-strong px-3 py-2 flex flex-wrap items-center gap-2 text-xs">
        {ribbonTab === "home" && (
          <>
            {/* Font Family & Size */}
            <div className="flex items-center gap-1 pr-2 border-r border-border-base">
              <select
                value={fontFamily}
                onChange={(e) => {
                  setFontFamily(e.target.value);
                  exec("fontName", e.target.value);
                }}
                aria-label="Font family"
                className="input h-7 py-0 px-1.5 text-xs w-32"
              >
                {FONT_FAMILIES.map((f) => (
                  <option key={f} value={f}>
                    {FONT_LABELS[f]}
                  </option>
                ))}
              </select>
              <select
                value={fontSize}
                onChange={(e) => handleFontSizeChange(e.target.value)}
                aria-label="Font size"
                className="input h-7 py-0 px-1 text-xs w-14"
              >
                {FONT_SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Character Formatting */}
            <div className="flex items-center gap-1 pr-2 border-r border-border-base">
              <button type="button" onClick={() => exec("bold")} title="Bold" className="w-7 h-7 rounded border border-border-base hover:bg-bg-warm font-bold cursor-pointer">B</button>
              <button type="button" onClick={() => exec("italic")} title="Italic" className="w-7 h-7 rounded border border-border-base hover:bg-bg-warm italic font-serif cursor-pointer">I</button>
              <button type="button" onClick={() => exec("underline")} title="Underline" className="w-7 h-7 rounded border border-border-base hover:bg-bg-warm underline cursor-pointer">U</button>
              <button type="button" onClick={() => exec("strikeThrough")} title="Strikethrough" className="w-7 h-7 rounded border border-border-base hover:bg-bg-warm line-through cursor-pointer">S</button>
              <button type="button" onClick={() => exec("subscript")} title="Subscript" className="w-7 h-7 rounded border border-border-base hover:bg-bg-warm text-[11px] cursor-pointer">x₂</button>
              <button type="button" onClick={() => exec("superscript")} title="Superscript" className="w-7 h-7 rounded border border-border-base hover:bg-bg-warm text-[11px] cursor-pointer">x²</button>
              <label title="Text Color" className="flex items-center gap-0.5 px-1.5 h-7 rounded border border-border-base hover:bg-bg-warm cursor-pointer">
                <span className="font-bold underline" style={{ textDecorationColor: textColor }}>A</span>
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => {
                    setTextColor(e.target.value);
                    exec("foreColor", e.target.value);
                  }}
                  className="w-3.5 h-3.5 p-0 border-0 bg-transparent cursor-pointer"
                />
              </label>
              <label title="Highlight Color" className="flex items-center gap-0.5 px-1.5 h-7 rounded border border-border-base hover:bg-bg-warm cursor-pointer">
                <span className="px-0.5 text-[10px] font-bold" style={{ backgroundColor: highlightColor, color: "#111" }}>ab</span>
                <input
                  type="color"
                  value={highlightColor}
                  onChange={(e) => {
                    setHighlightColor(e.target.value);
                    exec("hiliteColor", e.target.value);
                  }}
                  className="w-3.5 h-3.5 p-0 border-0 bg-transparent cursor-pointer"
                />
              </label>
              <button type="button" onClick={() => exec("removeFormat")} title="Clear Formatting" className="px-1.5 h-7 rounded border border-border-base hover:bg-bg-warm text-[11px] cursor-pointer">Clear</button>
              <button
                type="button"
                onClick={handlePainterClick}
                title="Format Painter: select text, click this, then select target text"
                className={`px-2 h-7 rounded border text-[11px] font-semibold cursor-pointer ${
                  painterStyle ? "border-accent bg-accent text-white" : "border-border-base hover:bg-bg-warm"
                }`}
              >
                {painterStyle ? "Paint Active" : "Format Painter"}
              </button>
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) transformSelectionCase(e.target.value as "upper" | "lower" | "title" | "sentence");
                }}
                aria-label="Change Case"
                className="input h-7 py-0 px-1 text-[11px] w-16"
              >
                <option value="">Aa ▾</option>
                <option value="sentence">Sentence case</option>
                <option value="lower">lowercase</option>
                <option value="upper">UPPERCASE</option>
                <option value="title">Title Case</option>
              </select>
            </div>

            {/* Paragraph & Lists */}
            <div className="flex items-center gap-1 pr-2 border-r border-border-base">
              <button type="button" onClick={() => exec("insertUnorderedList")} title="Bullet List" className="px-2 h-7 rounded border border-border-base hover:bg-bg-warm cursor-pointer">• List</button>
              <button type="button" onClick={() => exec("insertOrderedList")} title="Numbered List" className="px-2 h-7 rounded border border-border-base hover:bg-bg-warm cursor-pointer">1. List</button>
              <button type="button" onClick={() => exec("justifyLeft")} title="Align Left" className="px-1.5 h-7 rounded border border-border-base hover:bg-bg-warm cursor-pointer">≡L</button>
              <button type="button" onClick={() => exec("justifyCenter")} title="Align Center" className="px-1.5 h-7 rounded border border-border-base hover:bg-bg-warm cursor-pointer">≡C</button>
              <button type="button" onClick={() => exec("justifyRight")} title="Align Right" className="px-1.5 h-7 rounded border border-border-base hover:bg-bg-warm cursor-pointer">≡R</button>
              <button type="button" onClick={() => exec("justifyFull")} title="Justify" className="px-1.5 h-7 rounded border border-border-base hover:bg-bg-warm cursor-pointer">≡J</button>
              <button type="button" onClick={() => exec("outdent")} title="Decrease Indent" className="px-1.5 h-7 rounded border border-border-base hover:bg-bg-warm cursor-pointer">⇤</button>
              <button type="button" onClick={() => exec("indent")} title="Increase Indent" className="px-1.5 h-7 rounded border border-border-base hover:bg-bg-warm cursor-pointer">⇥</button>
            </div>

            {/* Word Styles */}
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => exec("formatBlock", "P")} className="px-2 h-7 rounded border border-border-base hover:bg-bg-warm text-xs cursor-pointer">Normal</button>
              <button type="button" onClick={() => exec("formatBlock", "H1")} className="px-2 h-7 rounded border border-border-base hover:bg-bg-warm text-xs font-extrabold cursor-pointer">Heading 1</button>
              <button type="button" onClick={() => exec("formatBlock", "H2")} className="px-2 h-7 rounded border border-border-base hover:bg-bg-warm text-xs font-bold cursor-pointer">Heading 2</button>
              <button type="button" onClick={() => exec("formatBlock", "H3")} className="px-2 h-7 rounded border border-border-base hover:bg-bg-warm text-xs font-semibold cursor-pointer">Heading 3</button>
              <button type="button" onClick={() => exec("formatBlock", "BLOCKQUOTE")} className="px-2 h-7 rounded border border-border-base hover:bg-bg-warm text-xs italic cursor-pointer">Quote</button>
            </div>
          </>
        )}

        {ribbonTab === "insert" && (
          <>
            <div className="flex items-center gap-1.5 pr-2 border-r border-border-base">
              <span className="text-[11px] text-text-secondary font-semibold">Table:</span>
              <input type="number" min={1} max={12} value={tableRows} onChange={(e) => setTableRows(Number(e.target.value))} className="input h-7 w-12 text-xs px-1" />
              <span>×</span>
              <input type="number" min={1} max={10} value={tableCols} onChange={(e) => setTableCols(Number(e.target.value))} className="input h-7 w-12 text-xs px-1" />
              <button type="button" onClick={insertTable} className="px-2.5 h-7 rounded bg-accent text-white font-semibold cursor-pointer">Insert Table</button>
              <button type="button" onClick={() => modifyActiveTable("addRow")} title="Add Row Below" className="px-1.5 h-7 rounded border border-border-base hover:bg-bg-warm text-[11px] cursor-pointer">+Row</button>
              <button type="button" onClick={() => modifyActiveTable("addCol")} title="Add Column Right" className="px-1.5 h-7 rounded border border-border-base hover:bg-bg-warm text-[11px] cursor-pointer">+Col</button>
              <button type="button" onClick={() => modifyActiveTable("delRow")} title="Delete Row" className="px-1.5 h-7 rounded border border-border-base hover:bg-bg-warm text-[11px] cursor-pointer">-Row</button>
              <button type="button" onClick={() => modifyActiveTable("delCol")} title="Delete Column" className="px-1.5 h-7 rounded border border-border-base hover:bg-bg-warm text-[11px] cursor-pointer">-Col</button>
            </div>
            <button type="button" onClick={() => setShowHeader((v) => !v)} className={`px-2 h-7 rounded border font-semibold cursor-pointer ${showHeader ? "border-accent bg-accent text-white" : "border-border-base hover:bg-bg-warm"}`}>Header</button>
            <button type="button" onClick={() => setShowFooter((v) => !v)} className={`px-2 h-7 rounded border font-semibold cursor-pointer ${showFooter ? "border-accent bg-accent text-white" : "border-border-base hover:bg-bg-warm"}`}>Footer</button>
            <button type="button" onClick={() => { setPageNumEnabled(true); setPageNumPanelOpen((v) => !v); }} className={`px-2 h-7 rounded border font-semibold cursor-pointer ${pageNumEnabled ? "border-accent bg-accent text-white" : "border-border-base hover:bg-bg-warm"}`}>Page Number</button>
            <button type="button" onClick={() => imageInputRef.current?.click()} className="px-2.5 h-7 rounded border border-border-base hover:bg-bg-warm font-semibold cursor-pointer">Picture</button>
            <button
              type="button"
              onClick={() => {
                const url = window.prompt("Enter link URL (https://...):");
                if (url) exec("createLink", url);
              }}
              className="px-2.5 h-7 rounded border border-border-base hover:bg-bg-warm font-semibold cursor-pointer"
            >
              Link
            </button>
            <button type="button" onClick={() => exec("insertHorizontalRule")} className="px-2.5 h-7 rounded border border-border-base hover:bg-bg-warm font-semibold cursor-pointer">Divider Line</button>
            <button
              type="button"
              onClick={() =>
                insertHtmlAtCursor(
                  '<div style="border-top:2px dashed #94a3b8;margin:18px 0;text-align:center;font-size:10px;color:#64748b;page-break-after:always;">— PAGE BREAK —</div><p><br></p>'
                )
              }
              className="px-2.5 h-7 rounded border border-border-base hover:bg-bg-warm font-semibold cursor-pointer"
            >
              Page Break
            </button>
            <button
              type="button"
              onClick={() => insertHtmlAtCursor(new Date().toLocaleString())}
              className="px-2.5 h-7 rounded border border-border-base hover:bg-bg-warm font-semibold cursor-pointer"
            >
              Date &amp; Time
            </button>
            <div className="flex items-center gap-0.5 pl-2 border-l border-border-base flex-wrap">
              {SYMBOLS.slice(0, 12).map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => insertHtmlAtCursor(sym)}
                  className="w-6 h-7 rounded hover:bg-bg-warm font-mono text-xs cursor-pointer"
                >
                  {sym}
                </button>
              ))}
            </div>
          </>
        )}

        {ribbonTab === "layout" && (
          <>
            <div className="flex items-center gap-1.5 pr-2 border-r border-border-base">
              <span className="text-[11px] font-semibold text-text-secondary">Size:</span>
              <select value={pageSize} onChange={(e) => setPageSize(e.target.value as PageSize)} className="input h-7 py-0 px-2 text-xs">
                <option value="a4">A4 (210 × 297 mm)</option>
                <option value="letter">Letter (8.5 × 11 in)</option>
              </select>
            </div>
            <div className="flex items-center gap-1.5 pr-2 border-r border-border-base">
              <span className="text-[11px] font-semibold text-text-secondary">Orientation:</span>
              <button type="button" onClick={() => setOrientation("portrait")} className={`px-2 h-7 rounded border cursor-pointer ${orientation === "portrait" ? "border-accent bg-accent text-white" : "border-border-base"}`}>Portrait</button>
              <button type="button" onClick={() => setOrientation("landscape")} className={`px-2 h-7 rounded border cursor-pointer ${orientation === "landscape" ? "border-accent bg-accent text-white" : "border-border-base"}`}>Landscape</button>
            </div>
            <div className="flex items-center gap-1.5 pr-2 border-r border-border-base">
              <span className="text-[11px] font-semibold text-text-secondary">Margins:</span>
              {(["normal", "narrow", "wide"] as MarginPreset[]).map((m) => (
                <button key={m} type="button" onClick={() => setMargins(m)} className={`px-2 h-7 rounded border capitalize cursor-pointer ${margins === m ? "border-accent bg-accent text-white" : "border-border-base"}`}>{m}</button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 pr-2 border-r border-border-base">
              <span className="text-[11px] font-semibold text-text-secondary">Spacing:</span>
              <select value={lineHeight} onChange={(e) => setLineHeight(e.target.value)} className="input h-7 py-0 px-2 text-xs">
                <option value="1.15">1.15</option>
                <option value="1.5">1.5</option>
                <option value="2.0">2.0 (Double)</option>
              </select>
            </div>
            <div className="flex items-center gap-1 pr-2 border-r border-border-base">
              <span className="text-[11px] font-semibold text-text-secondary">Paper:</span>
              <button type="button" onClick={() => { setPageBgOverride(true); setPageBg("#ffffff"); }} className="w-6 h-6 rounded border border-border-strong bg-white cursor-pointer" title="White Paper" />
              <button type="button" onClick={() => { setPageBgOverride(true); setPageBg("#fdfbf7"); }} className="w-6 h-6 rounded border border-border-strong bg-[#fdfbf7] cursor-pointer" title="Warm Cream" />
              <button type="button" onClick={() => { setPageBgOverride(true); setPageBg("#1e293b"); }} className="w-6 h-6 rounded border border-border-strong bg-[#1e293b] cursor-pointer" title="Dark Slate" />
            </div>
            <div className="flex items-center gap-1.5 pr-2 border-r border-border-base">
              <span className="text-[11px] font-semibold text-text-secondary">Watermark:</span>
              <select value={watermark} onChange={(e) => setWatermark(e.target.value)} className="input h-7 py-0 px-1.5 text-xs">
                <option value="">None</option>
                <option value="CONFIDENTIAL">CONFIDENTIAL</option>
                <option value="DRAFT">DRAFT</option>
                <option value="DO NOT COPY">DO NOT COPY</option>
                <option value="SAMPLE">SAMPLE</option>
              </select>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[11px] font-semibold text-text-secondary">Border:</span>
              <select value={pageBorder} onChange={(e) => setPageBorder(e.target.value as PageBorder)} className="input h-7 py-0 px-1.5 text-xs">
                <option value="none">None</option>
                <option value="thin">Thin Box</option>
                <option value="double">Double Box</option>
              </select>
            </div>
          </>
        )}

        {ribbonTab === "review" && (
          <>
            <button type="button" onClick={() => setSidePane("inspect")} className="px-2.5 h-7 rounded border border-border-base hover:bg-bg-warm font-semibold cursor-pointer">Word Count &amp; Stats</button>
            <button type="button" onClick={() => setSpellCheck((s) => !s)} className={`px-2.5 h-7 rounded border font-semibold cursor-pointer ${spellCheck ? "border-accent bg-accent text-white" : "border-border-base"}`}>Spellcheck: {spellCheck ? "ON" : "OFF"}</button>
            <button type="button" onClick={toggleSpeak} className="px-2.5 h-7 rounded border border-border-base hover:bg-bg-warm font-semibold cursor-pointer">{speaking ? "Stop Reading" : "Read Aloud"}</button>
            <button type="button" onClick={toggleDictate} className="px-2.5 h-7 rounded border border-border-base hover:bg-bg-warm font-semibold cursor-pointer">{dictating ? "Stop Dictation" : "Voice Dictate"}</button>
            <button type="button" onClick={() => setSidePane("diff")} className="px-2.5 h-7 rounded border border-border-base hover:bg-bg-warm font-semibold cursor-pointer">Compare / Diff</button>
          </>
        )}

        {ribbonTab === "tools" && (
          <>
            <button type="button" onClick={() => applyPlainTransform(plainText.toUpperCase())} className="px-2 h-7 rounded border border-border-base hover:bg-bg-warm font-semibold cursor-pointer">UPPER</button>
            <button type="button" onClick={() => applyPlainTransform(plainText.toLowerCase())} className="px-2 h-7 rounded border border-border-base hover:bg-bg-warm font-semibold cursor-pointer">lower</button>
            <button type="button" onClick={() => applyPlainTransform(plainText.split(/\r?\n/).map(toTitleCase).join("\n"))} className="px-2 h-7 rounded border border-border-base hover:bg-bg-warm font-semibold cursor-pointer">Title Case</button>
            <button type="button" onClick={() => applyPlainTransform(toSentenceCase(plainText))} className="px-2 h-7 rounded border border-border-base hover:bg-bg-warm font-semibold cursor-pointer">Sentence</button>
            <button type="button" onClick={() => applyPlainTransform(splitWords(plainText).map((w) => w.toLowerCase()).join("_"))} className="px-2 h-7 rounded border border-border-base hover:bg-bg-warm font-mono cursor-pointer">snake_case</button>
            <button type="button" onClick={() => applyPlainTransform(Array.from(new Set(plainText.split(/\r?\n/))).join("\n"))} className="px-2 h-7 rounded border border-border-base hover:bg-bg-warm font-semibold cursor-pointer">Dedupe Lines</button>
            <button type="button" onClick={() => applyPlainTransform(plainText.split(/\r?\n/).sort((a, b) => a.localeCompare(b)).join("\n"))} className="px-2 h-7 rounded border border-border-base hover:bg-bg-warm font-semibold cursor-pointer">Sort A-Z</button>
            <button type="button" onClick={() => setSidePane("tools")} className="px-2.5 h-7 rounded bg-accent text-white font-semibold cursor-pointer">All Encode / JSON / Redact Tools →</button>
          </>
        )}

        {ribbonTab === "view" && (
          <>
            <button type="button" onClick={() => setViewMode("print")} className={`px-2.5 h-7 rounded border font-semibold cursor-pointer ${viewMode === "print" ? "border-accent bg-accent text-white" : "border-border-base"}`}>Print Layout</button>
            <button type="button" onClick={() => setViewMode("web")} className={`px-2.5 h-7 rounded border font-semibold cursor-pointer ${viewMode === "web" ? "border-accent bg-accent text-white" : "border-border-base"}`}>Web Layout</button>
            <button type="button" onClick={() => setShowRuler((r) => !r)} className={`px-2.5 h-7 rounded border font-semibold cursor-pointer ${showRuler ? "border-accent bg-accent text-white" : "border-border-base"}`}>Ruler</button>
            <button type="button" onClick={() => setZoom(75)} className="px-2 h-7 rounded border border-border-base hover:bg-bg-warm cursor-pointer">75%</button>
            <button type="button" onClick={() => setZoom(100)} className="px-2 h-7 rounded border border-border-base hover:bg-bg-warm cursor-pointer">100%</button>
            <button type="button" onClick={() => setZoom(125)} className="px-2 h-7 rounded border border-border-base hover:bg-bg-warm cursor-pointer">125%</button>
            <button type="button" onClick={() => setIsFullscreen((f) => !f)} className="px-2.5 h-7 rounded border border-border-base hover:bg-bg-warm font-semibold cursor-pointer">{isFullscreen ? "Exit Fullscreen" : "Fullscreen"}</button>
          </>
        )}
      </div>

      {/* Page Number Customizer Strip (when opened) */}
      {pageNumPanelOpen && (
        <div className="bg-bg-warm border-b-2 border-border-strong px-3 py-2 flex flex-wrap items-center gap-2 text-xs">
          <label className="flex items-center gap-1 font-bold cursor-pointer">
            <input type="checkbox" checked={pageNumEnabled} onChange={(e) => setPageNumEnabled(e.target.checked)} className="accent-accent" />
            Show Page #
          </label>
          <select value={pageNumStyle} onChange={(e) => setPageNumStyle(e.target.value as PageNumStyle)} aria-label="Page number format" className="input h-7 py-0 px-2 text-xs">
            <option value="arabic">1, 2, 3</option>
            <option value="roman-lower">i, ii, iii (Roman)</option>
            <option value="roman-upper">I, II, III (ROMAN)</option>
            <option value="alpha-lower">a, b, c</option>
            <option value="alpha-upper">A, B, C</option>
            <option value="page-of">Page 1 of N</option>
          </select>
          <select value={pageNumPos} onChange={(e) => setPageNumPos(e.target.value as PageNumPos)} aria-label="Page number position" className="input h-7 py-0 px-2 text-xs">
            <option value="bottom-center">Bottom Center</option>
            <option value="bottom-right">Bottom Right</option>
            <option value="bottom-left">Bottom Left</option>
            <option value="top-center">Top Center</option>
            <option value="top-right">Top Right</option>
          </select>
          <label className="flex items-center gap-1">
            <span className="text-[11px] font-semibold text-text-secondary">Start:</span>
            <input type="number" min={1} max={999} value={pageNumStart} onChange={(e) => setPageNumStart(Math.max(1, Number(e.target.value) || 1))} className="input h-7 w-14 px-1.5 text-xs" />
          </label>
          <input type="text" value={pageNumPrefix} onChange={(e) => setPageNumPrefix(e.target.value)} placeholder="Prefix (e.g. Page )" className="input h-7 w-28 px-2 text-xs" />
          <label className="flex items-center gap-1 cursor-pointer">
            <input type="checkbox" checked={pageNumFirstRoman} onChange={(e) => setPageNumFirstRoman(e.target.checked)} className="accent-accent" />
            First Page Roman (i)
          </label>
          <label className="flex items-center gap-1 cursor-pointer">
            <input type="checkbox" checked={pageNumSkipFirst} onChange={(e) => setPageNumSkipFirst(e.target.checked)} className="accent-accent" />
            Skip Page 1
          </label>
          <button type="button" onClick={() => setPageNumPanelOpen(false)} className="ml-auto px-2 py-0.5 rounded border border-border-base font-bold cursor-pointer">×</button>
        </div>
      )}

      {/* Templates Strip (when opened) */}
      {templatesOpen && (
        <div className="bg-bg-warm border-b-2 border-border-strong px-3 py-2 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono text-[10px] font-extrabold uppercase text-text-tertiary">Choose Word Template:</span>
          {WORD_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => {
                setFileName(tpl.title);
                applyHtmlContent(tpl.html);
                setTemplatesOpen(false);
              }}
              className="px-2.5 py-1 rounded border border-border-strong bg-bg-surface hover:border-accent font-semibold cursor-pointer"
            >
              {tpl.label}
            </button>
          ))}
          <button type="button" onClick={() => setTemplatesOpen(false)} className="ml-auto px-2 py-0.5 rounded border border-border-base font-bold cursor-pointer">×</button>
        </div>
      )}

      {/* Nepali / Hindi Romanized Typing & Live Suggestions Strip */}
      {typingLang !== "en" && (
        <div className="bg-emerald-500/10 border-b border-border-strong px-3 py-1.5 flex flex-wrap items-center gap-2 text-xs notranslate">
          <span className="font-mono text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
            {typingLang === "hi" ? "हिन्दी Roman:" : "नेपाली Roman:"}
          </span>
          {nepaliSug ? (
            <>
              <span className="font-mono text-[11px] text-text-secondary">
                {nepaliSug.word} →
              </span>
              {nepaliSug.candidates.map((cand, idx) => (
                <button
                  key={`${cand}-${idx}`}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    commitNepaliCandidate(cand, true);
                  }}
                  className={`px-2 py-0.5 rounded border text-xs font-semibold cursor-pointer ${
                    idx === nepaliIdx
                      ? "bg-emerald-600 text-white border-emerald-700"
                      : "bg-bg-surface text-text-primary border-border-strong hover:border-emerald-600"
                  }`}
                >
                  {idx + 1}. {cand}
                </button>
              ))}
              <span className="text-[10.5px] font-mono text-text-tertiary ml-auto">
                Space / Enter / 1-{nepaliSug.candidates.length} to select
              </span>
            </>
          ) : (
            <span className="text-[11.5px] text-text-secondary">
              Type English letters (e.g. <strong>janak</strong> → जनक, <strong>namaste</strong> → नमस्ते) and press <strong>Space</strong>
            </span>
          )}
        </div>
      )}

      {/* 4. Main Workspace: Word Desk + Paper Canvas + Optional Right Pane */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        {/* Desk Area */}
        <div
          ref={deskRef}
          onScroll={(e) => {
            if (viewMode !== "print") {
              setCurrentPage(1);
              return;
            }
            const scaledPageH = (pageMinHeightPx * zoom) / 100;
            const pg = Math.min(
              visualPages,
              Math.max(1, Math.floor((e.currentTarget.scrollTop + 140) / scaledPageH) + 1)
            );
            setCurrentPage(pg);
          }}
          className={`flex-1 min-w-0 bg-bg-elevated overflow-auto flex flex-col items-center p-4 sm:p-6 ${
            isFullscreen ? "h-full" : "min-h-[540px] max-h-[720px]"
          }`}
        >
          {/* Word Horizontal Ruler */}
          {showRuler && viewMode === "print" && (
            <div
              style={{
                width: typeof pageWidthPx === "number" ? `${Math.round((pageWidthPx * zoom) / 100)}px` : "100%",
              }}
              className="mb-2 h-5 bg-bg-surface border border-border-strong flex items-end justify-between px-2 font-mono text-[9px] text-text-tertiary select-none shrink-0"
            >
              {["0", "1", "2", "3", "4", "5", "6", "7", "8"].map((n) => (
                <span key={n} className="border-l border-border-strong pl-0.5 leading-none pb-0.5">
                  {n}&quot;
                </span>
              ))}
            </div>
          )}

          {/* Paper Sheet (or Diff Preview when Diff pane active) */}
          {sidePane === "diff" && compareText ? (
            <div className="w-full max-w-4xl bg-bg-surface border border-border-strong p-4 font-mono text-xs space-y-0.5 shadow-lg">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-border-base">
                <span className="font-bold">Document Comparison (Diff)</span>
                <button type="button" onClick={() => setSidePane("none")} className="px-2 py-0.5 rounded border border-border-base cursor-pointer">Back to Document</button>
              </div>
              {diffRows.map((row, idx) => (
                <div
                  key={idx}
                  className={
                    row.type === "add"
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-xs"
                      : row.type === "del"
                      ? "bg-rose-500/15 text-rose-700 dark:text-rose-300 px-2 py-0.5 rounded-xs line-through"
                      : "px-2 py-0.5 text-text-secondary"
                  }
                >
                  {row.type === "add" ? "+ " : row.type === "del" ? "- " : "  "}
                  {row.line}
                </div>
              ))}
            </div>
          ) : (
            <div
              ref={paperRef}
              style={{
                width: typeof pageWidthPx === "number" ? `${pageWidthPx}px` : "100%",
                minHeight: viewMode === "print" ? `${visualPages * pageMinHeightPx}px` : `${pageMinHeightPx}px`,
                padding: viewMode === "web" ? "28px 36px" : `${padPx}px`,
                backgroundColor: pageBg,
                color: pageBg === "#1e293b" ? "#f8fafc" : "#111827",
                fontFamily,
                lineHeight,
                transform: viewMode === "print" && zoom !== 100 ? `scale(${zoom / 100})` : undefined,
                transformOrigin: "top center",
              }}
              className={`relative overflow-hidden isolate shadow-[0_4px_20px_rgba(0,0,0,0.16)] border border-border-strong outline-none shrink-0 flex flex-col ${
                pageBorder === "thin"
                  ? "ring-1 ring-inset ring-slate-500"
                  : pageBorder === "double"
                  ? "ring-4 ring-double ring-inset ring-slate-600"
                  : ""
              }`}
            >
              {watermark && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-0"
                >
                  <span className="text-5xl sm:text-6xl font-extrabold tracking-widest uppercase -rotate-35 opacity-10">
                    {watermark}
                  </span>
                </div>
              )}
              {viewMode === "print" &&
                Array.from({ length: visualPages }, (_, i) => i + 1).map((p) => (
                  <div key={p} className="pointer-events-none select-none">
                    {p < visualPages && (
                      <div
                        aria-hidden="true"
                        data-pdf-skip="true"
                        style={{ top: `${p * pageMinHeightPx}px` }}
                        className="absolute left-0 right-0 border-t border-dashed border-slate-300/90 z-0"
                      >
                        <span className="absolute right-2 -top-2.5 px-1.5 py-0.5 rounded bg-slate-100 text-[9px] font-mono text-slate-400 uppercase tracking-wider">
                          Page {p + 1}
                        </span>
                      </div>
                    )}
                    {pageNumEnabled && !(pageNumSkipFirst && p === 1) && (
                      <div
                        style={{
                          top: pageNumPos.startsWith("top-")
                            ? `${(p - 1) * pageMinHeightPx + 22}px`
                            : `${p * pageMinHeightPx - 38}px`,
                          left: `${padPx}px`,
                          right: `${padPx}px`,
                        }}
                        className={`absolute z-20 text-xs font-mono text-slate-500 ${
                          pageNumPos.endsWith("center")
                            ? "text-center"
                            : pageNumPos.endsWith("right")
                            ? "text-right"
                            : "text-left"
                        }`}
                      >
                        {formatPageNumber(
                          p,
                          visualPages,
                          pageNumStyle,
                          pageNumStart,
                          pageNumPrefix,
                          pageNumFirstRoman
                        )}
                      </div>
                    )}
                  </div>
                ))}
              {showHeader && (
                <div
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => setHeaderText(e.currentTarget.innerText)}
                  className="relative z-10 mb-3 pb-1.5 border-b border-dashed border-slate-300 text-xs text-slate-500 outline-none flex justify-between"
                >
                  {headerText}
                </div>
              )}
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                spellCheck={spellCheck}
                onInput={() => {
                  syncFromEditor(true);
                  updateNepaliSuggestion();
                }}
                onKeyUp={updateNepaliSuggestion}
                onMouseUp={applyPainterToSelection}
                onKeyDown={(e) => {
                  if (typingLang !== "en" && nepaliSug) {
                    if (e.key === " " || e.key === "Enter" || e.key === "Tab") {
                      e.preventDefault();
                      commitNepaliCandidate(
                        nepaliSug.candidates[nepaliIdx] ?? nepaliSug.candidates[0],
                        e.key !== "Enter"
                      );
                      return;
                    }
                    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                      e.preventDefault();
                      setNepaliIdx((i) => (i + 1) % nepaliSug.candidates.length);
                      return;
                    }
                    if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                      e.preventDefault();
                      setNepaliIdx((i) => (i - 1 + nepaliSug.candidates.length) % nepaliSug.candidates.length);
                      return;
                    }
                    if (e.key === "Escape") {
                      e.preventDefault();
                      setNepaliSug(null);
                      return;
                    }
                    if (/^[1-5]$/.test(e.key)) {
                      const pick = nepaliSug.candidates[Number(e.key) - 1];
                      if (pick) {
                        e.preventDefault();
                        commitNepaliCandidate(pick, true);
                        return;
                      }
                    }
                  }
                  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
                    e.preventDefault();
                    setExportOpen(true);
                  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") {
                    e.preventDefault();
                    handlePrint();
                  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
                    e.preventDefault();
                    setSidePane("find");
                  } else if (e.key === "Tab") {
                    e.preventDefault();
                    insertHtmlAtCursor("&nbsp;&nbsp;&nbsp;&nbsp;");
                  }
                }}
                onPaste={handlePaste}
                className="relative z-10 flex-1 w-full min-h-[420px] outline-none text-[15px] [&_img]:max-w-full [&_img]:h-auto [&_table]:max-w-full [&_td]:[overflow-wrap:anywhere] [&_th]:[overflow-wrap:anywhere] [&_h1]:text-3xl [&_h1]:font-extrabold [&_h1]:my-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:my-2.5 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:my-2 [&_blockquote]:border-l-4 [&_blockquote]:border-accent [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6"
                aria-label="Word document editor canvas"
              />
              {showFooter && (
                <div
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => setFooterText(e.currentTarget.innerText)}
                  className="relative z-10 mt-4 pt-1.5 border-t border-dashed border-slate-300 text-xs text-slate-500 outline-none text-center"
                >
                  {footerText}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Optional Toggleable Right Side Pane */}
        {sidePane !== "none" && (
          <aside className="w-full lg:w-80 border-t-2 lg:border-t-0 lg:border-l-2 border-border-strong bg-bg-surface p-3.5 space-y-3 overflow-y-auto shrink-0 max-h-[360px] lg:max-h-[720px]">
            <div className="flex items-center justify-between pb-2 border-b border-border-base">
              <span className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-accent">
                {sidePane === "find"
                  ? "Find & Replace"
                  : sidePane === "inspect"
                  ? "Document Stats"
                  : sidePane === "diff"
                  ? "Compare / Diff"
                  : sidePane === "outline"
                  ? "Navigation / Headings"
                  : "Advanced Text Tools"}
              </span>
              <button
                type="button"
                onClick={() => setSidePane("none")}
                className="px-1.5 py-0.5 rounded border border-border-base text-xs font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

            {sidePane === "outline" && (
              <div className="space-y-1.5">
                {headings.length === 0 ? (
                  <p className="text-xs text-text-secondary">
                    No headings yet. Use Heading 1, 2, or 3 in the Home tab to build a document outline.
                  </p>
                ) : (
                  headings.map((h) => (
                    <button
                      key={h.idx}
                      type="button"
                      onClick={() => {
                        const target = editorRef.current?.querySelectorAll("h1, h2, h3")[h.idx];
                        target?.scrollIntoView({ behavior: "smooth", block: "center" });
                      }}
                      className={`w-full text-left px-2 py-1 rounded hover:bg-bg-warm text-xs cursor-pointer truncate ${
                        h.tag === "H1" ? "font-bold" : h.tag === "H2" ? "pl-4 font-semibold" : "pl-6 text-text-secondary"
                      }`}
                    >
                      {h.text}
                    </button>
                  ))
                )}
              </div>
            )}

            {sidePane === "find" && (
              <div className="space-y-2">
                <input type="text" value={findQuery} onChange={(e) => setFindQuery(e.target.value)} placeholder="Find text or regex..." className="input text-xs" />
                <input type="text" value={replaceQuery} onChange={(e) => setReplaceQuery(e.target.value)} placeholder="Replace with..." className="input text-xs" />
                <div className="flex items-center gap-3 text-xs">
                  <label className="flex items-center gap-1 cursor-pointer"><input type="checkbox" checked={useRegex} onChange={(e) => setUseRegex(e.target.checked)} className="accent-accent" /> Regex</label>
                  <label className="flex items-center gap-1 cursor-pointer"><input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="accent-accent" /> Match Case</label>
                </div>
                <div className="font-mono text-[11px] text-text-secondary">
                  Matches: <strong>{findMatchCount}</strong>
                </div>
                <button type="button" onClick={runReplaceAll} disabled={!findQuery} className="w-full py-1.5 rounded bg-accent text-white text-xs font-bold disabled:opacity-40 cursor-pointer">Replace All</button>
              </div>
            )}

            {sidePane === "inspect" && (
              <div className="space-y-3">
                <div className="p-2.5 rounded bg-bg-warm border border-border-base text-xs space-y-1 font-mono">
                  <div className="flex justify-between"><span>Pages (est.):</span><strong>{stats.pages}</strong></div>
                  <div className="flex justify-between"><span>Words:</span><strong>{stats.words}</strong></div>
                  <div className="flex justify-between"><span>Characters:</span><strong>{stats.chars}</strong></div>
                  <div className="flex justify-between"><span>No spaces:</span><strong>{stats.charsNoSpace}</strong></div>
                  <div className="flex justify-between"><span>Sentences:</span><strong>{stats.sentences}</strong></div>
                  <div className="flex justify-between"><span>Paragraphs:</span><strong>{stats.paragraphs}</strong></div>
                  <div className="flex justify-between"><span>Reading time:</span><strong>~{stats.readMin} min</strong></div>
                </div>
                {topKeywords.length > 0 && (
                  <div className="space-y-1">
                    <div className="font-mono text-[10px] font-bold uppercase text-text-tertiary">Top Keywords</div>
                    <div className="flex flex-wrap gap-1">
                      {topKeywords.map(([w, c]) => (
                        <span key={w} className="px-1.5 py-0.5 rounded bg-bg-warm border border-border-base font-mono text-[10.5px]">{w} ({c})</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {sidePane === "diff" && (
              <div className="space-y-2">
                <textarea value={compareText} onChange={(e) => setCompareText(e.target.value)} placeholder="Paste baseline text to compare..." rows={6} className="input text-xs font-mono" />
                <button type="button" onClick={() => setCompareText(plainText)} className="w-full py-1.5 rounded border border-border-strong text-xs font-semibold cursor-pointer">Set Current as Baseline</button>
              </div>
            )}

            {sidePane === "tools" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-1.5">
                  <button type="button" onClick={() => {
                    try {
                      const bytes = new TextEncoder().encode(plainText);
                      let bin = "";
                      bytes.forEach((b) => { bin += String.fromCharCode(b); });
                      applyPlainTransform(btoa(bin));
                    } catch { onError?.("Base64 encode failed."); }
                  }} className="px-2 py-1.5 rounded border border-border-base hover:bg-bg-warm text-xs font-semibold cursor-pointer">Base64 Encode</button>
                  <button type="button" onClick={() => {
                    try {
                      const bin = atob(plainText.trim());
                      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
                      applyPlainTransform(new TextDecoder().decode(bytes));
                    } catch { onError?.("Invalid Base64."); }
                  }} className="px-2 py-1.5 rounded border border-border-base hover:bg-bg-warm text-xs font-semibold cursor-pointer">Base64 Decode</button>
                  <button type="button" onClick={() => applyPlainTransform(encodeURIComponent(plainText))} className="px-2 py-1.5 rounded border border-border-base hover:bg-bg-warm text-xs font-semibold cursor-pointer">URL Encode</button>
                  <button type="button" onClick={() => { try { applyPlainTransform(decodeURIComponent(plainText)); } catch { onError?.("Invalid URL encoding."); } }} className="px-2 py-1.5 rounded border border-border-base hover:bg-bg-warm text-xs font-semibold cursor-pointer">URL Decode</button>
                  <button type="button" onClick={() => { try { applyPlainTransform(JSON.stringify(JSON.parse(plainText), null, 2)); } catch { onError?.("Invalid JSON."); } }} className="px-2 py-1.5 rounded border border-border-base hover:bg-bg-warm text-xs font-semibold cursor-pointer">JSON Format</button>
                  <button type="button" onClick={() => { try { applyPlainTransform(JSON.stringify(JSON.parse(plainText))); } catch { onError?.("Invalid JSON."); } }} className="px-2 py-1.5 rounded border border-border-base hover:bg-bg-warm text-xs font-semibold cursor-pointer">JSON Minify</button>
                  <button type="button" onClick={() => void handleSha256()} className="px-2 py-1.5 rounded border border-border-base hover:bg-bg-warm text-xs font-semibold cursor-pointer">SHA-256 Hash</button>
                  <button type="button" onClick={() => applyPlainTransform(Array.from(plainText).reverse().join(""))} className="px-2 py-1.5 rounded border border-border-base hover:bg-bg-warm text-xs font-semibold cursor-pointer">Reverse Text</button>
                </div>
                <div className="pt-2 border-t border-border-base space-y-1.5">
                  <div className="font-mono text-[10px] font-bold uppercase text-text-tertiary">Extract &amp; Redact</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button type="button" onClick={() => applyPlainTransform((plainText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || []).join("\n"))} className="px-2 py-1.5 rounded border border-border-base hover:bg-bg-warm text-xs font-semibold cursor-pointer">Extract Emails</button>
                    <button type="button" onClick={() => applyPlainTransform((plainText.match(/https?:\/\/[^\s"'<>]+/g) || []).join("\n"))} className="px-2 py-1.5 rounded border border-border-base hover:bg-bg-warm text-xs font-semibold cursor-pointer">Extract URLs</button>
                    <button type="button" onClick={() => applyPlainTransform(plainText.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[REDACTED_EMAIL]"))} className="px-2 py-1.5 rounded border border-border-base hover:border-danger text-xs font-semibold cursor-pointer">Mask Emails</button>
                    <button type="button" onClick={() => applyPlainTransform(plainText.replace(/\+?\d[\d\s\-()]{7,}\d/g, "[REDACTED_PHONE]"))} className="px-2 py-1.5 rounded border border-border-base hover:border-danger text-xs font-semibold cursor-pointer">Mask Phones</button>
                  </div>
                  <div className="flex gap-1">
                    <input type="text" value={customRedact} onChange={(e) => setCustomRedact(e.target.value)} placeholder="Mask word..." className="input flex-1 text-xs" />
                    <button type="button" onClick={() => { if (!customRedact.trim()) return; const esc = customRedact.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); applyPlainTransform(plainText.replace(new RegExp(esc, "gi"), "██████")); }} className="px-2 py-1 rounded border border-border-strong text-xs font-bold cursor-pointer">Mask</button>
                  </div>
                </div>
                <div className="pt-2 border-t border-border-base space-y-1.5">
                  <div className="font-mono text-[10px] font-bold uppercase text-text-tertiary">Prefix / Suffix Lines</div>
                  <div className="grid grid-cols-2 gap-1">
                    <input type="text" value={linePrefix} onChange={(e) => setLinePrefix(e.target.value)} placeholder="Prefix" className="input text-xs" />
                    <input type="text" value={lineSuffix} onChange={(e) => setLineSuffix(e.target.value)} placeholder="Suffix" className="input text-xs" />
                  </div>
                  <button type="button" onClick={() => applyPlainTransform(plainText.split(/\r?\n/).map((l) => `${linePrefix}${l}${lineSuffix}`).join("\n"))} className="w-full py-1 rounded border border-border-strong text-xs font-semibold cursor-pointer">Apply Prefix / Suffix</button>
                </div>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* 5. Microsoft Word Bottom Status Bar */}
      <div className="bg-bg-warm border-t border-border-strong px-3 py-1 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-text-secondary">
        <div className="flex flex-wrap items-center gap-3">
          <span>Page {Math.min(currentPage, viewMode === "print" ? visualPages : stats.pages)} of {viewMode === "print" ? visualPages : stats.pages}</span>
          <span>{stats.words} words</span>
          <span>{stats.chars} chars</span>
          <span>{formatBytes(stats.byteLen)}</span>
          <span className="hidden sm:inline text-emerald-600 font-semibold">Auto-Saved</span>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setViewMode("print")} className={`px-1.5 py-0.5 rounded cursor-pointer ${viewMode === "print" ? "bg-bg-surface font-bold text-accent" : ""}`}>Print</button>
          <button type="button" onClick={() => setViewMode("web")} className={`px-1.5 py-0.5 rounded cursor-pointer ${viewMode === "web" ? "bg-bg-surface font-bold text-accent" : ""}`}>Web</button>
          <button type="button" onClick={() => setZoom((z) => Math.max(50, z - 10))} className="px-1.5 font-bold cursor-pointer">-</button>
          <input
            type="range"
            min={50}
            max={200}
            step={5}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Zoom"
            className="w-20 accent-accent cursor-pointer"
          />
          <button type="button" onClick={() => setZoom((z) => Math.min(200, z + 10))} className="px-1.5 font-bold cursor-pointer">+</button>
          <span className="w-9 text-right font-bold">{zoom}%</span>
        </div>
      </div>

      {/* Export Modal */}
      {exportOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[10000] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-bg-surface border-2 border-border-strong rounded-xs p-5 space-y-4 shadow-[6px_6px_0px_var(--shadow-color)]">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-sm font-extrabold uppercase tracking-wider">Save &amp; Export Document</h3>
                <button type="button" onClick={() => setExportOpen(false)} className="px-2 py-0.5 border border-border-strong rounded-xs text-xs font-bold cursor-pointer">×</button>
              </div>
              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] font-bold uppercase text-text-tertiary">File Name</label>
                <input type="text" value={fileName} onChange={(e) => setFileName(e.target.value)} className="input text-xs font-mono" />
              </div>
              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] font-bold uppercase text-text-tertiary">Format</label>
                <div className="grid grid-cols-5 gap-1.5">
                  {(["docx", "pdf", "html", "md", "txt"] as ExportFmt[]).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setExportFmt(fmt)}
                      className={`py-2 rounded-xs border-2 border-border-strong font-mono text-xs font-bold uppercase cursor-pointer ${
                        exportFmt === fmt ? "bg-accent text-white" : "bg-bg-warm"
                      }`}
                    >
                      .{fmt}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                disabled={exporting}
                onClick={() => void handleExport()}
                className="w-full py-2.5 rounded-xs border-2 border-border-strong bg-accent text-white font-mono text-xs font-extrabold uppercase tracking-wider cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {exporting && (
                  <span className="inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                )}
                {exporting ? `Exporting .${exportFmt.toUpperCase()}...` : `Download .${exportFmt.toUpperCase()}`}
              </button>
              {exportFmt === "pdf" && (
                <button
                  type="button"
                  onClick={() => {
                    setExportOpen(false);
                    handlePrint();
                  }}
                  className="w-full py-2 rounded-xs border border-border-strong bg-bg-warm hover:bg-bg-elevated font-mono text-[11px] font-bold uppercase tracking-wider cursor-pointer"
                >
                  Or Save Crisp Vector PDF (Print Dialog)
                </button>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
