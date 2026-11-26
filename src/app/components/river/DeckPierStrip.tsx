"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "../ThemeProvider";
import {
  DAY_PALETTE,
  NIGHT_PALETTE,
  drawPixelTree,
  drawWoodenBoat,
  pxRect,
} from "./pixelSprites";

/**
 * Compact animated pixel-art shoreline strip for /deck, letting visitors click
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
    canvas.height = 54;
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

      // Meadow bank on left, water on right
      pxRect(ctx, 0, 0, w, h, pal.meadowBase);
      pxRect(ctx, 132, 0, w - 132, h, pal.waterShallow);
      pxRect(ctx, 140, 0, w - 140, h, pal.waterMid);
      pxRect(ctx, 152, 0, w - 152, h, pal.waterDeep);
      pxRect(ctx, 128, 0, 4, h, pal.sand);

      // Gentle water glints
      for (let i = 0; i < 6; i++) {
        const gx = 148 + ((i * 27 + Math.floor(t * 8)) % 80);
        const gy = 8 + i * 7;
        pxRect(ctx, gx, gy, 6, 1, pal.waterHighlight);
      }

      // Trees on meadow edge
      drawPixelTree(ctx, 22, 34, 0.95, pal);
      drawPixelTree(ctx, 56, 22, 0.8, pal);

      // Wooden pier extending to boat
      pxRect(ctx, 76, 22, 68, 12, pal.woodDark);
      for (let px = 78; px < 142; px += 6) {
        pxRect(ctx, px, 23, 4, 10, pal.woodLight);
      }
      pxRect(ctx, 138, 19, 2, 4, pal.woodDark);
      pxRect(ctx, 138, 33, 2, 4, pal.woodDark);

      // Waiting canal boat gently bobbing
      const bob = reduced ? 0 : Math.sin(t * 2.4) * 1.4;
      drawWoodenBoat(ctx, 166, 28 + bob, 0.04, pal, isDark, false);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isDark]);

  return (
    <button
      type="button"
      onClick={() => router.push("/")}
      aria-label="Board the boat and return to the river"
      className="group relative block h-24 w-full overflow-hidden rounded-2xl border-2 border-desk-border bg-desk-muted shadow-card transition-all hover:-translate-y-0.5 hover:border-desk-border-strong hover:shadow-card-hover sm:w-80"
    >
      <canvas
        ref={canvasRef}
        style={{ imageRendering: "pixelated" }}
        className="h-full w-full"
      />
      <span className="absolute right-3 bottom-2.5 rounded-xl border border-desk-border bg-desk-surface/95 px-2.5 py-1 text-xs font-medium text-desk-ink shadow-sm transition-colors group-hover:text-accent">
        Board boat → River
      </span>
    </button>
  );
}
