"use client";

import { useMemo, useState } from "react";
import JSZip from "jszip";
import type { ToolUIProps } from "../tool-registry";
import { DropZone } from "../drop-zone";

export type DevWebKind =
  | "html-formatter"
  | "html-minifier"
  | "css-formatter"
  | "css-minifier"
  | "html-playground"
  | "css-playground"
  | "javascript-playground"
  | "color-tools"
  | "contrast-checker"
  | "clamp-generator"
  | "px-to-rem"
  | "viewport-calculator"
  | "grid-calculator"
  | "golden-ratio"
  | "code-to-image"
  | "app-icon-generator"
  | "sprite-sheet-generator"
  | "placeholder-image"
  | "og-image-maker";

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean.padEnd(6, "0");
  const n = parseInt(full.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function relLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function formatCss(css: string): string {
  return css
    .replace(/\s+/g, " ")
    .replace(/\s*{\s*/g, " {\n  ")
    .replace(/;\s*/g, ";\n  ")
    .replace(/\s*}\s*/g, "\n}\n\n")
    .replace(/\n  \n}/g, "\n}")
    .trim();
}

function formatHtmlSimple(html: string): string {
  const parts = html.replace(/>\s+</g, "><").split(/(<[^>]+>)/g).filter(Boolean);
  let indent = 0;
  const voids = new Set(["br", "hr", "img", "input", "meta", "link"]);
  const out: string[] = [];
  for (const p of parts) {
    if (p.startsWith("</")) {
      indent = Math.max(0, indent - 1);
      out.push(`${"  ".repeat(indent)}${p}`);
    } else if (p.startsWith("<")) {
      const tag = p.slice(1).split(/[\s>/]/)[0].toLowerCase();
      out.push(`${"  ".repeat(indent)}${p}`);
      if (!p.endsWith("/>") && !voids.has(tag) && !p.startsWith("<!")) indent++;
    } else {
      out.push(`${"  ".repeat(indent)}${p}`);
    }
  }
  return out.join("\n");
}

