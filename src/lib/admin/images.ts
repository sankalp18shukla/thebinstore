"use client";

import { img } from "@/lib/utils";

/**
 * Lead-image rules, so the hover "pop" on the shop works:
 *  1. PNG file
 *  2. Pure white background (we sample the outer edge of the picture)
 *  3. Product only: no hands, boxes, text, badges or measurements (checked by a person)
 */
export type LeadCheck = {
  png: boolean | null; // null = unknown (remote image without extension)
  white: boolean | null; // null = couldn't read pixels (remote image without CORS)
  edge: number | null; // average brightness of the outer edge, 0–255
  size: { w: number; h: number } | null;
};

export function isPngSource(src: string): boolean | null {
  if (src.startsWith("data:")) return src.startsWith("data:image/png");
  const path = src.split("?")[0].toLowerCase();
  if (path.endsWith(".png")) return true;
  if (/\.(jpe?g|webp|avif|gif)$/.test(path)) return false;
  return null;
}

export function checkLead(src: string): Promise<LeadCheck> {
  return new Promise((resolve) => {
    const im = new Image();
    if (!src.startsWith("data:")) im.crossOrigin = "anonymous";
    const base: LeadCheck = { png: isPngSource(src), white: null, edge: null, size: null };
    im.onload = () => {
      const size = { w: im.naturalWidth, h: im.naturalHeight };
      try {
        const N = 120;
        const c = document.createElement("canvas");
        c.width = N;
        c.height = N;
        const ctx = c.getContext("2d", { willReadFrequently: true })!;
        ctx.fillStyle = "#fff"; // transparent PNG areas count as white
        ctx.fillRect(0, 0, N, N);
        ctx.drawImage(im, 0, 0, N, N);
        const d = ctx.getImageData(0, 0, N, N).data;
        let sum = 0,
          n = 0,
          dark = 0;
        const band = 4;
        for (let y = 0; y < N; y++)
          for (let x = 0; x < N; x++) {
            if (x >= band && x < N - band && y >= band && y < N - band) continue;
            const i = (y * N + x) * 4;
            const v = (d[i] + d[i + 1] + d[i + 2]) / 3;
            sum += v;
            n++;
            if (v < 232) dark++;
          }
        const edge = Math.round(sum / n);
        resolve({ ...base, size, edge, white: edge >= 245 && dark / n < 0.06 });
      } catch {
        resolve({ ...base, size });
      }
    };
    im.onerror = () => resolve(base);
    im.src = img(src, 600);
  });
}
