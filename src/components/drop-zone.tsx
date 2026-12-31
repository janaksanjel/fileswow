"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useToolStep } from "./tool-step-context";

interface DropZoneProps {
  accept?: string;
  multiple?: boolean;
  onFilesSelected: (files: File[]) => void;
  label?: string;
  description?: string;
  maxFiles?: number;
}

/**
 * State 1 (empty) for every tool: a large dashed dropzone.
 * Click to browse, drop files, or paste from the clipboard (⌘V / Ctrl+V).
 * Drag-over = accent hairline + tint + a subtle scale (see .dropzone-active).
 * Below the fold of the zone, one quiet line makes the privacy promise:
 * processed on this device, never uploaded.
 */
export function DropZone({
  accept = ".pdf",
  multiple = false,
  onFilesSelected,
  label = "Drop files here or choose a file",
  description,
  maxFiles,
}: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const stepCtx = useToolStep();

  useEffect(() => {
    if (!stepCtx) return;
    stepCtx.reportDropZoneMounted();
    return () => {
      stepCtx.reportDropZoneUnmounted();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const droppedFiles = Array.from(e.dataTransfer.files);
      if (droppedFiles.length === 0) return;

      const filtered = maxFiles
        ? droppedFiles.slice(0, maxFiles)
        : droppedFiles;
      onFilesSelected(multiple ? filtered : filtered.slice(0, 1));
    },
    [onFilesSelected, maxFiles, multiple]
  );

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
      const accepted = multiple ? newFiles : newFiles.slice(0, 1);
      onFilesSelected(maxFiles ? accepted.slice(0, maxFiles) : accepted);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [onFilesSelected, maxFiles, multiple]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = Array.from(e.target.files || []);
      if (selected.length > 0) {
        const filtered = maxFiles ? selected.slice(0, maxFiles) : selected;
        onFilesSelected(filtered);
      }
      if (inputRef.current) inputRef.current.value = "";
    },
    [onFilesSelected, maxFiles]
  );

  /* Accepted formats as individual mono chips — precise, not wordy */
  const formats = accept
    .split(",")
    .map((s) => s.trim().replace(".", "").replace("/*", "").replace("*", "ANY").toUpperCase())
    .filter(Boolean);

  /* Contextual label for the solid select button (iLovePDF-style CTA) */
  const extList = accept.split(",").map((s) => s.trim()).filter((s) => s.startsWith("."));
  const selectLabel = accept.includes("image/")
    ? multiple
      ? "Select images"
      : "Select an image"
    : extList.length === 1
      ? `Select ${extList[0].slice(1).toUpperCase()} file${multiple ? "s" : ""}`
      : `Select file${multiple ? "s" : ""}`;

  return (
    <div
      onDragEnter={handleDragIn}
      onDragLeave={handleDragOut}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={label}
      className={`
        group relative w-full flex flex-col rounded-[22px] bg-bg-surface tool-card-glass
        border-2 border-dashed cursor-pointer select-none shadow-[var(--elevation-md)]
        transition-[border-color,background-color,box-shadow,transform] duration-200 ease-out
        ${
          isDragging
            ? "dropzone-active border-solid"
            : "border-border-strong hover:border-accent hover:bg-bg-warm/60"
        }
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleInputChange}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
      />

      {/* Zone proper — matches PDF Studio spacious upload layout */}
      <div className="flex flex-col items-center justify-center text-center p-10 sm:p-16 transition-all duration-200">
        <span
          className={`w-12 h-12 mx-auto mb-4 rounded-xl flex items-center justify-center border transition-all duration-200 ${
            isDragging
              ? "bg-gradient-to-b from-[#1673ef] to-[#0b5ed7] text-white border-transparent scale-110 shadow-[0_10px_28px_rgba(11,94,215,0.42)]"
              : "bg-bg-warm/80 dark:bg-white/[0.07] text-text-primary border-border-base shadow-[var(--elevation-sm)] group-hover:scale-105 group-hover:-translate-y-0.5"
          }`}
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

        <p className="text-[20px] font-bold text-text-primary mb-1.5 tracking-[-0.02em]">
          {isDragging ? "Drop file to add" : selectLabel}
        </p>

        <p className="text-[13.5px] text-text-secondary max-w-md mx-auto mb-6">
          {description || (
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
            {isDragging ? "Release to drop" : selectLabel}
          </span>
        </div>

        {!isDragging && (
          <p className="mt-5 font-mono text-[11px] uppercase tracking-wider text-text-tertiary">
            Runs in this browser · nothing uploaded
          </p>
        )}
      </div>
    </div>
  );
}
