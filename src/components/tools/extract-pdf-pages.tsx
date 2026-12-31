"use client";

import { useState, useCallback } from "react";
import { StepFlow, type StepOutput } from "@/components/step-flow";
import type { ToolUIProps } from "@/components/tool-registry";
import { PdfDrawerPreview } from "@/components/pdf-drawer-preview";

export default function ExtractPdfPagesTool({ onProcessing, onError }: ToolUIProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [pages, setPages] = useState("");
  const [pageCount, setPageCount] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [outputs, setOutputs] = useState<StepOutput[]>([]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFilesChanged = useCallback(async (next: File[]) => {
    setFiles(next);
    setOutputs([]);
    if (next.length > 0) {
      try {
        const { loadPdf } = await import("@/lib/engines/pdf");
        const doc = await loadPdf(next[0]);
        setPageCount(doc.getPageCount());
      } catch {
        setPageCount(0);
      }
    } else {
      setPageCount(0);
    }
  }, []);

  const parsePages = (input: string): number[] => {
    const nums: number[] = [];
    for (const part of input.split(",")) {
      const t = part.trim();
      if (t.includes("-")) {
        const [s, e] = t.split("-").map(Number);
        for (let i = s; i <= e; i++) nums.push(i);
      } else {
        const n = parseInt(t);
        if (!isNaN(n)) nums.push(n);
      }
    }
    return nums.filter((n) => n >= 1 && (pageCount === 0 || n <= pageCount));
  };

  const toExtract = parsePages(pages);

  const handleExtract = async () => {
    if (!files.length) return;
    const p = parsePages(pages);
    if (p.length === 0) return;
    setProcessing(true);
    onProcessing?.(true);
    try {
      const { extractPages, savePdf } = await import("@/lib/engines/pdf");
      const doc = await extractPages(files[0], p);
      const blob = await savePdf(doc);
      setOutputs([{ name: `extracted-${files[0].name}`, blob }]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to extract pages";
      setError(msg);
      onError?.(msg);
    } finally {
      setProcessing(false);
      onProcessing?.(false);
    }
  };

  return (
    <>
      <StepFlow
        accept=".pdf"
        maxFiles={1}
        hint="Single PDF document"
        actionLabel={toExtract.length > 0 ? `Extract ${toExtract.length} Page(s)` : "Extract Pages"}
        processingLabel="Extracting pages..."
        outputs={outputs}
        canRun={files.length > 0 && toExtract.length > 0}
        processing={processing}
        fileCount={files.length}
        onFilesChanged={handleFilesChanged}
        onResetFilesOnly={() => {
          setOutputs([]);
          setPageCount(0);
        }}
        onRun={handleExtract}
        onReset={() => {
          setFiles([]);
          setOutputs([]);
          setError(null);
          setPageCount(0);
          setPages("");
        }}
        error={error}
        onDismissError={() => setError(null)}
        renderOperation={() => (
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-text-secondary mb-2 font-semibold">
                Pages to extract (comma-separated or ranges)
              </label>
              <input
                type="text"
                value={pages}
                onChange={(e) => setPages(e.target.value)}
                placeholder="e.g., 1, 3, 5-8"
                className="w-full px-4 py-2.5 rounded-xl bg-bg-input border border-border-strong text-text-primary text-sm font-mono focus:border-accent focus:outline-none transition-colors"
              />
              <p className="mt-1.5 text-xs text-text-tertiary">
                Range: 1–{pageCount}. Document has {pageCount} pages.
              </p>
            </div>
          </div>
        )}
      />

      <PdfDrawerPreview
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        fileOrBlob={files[0] || null}
        title={files[0]?.name || "PDF Document"}
      />
    </>
  );
}
