"use client";

import { useMemo, useState } from "react";
import type { ToolUIProps } from "../tool-registry";

export type TextAnalysisKind =
  | "word-counter"
  | "character-counter"
  | "reading-time"
  | "text-analyzer"
  | "sentence-counter"
  | "paragraph-counter"
  | "line-counter"
  | "duplicate-word-finder"
  | "repeated-phrase-finder"
  | "whitespace-visualizer"
  | "unicode-inspector";

function formatDuration(minutesFloat: number): string {
  if (minutesFloat <= 0) return "0s";
  const totalSec = Math.round(minutesFloat * 60);
  if (totalSec < 60) return `${totalSec}s`;
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

export function TextAnalysisTool({
  kind,
}: ToolUIProps & { kind: TextAnalysisKind }) {
  const [text, setText] = useState(() => {
    if (kind === "duplicate-word-finder") {
      return "The quick brown fox jumps over the the lazy dog. The fox was very very fast.";
    }
    if (kind === "whitespace-visualizer") {
      return "Hello\tworld!\u00A0Trailing spaces   \nSecond\u200Bline\n";
    }
    if (kind === "unicode-inspector") {
      return "FilesWow 🚀 — café €100";
    }
    return "FilesWow runs completely in your browser. Your documents never leave your device, so sensitive contracts and drafts stay private.\n\nPaste or type your own text here to inspect live metrics.";
  });
  const [wpm, setWpm] = useState(225);

  const stats = useMemo(() => {
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, "").length;
    const bytes = new TextEncoder().encode(text).length;
    const wordsArr = text.trim() ? text.trim().split(/\s+/) : [];
    const words = wordsArr.length;
    const linesArr = text === "" ? [] : text.split(/\r?\n/);
    const lines = linesArr.length;
    const nonEmptyLines = linesArr.filter((l) => l.trim().length > 0).length;
    const blankLines = lines - nonEmptyLines;
    const longestLine = linesArr.reduce((m, l) => Math.max(m, l.length), 0);
    const paragraphs = text.trim()
      ? text.trim().split(/\n\s*\n+/).filter((p) => p.trim().length > 0).length
      : 0;
    const sentencesArr = text.trim()
      ? text
          .split(/[.!?]+(?:\s|$)/)
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    const sentences = sentencesArr.length;
    const avgWordsPerSentence = sentences > 0 ? (words / sentences).toFixed(1) : "0";
    const avgWordsPerParagraph = paragraphs > 0 ? (words / paragraphs).toFixed(1) : "0";
    const readingMins = words / Math.max(60, wpm);
    const speakingMins = words / 135;

    // Word frequency
    const freqMap = new Map<string, number>();
    const cleanTokens = text.toLowerCase().match(/[a-z0-9']+/g) ?? [];
    for (const tok of cleanTokens) {
      freqMap.set(tok, (freqMap.get(tok) ?? 0) + 1);
    }
    const topWords = [...freqMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12);

    // Consecutive duplicates ("the the")
    const consecutiveDupes: Array<{ word: string; index: number }> = [];
    const rawWordMatches = [...text.matchAll(/\b([a-zA-Z0-9']+)\b/g)];
    for (let i = 1; i < rawWordMatches.length; i++) {
      if (rawWordMatches[i][1].toLowerCase() === rawWordMatches[i - 1][1].toLowerCase()) {
        consecutiveDupes.push({ word: rawWordMatches[i][1], index: i });
      }
    }

    // Repeated 2-word & 3-word phrases
    const phraseMap = new Map<string, number>();
    for (let i = 0; i < cleanTokens.length - 1; i++) {
      const bi = `${cleanTokens[i]} ${cleanTokens[i + 1]}`;
      phraseMap.set(bi, (phraseMap.get(bi) ?? 0) + 1);
      if (i < cleanTokens.length - 2) {
        const tri = `${cleanTokens[i]} ${cleanTokens[i + 1]} ${cleanTokens[i + 2]}`;
        phraseMap.set(tri, (phraseMap.get(tri) ?? 0) + 1);
      }
    }
    const repeatedPhrases = [...phraseMap.entries()]
      .filter(([, c]) => c > 1)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15);

    return {
      chars,
      charsNoSpaces,
      bytes,
      words,
      lines,
      nonEmptyLines,
      blankLines,
      longestLine,
      paragraphs,
      sentences,
      avgWordsPerSentence,
      avgWordsPerParagraph,
      readingTime: formatDuration(readingMins),
      speakingTime: formatDuration(speakingMins),
      topWords,
      consecutiveDupes,
      repeatedPhrases,
    };
  }, [text, wpm]);

  const kpis = useMemo(() => {
    switch (kind) {
      case "character-counter":
        return [
          { label: "Characters", value: String(stats.chars), accent: true },
          { label: "No Spaces", value: String(stats.charsNoSpaces) },
          { label: "UTF-8 Bytes", value: String(stats.bytes) },
          { label: "Words", value: String(stats.words) },
        ];
      case "reading-time":
        return [
          { label: "Reading Time", value: stats.readingTime, accent: true },
          { label: "Speaking Time", value: stats.speakingTime },
          { label: "Words", value: String(stats.words) },
          { label: "Speed (WPM)", value: String(wpm) },
        ];
      case "sentence-counter":
        return [
          { label: "Sentences", value: String(stats.sentences), accent: true },
          { label: "Avg Words / Sentence", value: stats.avgWordsPerSentence },
          { label: "Words", value: String(stats.words) },
          { label: "Characters", value: String(stats.chars) },
        ];
      case "paragraph-counter":
        return [
          { label: "Paragraphs", value: String(stats.paragraphs), accent: true },
          { label: "Avg Words / Para", value: stats.avgWordsPerParagraph },
          { label: "Words", value: String(stats.words) },
          { label: "Sentences", value: String(stats.sentences) },
        ];
      case "line-counter":
        return [
          { label: "Total Lines", value: String(stats.lines), accent: true },
          { label: "Non-Empty", value: String(stats.nonEmptyLines) },
          { label: "Blank Lines", value: String(stats.blankLines) },
          { label: "Longest Line", value: `${stats.longestLine} ch` },
        ];
      default:
        return [
          { label: "Words", value: String(stats.words), accent: true },
          { label: "Characters", value: String(stats.chars) },
          { label: "Sentences", value: String(stats.sentences) },
          { label: "Reading Time", value: stats.readingTime },
        ];
    }
  }, [kind, stats, wpm]);

  const unicodeRows = useMemo(() => {
    if (kind !== "unicode-inspector") return [];
    const encoder = new TextEncoder();
    return Array.from(text).slice(0, 120).map((ch, idx) => {
      const cp = ch.codePointAt(0) ?? 0;
      const hex = `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`;
      const utf8 = Array.from(encoder.encode(ch))
        .map((b) => b.toString(16).toUpperCase().padStart(2, "0"))
        .join(" ");
      const type =
        /\s/.test(ch)
          ? "Whitespace"
          : /[a-zA-Z]/.test(ch)
            ? "ASCII Letter"
            : /[0-9]/.test(ch)
              ? "Digit"
              : cp > 0x7f
                ? "Unicode / Emoji"
                : "Punctuation / Symbol";
      return { idx: idx + 1, ch: ch === "\n" ? "\\n" : ch === "\t" ? "\\t" : ch, hex, utf8, type };
    });
  }, [kind, text]);

  return (
    <div className="space-y-5">
      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="p-3.5 rounded-xs bg-bg-warm border-2 border-border-strong shadow-[2px_2px_0px_var(--shadow-color)]"
          >
            <p className="font-mono text-[10.5px] font-bold uppercase text-text-secondary">
              {k.label}
            </p>
            <p
              className={`font-mono text-[22px] font-bold mt-0.5 ${
                k.accent ? "text-accent" : "text-text-primary"
              }`}
            >
              {k.value}
            </p>
          </div>
        ))}
      </div>

      {kind === "reading-time" && (
        <div className="flex flex-wrap items-center gap-3 p-3 rounded-xs bg-bg-warm border-2 border-border-strong">
          <label htmlFor="wpm-range" className="font-mono text-[11.5px] font-bold uppercase text-text-primary">
            Reading Speed: {wpm} WPM
          </label>
          <input
            id="wpm-range"
            type="range"
            min={100}
            max={400}
            step={5}
            value={wpm}
            onChange={(e) => setWpm(Number(e.target.value))}
            className="flex-1 min-w-[160px]"
          />
        </div>
      )}

      {/* Text Input */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="font-mono text-[11px] font-bold uppercase text-text-secondary">
            Input Text
          </label>
          {text && (
            <button
              type="button"
              onClick={() => setText("")}
              className="font-mono text-[11px] font-bold uppercase text-accent hover:underline cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
        <textarea
          rows={7}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste your text here..."
          className="input !min-h-[170px] font-sans leading-relaxed"
        />
      </div>

      {/* Specialized Output Panels */}
      {kind === "whitespace-visualizer" && (
        <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong space-y-2">
          <p className="font-mono text-[11px] font-bold uppercase text-text-secondary">
            Visualized Characters (· space, → tab, ↵ newline, ⍽ NBSP, ◌ zero-width)
          </p>
          <pre className="p-3 rounded-xs bg-bg-surface border border-border-strong font-mono text-[13px] whitespace-pre-wrap break-all text-text-primary">
            {Array.from(text)
              .map((ch) => {
                if (ch === " ") return "·";
                if (ch === "\t") return "→   ";
                if (ch === "\n") return "↵\n";
                if (ch === "\u00A0") return "⍽";
                if (ch === "\u200B" || ch === "\uFEFF") return "◌";
                return ch;
              })
              .join("")}
          </pre>
        </div>
      )}

      {(kind === "text-analyzer" || kind === "duplicate-word-finder") && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {kind === "duplicate-word-finder" && (
            <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong">
              <p className="font-mono text-[11px] font-bold uppercase text-text-secondary mb-2">
                Consecutive Doubles ({stats.consecutiveDupes.length})
              </p>
              {stats.consecutiveDupes.length === 0 ? (
                <p className="text-[13px] text-text-secondary">No consecutive duplicate words found.</p>
              ) : (
                <ul className="space-y-1">
                  {stats.consecutiveDupes.map((d, i) => (
                    <li key={i} className="font-mono text-[13px] font-bold text-accent">
                      &ldquo;{d.word} {d.word}&rdquo;
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong">
            <p className="font-mono text-[11px] font-bold uppercase text-text-secondary mb-2">
              Most Frequent Words
            </p>
            <div className="flex flex-wrap gap-1.5">
              {stats.topWords.map(([w, count]) => (
                <span
                  key={w}
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-xs bg-bg-surface border border-border-strong font-mono text-[12px]"
                >
                  <span className="font-bold text-text-primary">{w}</span>
                  <span className="text-accent font-bold">{count}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {kind === "repeated-phrase-finder" && (
        <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong">
          <p className="font-mono text-[11px] font-bold uppercase text-text-secondary mb-2">
            Repeated 2–3 Word Phrases ({stats.repeatedPhrases.length})
          </p>
          {stats.repeatedPhrases.length === 0 ? (
            <p className="text-[13px] text-text-secondary">No repeated phrases detected yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {stats.repeatedPhrases.map(([phrase, count]) => (
                <span
                  key={phrase}
                  className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xs bg-bg-surface border border-border-strong font-mono text-[12px]"
                >
                  <span className="text-text-primary font-semibold">{phrase}</span>
                  <span className="text-accent font-bold">×{count}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {kind === "unicode-inspector" && unicodeRows.length > 0 && (
        <div className="rounded-xs border-2 border-border-strong overflow-hidden">
          <div className="max-h-72 overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-bg-warm border-b-2 border-border-strong">
                <tr>
                  <th className="px-3 py-2 font-mono text-[11px] font-bold uppercase">Char</th>
                  <th className="px-3 py-2 font-mono text-[11px] font-bold uppercase">Code Point</th>
                  <th className="px-3 py-2 font-mono text-[11px] font-bold uppercase">UTF-8 Hex</th>
                  <th className="px-3 py-2 font-mono text-[11px] font-bold uppercase">Category</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-strong bg-bg-surface">
                {unicodeRows.map((r) => (
                  <tr key={r.idx}>
                    <td className="px-3 py-1.5 font-mono text-[14px] font-bold">{r.ch}</td>
                    <td className="px-3 py-1.5 font-mono text-[12px] text-accent font-bold">{r.hex}</td>
                    <td className="px-3 py-1.5 font-mono text-[12px] text-text-secondary">{r.utf8}</td>
                    <td className="px-3 py-1.5 font-mono text-[11.5px] text-text-secondary">{r.type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
