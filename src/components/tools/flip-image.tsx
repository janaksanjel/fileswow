"use client";

import { FilePreviewButton } from "@/components/file-preview-button";

import { useState, useCallback, useEffect } from "react";
import { DropZone } from "@/components/drop-zone";
import { DownloadButton } from "@/components/download-button";
import type { ToolUIProps } from "@/components/tool-registry";

import { UiIcon } from "@/components/ui-icon";
export default function FlipImageTool({ onProcessing, onError }: ToolUIProps) {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<Blob | null>(null);
  const [processing, setProcessing] = useState(false);
  const [mode, setMode] = useState("rotate-90");
  const [originalSize, setOriginalSize] = useState(0);

  const handleFile = useCallback((files: File[]) => {
    const f = files[0];
    if (!f) return;
    setFile(f); setResult(null); setOriginalSize(f.size);
  }, []);

  const process = async () => {
    if (!file) return;
    setProcessing(true);
    onProcessing?.(true);
    try {
      const img = new Image();
      const url = URL.createObjectURL(file);
      await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error("Failed to load")); img.src = url; });

      const w = img.naturalWidth, h = img.naturalHeight;
      let drawW = w, drawH = h;

      if (mode === "rotate-90" || mode === "rotate-270") { drawW = h; drawH = w; }
      if (mode === "rotate-180") { /* same */ }
      if (mode === "flip-h" || mode === "flip-v") { /* same */ }

      const canvas = document.createElement("canvas");
      canvas.width = drawW;
      canvas.height = drawH;
      const ctx = canvas.getContext("2d")!;

      ctx.save();
      if (mode === "rotate-90") { ctx.translate(drawW, 0); ctx.rotate(Math.PI / 2); }
      else if (mode === "rotate-180") { ctx.translate(drawW, drawH); ctx.rotate(Math.PI); }
      else if (mode === "rotate-270") { ctx.translate(0, drawH); ctx.rotate(-Math.PI / 2); }
      else if (mode === "flip-h") { ctx.translate(drawW, 0); ctx.scale(-1, 1); }
      else if (mode === "flip-v") { ctx.translate(0, drawH); ctx.scale(1, -1); }
      ctx.drawImage(img, 0, 0);
      ctx.restore();

      URL.revokeObjectURL(url);
      const blob = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => b ? res(b) : rej(new Error("Failed")), "image/png"));
      setResult(blob);
    } catch (err) { onError?.(err instanceof Error ? err.message : "Failed"); }
    finally { setProcessing(false); onProcessing?.(false); }
  };

  const fmt = (b: number) => b < 1048576 ? (b / 1024).toFixed(1) + " KB" : (b / 1048576).toFixed(1) + " MB";
  const modes = [{"v":"flip-h","l":"↔ Horizontal"},{"v":"flip-v","l":"↕ Vertical"}];

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);

  useEffect(() => {
    const target = result || file;
    if (!target) {
      setThumbUrl(null);
      return;
    }
    const url = URL.createObjectURL(target);
    setThumbUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file, result]);

  return (
    <div className="space-y-5">
      {!file ? (
        <DropZone accept="image/*" onFilesSelected={handleFile} label="Flip Image" />
      ) : (
        <div className="flow-panel-enter">
          <div className="relative w-full min-h-[326px] rounded-2xl border border-border-base bg-bg-elevated/45 p-4 sm:p-5 flex flex-col items-center justify-center text-center">
            {/* Top-right Settings (⚙) & New (+) circular buttons */}
            <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setSettingsOpen((v) => !v)}
                  title="Flip direction"
                  aria-label="Flip direction settings"
                  aria-expanded={settingsOpen}
                  className={`w-10 h-10 rounded-full border shadow-[var(--elevation-sm)] hover:scale-105 transition-all flex items-center justify-center cursor-pointer ${
                    settingsOpen
                      ? "bg-accent-subtle border-accent/40 text-accent-ink"
                      : "bg-bg-surface border-border-base text-text-primary hover:border-accent/50 hover:text-accent-ink"
                  }`}
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                </button>
                {settingsOpen && (
                  <div className="absolute right-0 top-12 z-30 w-56 p-3 rounded-[18px] apple-glass border border-[var(--glass-border)] shadow-[var(--elevation-xl)] text-left animate-fade-in-up space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary px-1">
                      Flip direction
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {modes.map((m: any) => (
                        <button
                          key={m.v}
                          type="button"
                          onClick={() => {
                            setMode(m.v);
                            setResult(null);
                            setSettingsOpen(false);
                          }}
                          className={`w-full px-3 py-2 rounded-[10px] text-[12.5px] font-semibold text-left transition-colors cursor-pointer ${
                            mode === m.v
                              ? "bg-accent text-white"
                              : "bg-bg-elevated text-text-primary hover:bg-bg-hover"
                          }`}
                        >
                          {m.l}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setResult(null);
                  setSettingsOpen(false);
                }}
                title="Choose another image"
                aria-label="Choose another image"
                className="w-10 h-10 rounded-full bg-accent text-white shadow-md hover:scale-105 transition-transform flex items-center justify-center cursor-pointer"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
            </div>

            <p className="mb-3 text-[13px] font-semibold text-text-primary">
              {result ? "Image flipped & ready!" : "Ready to flip — tap ⚙ to choose direction"}
            </p>

            <div className="relative flex items-center justify-center">
              {result && <span className="merge-aura-burst" aria-hidden="true" />}
              <div className={`group relative w-[132px] sm:w-[146px] rounded-[16px] bg-bg-surface border border-border-base tool-card-glass shadow-[var(--elevation-md)] p-2.5 flex flex-col items-center text-center transition-all hover:border-accent/50 hover:-translate-y-0.5 ${result ? "merge-card-pop merge-card-sheen" : ""}`}>
                {result && (
                  <span className="flow-check absolute top-2 left-2 z-30 w-5 h-5 rounded-full bg-[var(--success)] text-white flex items-center justify-center shadow-[0_3px_10px_rgba(36,138,61,0.38)]" aria-label="Ready">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                )}
                <div className="absolute top-1.5 right-1.5 z-30">
                  <FilePreviewButton
                    file={result || file}
                    filename={result ? `modified-${file.name}` : file.name}
                    label=""
                    className="w-6 h-6 rounded-full bg-bg-surface/95 border border-border-base text-text-secondary hover:text-accent shadow-xs flex items-center justify-center cursor-pointer"
                  />
                </div>
                <div className="w-full h-[126px] rounded-xl overflow-hidden bg-white border border-border-base flex items-center justify-center">
                  {thumbUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumbUrl} alt={file.name} className="w-full h-full object-contain" />
                  ) : (
                    <span className="font-mono text-[13px] font-bold text-text-tertiary">IMG</span>
                  )}
                </div>
                <p className="mt-2 w-full text-[11.5px] font-semibold text-text-primary truncate" title={file.name}>
                  {result ? `modified-${file.name}` : file.name}
                </p>
                <p className="text-[10.5px] text-text-tertiary mt-0.5 tabular-nums">
                  {fmt((result || file).size)}
                </p>
              </div>
            </div>

            <p className="mt-3 text-[11.5px] text-text-tertiary">
              Processed locally on your device · Tap the eye icon to preview
            </p>
          </div>

          <div className="flex items-center justify-center mt-5">
            {result ? (
              <DownloadButton
                blob={result}
                filename={`modified-${file.name}`}
                label={`Download modified-${file.name}`}
                className="btn-primary px-7 py-2.5 text-[13.5px] font-semibold shadow-md"
                hidePreview
              />
            ) : (
              <button onClick={process} disabled={processing} className="btn-primary w-full sm:w-auto sm:min-w-[200px] px-8 py-2.5">
                {processing ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin-slow" />
                    Processing…
                  </span>
                ) : (
                  "Flip Image →"
                )}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}