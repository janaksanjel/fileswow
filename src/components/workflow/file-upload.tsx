"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* ─── Public types (consumed by workflow-workspace) ────────────── */

export interface UploadedFileItem {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  previewUrl?: string;
}

interface FileUploadProps {
  category: string;
  files: UploadedFileItem[];
  textInput: string;
  onFilesSelected: (files: File[]) => void;
  onRemoveFile: (id: string) => void;
  onClearFiles: () => void;
  onTextChange: (text: string) => void;
  acceptedExtensions: string[];
  maxFileSizeMB: number;
  supportsMultipleFiles?: boolean;
  allowTextInput?: boolean;
}

/* ─── Helpers ──────────────────────────────────────────────────── */

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function extLabel(name: string): string {
  const ext = name.split(".").pop();
  if (!ext) return "FILE";
  return ext.slice(0, 4).toUpperCase();
}

/* Extension → tinted-chip palette (same convention as file-uploader) */
const EXT_STYLES: Record<string, string> = {
  PDF: "bg-danger/10 text-danger",
  DOC: "bg-accent-start/10 text-accent-end",
  DOCX: "bg-accent-start/10 text-accent-end",
  XLS: "bg-success/10 text-success",
  XLSX: "bg-success/10 text-success",
  PPT: "bg-warning/10 text-warning",
  PPTX: "bg-warning/10 text-warning",
  JPG: "bg-accent-blue/10 text-accent-blue",
  JPEG: "bg-accent-blue/10 text-accent-blue",
  PNG: "bg-accent-blue/10 text-accent-blue",
  WEBP: "bg-accent-blue/10 text-accent-blue",
  SVG: "bg-accent-blue/10 text-accent-blue",
  GIF: "bg-accent-blue/10 text-accent-blue",
  TXT: "bg-text-tertiary/10 text-text-secondary",
  MD: "bg-text-tertiary/10 text-text-secondary",
  CSV: "bg-success/10 text-success",
  JSON: "bg-text-tertiary/10 text-text-secondary",
  LOG: "bg-text-tertiary/10 text-text-secondary",
};

const CATEGORY_HINTS: Record<string, string> = {
  pdf: "PDF documents",
  word: "Word documents",
  image: "images",
  text: "text files",
};

/* ─── Component ────────────────────────────────────────────────── */

