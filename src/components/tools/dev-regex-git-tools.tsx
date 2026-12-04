"use client";

import { useEffect, useMemo, useState } from "react";
import type { ToolUIProps } from "../tool-registry";

export type DevRegexGitKind =
  | "regex-tester"
  | "regex-library"
  | "regex-escape"
  | "regex-splitter"
  | "regex-match-extractor"
  | "diff-checker"
  | "cron-helper"
  | "chmod-calculator"
  | "git-commands"
  | "gitignore-generator"
  | "conventional-commit"
  | "git-branch-name"
  | "semver-calculator"
  | "semver-parser"
  | "github-url-parser"
  | "mime-lookup"
  | "user-agent"
  | "browser-info"
  | "keyboard-tester"
  | "ascii-table"
  | "timestamp-converter"
  | "unix-timestamp";

const REGEX_PRESETS = [
  ["Email", "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}"],
  ["URL (http/s)", "https?:\\/\\/[^\\s]+"],
  ["IPv4 Address", "\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b"],
  ["ISO Date (YYYY-MM-DD)", "\\b\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])\\b"],
  ["Hex Color", "#(?:[0-9a-fA-F]{3}){1,2}\\b"],
  ["UUID v4", "[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}"],
];

const GIT_RECIPES = [
  ["Undo last commit (keep changes)", "git reset --soft HEAD~1"],
  ["Discard all local changes", "git restore ."],
  ["Create & switch branch", "git switch -c feat/my-feature"],
  ["Amend last commit message", "git commit --amend -m \"new message\""],
  ["Stash untracked + tracked", "git stash -u"],
  ["Interactive rebase last 3", "git rebase -i HEAD~3"],
];

const GITIGNORE_TEMPLATES: Record<string, string> = {
  Node: "node_modules/\ndist/\n.env\nnpm-debug.log*",
  "Next.js": ".next/\nout/\n.env*.local",
  Python: "__pycache__/\n*.py[cod]\n.venv/\nvenv/",
  Go: "bin/\n*.exe\n*.test",
  Rust: "target/\nCargo.lock",
  macOS: ".DS_Store\n.AppleDouble",
  Windows: "Thumbs.db\nDesktop.ini",
  VSCode: ".vscode/*\n!.vscode/extensions.json",
};

const MIME_TYPES: Array<[string, string]> = [
  [".json", "application/json"],
  [".pdf", "application/pdf"],
  [".html", "text/html"],
  [".css", "text/css"],
  [".js", "application/javascript"],
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".webp", "image/webp"],
  [".svg", "image/svg+xml"],
  [".csv", "text/csv"],
  [".zip", "application/zip"],
  [".mp4", "video/mp4"],
  [".mp3", "audio/mpeg"],
  [".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
];

