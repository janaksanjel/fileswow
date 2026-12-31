"use client";

import { ImageToolStage } from "@/components/image-tool-stage";
import { FilePreviewButton } from "@/components/file-preview-button";

import { useState, useCallback } from "react";
import { DropZone } from "@/components/drop-zone";
import { DownloadButton } from "@/components/download-button";
import type { ToolUIProps } from "@/components/tool-registry";

import { UiIcon } from "@/components/ui-icon";
export default function BlurImageTool({ onProcessing, onError }: ToolUIProps) {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<Blob | null>(null);
  const [processing, setProcessing] = useState(false);
  const [originalSize, setOriginalSize] = useState(0);
  const [amount, setAmount] = useState(3);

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
      const d = imageData.data; const w = imageData.width; const h = imageData.height;
const copy = new Uint8ClampedArray(d);
const radius = Math.max(1, Math.round(Math.abs(amount) / 10));
for (let y = radius; y < h - radius; y++) {
  for (let x = radius; x < w - radius; x++) {
    let r = 0, g = 0, b = 0, count = 0;
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const idx = ((y+dy)*w+(x+dx))*4;
        r += copy[idx]; g += copy[idx+1]; b += copy[idx+2]; count++;
      }
    }
    const idx = (y*w+x)*4;
    d[idx] = r/count; d[idx+1] = g/count; d[idx+2] = b/count;
  }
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
        <DropZone accept="image/*" onFilesSelected={handleFile} label="Drop an image to blur" />
      ) : (
        <ImageToolStage
          file={file}
          result={result}
          outputFilename={`adjusted-${file.name}`}
          processing={processing}
          actionLabel="Apply Blur"
          settingsTitle="Blur Settings"
          settingsSlot={
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[12px] font-semibold">
                <span className="text-text-secondary">Blur Amount</span>
                <span className="text-accent-ink tabular-nums">{amount}</span>
              </div>
              <input type="range" min={1} max={20} value={amount} onChange={(e) => { setAmount(parseInt(e.target.value)); setResult(null); }} className="w-full accent-[var(--accent)]" />
            </div>
          }
          onProcess={process}
          onReset={() => { setFile(null); setResult(null); }}
        />
      )}
    </div>
  );
}