export function FileUpload({
  category,
  files,
  textInput,
  onFilesSelected,
  onRemoveFile,
  onClearFiles,
  onTextChange,
  acceptedExtensions,
  maxFileSizeMB,
  supportsMultipleFiles = false,
  allowTextInput = false,
}: FileUploadProps) {
  const [dragging, setDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const dragDepth = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const accept = acceptedExtensions.join(",");

  const validateAndAdd = useCallback(
    (incoming: File[]) => {
      const valid: File[] = [];
      const problems: string[] = [];

      for (const file of incoming) {
        const ext = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
        const extOk = acceptedExtensions.length === 0 || acceptedExtensions.some((a) => a.toLowerCase() === ext);
        if (!extOk) {
          problems.push(`"${file.name}" is not a supported type for ${CATEGORY_HINTS[category] ?? "this tool"}`);
          continue;
        }
        if (file.size > maxFileSizeMB * 1024 * 1024) {
          problems.push(`"${file.name}" exceeds the ${maxFileSizeMB} MB limit`);
          continue;
        }
        valid.push(file);
      }

      if (!supportsMultipleFiles && valid.length > 1) {
        valid.length = 1;
        problems.push(`${category.toUpperCase()} workflow processes one file at a time — only the first file was added`);
      }

      setValidationError(problems.length > 0 ? problems[0] : null);
      if (valid.length > 0) onFilesSelected(valid);
    },
    [acceptedExtensions, category, maxFileSizeMB, onFilesSelected, supportsMultipleFiles]
  );

  const handlePasteFromClipboard = useCallback(async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      if (navigator.clipboard && navigator.clipboard.read) {
        const items = await navigator.clipboard.read();
        const newFiles: File[] = [];
        for (const item of items) {
          for (const type of item.types) {
            const blob = await item.getType(type);
            const ext = type.split("/")[1]?.replace("+xml", "") || "png";
            const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
            newFiles.push(new File([blob], `pasted-file-${timestamp}.${ext}`, { type, lastModified: Date.now() }));
          }
        }
        if (newFiles.length > 0) {
          validateAndAdd(newFiles);
          return;
        }
      }
    } catch {
      /* clipboard read permission denied */
    }
  }, [validateAndAdd]);

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      const files = Array.from(e.clipboardData?.files ?? []);
      const items = e.clipboardData?.items;
      const newFiles: File[] = [...files];

      if (items) {
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (item.kind === "file") {
            const file = item.getAsFile();
            if (file && !newFiles.some(f => f.name === file.name && f.size === file.size)) {
              newFiles.push(file);
            }
          }
        }
      }

      if (newFiles.length === 0) return;
      e.preventDefault();
      validateAndAdd(newFiles);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [validateAndAdd]);

  

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepth.current++;
    setDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepth.current--;
    if (dragDepth.current <= 0) {
      dragDepth.current = 0;
      setDragging(false);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dragDepth.current = 0;
      setDragging(false);
      validateAndAdd(Array.from(e.dataTransfer.files));
    },
    [validateAndAdd]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      validateAndAdd(Array.from(e.target.files || []));
      if (inputRef.current) inputRef.current.value = "";
    },
    [validateAndAdd]
  );

  const acceptLabel = acceptedExtensions
    .map((s) => s.replace(".", "").toUpperCase())
    .join(" / ");

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={supportsMultipleFiles}
        onChange={handleInputChange}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />

      {/* ── Drop zone (shown when no files loaded) ─────────── */}
      {files.length === 0 && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Add files"
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={`group w-full flex flex-col items-center justify-center text-center
            p-10 sm:p-16 rounded-[22px] bg-bg-surface tool-card-glass border-2 border-dashed cursor-pointer select-none shadow-[var(--elevation-md)]
            transition-colors duration-200
            ${dragging ? "border-accent bg-accent/[0.04]" : "border-border-strong hover:border-accent hover:bg-bg-warm/60"}`}
        >
          <span
            className={`w-12 h-12 mx-auto mb-4 rounded-xl flex items-center justify-center border transition-all duration-200
              ${dragging ? "bg-gradient-to-b from-[#1673ef] to-[#0b5ed7] text-white border-transparent scale-105 shadow-[0_10px_28px_rgba(11,94,215,0.42)]" : "bg-bg-warm/80 dark:bg-white/[0.07] border-border-base text-text-primary shadow-[var(--elevation-sm)] group-hover:scale-105"}`}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="18" x2="12" y2="12" />
              <line x1="9" y1="15" x2="15" y2="15" />
            </svg>
          </span>

          <p className="text-[20px] font-bold text-text-primary tracking-[-0.02em] mb-1.5">
            {dragging ? "Drop your files here" : `Add ${CATEGORY_HINTS[category] ?? "files"}`}
          </p>
          <p className="text-[13.5px] text-text-secondary max-w-md mx-auto mb-6">
            {dragging ? (
              "Release to add them"
            ) : (
              <>
                <span className="hidden sm:inline">
                  Drag and drop here, browse your device, or paste with <kbd>⌘V</kbd>
                </span>
                <span className="sm:hidden">
                  Tap to choose files from your device
                </span>
              </>
            )}
          </p>

          <div className="flex items-center justify-center">
            <span className="btn-primary px-6 pointer-events-none">
              {dragging ? "Release to drop" : "Choose files"}
            </span>
          </div>

          {!dragging && (
            <p className="mt-5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
              Runs in this browser · nothing uploaded
            </p>
          )}
        </div>
      )}

      {/* ── Validation error ────────────────────────────────── */}
      {validationError && (
        <p className="mt-2.5 text-[13px] font-medium text-danger flex items-center gap-1.5" role="alert">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {validationError}
        </p>
      )}

      {/* ── Grouped file list ───────────────────────────────── */}
      {files.length > 0 && (
        <div className="mt-5">
          <div className="flex items-center justify-between mb-2 px-1">
            <p className="text-[12px] font-medium text-text-secondary">
              {files.length} file{files.length !== 1 ? "s" : ""} · Ready
            </p>
            <div className="flex items-center gap-3">
              {supportsMultipleFiles && (
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="text-[12.5px] font-medium text-accent hover:underline underline-offset-2 cursor-pointer"
                >
                  + Add more
                </button>
              )}
              <button
                type="button"
                onClick={onClearFiles}
                className="text-[12.5px] font-medium text-text-tertiary hover:text-danger transition-colors cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          <ul className="rounded-2xl border border-border-base bg-bg-surface divide-y divide-border-base overflow-hidden">
            {files.map((item) => {
              const ext = extLabel(item.name);
              return (
                <li
                  key={item.id}
                  className="flow-row flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-bg-elevated/50"
                >
                  {item.previewUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */
                    <img
                      src={item.previewUrl}
                      alt=""
                      className="w-9 h-9 rounded-lg object-cover border border-border-base shrink-0"
                    />
                  ) : (
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center text-[10px] font-semibold tracking-wide shrink-0 ${
                        EXT_STYLES[ext] || "bg-bg-elevated text-text-secondary"
                      }`}
                    >
                      {ext}
                    </span>
                  )}

                  <div className="flex-1 min-w-0">
                    <p className="text-[13.5px] font-medium text-text-primary truncate leading-tight">{item.name}</p>
                    <p className="text-[11.5px] text-text-tertiary mt-0.5 leading-tight">{formatSize(item.size)}</p>
                  </div>

                  <span className="flow-check w-5 h-5 rounded-full bg-success/15 text-success flex items-center justify-center shrink-0" title="Ready">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>

                  <button
                    type="button"
                    onClick={() => onRemoveFile(item.id)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-text-tertiary hover:text-danger hover:bg-bg-elevated transition-colors shrink-0 cursor-pointer"
                    aria-label={`Remove ${item.name}`}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* ── Optional text input (text category) ─────────────── */}
      {allowTextInput && (
        <div className="mt-4">
          <label htmlFor="workflow-text-input" className="block text-[11px] font-bold uppercase tracking-widest text-text-tertiary mb-1.5">
            …or paste text instead
          </label>
          <textarea
            id="workflow-text-input"
            value={textInput}
            onChange={(e) => onTextChange(e.target.value)}
            placeholder="Paste or type your text here…"
            rows={6}
            className="w-full px-4 py-3 rounded-xl bg-bg-input border border-border-strong text-text-primary text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 transition-colors resize-y"
          />
        </div>
      )}
    </div>
  );
}
