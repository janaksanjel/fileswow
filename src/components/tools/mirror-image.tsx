"use client";

import { ImageToolStage } from "@/components/image-tool-stage";
import { FilePreviewButton } from "@/components/file-preview-button";

import { useState, useCallback } from "react";
import { DropZone } from "@/components/drop-zone";
import { DownloadButton } from "@/components/download-button";
import type { ToolUIProps } from "@/components/tool-registry";

import { UiIcon } from "@/components/ui-icon";
export default function MirrorImageTool({ onProcessing, onError }: ToolUIProps) {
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
  const modes = [{"v":"mirror-h","l":"↔ Mirror Left-Right"},{"v":"mirror-v","l":"↕ Mirror Top-Bottom"}];

  return (
    <div className="space-y-6">
      {!file ? (
        <DropZone accept="image/*" onFilesSelected={handleFile} label="Mirror Image" />
      ) : (
        <ImageToolStage
          file={file}
          result={result}
          outputFilename={`modified-${file.name}`}
          processing={processing}
          actionLabel="Mirror Image"
          settingsTitle="Mirror Direction"
          settingsSlot={
            <div className="flex flex-col gap-1.5">
              {modes.map((m: any) => (
                <button
                  key={m.v}
                  type="button"
                  onClick={() => { setMode(m.v); setResult(null); }}
                  className={`w-full px-3 py-2 rounded-[10px] text-[12.5px] font-semibold text-left transition-colors cursor-pointer ${
                    mode === m.v ? "bg-accent text-white" : "bg-bg-elevated text-text-primary hover:bg-bg-hover"
                  }`}
                >
                  {m.l}
                </button>
              ))}
            </div>
          }
          onProcess={process}
          onReset={() => { setFile(null); setResult(null); }}
        />
      )}
    </div>
  );
}