export function DevWebTool({
  kind,
}: ToolUIProps & { kind: DevWebKind }) {
  const [code, setCode] = useState(() => {
    if (kind === "css-formatter" || kind === "css-minifier") {
      return ".card { background: #faf7f0; border: 2px solid #111111; padding: 16px; }";
    }
    if (kind === "css-playground") {
      return ".box { background: #dc2626; color: #ffffff; padding: 24px; border: 3px solid #111111; font-family: sans-serif; font-weight: bold; }";
    }
    if (kind === "javascript-playground") {
      return "const nums = [1, 2, 3, 4, 5];\nconsole.log('Sum:', nums.reduce((a, b) => a + b, 0));\nconsole.log('Squares:', nums.map(n => n * n));";
    }
    if (kind === "code-to-image") {
      return "export function greet(name: string) {\n  return `Hello, ${name} from FilesWow!`;\n}";
    }
    return '<div class="box">\n  <h2>FilesWow</h2>\n  <p>Client-side playground</p>\n</div>';
  });

  const [jsLogs, setJsLogs] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  // Color & Contrast
  const [fgHex, setFgHex] = useState("#111111");
  const [bgHex, setBgHex] = useState("#faf7f0");

  // CSS Math Tools
  const [minFont, setMinFont] = useState(16);
  const [maxFont, setMaxFont] = useState(32);
  const [minVw, setMinVw] = useState(375);
  const [maxVw, setMaxVw] = useState(1280);
  const [pxVal, setPxVal] = useState(24);
  const [rootPx, setRootPx] = useState(16);
  const [vpW, setVpW] = useState(1440);
  const [vpH, setVpH] = useState(900);
  const [gridBase, setGridBase] = useState(8);

  // Image Generators (OG / Placeholder / Code-to-Image)
  const [ogTitle, setOgTitle] = useState("FilesWow — Free Browser File Tools");
  const [ogSub, setOgSub] = useState("100% client-side. Zero server uploads.");
  const [phW, setPhW] = useState(800);
  const [phH, setPhH] = useState(450);

  const copyVal = async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore
    }
  };

  // HTML / CSS Formatters & Minifiers
  const formattedOut = useMemo(() => {
    if (kind === "html-formatter") return formatHtmlSimple(code);
    if (kind === "html-minifier") return code.replace(/<!--[\s\S]*?-->/g, "").replace(/>\s+</g, "><").replace(/\s+/g, " ").trim();
    if (kind === "css-formatter") return formatCss(code);
    if (kind === "css-minifier") return code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{}:;,])\s*/g, "$1").trim();
    return "";
  }, [kind, code]);

  if (kind === "html-formatter" || kind === "html-minifier" || kind === "css-formatter" || kind === "css-minifier") {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">Input</label>
          <textarea rows={10} value={code} onChange={(e) => setCode(e.target.value)} className="input !min-h-[240px] font-mono text-[12.5px]" />
        </div>
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">Output</span>
            <button type="button" onClick={() => copyVal(formattedOut)} className="btn-primary !min-h-7 px-3 py-0.5 text-[11.5px]">
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </div>
          <textarea rows={10} readOnly value={formattedOut} className="input !min-h-[240px] font-mono text-[12.5px] bg-bg-warm" />
        </div>
      </div>
    );
  }

  // Playgrounds
  if (kind === "html-playground" || kind === "css-playground") {
    const srcDoc =
      kind === "css-playground"
        ? `<!doctype html><html><head><style>${code}</style></head><body><div class="box"><h2>FilesWow CSS Preview</h2><p>Edit the CSS on the left to restyle this box.</p></div></body></html>`
        : code;
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
            {kind === "css-playground" ? "CSS" : "HTML / CSS / JS"}
          </label>
          <textarea rows={11} value={code} onChange={(e) => setCode(e.target.value)} className="input !min-h-[280px] font-mono text-[12.5px]" />
        </div>
        <div>
          <span className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">Sandboxed Preview</span>
          <iframe
            title="Live Preview"
            sandbox=""
            srcDoc={srcDoc}
            className="w-full h-[280px] rounded-xs border-2 border-border-strong bg-white"
          />
        </div>
      </div>
    );
  }

  if (kind === "javascript-playground") {
    const runJs = () => {
      const logs: string[] = [];
      const mockConsole = {
        log: (...args: unknown[]) => logs.push(args.map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a))).join(" ")),
        error: (...args: unknown[]) => logs.push(`ERROR: ${args.join(" ")}`),
        warn: (...args: unknown[]) => logs.push(`WARN: ${args.join(" ")}`),
      };
      try {
        const fn = new Function("console", code);
        const ret = fn(mockConsole);
        if (ret !== undefined) logs.push(`→ ${String(ret)}`);
      } catch (e) {
        logs.push(`Uncaught ${e instanceof Error ? e.message : String(e)}`);
      }
      setJsLogs(logs.length > 0 ? logs : ["(No console output)"]);
    };

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="font-mono text-[11px] font-bold uppercase text-text-secondary">JavaScript Editor</span>
          <button type="button" onClick={runJs} className="btn-primary !min-h-8 px-4 py-1 text-[12px]">
            Run Code ▶
          </button>
        </div>
        <textarea rows={8} value={code} onChange={(e) => setCode(e.target.value)} className="input !min-h-[190px] font-mono text-[13px]" />
        <div className="p-3.5 rounded-xs bg-bg-warm border-2 border-border-strong font-mono text-[12.5px] space-y-1">
          <p className="text-[10.5px] font-bold uppercase text-text-tertiary mb-1">Console Output</p>
          {jsLogs.length === 0 ? (
            <p className="text-text-tertiary">Click Run Code to execute locally.</p>
          ) : (
            jsLogs.map((l, i) => <div key={i} className="text-text-primary">{l}</div>)
          )}
        </div>
      </div>
    );
  }

  // Color Tools & Contrast Checker
  if (kind === "color-tools" || kind === "contrast-checker") {
    const [r, g, b] = hexToRgb(fgHex);
    const [h, s, l] = rgbToHsl(r, g, b);
    const [br, bg, bb] = hexToRgb(bgHex);
    const lum1 = relLuminance(r, g, b);
    const lum2 = relLuminance(br, bg, bb);
    const ratio = (Math.max(lum1, lum2) + 0.05) / (Math.min(lum1, lum2) + 0.05);

    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong space-y-2">
            <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary">
              {kind === "contrast-checker" ? "Text / Foreground Color" : "Pick Color"}
            </label>
            <div className="flex items-center gap-3">
              <input type="color" value={fgHex} onChange={(e) => setFgHex(e.target.value)} className="w-12 h-11 rounded-xs border-2 border-border-strong cursor-pointer" />
              <input type="text" value={fgHex} onChange={(e) => setFgHex(e.target.value)} className="input font-mono" />
            </div>
          </div>
          {kind === "contrast-checker" && (
            <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong space-y-2">
              <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary">Background Color</label>
              <div className="flex items-center gap-3">
                <input type="color" value={bgHex} onChange={(e) => setBgHex(e.target.value)} className="w-12 h-11 rounded-xs border-2 border-border-strong cursor-pointer" />
                <input type="text" value={bgHex} onChange={(e) => setBgHex(e.target.value)} className="input font-mono" />
              </div>
            </div>
          )}
        </div>

        {kind === "color-tools" ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              ["HEX", fgHex.toUpperCase()],
              ["RGB", `rgb(${r}, ${g}, ${b})`],
              ["HSL", `hsl(${h}, ${s}%, ${l}%)`],
            ].map(([label, val]) => (
              <div key={label} className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[10.5px] font-bold uppercase text-text-secondary">{label}</p>
                  <p className="font-mono text-[14px] font-bold text-text-primary mt-0.5">{val}</p>
                </div>
                <button type="button" onClick={() => copyVal(val)} className="btn-secondary !min-h-7 px-2.5 py-0.5 text-[11px]">Copy</button>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-6 rounded-xs border-2 border-border-strong" style={{ backgroundColor: bgHex, color: fgHex }}>
              <p className="text-xl font-bold">Sample Heading Text (18px Bold)</p>
              <p className="text-sm mt-1">Normal body copy preview against your selected background.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong">
                <p className="font-mono text-[11px] font-bold uppercase text-text-secondary">Contrast Ratio</p>
                <p className="font-mono text-[24px] font-bold text-accent">{ratio.toFixed(2)}:1</p>
              </div>
              <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong">
                <p className="font-mono text-[11px] font-bold uppercase text-text-secondary">WCAG AA (4.5:1)</p>
                <p className={`font-mono text-[20px] font-bold ${ratio >= 4.5 ? "text-success" : "text-danger"}`}>
                  {ratio >= 4.5 ? "PASS ✓" : "FAIL ✕"}
                </p>
              </div>
              <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong">
                <p className="font-mono text-[11px] font-bold uppercase text-text-secondary">WCAG AAA (7:1)</p>
                <p className={`font-mono text-[20px] font-bold ${ratio >= 7 ? "text-success" : "text-danger"}`}>
                  {ratio >= 7 ? "PASS ✓" : "FAIL ✕"}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // CSS Math Tools
  if (kind === "clamp-generator") {
    const slope = (maxFont - minFont) / Math.max(1, maxVw - minVw);
    const yAxis = minFont - slope * minVw;
    const clampStr = `clamp(${(minFont / 16).toFixed(3)}rem, ${(yAxis / 16).toFixed(3)}rem + ${(slope * 100).toFixed(3)}vw, ${(maxFont / 16).toFixed(3)}rem)`;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div><label className="block font-mono text-[11px] font-bold uppercase mb-1">Min px</label><input type="number" value={minFont} onChange={(e) => setMinFont(Number(e.target.value))} className="input font-mono" /></div>
          <div><label className="block font-mono text-[11px] font-bold uppercase mb-1">Max px</label><input type="number" value={maxFont} onChange={(e) => setMaxFont(Number(e.target.value))} className="input font-mono" /></div>
          <div><label className="block font-mono text-[11px] font-bold uppercase mb-1">Min Viewport</label><input type="number" value={minVw} onChange={(e) => setMinVw(Number(e.target.value))} className="input font-mono" /></div>
          <div><label className="block font-mono text-[11px] font-bold uppercase mb-1">Max Viewport</label><input type="number" value={maxVw} onChange={(e) => setMaxVw(Number(e.target.value))} className="input font-mono" /></div>
        </div>
        <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong flex items-center justify-between gap-3">
          <code className="font-mono text-[14px] font-bold text-accent">{clampStr}</code>
          <button type="button" onClick={() => copyVal(clampStr)} className="btn-primary !min-h-8 px-3 py-1 text-[12px]">{copied ? "Copied ✓" : "Copy"}</button>
        </div>
      </div>
    );
  }

  if (kind === "px-to-rem" || kind === "viewport-calculator" || kind === "grid-calculator" || kind === "golden-ratio") {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase mb-1">Value (px)</label>
            <input type="number" value={pxVal} onChange={(e) => setPxVal(Number(e.target.value))} className="input font-mono" />
          </div>
          {kind === "px-to-rem" && (
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase mb-1">Root Base (px)</label>
              <input type="number" value={rootPx} onChange={(e) => setRootPx(Number(e.target.value))} className="input font-mono" />
            </div>
          )}
          {kind === "viewport-calculator" && (
            <>
              <div><label className="block font-mono text-[11px] font-bold uppercase mb-1">Viewport W (px)</label><input type="number" value={vpW} onChange={(e) => setVpW(Number(e.target.value))} className="input font-mono" /></div>
              <div><label className="block font-mono text-[11px] font-bold uppercase mb-1">Viewport H (px)</label><input type="number" value={vpH} onChange={(e) => setVpH(Number(e.target.value))} className="input font-mono" /></div>
            </>
          )}
          {kind === "grid-calculator" && (
            <div><label className="block font-mono text-[11px] font-bold uppercase mb-1">Grid Step (px)</label><input type="number" value={gridBase} onChange={(e) => setGridBase(Number(e.target.value))} className="input font-mono" /></div>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {kind === "px-to-rem" && (
            <>
              <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong"><p className="font-mono text-[11px] uppercase text-text-secondary">REM</p><p className="font-mono text-[22px] font-bold text-accent">{(pxVal / Math.max(1, rootPx)).toFixed(4)}rem</p></div>
              <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong"><p className="font-mono text-[11px] uppercase text-text-secondary">EM</p><p className="font-mono text-[22px] font-bold">{(pxVal / Math.max(1, rootPx)).toFixed(4)}em</p></div>
            </>
          )}
          {kind === "viewport-calculator" && (
            <>
              <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong"><p className="font-mono text-[11px] uppercase text-text-secondary">VW</p><p className="font-mono text-[22px] font-bold text-accent">{((pxVal / Math.max(1, vpW)) * 100).toFixed(3)}vw</p></div>
              <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong"><p className="font-mono text-[11px] uppercase text-text-secondary">VH</p><p className="font-mono text-[22px] font-bold">{((pxVal / Math.max(1, vpH)) * 100).toFixed(3)}vh</p></div>
            </>
          )}
          {kind === "grid-calculator" && (
            <>
              <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong"><p className="font-mono text-[11px] uppercase text-text-secondary">Nearest {gridBase}px</p><p className="font-mono text-[22px] font-bold text-accent">{Math.round(pxVal / Math.max(1, gridBase)) * Math.max(1, gridBase)}px</p></div>
              <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong"><p className="font-mono text-[11px] uppercase text-text-secondary">Multiplier</p><p className="font-mono text-[22px] font-bold">{(pxVal / Math.max(1, gridBase)).toFixed(2)}×</p></div>
            </>
          )}
          {kind === "golden-ratio" && (
            <>
              <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong"><p className="font-mono text-[11px] uppercase text-text-secondary">× φ (1.618)</p><p className="font-mono text-[22px] font-bold text-accent">{(pxVal * 1.6180339).toFixed(2)}px</p></div>
              <div className="p-4 rounded-xs bg-bg-warm border-2 border-border-strong"><p className="font-mono text-[11px] uppercase text-text-secondary">÷ φ (0.618)</p><p className="font-mono text-[22px] font-bold">{(pxVal / 1.6180339).toFixed(2)}px</p></div>
            </>
          )}
        </div>
      </div>
    );
  }

  // Canvas Asset Generators (Code to Image / OG Image / Placeholder)
  if (kind === "code-to-image" || kind === "og-image-maker" || kind === "placeholder-image") {
    const downloadCanvas = () => {
      const canvas = document.createElement("canvas");
      const w = kind === "og-image-maker" ? 1200 : kind === "placeholder-image" ? Math.max(64, Math.min(2400, phW)) : 900;
      const h = kind === "og-image-maker" ? 630 : kind === "placeholder-image" ? Math.max(64, Math.min(2400, phH)) : 420;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      if (kind === "placeholder-image") {
        ctx.fillStyle = bgHex;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = fgHex;
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, w - 4, h - 4);
        ctx.fillStyle = fgHex;
        ctx.font = `bold ${Math.max(18, Math.round(Math.min(w, h) / 10))}px monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${w} × ${h}`, w / 2, h / 2);
      } else if (kind === "og-image-maker") {
        ctx.fillStyle = "#f4f0e6";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#dc2626";
        ctx.fillRect(0, 0, w, 18);
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 6;
        ctx.strokeRect(24, 36, w - 48, h - 60);
        ctx.fillStyle = "#111111";
        ctx.font = "bold 56px sans-serif";
        ctx.fillText(ogTitle.slice(0, 42), 72, 270);
        ctx.fillStyle = "#525252";
        ctx.font = "30px monospace";
        ctx.fillText(ogSub.slice(0, 60), 72, 345);
      } else {
        ctx.fillStyle = "#111111";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.arc(36, 32, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f4f0e6";
        ctx.font = "20px monospace";
        code.split(/\r?\n/).slice(0, 14).forEach((line, idx) => {
          ctx.fillText(line, 36, 90 + idx * 28);
        });
      }
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `${kind}.png`;
      a.click();
    };

    return (
      <div className="space-y-4">
        {kind === "code-to-image" && (
          <textarea rows={6} value={code} onChange={(e) => setCode(e.target.value)} className="input font-mono text-[13px]" />
        )}
        {kind === "og-image-maker" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" value={ogTitle} onChange={(e) => setOgTitle(e.target.value)} placeholder="Title" className="input" />
            <input type="text" value={ogSub} onChange={(e) => setOgSub(e.target.value)} placeholder="Subtitle" className="input" />
          </div>
        )}
        {kind === "placeholder-image" && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div><label className="block font-mono text-[11px] font-bold uppercase mb-1">Width</label><input type="number" value={phW} onChange={(e) => setPhW(Number(e.target.value))} className="input font-mono" /></div>
            <div><label className="block font-mono text-[11px] font-bold uppercase mb-1">Height</label><input type="number" value={phH} onChange={(e) => setPhH(Number(e.target.value))} className="input font-mono" /></div>
            <div><label className="block font-mono text-[11px] font-bold uppercase mb-1">Background</label><input type="color" value={bgHex} onChange={(e) => setBgHex(e.target.value)} className="w-full h-11 rounded-xs border-2 border-border-strong" /></div>
            <div><label className="block font-mono text-[11px] font-bold uppercase mb-1">Text</label><input type="color" value={fgHex} onChange={(e) => setFgHex(e.target.value)} className="w-full h-11 rounded-xs border-2 border-border-strong" /></div>
          </div>
        )}
        <button type="button" onClick={downloadCanvas} className="btn-primary">
          Download PNG
        </button>
      </div>
    );
  }

  // App Icon & Sprite Sheet Generators
  const handleIconAssets = async (files: File[]) => {
    if (files.length === 0) return;
    if (kind === "app-icon-generator") {
      const img = new Image();
      const url = URL.createObjectURL(files[0]);
      img.onload = async () => {
        const zip = new JSZip();
        for (const s of [48, 72, 96, 144, 192, 512, 1024]) {
          const c = document.createElement("canvas");
          c.width = s;
          c.height = s;
          c.getContext("2d")?.drawImage(img, 0, 0, s, s);
          const blob = await new Promise<Blob | null>((res) => c.toBlob(res, "image/png"));
          if (blob) zip.file(`icon-${s}x${s}.png`, blob);
        }
        const outBlob = await zip.generateAsync({ type: "blob" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(outBlob);
        a.download = "app-icons.zip";
        a.click();
        URL.revokeObjectURL(url);
      };
      img.src = url;
    } else {
      const imgs = await Promise.all(
        files.map(
          (f) =>
            new Promise<HTMLImageElement>((resolve) => {
              const img = new Image();
              img.onload = () => resolve(img);
              img.src = URL.createObjectURL(f);
            })
        )
      );
      const cell = 64;
      const c = document.createElement("canvas");
      c.width = cell * imgs.length;
      c.height = cell;
      const ctx = c.getContext("2d");
      imgs.forEach((im, idx) => ctx?.drawImage(im, idx * cell, 0, cell, cell));
      const a = document.createElement("a");
      a.href = c.toDataURL("image/png");
      a.download = "sprite-sheet.png";
      a.click();
    }
  };

  return (
    <DropZone
      accept="image/*"
      multiple={kind === "sprite-sheet-generator"}
      onFilesSelected={handleIconAssets}
      label={kind === "app-icon-generator" ? "Drop a square logo to export all iOS/Android sizes (ZIP)" : "Drop multiple icons to pack into one PNG sprite sheet"}
    />
  );
}
