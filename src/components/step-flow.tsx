"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FileUploader } from "./file-uploader";
import { DownloadButton } from "./download-button";
import { PdfDrawerPreview } from "./pdf-drawer-preview";
import { emitAppleToast } from "./apple-toast";
import { useToolStep } from "./tool-step-context";

/* ─── Types ──────────────────────────────────────────────────────── */

export type { UploadedFile } from "./file-uploader";

export interface StepOutput {
  name: string;
  blob: Blob;
}

export interface StepFlowResultProps {
  outputs: StepOutput[];
  /** Start a fresh run (clears files + returns to step 1) */
  onReset: () => void;
  /** Zip + download all outputs when there are many */
  onDownloadAll?: () => void;
  /** Optional custom result banner/stats above the outputs */
  renderResult?: () => React.ReactNode;
}

export interface StepFlowProps {
  /** Comma-separated accept string for the file input */
  accept: string;
  multiple?: boolean;
  maxFiles?: number;
  minFiles?: number;
  hint?: string;
  /** Renders the operation UI for step 2 (options + action button) */
  renderOperation: (ctx: StepFlowOperationContext) => React.ReactNode;
  /** Optional custom result banner/stats for step 3 */
  renderResult?: () => React.ReactNode;
  /** Current outputs — presence of ≥1 output shows step 3 */
  outputs: StepOutput[];
  /** Can the user run the operation right now? */
  canRun: boolean;
  /** Is the operation currently processing? */
  processing: boolean;
  /** Verb for the Continue→Run action, e.g. "Merge", "Convert" */
  actionLabel: string;
  /** Processing verb, e.g. "Merging" */
  processingLabel?: string;
  /** Files selected so far (parent mirrors state) */
  fileCount: number;
  onFilesChanged: (files: File[]) => void;
  /** Parent-only cleanup when the file list is emptied from inside the
      uploader (e.g. "Clear all") — clear outputs/error, NOT step state. */
  onResetFilesOnly: () => void;
  onInvalidated?: () => void;
  /** Run the operation (called from step 2 button) */
  onRun: () => void;
  /** Clear everything and return to step 1 */
  onReset: () => void;
  /** Zip + download all (optional) */
  onDownloadAll?: () => void;
  /** Optional error display */
  error?: string | null;
  onDismissError?: () => void;
  /** Skip the intermediate Customize step and run directly from Step 1 thumbnails */
  directAction?: boolean;
  /** Optional settings popover shown behind a gear icon next to the top-right + button */
  settingsSlot?: React.ReactNode;
}

export interface StepFlowOperationContext {
  files: number;
  /** Navigate back to step 1 (e.g. from a "change files" link) */
  backToUpload: () => void;
}

type Step = 1 | 2 | 3;

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const READY_MESSAGES = [
  "Your merged file is ready!",
  "All done — combined smoothly!",
  "Merged locally & ready to save!",
  "Ready to download — zero uploads!",
  "Combined cleanly in seconds!",
];

function MergedOutputThumb({ name, blob }: { name: string; blob: Blob }) {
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
    <div className="w-full h-[126px] rounded-xl bg-danger/10 text-danger flex items-center justify-center font-mono text-[13px] font-bold">
      {name.split(".").pop()?.toUpperCase() || "FILE"}
    </div>
  );
}

function isPreviewableFile(file?: File | Blob | null) {
  if (!file) return false;
  const type = file.type?.toLowerCase() || "";
  const name = (file instanceof File ? file.name : "").toLowerCase();
  return (
    type === "application/pdf" ||
    name.endsWith(".pdf") ||
    type.startsWith("image/") ||
    /\.(png|jpe?g|webp|svg|gif|bmp|ico|avif)$/i.test(name)
  );
}


/* ─── Step indicator ────────────────────────────────────────────── */

const STEPS: Array<{ num: Step; label: string }> = [
  { num: 1, label: "Upload" },
  { num: 2, label: "Customize" },
  { num: 3, label: "Download" },
];

