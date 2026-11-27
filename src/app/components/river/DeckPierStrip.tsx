"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "../ThemeProvider";
import {
  DAY_PALETTE,
  NIGHT_PALETTE,
  drawPixelTree,
  drawWoodenBoat,
  pxCircle,
  pxRect,
} from "./pixelSprites";

/**
 * Animated pixel-art wooden pier strip for /deck, letting visitors click
 * the waiting canal boat to step back onto the river.
 */
export default function DeckPierStrip() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const router = useRouter();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 240;
    canvas.height = 60;
    ctx.imageSmoothingEnabled = false;

    let rafId = 0;
    let t = 0;
    let last = performance.now();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;

      const pal = isDark ? NIGHT_PALETTE : DAY_PALETTE;
      const w = canvas.width;
      const h = canvas.height;

      // Grassy bank & river channel
      pxRect(ctx, 0, 0, w, h, pal.meadowBase);
      pxRect(ctx, 132, 0, w - 132, h, pal.waterShallow);
      pxRect(ctx, 140, 0, w - 140, h, pal.waterMid);
      pxRect(ctx, 154, 0, w - 154, h, pal.waterDeep);
      pxRect(ctx, 128, 0, 4, h, pal.sand);

      // Animated water glints
      for (let i = 0; i < 6; i++) {
        const gx = 150 + ((i * 27 + Math.floor(t * 8)) % 82);
        const gy = 8 + i * 8;
        pxRect(ctx, gx, gy, 6, 1, pal.waterHighlight);
      }

      // Trees & wildflowers
      drawPixelTree(ctx, 20, 38, 0.95, pal);
      drawPixelTree(ctx, 54, 22, 0.8, pal);
      pxRect(ctx, 36, 48, 2, 2, pal.flowerColors[0]);
      pxRect(ctx, 64, 46, 2, 2, pal.flowerColors[1]);

      // Wooden deck planks extending into pier
      pxRect(ctx, 0, 20, 144, 20, pal.woodDark);
      for (let px = 2; px < 142; px += 6) {
        pxRect(ctx, px, 22, 4, 16, pal.woodLight);
      }
      // Pier posts & warm lantern
      pxRect(ctx, 138, 17, 3, 5, pal.woodDark);
      pxRect(ctx, 138, 38, 3, 5, pal.woodDark);
      pxRect(ctx, 94, 14, 2, 7, pal.woodDark);
      ctx.save();
      ctx.globalAlpha = isDark ? 0.38 : 0.22;
      pxCircle(ctx, 95, 13, 6, pal.lanternGlow);
      ctx.restore();
      pxRect(ctx, 94, 12, 3, 3, pal.lanternGlow);

      // Waiting canal boat
      const bob = reduced ? 0 : Math.sin(t * 2.4) * 1.4;
      drawWoodenBoat(ctx, 172, 30 + bob, 0.04, pal, isDark, false);

      if (isDark && !reduced) {
        for (let f = 0; f < 4; f++) {
          const fx = 160 + Math.sin(t * 1.4 + f * 2) * 16 + f * 14;
          const fy = 12 + Math.cos(t * 1.1 + f) * 10 + f * 8;
          pxRect(ctx, fx, fy, 1, 1, pal.lanternGlow);
        }
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isDark]);

  return (
    <button
      type="button"
      onClick={() => router.push("/river")}
      aria-label="Board the boat and return to the river"
      className="wood-panel group relative block h-28 w-full overflow-hidden rounded-[6px] border-2 border-desk-border bg-desk-muted shadow-card transition-all hover:-translate-y-0.5 hover:border-desk-border-strong hover:shadow-card-hover lg:w-80"
    >
      <canvas
        ref={canvasRef}
        style={{ imageRendering: "pixelated" }}
        className="h-full w-full"
      />
      <span className="wood-button absolute right-2.5 bottom-2.5 rounded-[4px] border-2 border-desk-border bg-desk-surface/95 px-2.5 py-1 font-pixel text-xs font-semibold text-desk-ink transition-colors group-hover:text-accent">
        Board boat → River
      </span>
    </button>
  );
}
