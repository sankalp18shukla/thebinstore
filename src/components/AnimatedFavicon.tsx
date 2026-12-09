"use client";

import { useEffect } from "react";

/*
  Plays the navbar logo's animation (.logo-mark in globals.css: a 6s loop where the
  basket hops, squashes, settles, then a light sweep crosses it) in the browser tab.
  Tab icons can't run CSS, so each frame is drawn to a canvas and set as the icon.
  Frames are only drawn during the moving part of the loop; the rest is one still frame.
  Browsers throttle timers in background tabs, so it plays smoothly only while the
  tab is open. Safari ignores icon changes after load and keeps the static icon.
*/

const SRC = "/logo-cutout.png";
const SIZE = 64;
const LOOP = 6000;
const FPS = 30;

// cubic-bezier(x1, y1, x2, y2) easing, as in CSS.
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const at = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x: number) => {
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 24; i++) {
      t = (lo + hi) / 2;
      if (at(x1, x2, t) < x) lo = t;
      else hi = t;
    }
    return at(y1, y2, t);
  };
}
const easeOutExpo = bezier(0.16, 1, 0.3, 1); // --ease-out-expo
const easeInOut = bezier(0.42, 0, 0.58, 1);

// logo-drop keyframes: [offset, translateY (fraction of height), scaleX, scaleY, rotate (deg)]
const DROP: [number, number, number, number, number][] = [
  [0.72, 0, 1, 1, 0],
  [0.78, -0.14, 1.02, 1.02, -4],
  [0.86, 0, 1.04, 0.94, 0],
  [0.92, 0, 0.98, 1.02, 0],
  [1, 0, 1, 1, 0],
];

function dropAt(p: number) {
  if (p <= DROP[0][0]) return DROP[0].slice(1) as number[];
  for (let i = 1; i < DROP.length; i++) {
    const [o1, ...b] = DROP[i];
    const [o0, ...a] = DROP[i - 1];
    if (p <= o1) {
      const t = easeOutExpo((p - o0) / (o1 - o0));
      return a.map((v, k) => v + (b[k] - v) * t);
    }
  }
  return DROP[0].slice(1) as number[];
}

// logo-shine: the sweep runs from 80% to 96% of the loop. Returns 0..1 progress, or null.
function shineAt(p: number) {
  if (p < 0.8 || p > 0.96) return null;
  return easeInOut((p - 0.8) / 0.16);
}

export default function AnimatedFavicon() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let timer = 0;
    let stopped = false;
    const logo = new Image();

    // Logo box: bottom-anchored with headroom so the hop stays inside the icon.
    const h = SIZE * 0.86;
    const setIcon = (href: string) => {
      document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]').forEach((l) => {
        l.type = "image/png";
        l.href = href;
      });
    };

    const draw = (p: number) => {
      const w = h * (logo.naturalWidth / logo.naturalHeight);
      const [ty, sx, sy, rot] = dropAt(p);
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.save();
      // transform-origin: 50% 100% of the logo box
      ctx.translate(SIZE / 2, SIZE - 1 + ty * h);
      ctx.rotate((rot * Math.PI) / 180);
      ctx.scale(sx, sy);
      ctx.drawImage(logo, -w / 2, -h, w, h);

      const s = shineAt(p);
      if (s !== null) {
        // A 105deg light band crossing the artwork, kept on the logo's pixels only.
        const x = -w * 1.1 + s * w * 2.2;
        const g = ctx.createLinearGradient(x - w * 0.5, -h, x + w * 0.5, 0);
        g.addColorStop(0.3, "rgb(255 255 255 / 0)");
        g.addColorStop(0.46, "rgb(255 255 255 / 0.6)");
        g.addColorStop(0.56, "rgb(255 255 255 / 0.1)");
        g.addColorStop(0.7, "rgb(255 255 255 / 0)");
        ctx.globalCompositeOperation = "source-atop";
        ctx.fillStyle = g;
        ctx.fillRect(-w, -h * 1.2, w * 2, h * 1.4);
      }
      ctx.restore();
      setIcon(canvas.toDataURL("image/png"));
    };

    const tick = () => {
      if (stopped) return;
      const p = (Date.now() % LOOP) / LOOP;
      if (p < DROP[0][0]) {
        // Still part of the loop: draw one frame and sleep until the hop starts.
        draw(0);
        timer = window.setTimeout(tick, (DROP[0][0] - p) * LOOP);
      } else {
        draw(p);
        timer = window.setTimeout(tick, 1000 / FPS);
      }
    };

    logo.onload = tick;
    logo.src = SRC;

    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, []);

  return null;
}