export function DevRegexGitTool({
  kind,
}: ToolUIProps & { kind: DevRegexGitKind }) {
  const [pattern, setPattern] = useState("\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState("Email support@fileswow.com or admin@example.org for help.");
  const [textB, setTextB] = useState("Email support@fileswow.com or team@example.org for instant help.");
  const [cronExpr, setCronExpr] = useState("0 9 * * 1-5");
  const [chmodOctal, setChmodOctal] = useState(0o755);
  const [gitStacks, setGitStacks] = useState<string[]>(["Node", "Next.js", "macOS"]);
  const [commitType, setCommitType] = useState("feat");
  const [commitScope, setCommitScope] = useState("tools");
  const [commitMsg, setCommitMsg] = useState("add developer tools suite");
  const [commitBreak, setCommitBreak] = useState(false);
  const [ticketId, setTicketId] = useState("FW-142");
  const [branchDesc, setBranchDesc] = useState("add developer tools");
  const [semverA, setSemverA] = useState("1.4.2");
  const [semverB, setSemverB] = useState("1.5.0");
  const [ghUrl, setGhUrl] = useState("https://github.com/vercel/next.js/blob/canary/package.json");
  const [uaInput, setUaInput] = useState(() => (typeof navigator !== "undefined" ? navigator.userAgent : ""));
  const [lastKey, setLastKey] = useState<{ key: string; code: string; mods: string } | null>(null);
  const [epochInput, setEpochInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));
  const [filterQ, setFilterQ] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (kind !== "unix-timestamp") return;
    const id = setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(id);
  }, [kind]);

  useEffect(() => {
    if (kind !== "keyboard-tester") return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      const mods = [e.ctrlKey && "Ctrl", e.shiftKey && "Shift", e.altKey && "Alt", e.metaKey && "Meta"]
        .filter(Boolean)
        .join(" + ");
      setLastKey({ key: e.key, code: e.code, mods: mods || "None" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [kind]);

  const copyVal = async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore
    }
  };

  if (kind === "regex-tester" || kind === "regex-splitter" || kind === "regex-match-extractor") {
    let matches: string[] = [];
    let regexErr = "";
    try {
      const re = new RegExp(pattern, flags.includes("g") ? flags : `${flags}g`);
      if (kind === "regex-splitter") {
        matches = text.split(new RegExp(pattern, flags));
      } else {
        matches = [...text.matchAll(re)].map((m) => m[0]);
      }
    } catch (e) {
      regexErr = e instanceof Error ? e.message : "Invalid regex";
    }
    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input type="text" value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="Regex pattern" className="input flex-1 font-mono text-[13px]" />
          <input type="text" value={flags} onChange={(e) => setFlags(e.target.value)} placeholder="flags (g,i,m)" className="input sm:w-28 font-mono text-[13px]" />
        </div>
        {regexErr && <p className="font-mono text-danger text-sm">{regexErr}</p>}
        <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} className="input font-mono text-[13px]" />
        <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong space-y-2">
          <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">
            {kind === "regex-splitter" ? `Split Parts (${matches.length})` : `Matches (${matches.length})`}
          </span>
          <pre className="p-3 rounded-xs bg-bg-surface border border-border-strong font-mono text-[12.5px] max-h-56 overflow-y-auto">
            {matches.join("\n") || "(no matches)"}
          </pre>
        </div>
      </div>
    );
  }

  if (kind === "regex-escape") {
    const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return (
      <div className="space-y-4">
        <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} className="input font-mono text-[13px]" />
        <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong flex items-center justify-between gap-3">
          <code className="font-mono text-[13px] break-all">{escaped}</code>
          <button type="button" onClick={() => copyVal(escaped)} className="btn-primary !min-h-8 px-3 py-1 text-[12px]">{copied ? "Copied ✓" : "Copy"}</button>
        </div>
      </div>
    );
  }

  if (kind === "regex-library" || kind === "git-commands" || kind === "mime-lookup") {
    const items = kind === "regex-library" ? REGEX_PRESETS : kind === "git-commands" ? GIT_RECIPES : MIME_TYPES;
    const q = filterQ.trim().toLowerCase();
    const filtered = items.filter(([a, b]) => !q || a.toLowerCase().includes(q) || b.toLowerCase().includes(q));
    return (
      <div className="space-y-4">
        <input type="search" value={filterQ} onChange={(e) => setFilterQ(e.target.value)} placeholder="Filter..." className="input" />
        <div className="rounded-xs border-2 border-border-strong divide-y divide-border-strong bg-bg-surface">
          {filtered.map(([label, val]) => (
            <div key={label} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-bold text-[13.5px] text-text-primary">{label}</span>
              <div className="flex items-center gap-2">
                <code className="font-mono text-[12px] bg-bg-warm px-2 py-1 border border-border-strong break-all">{val}</code>
                <button type="button" onClick={() => copyVal(val)} className="btn-secondary !min-h-7 px-2.5 py-0.5 text-[11px]">Copy</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === "diff-checker") {
    const aLines = text.split(/\r?\n/);
    const bLines = textB.split(/\r?\n/);
    const max = Math.max(aLines.length, bLines.length);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} className="input font-mono text-[12.5px]" />
          <textarea rows={6} value={textB} onChange={(e) => setTextB(e.target.value)} className="input font-mono text-[12.5px]" />
        </div>
        <div className="rounded-xs border-2 border-border-strong bg-bg-surface divide-y divide-border-strong/30 font-mono text-[12.5px]">
          {Array.from({ length: max }, (_, i) => {
            const same = aLines[i] === bLines[i];
            if (same) return <div key={i} className="px-3 py-1 text-text-secondary">  {aLines[i]}</div>;
            return (
              <div key={i}>
                {aLines[i] !== undefined && <div className="px-3 py-1 bg-accent/15">- {aLines[i]}</div>}
                {bLines[i] !== undefined && <div className="px-3 py-1 bg-success/15">+ {bLines[i]}</div>}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (kind === "cron-helper") {
    const parts = cronExpr.trim().split(/\s+/);
    const labels = ["Minute", "Hour", "Day (Month)", "Month", "Day (Week)"];
    return (
      <div className="space-y-4">
        <input type="text" value={cronExpr} onChange={(e) => setCronExpr(e.target.value)} className="input font-mono text-[16px]" />
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {labels.map((l, i) => (
            <div key={l} className="p-3 rounded-xs bg-bg-warm border-2 border-border-strong text-center">
              <p className="font-mono text-[10.5px] font-bold uppercase text-text-secondary">{l}</p>
              <p className="font-mono text-[18px] font-bold text-accent mt-1">{parts[i] ?? "*"}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === "chmod-calculator") {
    const octalStr = chmodOctal.toString(8).padStart(3, "0");
    const sym = [6, 3, 0]
      .map((shift) => {
        const v = (chmodOctal >> shift) & 7;
        return `${v & 4 ? "r" : "-"}${v & 2 ? "w" : "-"}${v & 1 ? "x" : "-"}`;
      })
      .join("");
    const toggleBit = (bit: number) => setChmodOctal((prev) => prev ^ bit);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            ["Owner", 6],
            ["Group", 3],
            ["Public", 0],
          ].map(([label, shift]) => (
            <div key={String(label)} className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong space-y-2">
              <p className="font-mono text-[11px] font-bold uppercase">{label}</p>
              {[
                ["Read", 4],
                ["Write", 2],
                ["Execute", 1],
              ].map(([perm, bit]) => {
                const mask = Number(bit) << Number(shift);
                return (
                  <label key={String(perm)} className="flex items-center gap-2 text-[13px] cursor-pointer">
                    <input type="checkbox" checked={Boolean(chmodOctal & mask)} onChange={() => toggleBit(mask)} />
                    <span>{perm}</span>
                  </label>
                );
              })}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong"><p className="font-mono text-[11px] uppercase text-text-secondary">Octal</p><p className="font-mono text-[24px] font-bold text-accent">{octalStr}</p></div>
          <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong"><p className="font-mono text-[11px] uppercase text-text-secondary">Symbolic</p><p className="font-mono text-[24px] font-bold">{sym}</p></div>
        </div>
      </div>
    );
  }

  if (kind === "gitignore-generator") {
    const out = gitStacks.map((s) => `# ${s}\n${GITIGNORE_TEMPLATES[s] ?? ""}`).join("\n\n");
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {Object.keys(GITIGNORE_TEMPLATES).map((s) => {
            const active = gitStacks.includes(s);
            return (
              <button key={s} type="button" onClick={() => setGitStacks((p) => (active ? p.filter((x) => x !== s) : [...p, s]))} className={`px-3 py-1.5 rounded-xs border-2 border-border-strong font-mono text-[12px] font-bold cursor-pointer ${active ? "bg-text-primary text-bg-surface" : "bg-bg-warm"}`}>
                {s}
              </button>
            );
          })}
        </div>
        <textarea rows={10} readOnly value={out} className="input !min-h-[220px] font-mono text-[12.5px] bg-bg-warm" />
        <button type="button" onClick={() => copyVal(out)} className="btn-primary">{copied ? "Copied ✓" : "Copy .gitignore"}</button>
      </div>
    );
  }

  if (kind === "conventional-commit" || kind === "git-branch-name") {
    const out =
      kind === "conventional-commit"
        ? `${commitType}${commitScope ? `(${commitScope})` : ""}${commitBreak ? "!" : ""}: ${commitMsg}`
        : `${commitType}/${ticketId ? `${ticketId.toLowerCase()}-` : ""}${branchDesc.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select value={commitType} onChange={(e) => setCommitType(e.target.value)} className="input font-mono">
            {["feat", "fix", "chore", "docs", "refactor", "test", "perf"].map((t) => <option key={t}>{t}</option>)}
          </select>
          {kind === "conventional-commit" ? (
            <>
              <input type="text" value={commitScope} onChange={(e) => setCommitScope(e.target.value)} placeholder="scope" className="input font-mono" />
              <input type="text" value={commitMsg} onChange={(e) => setCommitMsg(e.target.value)} placeholder="description" className="input" />
            </>
          ) : (
            <>
              <input type="text" value={ticketId} onChange={(e) => setTicketId(e.target.value)} placeholder="Ticket ID" className="input font-mono" />
              <input type="text" value={branchDesc} onChange={(e) => setBranchDesc(e.target.value)} placeholder="Branch description" className="input" />
            </>
          )}
        </div>
        {kind === "conventional-commit" && (
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={commitBreak} onChange={(e) => setCommitBreak(e.target.checked)} />
            <span>Breaking Change (!)</span>
          </label>
        )}
        <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong flex items-center justify-between gap-3">
          <code className="font-mono text-[14px] font-bold text-accent">{out}</code>
          <button type="button" onClick={() => copyVal(out)} className="btn-primary !min-h-8 px-3 py-1 text-[12px]">{copied ? "Copied ✓" : "Copy"}</button>
        </div>
      </div>
    );
  }

  if (kind === "semver-calculator" || kind === "semver-parser") {
    const parse = (v: string) => {
      const m = v.trim().replace(/^v/, "").match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/);
      if (!m) return null;
      return { major: Number(m[1]), minor: Number(m[2]), patch: Number(m[3]), pre: m[4] || "—", build: m[5] || "—" };
    };
    const pa = parse(semverA);
    const pb = parse(semverB);
    let cmp = "Invalid";
    if (pa && pb) {
      if (pa.major !== pb.major) cmp = pa.major > pb.major ? `${semverA} > ${semverB}` : `${semverA} < ${semverB}`;
      else if (pa.minor !== pb.minor) cmp = pa.minor > pb.minor ? `${semverA} > ${semverB}` : `${semverA} < ${semverB}`;
      else if (pa.patch !== pb.patch) cmp = pa.patch > pb.patch ? `${semverA} > ${semverB}` : `${semverA} < ${semverB}`;
      else cmp = `${semverA} == ${semverB}`;
    }
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input type="text" value={semverA} onChange={(e) => setSemverA(e.target.value)} className="input font-mono" />
          {kind === "semver-calculator" && <input type="text" value={semverB} onChange={(e) => setSemverB(e.target.value)} className="input font-mono" />}
        </div>
        {pa && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {[
              ["Major", String(pa.major)],
              ["Minor", String(pa.minor)],
              ["Patch", String(pa.patch)],
              ["Pre-release", pa.pre],
              ["Build", pa.build],
            ].map(([l, v]) => (
              <div key={l} className="p-3 rounded-xs bg-bg-warm border-2 border-border-strong">
                <p className="font-mono text-[10px] uppercase text-text-secondary">{l}</p>
                <p className="font-mono text-[16px] font-bold text-accent">{v}</p>
              </div>
            ))}
          </div>
        )}
        {kind === "semver-calculator" && (
          <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong font-mono text-[15px] font-bold">
            Comparison: {cmp}
          </div>
        )}
      </div>
    );
  }

  if (kind === "github-url-parser") {
    let info: Array<[string, string]> = [];
    try {
      const u = new URL(ghUrl);
      const parts = u.pathname.split("/").filter(Boolean);
      const [owner, repo, , branch, ...rest] = parts;
      if (owner && repo) {
        info = [
          ["Owner", owner],
          ["Repository", repo],
          ["Branch", branch || "main"],
          ["Path", rest.join("/") || "(root)"],
          ["Git Clone", `https://github.com/${owner}/${repo}.git`],
          ["Raw URL", branch && rest.length ? `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${rest.join("/")}` : "—"],
        ];
      }
    } catch {
      info = [];
    }
    return (
      <div className="space-y-4">
        <input type="url" value={ghUrl} onChange={(e) => setGhUrl(e.target.value)} className="input font-mono text-[13px]" />
        <div className="rounded-xs border-2 border-border-strong divide-y divide-border-strong bg-bg-surface">
          {info.map(([k, v]) => (
            <div key={k} className="p-3 flex justify-between gap-4 font-mono text-[12.5px]">
              <span className="font-bold text-text-secondary">{k}</span>
              <span className="text-text-primary break-all">{v}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === "user-agent" || kind === "browser-info") {
    const rows =
      kind === "user-agent"
        ? [
            ["Browser", /Edg\//.test(uaInput) ? "Edge" : /Chrome\//.test(uaInput) ? "Chrome" : /Firefox\//.test(uaInput) ? "Firefox" : /Safari\//.test(uaInput) ? "Safari" : "Other"],
            ["OS", /Windows/.test(uaInput) ? "Windows" : /Mac OS/.test(uaInput) ? "macOS" : /Linux/.test(uaInput) ? "Linux" : /Android|iPhone/.test(uaInput) ? "Mobile" : "Other"],
            ["Engine", /AppleWebKit/.test(uaInput) ? "WebKit / Blink" : /Gecko\//.test(uaInput) ? "Gecko" : "Unknown"],
          ]
        : typeof window !== "undefined"
          ? [
              ["Screen", `${window.screen.width} × ${window.screen.height}`],
              ["Viewport", `${window.innerWidth} × ${window.innerHeight}`],
              ["Pixel Ratio", `${window.devicePixelRatio}x`],
              ["Language", navigator.language],
              ["CPU Cores", String(navigator.hardwareConcurrency || "Unknown")],
              ["Online", String(navigator.onLine)],
            ]
          : [];
    return (
      <div className="space-y-4">
        {kind === "user-agent" && (
          <input type="text" value={uaInput} onChange={(e) => setUaInput(e.target.value)} className="input font-mono text-[12.5px]" />
        )}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {rows.map(([l, v]) => (
            <div key={l} className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong">
              <p className="font-mono text-[10.5px] font-bold uppercase text-text-secondary">{l}</p>
              <p className="font-mono text-[15px] font-bold text-text-primary mt-1">{v}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === "keyboard-tester") {
    return (
      <div className="p-8 rounded-xs bg-bg-warm border-2 border-border-strong text-center space-y-3">
        <p className="font-mono text-[12px] font-bold uppercase text-text-secondary">Press any key on your keyboard</p>
        <p className="font-mono text-[36px] font-bold text-accent">{lastKey ? lastKey.key : "—"}</p>
        {lastKey && (
          <p className="font-mono text-[13px] text-text-primary">
            code: <strong>{lastKey.code}</strong> · modifiers: <strong>{lastKey.mods}</strong>
          </p>
        )}
      </div>
    );
  }

  if (kind === "ascii-table") {
    const rows = Array.from({ length: 95 }, (_, idx) => idx + 32);
    return (
      <div className="rounded-xs border-2 border-border-strong overflow-hidden">
        <div className="max-h-96 overflow-y-auto">
          <table className="w-full text-left border-collapse font-mono text-[12.5px]">
            <thead className="sticky top-0 bg-bg-warm border-b-2 border-border-strong">
              <tr>
                <th className="px-3 py-2">Dec</th>
                <th className="px-3 py-2">Hex</th>
                <th className="px-3 py-2">Oct</th>
                <th className="px-3 py-2">Bin</th>
                <th className="px-3 py-2">Char</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-strong bg-bg-surface">
              {rows.map((code) => (
                <tr key={code}>
                  <td className="px-3 py-1.5">{code}</td>
                  <td className="px-3 py-1.5 text-accent font-bold">0x{code.toString(16).toUpperCase()}</td>
                  <td className="px-3 py-1.5">{code.toString(8)}</td>
                  <td className="px-3 py-1.5">{code.toString(2).padStart(8, "0")}</td>
                  <td className="px-3 py-1.5 font-bold">{code === 32 ? "SPACE" : String.fromCharCode(code)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Timestamp Converter & Unix Timestamp
  const numTs = Number(epochInput);
  const d = Number.isFinite(numTs)
    ? new Date(epochInput.trim().length > 11 ? numTs : numTs * 1000)
    : new Date();
  const validDate = !Number.isNaN(d.getTime());

  return (
    <div className="space-y-4">
      {kind === "unix-timestamp" && (
        <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong flex items-center justify-between">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase text-text-secondary">Current Unix Epoch (Seconds)</p>
            <p className="font-mono text-[28px] font-bold text-accent">{nowSec}</p>
          </div>
          <button type="button" onClick={() => copyVal(String(nowSec))} className="btn-primary">
            {copied ? "Copied ✓" : "Copy Epoch"}
          </button>
        </div>
      )}
      <div>
        <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">Unix Timestamp (sec or ms)</label>
        <input type="text" value={epochInput} onChange={(e) => setEpochInput(e.target.value)} className="input font-mono" />
      </div>
      {validDate && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xs bg-bg-warm border-2 border-border-strong"><p className="font-mono text-[10.5px] uppercase text-text-secondary">ISO 8601 (UTC)</p><p className="font-mono text-[13.5px] font-bold mt-1">{d.toISOString()}</p></div>
          <div className="p-3.5 rounded-xs bg-bg-warm border-2 border-border-strong"><p className="font-mono text-[10.5px] uppercase text-text-secondary">Local Time</p><p className="font-mono text-[13.5px] font-bold mt-1">{d.toLocaleString()}</p></div>
        </div>
      )}
    </div>
  );
}
