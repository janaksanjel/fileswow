"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useTheme } from "@/lib/theme-provider";
import {
  subscribeSettings,
  getSettingsSnapshot,
  getEmptySettingsSnapshot,
} from "@/lib/settings";

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
  rot: number;
  rotSpeed: number;
  crystal: boolean;
}

interface WaterDrop {
  x: number;
  y: number;
  r: number;
  vy: number;
  alpha: number;
}

function drawCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.8, r * 0.22);
  ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    // Tiny crystal branches
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(-r * 0.28, -r * 0.78);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(r * 0.28, -r * 0.78);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Realistic full-site winter snow animation:
 * - Multi-depth crystalline 6-point snowflakes + soft bokeh flakes with natural wind gusts
 * - Soft snow drifts accumulating along the bottom corners that gradually melt into water droplets and clear away
 */
export function WinterSnow() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  const settings = useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    getEmptySettingsSnapshot
  );

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!settings.winterSnow) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const BIN_W = 10;
    let binCount = Math.max(12, Math.ceil(width / BIN_W) + 1);
    let snowBins = new Float32Array(binCount);
    let waterLevel = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const nextCount = Math.max(12, Math.ceil(width / BIN_W) + 1);
      if (nextCount !== binCount) {
        binCount = nextCount;
        snowBins = new Float32Array(binCount);
      }
    };
    resize();
    window.addEventListener("resize", resize);

    const flakeCount = width < 640 ? 60 : 110;
    const flakes: Flake[] = Array.from({ length: flakeCount }, (_, idx) => {
      const crystal = idx % 5 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: crystal ? 3.2 + Math.random() * 2.4 : 1.1 + Math.random() * 2.6,
        vy: 0.55 + Math.random() * 1.15,
        vx: (Math.random() - 0.5) * 0.2,
        swayAmp: 0.25 + Math.random() * 0.65,
        swayFreq: 0.007 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.4 + Math.random() * 0.55,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.018,
        crystal,
      };
    });

    const drops: WaterDrop[] = [];
    const burstFlakes: Flake[] = [];
    let rafId = 0;
    let tick = 0;
    let melting = false;
    let meltTimer = 0;

    // Click anywhere (buttons, search bar, logo, cards) -> shake loose & drop snow!
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const rect = target?.closest("button, a, input, [role='button']")?.getBoundingClientRect();
      const count = rect ? 18 : 12;
      for (let i = 0; i < count; i++) {
        if (burstFlakes.length > 160) break;
        const spawnX = rect
          ? rect.left + Math.random() * rect.width
          : e.clientX + (Math.random() - 0.5) * 48;
        const spawnY = rect ? rect.top + Math.random() * 6 : e.clientY;
        const crystal = i % 4 === 0;
        burstFlakes.push({
          x: spawnX,
          y: spawnY,
          r: crystal ? 3 + Math.random() * 2.2 : 1.5 + Math.random() * 2.5,
          vy: 1.2 + Math.random() * 2.0,
          vx: (Math.random() - 0.5) * 1.4,
          swayAmp: 0.3 + Math.random() * 0.6,
          swayFreq: 0.02 + Math.random() * 0.02,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.75 + Math.random() * 0.25,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.06,
          crystal,
        });
      }
    };
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });

    const frame = () => {
      if (!document.hidden) {
        tick += 1;
        ctx.clearRect(0, 0, width, height);
        const isDark = themeRef.current === "dark";
        const wind = Math.sin(tick * 0.004) * 0.45 + Math.sin(tick * 0.011) * 0.18;

        // 1. Update & render falling snow
        for (const f of flakes) {
          f.y += f.vy;
          f.x += f.vx + wind + Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp;
          f.rot += f.rotSpeed;

          if (f.x > width + 10) f.x = -10;
          else if (f.x < -10) f.x = width + 10;

          const binIdx = Math.max(0, Math.min(binCount - 1, Math.floor(f.x / BIN_W)));
          const groundY = height - snowBins[binIdx];

          if (f.y >= groundY - 1) {
            // Pile up more in bottom corners (left 22% and right 22%)
            const normX = f.x / Math.max(1, width);
            const cornerWeight =
              normX < 0.22
                ? 1.4 - normX * 2.5
                : normX > 0.78
                ? 1.4 - (1 - normX) * 2.5
                : 0.42;

            if (!melting) {
              const maxPile = normX < 0.22 || normX > 0.78 ? 34 : 14;
              const add = Math.min(0.65, f.r * 0.16 * Math.max(0.25, cornerWeight));
              snowBins[binIdx] = Math.min(maxPile, snowBins[binIdx] + add);
              if (binIdx > 0) snowBins[binIdx - 1] = Math.min(maxPile, snowBins[binIdx - 1] + add * 0.45);
              if (binIdx < binCount - 1) snowBins[binIdx + 1] = Math.min(maxPile, snowBins[binIdx + 1] + add * 0.45);
            }
            f.y = -10;
            f.x = Math.random() * width;
          }

          if (f.crystal) {
            const c = isDark
              ? `rgba(255, 255, 255, ${f.alpha * 0.85})`
              : `rgba(110, 170, 240, ${f.alpha * 0.75})`;
            drawCrystal(ctx, f.x, f.y, f.r, f.rot, c);
          } else {
            const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.4);
            if (isDark) {
              grad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`);
              grad.addColorStop(1, "rgba(255, 255, 255, 0)");
            } else {
              grad.addColorStop(0, `rgba(130, 185, 250, ${f.alpha * 0.85})`);
              grad.addColorStop(1, "rgba(130, 185, 250, 0)");
            }
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r * 1.4, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();
          }
        }

        // 2. Smooth snow drifts & trigger natural melt-to-water cycle
        let peakSnow = 0;
        for (let i = 1; i < binCount - 1; i++) {
          snowBins[i] = (snowBins[i - 1] + snowBins[i] * 4 + snowBins[i + 1]) / 6;
          if (snowBins[i] > peakSnow) peakSnow = snowBins[i];
        }

        if (!melting && (peakSnow >= 24 || tick % 1100 === 1099)) {
          melting = true;
          meltTimer = 0;
        }

        if (melting) {
          meltTimer += 1;
          let remaining = 0;
          for (let i = 0; i < binCount; i++) {
            if (snowBins[i] > 0.05) {
              // Spawn occasional melting water droplet from corner drifts
              if (snowBins[i] > 4 && Math.random() < 0.012 && drops.length < 28) {
                drops.push({
                  x: i * BIN_W + Math.random() * BIN_W,
                  y: height - snowBins[i],
                  r: 1.4 + Math.random() * 1.6,
                  vy: 1.1 + Math.random() * 1.1,
                  alpha: 0.75,
                });
              }
              snowBins[i] = Math.max(0, snowBins[i] - 0.085);
              remaining += snowBins[i];
            }
          }
          waterLevel = Math.min(7, waterLevel + 0.06);
          if (remaining < 1 && meltTimer > 220) {
            waterLevel = Math.max(0, waterLevel - 0.09);
            if (waterLevel <= 0.05) {
              waterLevel = 0;
              melting = false;
            }
          }
        }

        // 3. Draw bottom snow drift
        if (peakSnow > 0.4) {
          ctx.beginPath();
          ctx.moveTo(0, height);
          for (let i = 0; i < binCount; i++) {
            ctx.lineTo(i * BIN_W, height - snowBins[i]);
          }
          ctx.lineTo(width, height);
          ctx.closePath();

          const snowGrad = ctx.createLinearGradient(0, height - 34, 0, height);
          if (isDark) {
            snowGrad.addColorStop(0, "rgba(245, 250, 255, 0.88)");
            snowGrad.addColorStop(1, "rgba(205, 225, 248, 0.92)");
          } else {
            snowGrad.addColorStop(0, "rgba(255, 255, 255, 0.92)");
            snowGrad.addColorStop(1, "rgba(218, 234, 252, 0.92)");
          }
          ctx.fillStyle = snowGrad;
          ctx.fill();
        }

        // 4. Draw melting water sheen & droplets
        if (waterLevel > 0.1) {
          const wGrad = ctx.createLinearGradient(0, height - waterLevel - 2, 0, height);
          wGrad.addColorStop(0, "rgba(56, 189, 248, 0.05)");
          wGrad.addColorStop(1, "rgba(56, 189, 248, 0.28)");
          ctx.fillStyle = wGrad;
          ctx.fillRect(0, height - waterLevel, width, waterLevel);
        }

        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i];
          d.y += d.vy;
          d.alpha -= 0.015;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(96, 165, 250, ${Math.max(0, d.alpha)})`;
          ctx.fill();
          if (d.y >= height || d.alpha <= 0) drops.splice(i, 1);
        }

        // 5. Render click-triggered falling snow bursts
        for (let i = burstFlakes.length - 1; i >= 0; i--) {
          const b = burstFlakes[i];
          b.vy = Math.min(3.6, b.vy + 0.04);
          b.y += b.vy;
          b.x += b.vx + Math.sin(tick * b.swayFreq + b.phase) * b.swayAmp;
          b.rot += b.rotSpeed;
          b.alpha -= 0.008;

          if (b.crystal) {
            const c = isDark
              ? `rgba(255, 255, 255, ${Math.max(0, b.alpha)})`
              : `rgba(110, 170, 240, ${Math.max(0, b.alpha * 0.85)})`;
            drawCrystal(ctx, b.x, b.y, b.r, b.rot, c);
          } else {
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.fillStyle = isDark
              ? `rgba(255, 255, 255, ${Math.max(0, b.alpha)})`
              : `rgba(130, 185, 250, ${Math.max(0, b.alpha * 0.85)})`;
            ctx.fill();
          }

          if (b.y >= height || b.alpha <= 0) {
            burstFlakes.splice(i, 1);
          }
        }
      }
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [settings.winterSnow]);

  if (!settings.winterSnow) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40"
    />
  );
}