function StepIndicator({
  current,
  onNavigate,
}: {
  current: Step;
  onNavigate?: (step: Step) => void;
}) {
  return (
    <div
      className="grid grid-cols-3 gap-1 p-1 rounded-[14px] bg-bg-elevated border border-border-base mb-5 select-none"
      role="navigation"
      aria-label={`Step ${current} of 3`}
    >
      {STEPS.map((s) => {
        const state =
          s.num < current ? "done" : s.num === current ? "active" : "todo";
        const canJump = state === "done" && Boolean(onNavigate);
        return (
          <button
            key={s.num}
            type="button"
            disabled={!canJump}
            onClick={() => canJump && onNavigate?.(s.num)}
            className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2 px-2 sm:px-3 rounded-[10px] text-[12.5px] font-semibold transition-all duration-200 ${
              state === "active"
                ? "bg-bg-surface text-accent-ink shadow-[var(--elevation-sm)]"
                : state === "done"
                  ? "text-text-primary hover:bg-bg-surface/60 cursor-pointer"
                  : "text-text-tertiary opacity-70 cursor-default"
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10.5px] font-bold shrink-0 transition-colors ${
                state === "done"
                  ? "bg-[var(--success)] text-white"
                  : state === "active"
                    ? "bg-accent text-text-on-accent"
                    : "bg-bg-surface text-text-tertiary border border-border-base"
              }`}
            >
              {state === "done" ? (
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                s.num
              )}
            </span>
            <span className="truncate">{s.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ─── Main component ────────────────────────────────────────────── */

export function StepFlow({
  accept,
  multiple = false,
  maxFiles,
  minFiles,
  hint,
  renderOperation,
  outputs,
  canRun,
  processing,
  actionLabel,
  processingLabel,
  fileCount,
  onFilesChanged,
  onResetFilesOnly,
  onInvalidated,
  onRun,
  onReset,
  onDownloadAll,
  renderResult,
  error,
  onDismissError,
  directAction = false,
  settingsSlot,
}: StepFlowProps) {
  const [step, setStep] = useState<Step>(1);
  const panelRef = useRef<HTMLDivElement>(null);
  const [currentFiles, setCurrentFiles] = useState<File[]>([]);
  const [uploaderResetKey, setUploaderResetKey] = useState(0);
  const [activeDrawerFile, setActiveDrawerFile] = useState<{ file: File | Blob; title: string } | null>(null);
  const stepCtx = useToolStep();

  useEffect(() => {
    stepCtx?.setHasStepFlow(true);
    return () => stepCtx?.setHasStepFlow(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* All step transitions happen inside event handlers or rAF-deferred
     effects — never synchronously during render — so no cascades.
     If the parent clears files, onFilesChanged([]) fires and we snap
     back to Upload inside that handler (see handleFilesChanged). */
  const handleFilesChanged = useCallback(
    (files: File[]) => {
      setCurrentFiles(files);
      if (files.length === 0) {
        setStep(1);
        onResetFilesOnly();
      } else if (!directAction && files.length >= (minFiles ?? 1)) {
        // Skip the extra "Continue →" screen and open the tool workspace directly
        setStep((prev) => (prev === 1 ? 2 : prev));
      }
      onFilesChanged(files);
    },
    [onFilesChanged, onResetFilesOnly, directAction, minFiles]
  );

  const goUpload = useCallback(() => setStep(1), []);
  const goToOperation = useCallback(() => {
    setStep(2);
    requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  }, []);

  /* Start over from Output (Step 3) keeps already-uploaded files so users never have to re-upload */
  const handleStartOverKeepFiles = useCallback(() => {
    if (currentFiles.length > 0) {
      onFilesChanged(currentFiles);
      onInvalidated?.();
      setStep(2);
    } else {
      setUploaderResetKey((k) => k + 1);
      setStep(1);
      onReset();
    }
  }, [currentFiles, onFilesChanged, onInvalidated, onReset]);

  /* Full reset (clears files and returns to Upload) */
  const handleFullReset = useCallback(() => {
    setCurrentFiles([]);
    setUploaderResetKey((k) => k + 1);
    setStep(1);
    onReset();
  }, [onReset]);

  /* Browser back button = previous step while inside the flow */
  useEffect(() => {
    const onPop = () => {
      setStep((s) => {
        if (s > 1) {
          window.history.pushState({ stepFlow: true }, "");
          return (s - 1) as Step;
        }
        return s;
      });
    };
    if (step > 1) {
      window.history.pushState({ stepFlow: true }, "");
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [step > 1]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Advance to Output one frame after results land, so the spinner
     settles first. setStep is deferred out of the effect body (a frame
     later) to avoid a synchronous cascading render. */
  useEffect(() => {
    if (outputs.length === 0) return;
    const raf = requestAnimationFrame(() => {
      if (directAction) {
        emitAppleToast(
          "Ready to download",
          `${outputs.length} file${outputs.length > 1 ? "s" : ""} ready`
        );
        return;
      }
      setStep((s) => {
        if (s === 2) {
          emitAppleToast(
            "Complete",
            `${outputs.length} file${outputs.length > 1 ? "s" : ""} ready to download`
          );
          return 3;
        }
        return s;
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [outputs, directAction]);

  const runAndAdvance = useCallback(() => {
    if (!canRun || processing) return;
    if (!directAction) setStep(2); // stay on Operation while the runner works
    onRun();
  }, [canRun, processing, onRun, directAction]);

  const hasFiles = fileCount > 0;

  return (
    <div>
      {/* Error banner */}
      {error && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-danger/[0.05] border border-danger/25 flex items-start gap-3">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-danger mt-0.5 shrink-0" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
          <p className="flex-1 min-w-0 text-[12.5px] text-danger font-medium break-words">{error}</p>
          {onDismissError && (
            <button onClick={onDismissError} className="text-text-tertiary hover:text-danger transition-colors shrink-0" aria-label="Dismiss">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>
      )}

      {/* Panels */}
      <div ref={panelRef}>
        {step === 1 && (
          <div key="upload" className="flow-panel-enter">
            {directAction && outputs.length > 0 && !processing ? (
              <div className="relative w-full min-h-[326px] rounded-2xl border border-border-base bg-bg-elevated/45 p-4 sm:p-5 flex flex-col items-center justify-center text-center">
                {/* Top-right matched circular Back & New (+) buttons */}
                <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onResetFilesOnly()}
                    title="Back to files"
                    aria-label="Back to files"
                    className="w-10 h-10 rounded-full bg-bg-surface border border-border-base text-text-primary hover:border-accent/50 hover:text-accent-ink shadow-[var(--elevation-sm)] hover:scale-105 transition-all flex items-center justify-center cursor-pointer"
                  >
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <line x1="19" y1="12" x2="5" y2="12" />
                      <polyline points="12 19 5 12 12 5" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={handleFullReset}
                    title="Merge new files"
                    aria-label="Merge new files"
                    className="w-10 h-10 rounded-full bg-accent text-white shadow-md hover:scale-105 transition-transform flex items-center justify-center cursor-pointer"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                  </button>
                </div>

                {/* Friendly random ready message — matches Upload box top hint */}
                <p className="mb-3 text-[13px] font-semibold text-text-primary">
                  {READY_MESSAGES[outputs[0].blob.size % READY_MESSAGES.length]}
                </p>

                <div className="relative flex items-center justify-center">
                  {/* Soft glowing radial light burst behind merged card */}
                  <span className="merge-aura-burst" aria-hidden="true" />

                  <div className="group merge-card-pop merge-card-sheen relative w-[132px] sm:w-[146px] rounded-[16px] bg-bg-surface border border-border-base tool-card-glass shadow-[var(--elevation-md)] p-2.5 flex flex-col items-center text-center transition-all hover:border-accent/50 hover:-translate-y-0.5">
                    {/* Single green checkmark tick badge — matches upload card position */}
                    <span
                      className="flow-check absolute top-2 left-2 z-30 w-5 h-5 rounded-full bg-[var(--success)] text-white flex items-center justify-center shadow-[0_3px_10px_rgba(36,138,61,0.38)]"
                      aria-label="Merged"
                    >
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                    {/* Eye preview icon on card — matches upload card */}
                    {(isPreviewableFile(outputs[0].blob) || /\.(pdf|png|jpe?g|webp|svg|gif|bmp|avif)$/i.test(outputs[0].name)) && (
                      <button
                        type="button"
                        onClick={() => setActiveDrawerFile({ file: outputs[0].blob, title: outputs[0].name })}
                        title={`Preview ${outputs[0].name}`}
                        aria-label={`Preview ${outputs[0].name}`}
                        className="absolute top-1.5 right-1.5 z-30 w-6 h-6 rounded-full bg-bg-surface/95 border border-border-base text-text-secondary hover:text-accent shadow-xs flex items-center justify-center cursor-pointer"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>
                    )}
                    <MergedOutputThumb name={outputs[0].name} blob={outputs[0].blob} />
                    <p className="mt-2 w-full text-[11.5px] font-semibold text-text-primary truncate" title={outputs[0].name}>
                      {outputs[0].name}
                    </p>
                    <p className="text-[10.5px] text-text-tertiary mt-0.5 tabular-nums">
                      {formatSize(outputs[0].blob.size)}
                    </p>
                  </div>
                </div>

                {/* Bottom status hint — matches Upload box footer line */}
                <p className="mt-3 text-[11.5px] text-text-tertiary">
                  Merged locally on your device · Tap the eye icon to preview
                </p>
              </div>
            ) : (
              <div className={directAction && processing ? "merging-stage-glow rounded-2xl transition-all duration-300" : undefined}>
                <div className={directAction && processing ? "relative z-10 scale-[0.985] opacity-90 transition-all duration-300" : "relative z-10 transition-all duration-300"}>
                  <FileUploader
                    key={uploaderResetKey}
                    accept={accept}
                    multiple={multiple}
                    maxFiles={maxFiles}
                    hint={hint}
                    initialFiles={currentFiles}
                    onFilesChanged={handleFilesChanged}
                    onInvalidated={onInvalidated}
                    settingsSlot={settingsSlot}
                  />
                </div>
              </div>
            )}
            {/* Action / Inline Download+Preview Buttons */}
            {hasFiles && (
            <>
            {directAction && outputs.length > 0 && !processing ? (
              <div className="flex items-center justify-center mt-5">
                {outputs.length === 1 ? (
                  <DownloadButton
                    blob={outputs[0].blob}
                    filename={outputs[0].name}
                    label={`Download ${outputs[0].name}`}
                    className="btn-primary px-7 py-2.5 text-[13.5px] font-semibold shadow-md"
                    hidePreview
                  />
                ) : (
                  <button
                    type="button"
                    onClick={async () => {
                      if (onDownloadAll) {
                        onDownloadAll();
                        return;
                      }
                      const JSZip = (await import("jszip")).default;
                      const zip = new JSZip();
                      outputs.forEach((o) => zip.file(o.name, o.blob));
                      const blob = await zip.generateAsync({ type: "blob" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "fileswow-output.zip";
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                      URL.revokeObjectURL(url);
                    }}
                    className="btn-primary px-7 py-2.5 text-[13.5px] font-semibold shadow-md inline-flex items-center gap-2 cursor-pointer"
                  >
                    Download All ({outputs.length} files · ZIP)
                  </button>
                )}
              </div>
            ) : (
            <div className="flex items-center justify-center mt-5">
              <button
                onClick={directAction ? runAndAdvance : goToOperation}
                disabled={
                  directAction
                    ? !canRun || processing
                    : !hasFiles || (minFiles ? currentFiles.length < minFiles : false)
                }
                className="btn-primary w-full sm:w-auto sm:min-w-[190px] px-8 py-2.5 group flex items-center justify-center gap-2 disabled:!opacity-100 disabled:!bg-bg-elevated disabled:!text-text-tertiary disabled:!shadow-none"
              >
                {directAction && processing ? (
                  <span className="flex items-center justify-center gap-2">
                    <span
                      className="w-4 h-4 rounded-full border-2 animate-spin-slow"
                      style={{
                        borderColor: "color-mix(in srgb, currentColor 35%, transparent)",
                        borderTopColor: "currentColor",
                      }}
                    />
                    {processingLabel || `${actionLabel}...`}
                  </span>
                ) : (
                  <>
                    <span>{directAction ? actionLabel : "Continue"}</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </>
                )}
              </button>
            </div>
            )}
            {!(directAction && outputs.length > 0) && minFiles && currentFiles.length < minFiles && (
              <p className="text-center text-[11.5px] text-text-tertiary mt-2.5">
                Add at least {minFiles} files to continue ({currentFiles.length}/{minFiles} added)
              </p>
            )}
            </>
            )}
          </div>
        )}

        {step === 2 && (
          <div key="operation" className={`flow-panel-enter space-y-4 ${processing ? "merging-stage-glow rounded-2xl" : ""}`}>
            <div className={processing ? "relative z-10 space-y-4" : "space-y-4"}>
            {/* Slim, quiet single-line summary bar (no duplicate file chips) */}
            <div className="flex items-center justify-between gap-3 px-1 pb-2.5 border-b border-border-base/70">
              <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-text-primary truncate">
                <span className="w-2 h-2 rounded-full bg-[var(--success)] shrink-0" aria-hidden="true" />
                <span>{fileCount} file{fileCount !== 1 ? "s" : ""} ready</span>
                <span className="text-text-tertiary font-normal">·</span>
                <span className="text-[12px] font-medium text-text-secondary tabular-nums">
                  {formatSize(currentFiles.reduce((acc, f) => acc + f.size, 0))}
                </span>
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={goUpload}
                  title="Back to files"
                  aria-label="Back to files"
                  className="w-10 h-10 rounded-full bg-bg-surface border border-border-base text-text-primary hover:border-accent/50 hover:text-accent-ink shadow-[var(--elevation-sm)] hover:scale-105 transition-all flex items-center justify-center cursor-pointer"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="19" y1="12" x2="5" y2="12" />
                    <polyline points="12 19 5 12 12 5" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={handleFullReset}
                  title="Start fresh with new file(s)"
                  aria-label="Start fresh with new file(s)"
                  className="w-10 h-10 rounded-full bg-accent text-white shadow-md hover:scale-105 transition-transform flex items-center justify-center cursor-pointer"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </button>
              </div>
            </div>

            {renderOperation({ files: fileCount, backToUpload: goUpload })}

            {/* Run button */}
            <div className="flex justify-center mt-5">
              <button
                onClick={runAndAdvance}
                disabled={!canRun || processing}
                className="btn-primary w-full sm:w-auto sm:min-w-[210px] px-8 py-2.5"
              >
                {processing ? (
                  <span className="flex items-center justify-center gap-2">
                    <span
                      className="w-4 h-4 rounded-full border-2 animate-spin-slow"
                      style={{
                        borderColor: "color-mix(in srgb, currentColor 35%, transparent)",
                        borderTopColor: "currentColor",
                      }}
                    />
                    {processingLabel || `${actionLabel}...`}
                  </span>
                ) : (
                  <>
                    <span>{actionLabel}</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </>
                )}
              </button>
            </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div key="output" className="flow-panel-enter">
            <OutputPanel
              outputs={outputs}
              onReset={handleStartOverKeepFiles}
              onDownloadAll={onDownloadAll}
              onBack={goUpload}
              backLabel={directAction ? "← Back to files" : "← Back to options"}
              renderResult={renderResult}
            />
          </div>
        )}
      </div>

      {/* Slide-over Right Drawer Preview for uploaded file in Step 1 & 2 */}
      <PdfDrawerPreview
        open={activeDrawerFile !== null}
        onClose={() => setActiveDrawerFile(null)}
        fileOrBlob={activeDrawerFile?.file ?? null}
        title={activeDrawerFile?.title ?? "File Preview"}
      />
    </div>
  );
}

/* ─── Output panel (step 3) ─────────────────────────────────────── */

function OutputPanel({
  outputs,
  onReset,
  onDownloadAll,
  onBack,
  backLabel = "← Back to options",
  renderResult,
}: {
  outputs: StepOutput[];
  onReset: () => void;
  onDownloadAll?: () => void;
  onBack: () => void;
  backLabel?: string;
  renderResult?: () => React.ReactNode;
}) {
  const [previewOutput, setPreviewOutput] = useState<StepOutput | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showAllFiles, setShowAllFiles] = useState(false);
  const [zipping, setZipping] = useState(false);

  const currentOutput = outputs[activeIndex] || outputs[0];
  const totalBytes = outputs.reduce((sum, o) => sum + o.blob.size, 0);
  const formatSize = (bytes: number) =>
    bytes >= 1024 * 1024
      ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
      : `${Math.max(1, Math.round(bytes / 1024))} KB`;

  const handleZipAll = useCallback(async () => {
    if (onDownloadAll) {
      onDownloadAll();
      return;
    }
    setZipping(true);
    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      outputs.forEach((o) => zip.file(o.name, o.blob));
      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "fileswow-output.zip";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      emitAppleToast("Downloaded ZIP", `${outputs.length} files`);
    } finally {
      setZipping(false);
    }
  }, [onDownloadAll, outputs]);

  const isPreviewableOutput = (name: string, blob: Blob) => {
    const n = name.toLowerCase();
    const t = blob.type.toLowerCase();
    return (
      n.endsWith(".pdf") ||
      t === "application/pdf" ||
      t.startsWith("image/") ||
      /\.(png|jpe?g|webp|svg|gif|bmp|ico|avif)$/i.test(n)
    );
  };

  return (
    <div className="space-y-4">
      {renderResult?.()}

      {/* Unified Thumbnail Result Card — identical across ALL PDF, Word, Image & Text tools */}
      <div className="flow-panel-enter">
        <div className="relative w-full min-h-[326px] rounded-2xl border border-border-base bg-bg-elevated/45 p-4 sm:p-5 flex flex-col items-center justify-center text-center">
          {/* Top-right matched circular Back & New (+) buttons */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              title={backLabel.replace(/^←\s*/, "")}
              aria-label={backLabel.replace(/^←\s*/, "")}
              className="w-10 h-10 rounded-full bg-bg-surface border border-border-base text-text-primary hover:border-accent/50 hover:text-accent-ink shadow-[var(--elevation-sm)] hover:scale-105 transition-all flex items-center justify-center cursor-pointer"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
            </button>
            <button
              type="button"
              onClick={onReset}
              title="Convert another file"
              aria-label="Convert another file"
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
              {isPreviewableOutput(currentOutput.name, currentOutput.blob) && (
                <button
                  type="button"
                  onClick={() => setPreviewOutput(currentOutput)}
                  title={`Preview ${currentOutput.name}`}
                  aria-label={`Preview ${currentOutput.name}`}
                  className="absolute top-1.5 right-1.5 z-30 w-6 h-6 rounded-full bg-bg-surface/95 border border-border-base text-text-secondary hover:text-accent shadow-xs flex items-center justify-center cursor-pointer"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
              )}
              <MergedOutputThumb name={currentOutput.name} blob={currentOutput.blob} />
              <p className="mt-2 w-full text-[11.5px] font-semibold text-text-primary truncate" title={currentOutput.name}>
                {outputs.length === 1 ? currentOutput.name : `${outputs.length} files`}
              </p>
              <p className="text-[10.5px] text-text-tertiary mt-0.5 tabular-nums">
                {formatSize(totalBytes)}
              </p>
            </div>
          </div>

          <p className="mt-3 text-[11.5px] text-text-tertiary">
            Processed locally on your device{isPreviewableOutput(currentOutput.name, currentOutput.blob) ? " · Tap the eye icon to preview" : ""}
          </p>
        </div>

        <div className="flex items-center justify-center mt-5">
          {outputs.length === 1 ? (
            <DownloadButton
              blob={outputs[0].blob}
              filename={outputs[0].name}
              label={`Download ${outputs[0].name}`}
              className="btn-primary px-7 py-2.5 text-[13.5px] font-semibold shadow-md"
              hidePreview
            />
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
              {showAllFiles ? "Hide individual files" : `Show individual files (${outputs.length})`}
            </button>
          </div>
        )}
      </div>

      {/* Individual file list — collapsed by default when > 1 output */}
      {outputs.length > 1 && showAllFiles && (
        <ul className="space-y-1.5 max-h-[320px] overflow-y-auto pr-1">
          {outputs.map((o, idx) => (
            <li
              key={`${o.name}-${idx}`}
              className="flow-row flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-2 rounded-xl bg-bg-elevated/60 border border-border-base"
            >
              <span className="text-[11px] font-bold text-text-tertiary tabular-nums w-5 text-center shrink-0">
                {idx + 1}
              </span>
              <span className="flex-1 min-w-0 text-[12.5px] font-semibold text-text-primary truncate">
                {o.name}
              </span>
              <span className="text-[11px] text-text-tertiary tabular-nums shrink-0 hidden xs:inline">
                {formatSize(o.blob.size)}
              </span>
              {isPreviewableOutput(o.name, o.blob) && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setPreviewOutput(o);
                  }}
                  className="btn-secondary px-2.5 py-1.5 text-[11px] font-semibold hover:border-accent hover:text-accent transition-colors shrink-0"
                >
                  Preview
                </button>
              )}
              <DownloadButton blob={o.blob} filename={o.name} label="Save" hidePreview />
            </li>
          ))}
        </ul>
      )}

      {/* Slide-over Right Drawer Preview — identical to Step 2 Operation */}
      <PdfDrawerPreview
        open={previewOutput !== null}
        onClose={() => setPreviewOutput(null)}
        fileOrBlob={previewOutput?.blob ?? null}
        title={previewOutput ? `Preview: ${previewOutput.name}` : "Document Preview"}
        filesList={outputs}
        currentIndex={activeIndex}
        onSelectIndex={(idx) => {
          setActiveIndex(idx);
          setPreviewOutput(outputs[idx]);
        }}
      />
    </div>
  );
}
