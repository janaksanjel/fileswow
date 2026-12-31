"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { PdfDrawerPreview } from "./pdf-drawer-preview";
import { emitAppleToast } from "./apple-toast";

export type ToolStep = 1 | 2 | 3;

export interface ReadyOutputItem {
  id: string;
  blob: Blob;
  filename: string;
}

interface ToolStepContextValue {
  hasStepFlow: boolean;
  hasDropZone: boolean;
  step: ToolStep;
  readyOutputs: ReadyOutputItem[];
  setHasStepFlow: (v: boolean) => void;
  setStep: (s: ToolStep) => void;
  reportDropZoneMounted: () => void;
  reportDropZoneUnmounted: () => void;
  registerDownloadOutput: (id: string, blob: Blob, filename: string) => void;
  unregisterDownloadOutput: (id: string) => void;
  clearDownloadOutputs: () => void;
}

const ToolStepContext = createContext<ToolStepContextValue | null>(null);

export function ToolStepProvider({ children }: { children: React.ReactNode }) {
  const [hasStepFlow, setHasStepFlow] = useState(false);
  const [hasDropZone, setHasDropZone] = useState(false);
  const [step, setStep] = useState<ToolStep>(1);
  const [readyOutputs, setReadyOutputs] = useState<ReadyOutputItem[]>([]);

  const reportDropZoneMounted = useCallback(() => {
    setHasDropZone(true);
    setReadyOutputs([]);
    setStep(1);
  }, []);

  const reportDropZoneUnmounted = useCallback(() => {
    setStep((s) => (s === 1 ? 2 : s));
  }, []);

  const registerDownloadOutput = useCallback((id: string, blob: Blob, filename: string) => {
    setReadyOutputs((prev) => {
      const filtered = prev.filter((item) => item.id !== id);
      return [...filtered, { id, blob, filename }];
    });
    setStep(3);
  }, []);

  const unregisterDownloadOutput = useCallback((id: string) => {
    setReadyOutputs((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearDownloadOutputs = useCallback(() => {
    setReadyOutputs([]);
  }, []);

  return (
    <ToolStepContext.Provider
      value={{
        hasStepFlow,
        hasDropZone,
        step,
        readyOutputs,
        setHasStepFlow,
        setStep,
        reportDropZoneMounted,
        reportDropZoneUnmounted,
        registerDownloadOutput,
        unregisterDownloadOutput,
        clearDownloadOutputs,
      }}
    >
      {children}
    </ToolStepContext.Provider>
  );
}

export function useToolStep() {
  return useContext(ToolStepContext);
}

/**
 * Step indicator removed across all tools for a cleaner, direct workflow.
 */
export function AutoToolStepBar() {
  return null;
}

const READY_MESSAGES = [
  "Your file is ready!",
  "All done — looks great!",
  "Created locally & ready to save!",
  "Ready to download — zero uploads!",
  "Processed cleanly in seconds!",
];

function ResultThumb({ name, blob }: { name: string; blob: Blob }) {
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let objUrl: string | null = null;

    if (blob.type.startsWith("image/")) {
      objUrl = URL.createObjectURL(blob);
      queueMicrotask(() => {
        if (!cancelled) setThumbUrl(objUrl);
      });
      return () => {
        cancelled = true;
        if (objUrl) URL.revokeObjectURL(objUrl);
      };
    }

    if (blob.type === "application/pdf" || name.toLowerCase().endsWith(".pdf")) {
      void (async () => {
        try {
          const pdfjsLib = await import("pdfjs-dist");
          pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
          const data = new Uint8Array(await blob.arrayBuffer());
          const pdf = await pdfjsLib.getDocument({ data }).promise;
          const page = await pdf.getPage(1);
          const viewport = page.getViewport({ scale: 0.45 });
          const canvas = document.createElement("canvas");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const ctx = canvas.getContext("2d");
          if (!ctx) return;
          await page.render({ canvas, canvasContext: ctx, viewport }).promise;
          if (!cancelled) setThumbUrl(canvas.toDataURL("image/png"));
        } catch {
          /* fallback badge */
        }
      })();
    }

    return () => {
      cancelled = true;
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [blob, name]);

  if (thumbUrl) {
    return (
      <div className="w-full h-[126px] rounded-xl overflow-hidden bg-white border border-border-base flex items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={thumbUrl} alt={name} className="w-full h-full object-contain" />
      </div>
    );
  }

  return (
    <div className="w-full h-[126px] rounded-xl bg-accent-subtle text-accent-ink flex items-center justify-center font-mono text-[13px] font-bold">
      {name.split(".").pop()?.toUpperCase() || "FILE"}
    </div>
  );
}

/**
 * Clean, centered Step 3 Final Download Card shown in place of the Customize form
 * for DropZone-based tools once their output is ready.
 */
export function AutoToolFinalOutput({
  onResetTool,
  children,
}: {
  onResetTool: () => void;
  children: React.ReactNode;
}) {
  const ctx = useToolStep();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [showAllFiles, setShowAllFiles] = useState(false);
  const [zipping, setZipping] = useState(false);

  const showFinalOnly =
    Boolean(ctx) &&
    !ctx!.hasStepFlow &&
    ctx!.step === 3 &&
    ctx!.readyOutputs.length > 0;

  const outputs = ctx?.readyOutputs ?? [];
  const primary = outputs[0];
  const totalBytes = outputs.reduce((sum, o) => sum + o.blob.size, 0);
  const formatSize = (bytes: number) =>
    bytes >= 1024 * 1024
      ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
      : `${Math.max(1, Math.round(bytes / 1024))} KB`;

  const isPreviewable = Boolean(
    primary &&
      (primary.blob.type === "application/pdf" ||
        primary.filename.toLowerCase().endsWith(".pdf") ||
        primary.blob.type.startsWith("image/") ||
        /\.(png|jpe?g|webp|svg|gif|bmp|ico|avif)$/i.test(primary.filename))
  );

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    emitAppleToast("Downloaded", filename);
  };

  const handleZipAll = async () => {
    setZipping(true);
    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      outputs.forEach((o) => zip.file(o.filename, o.blob));
      const zipBlob = await zip.generateAsync({ type: "blob" });
      triggerDownload(zipBlob, "fileswow-output.zip");
    } finally {
      setZipping(false);
    }
  };

  return (
    <>
      {/* Always keep the exact same wrapper element so children never unmount/lose state */}
      <div className={showFinalOnly ? "hidden" : undefined} aria-hidden={showFinalOnly || undefined}>
        {children}
      </div>

      {showFinalOnly && ctx && primary && (
        <>
          <div className="flow-panel-enter">
            <div className="relative w-full min-h-[326px] rounded-2xl border border-border-base bg-bg-elevated/45 p-4 sm:p-5 flex flex-col items-center justify-center text-center">
              {/* Top-right matched circular Back & New (+) buttons */}
              <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => ctx.setStep(ctx.hasDropZone ? 2 : 1)}
                  title={ctx.hasDropZone ? "Back to options" : "Back to edit"}
                  aria-label={ctx.hasDropZone ? "Back to options" : "Back to edit"}
                  className="w-10 h-10 rounded-full bg-bg-surface border border-border-base text-text-primary hover:border-accent/50 hover:text-accent-ink shadow-[var(--elevation-sm)] hover:scale-105 transition-all flex items-center justify-center cursor-pointer"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="19" y1="12" x2="5" y2="12" />
                    <polyline points="12 19 5 12 12 5" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    ctx.clearDownloadOutputs();
                    onResetTool();
                  }}
                  title="Start fresh with a new file"
                  aria-label="Start fresh with a new file"
                  className="w-10 h-10 rounded-full bg-accent text-white shadow-md hover:scale-105 transition-transform flex items-center justify-center cursor-pointer"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </button>
              </div>

              <p className="mb-3 text-[13px] font-semibold text-text-primary">
                {READY_MESSAGES[totalBytes % READY_MESSAGES.length]}
              </p>

              <div className="relative flex items-center justify-center">
                <span className="merge-aura-burst" aria-hidden="true" />
                <div className="group merge-card-pop merge-card-sheen relative w-[132px] sm:w-[146px] rounded-[16px] bg-bg-surface border border-border-base tool-card-glass shadow-[var(--elevation-md)] p-2.5 flex flex-col items-center text-center transition-all hover:border-accent/50 hover:-translate-y-0.5">
                  <span
                    className="flow-check absolute top-2 left-2 z-30 w-5 h-5 rounded-full bg-[var(--success)] text-white flex items-center justify-center shadow-[0_3px_10px_rgba(36,138,61,0.38)]"
                    aria-label="Ready"
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                  {isPreviewable && (
                    <button
                      type="button"
                      onClick={() => setPreviewOpen(true)}
                      title={`Preview ${primary.filename}`}
                      aria-label={`Preview ${primary.filename}`}
                      className="absolute top-1.5 right-1.5 z-30 w-6 h-6 rounded-full bg-bg-surface/95 border border-border-base text-text-secondary hover:text-accent shadow-xs flex items-center justify-center cursor-pointer"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </button>
                  )}
                  <ResultThumb name={primary.filename} blob={primary.blob} />
                  <p className="mt-2 w-full text-[11.5px] font-semibold text-text-primary truncate" title={primary.filename}>
                    {outputs.length === 1 ? primary.filename : `${outputs.length} files`}
                  </p>
                  <p className="text-[10.5px] text-text-tertiary mt-0.5 tabular-nums">
                    {formatSize(totalBytes)}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-[11.5px] text-text-tertiary">
                Created locally on your device{isPreviewable ? " · Tap the eye icon to preview" : ""}
              </p>
            </div>

            <div className="flex items-center justify-center mt-5">
              {outputs.length === 1 ? (
                <button
                  type="button"
                  onClick={() => triggerDownload(primary.blob, primary.filename)}
                  className="btn-primary px-7 py-2.5 text-[13.5px] font-semibold shadow-md inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  Download {primary.filename}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleZipAll}
                  disabled={zipping}
                  className="btn-primary px-7 py-2.5 text-[13.5px] font-semibold shadow-md inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  {zipping ? "Creating ZIP…" : `Download All (${outputs.length} files · ZIP)`}
                </button>
              )}
            </div>

            {outputs.length > 1 && (
              <div className="mt-3 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllFiles((v) => !v)}
                  className="text-[12px] font-semibold text-accent-ink hover:underline cursor-pointer"
                >
                  {showAllFiles ? "Hide Individual Files" : `Show Individual Files (${outputs.length})`}
                </button>
              </div>
            )}
          </div>

          {outputs.length > 1 && showAllFiles && (
            <ul className="mt-3 space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
              {outputs.map((o, idx) => (
                <li
                  key={o.id}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-bg-elevated/60 border border-border-base"
                >
                  <span className="text-[11px] font-bold text-text-tertiary tabular-nums w-5 text-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="flex-1 min-w-0 text-[12.5px] font-semibold text-text-primary truncate">
                    {o.filename}
                  </span>
                  <span className="text-[11px] text-text-tertiary tabular-nums shrink-0">
                    {formatSize(o.blob.size)}
                  </span>
                  <button
                    type="button"
                    onClick={() => triggerDownload(o.blob, o.filename)}
                    className="btn-secondary px-3 py-1 text-[11px] font-semibold hover:border-accent hover:text-accent cursor-pointer"
                  >
                    Save
                  </button>
                </li>
              ))}
            </ul>
          )}

          <PdfDrawerPreview
            open={previewOpen}
            onClose={() => setPreviewOpen(false)}
            fileOrBlob={primary.blob}
            title={`Preview: ${primary.filename}`}
          />
        </>
      )}
    </>
  );
}
