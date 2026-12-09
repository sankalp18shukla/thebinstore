// Cuts the basket artwork out of public/logo.png (which has a dark green backdrop
// and a spotlight baked in) and saves it, trimmed, as public/logo-cutout.png.
// Also writes the static tab icon, src/app/icon.png, from the cut-out.
//   node scripts/cutout-logo.mjs
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = new URL("../", import.meta.url);
const src = fileURLToPath(new URL("public/logo.png", root));
const dst = fileURLToPath(new URL("public/logo-cutout.png", root));

const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const px = (p) => [data[p * 4], data[p * 4 + 1], data[p * 4 + 2]];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// The backdrop is a smooth gradient: flood from the edges, stepping only to
// neighbours that differ a little, so the flood stops at the artwork's outline.
const STEP = Number(process.argv[2] ?? 14);
const bg = new Uint8Array(w * h);
const stack = [];
for (let x = 0; x < w; x++) stack.push([x, -1], [(h - 1) * w + x, -1]);
for (let y = 0; y < h; y++) stack.push([y * w, -1], [y * w + w - 1, -1]);
while (stack.length) {
  const [p, from] = stack.pop();
  if (bg[p]) continue;
  if (from >= 0 && dist(px(p), px(from)) > STEP) continue;
  bg[p] = 1;
  const x = p % w;
  if (x > 0) stack.push([p - 1, p]);
  if (x < w - 1) stack.push([p + 1, p]);
  if (p >= w) stack.push([p - w, p]);
  if (p < w * (h - 1)) stack.push([p + w, p]);
}

let x0 = w, y0 = h, x1 = -1, y1 = -1;
for (let p = 0; p < w * h; p++) {
  if (bg[p]) {
    data[p * 4 + 3] = 0;
    continue;
  }
  const x = p % w, y = (p - x) / w;
  x0 = Math.min(x0, x); x1 = Math.max(x1, x);
  y0 = Math.min(y0, y); y1 = Math.max(y1, y);
}

const o = await sharp(data, { raw: { width: w, height: h, channels: 4 } })
  .extract({ left: x0, top: y0, width: x1 + 1 - x0, height: y1 + 1 - y0 })
  .resize(256, 256, { fit: "inside", kernel: "lanczos3" })
  .png({ compressionLevel: 9 })
  .toFile(dst);
console.log("logo-cutout.png", o.width, o.height, "box", x0, y0, x1, y1);

// Tab icon: 64x64, laid out like the first frame of components/AnimatedFavicon.tsx.
const ih = Math.round(64 * 0.86);
const iw = Math.round((ih * o.width) / o.height);
const icon = await sharp(dst).resize(iw, ih).toBuffer();
await sharp({ create: { width: 64, height: 64, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([{ input: icon, left: Math.round((64 - iw) / 2), top: 64 - 1 - ih }])
  .png()
  .toFile(fileURLToPath(new URL("src/app/icon.png", root)));
console.log("icon.png", iw, ih);
