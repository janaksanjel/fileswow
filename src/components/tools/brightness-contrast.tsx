"use client";

import { ImageToolStage } from "@/components/image-tool-stage";
import { FilePreviewButton } from "@/components/file-preview-button";

import { useState, useCallback } from "react";
import { DropZone } from "@/components/drop-zone";
import { DownloadButton } from "@/components/download-button";
import type { ToolUIProps } from "@/components/tool-registry";

import { UiIcon } from "@/components/ui-icon";
export default function BrightnessContrastTool({ onProcessing, onError }: ToolUIProps) {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<Blob | null>(null);
  const [processing, setProcessing] = useState(false);
  const [originalSize, setOriginalSize] = useState(0);
  const [amount, setAmount] = useState(0);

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

      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imageData.data;
const b = amount; const c = amount;
const factor = (259 * (c + 255)) / (255 * (259 - c));
for (let i = 0; i < d.length; i += 4) {
  d[i] = Math.min(255, Math.max(0, factor * (d[i] + b - 128) + 128));
  d[i+1] = Math.min(255, Math.max(0, factor * (d[i+1] + b - 128) + 128));
  d[i+2] = Math.min(255, Math.max(0, factor * (d[i+2] + b - 128) + 128));
}
      ctx.putImageData(imageData, 0, 0);

      const blob = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => b ? res(b) : rej(new Error("Failed")), "image/png"));
      setResult(blob);
    } catch (err) { onError?.(err instanceof Error ? err.message : "Failed"); }
    finally { setProcessing(false); onProcessing?.(false); }
  };

  const fmt = (b: number) => b < 1048576 ? (b / 1024).toFixed(1) + " KB" : (b / 1048576).toFixed(1) + " MB";

  return (
    <div className="space-y-6">
      {!file ? (
        <DropZone accept="image/*" onFilesSelected={handleFile} label="Drop an image to adjust brightness & contrast" />
      ) : (
        <ImageToolStage
          file={file}
          result={result}
          outputFilename={`adjusted-${file.name}`}
          processing={processing}
          actionLabel="Apply Adjustment"
          settingsTitle="Brightness Settings"
          settingsSlot={
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[12px] font-semibold">
                <span className="text-text-secondary">Brightness</span>
                <span className="text-accent-ink tabular-nums">{amount}</span>
              </div>
              <input type="range" min={-100} max={100} value={amount} onChange={(e) => { setAmount(parseInt(e.target.value)); setResult(null); }} className="w-full accent-[var(--accent)]" />
            </div>
          }
          onProcess={process}
          onReset={() => { setFile(null); setResult(null); }}
        />
      )}
    </div>
  );
}