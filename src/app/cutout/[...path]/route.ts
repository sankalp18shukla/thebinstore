import sharp from "sharp";

/**
 * Product photo + matte for the catalogue grid.
 *
 * Cards show the white-backdrop photo blended into the tile with multiply: the
 * backdrop, floor shadows, reflections and any white trapped inside a handle or
 * strap all melt into the tile. But a multiplied photo is see-through, so when the
 * hover animation grows it over the neighbouring cells, the grid hairlines would
 * show through the product. Under the photo the card therefore lays a tile-coloured
 * matte in the product's silhouette, moving with it: the lines run into the matte,
 * not the product. The matte only has to be roughly right: at rest it is invisible
 * (tile colour on tile), on hover a slightly generous one just hides a bit more line.
 *
 *   GET /cutout/<flipkart image path>             → the photo, trimmed (WebP)
 *   GET /cutout/<flipkart image path>?kind=matte  → silhouette alpha mask, same crop
 *
 * Both are trimmed to the product (plus a little padding): studio shots come with
 * anything from no margin to a wide white border, and untrimmed a product shot from
 * far away looked tiny next to its neighbours.
 *
 * Silhouette = everything but the backdrop: light, neutral pixels connected to the
 * photo's edge (flood fill), so the white body of a white product stays solid.
 */

const FETCH = 832; // work at ~2x and scale down: the downscale anti-aliases the cut edge
const OUT = 500; // the size the card requests
const SAFE_PATH = /^[\w-]+(\/[\w-]+)*\.(jpe?g|png|webp)$/i;

type Pair = { photo: Buffer; matte: Buffer };
const cache = new Map<string, Pair>();
const CACHE_MAX = 300;

export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join("/");
  if (!SAFE_PATH.test(path)) return new Response("Bad image path", { status: 400 });
  const kind = new URL(req.url).searchParams.get("kind") === "matte" ? "matte" : "photo";

  let pair = cache.get(path);
  if (!pair) {
    const res = await fetch(`https://rukminim2.flixcart.com/image/${FETCH}/${FETCH}/${path}?q=90`);
    if (!res.ok) return new Response("Image not found", { status: 404 });
    try {
      pair = await cutOut(Buffer.from(await res.arrayBuffer()));
    } catch {
      return new Response("Could not process image", { status: 502 });
    }
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value!);
    cache.set(path, pair);
  }

  return new Response(new Uint8Array(pair[kind]), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}

async function cutOut(input: Buffer) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const n = w * h;
  const photo = Buffer.from(data); // untouched pixels, for the visible photo

  // Estimate the backdrop from the light pixels on the border: its level and how
  // noisy it is. Most shots are flat pure white; some sit on a light grey or a
  // slightly noisy/vignetted backdrop.
  const samples: number[] = [];
  const border = (p: number) => {
    const i = p * 4;
    const m = Math.min(data[i], data[i + 1], data[i + 2]);
    if (data[i + 3] >= 16 && m >= 215) samples.push(m);
  };
  for (let x = 0; x < w; x++) border(x), border((h - 1) * w + x);
  for (let y = 0; y < h; y++) border(y * w), border(y * w + w - 1);
  let floor = 243;
  if (samples.length) {
    // Robust stats: products often touch the photo's edge (plug pins, shoe soles),
    // so measure the backdrop only from border pixels near its median level.
    samples.sort((a, b) => a - b);
    const median = samples[samples.length >> 1];
    const near = samples.filter((v) => Math.abs(v - median) <= 8);
    const mean = near.reduce((a, b) => a + b, 0) / near.length;
    const sd = Math.sqrt(near.reduce((a, b) => a + (b - mean) ** 2, 0) / near.length);
    // The tolerance follows the backdrop's own noise. A clean white backdrop gets a
    // tight one: white products have faces only a few levels off white (a phone
    // charger's top face fades to 250–253 at its far edge on a 255 backdrop) and
    // any looser tolerance floods straight into them.
    floor = mean - Math.min(12, Math.max(1.5, 3 * sd + 1.5));
  }

  const EDGE = 3; // thin frame lines some photos carry along their edge count as backdrop
  const isBg = (p: number) => {
    const i = p * 4;
    if (data[i + 3] < 16) return true;
    const px = p % w, py = (p - px) / w;
    if ((px < EDGE || py < EDGE || px >= w - EDGE || py >= h - EDGE) && Math.min(data[i], data[i + 1], data[i + 2]) >= 200)
      return true;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const lo = Math.min(r, g, b);
    return lo >= floor && Math.max(r, g, b) - lo < 20;
  };

  const bg = new Uint8Array(n);
  const stack: number[] = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const p = stack.pop()!;
    if (bg[p] || !isBg(p)) continue;
    bg[p] = 1;
    const x = p % w;
    if (x > 0) stack.push(p - 1);
    if (x < w - 1) stack.push(p + 1);
    if (p >= w) stack.push(p - w);
    if (p < n - w) stack.push(p + w);
  }
  // A tight tolerance leaves JPEG noise in the backdrop as stray near-white specks.
  // Drop small, light fragments that aren't part of the product.
  const SPECK = Math.max(24, Math.round(n * 0.0003));
  const seen = new Uint8Array(n);
  const comp: number[] = [];
  for (let s = 0; s < n; s++) {
    if (bg[s] || seen[s]) continue;
    comp.length = 0;
    let light = 0;
    stack.push(s);
    seen[s] = 1;
    while (stack.length && comp.length <= SPECK) {
      const p = stack.pop()!;
      comp.push(p);
      if (Math.min(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]) >= 235) light++;
      const x = p % w;
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p >= w ? p - w : -1, p < n - w ? p + w : -1]) {
        if (q >= 0 && !bg[q] && !seen[q]) (seen[q] = 1), stack.push(q);
      }
    }
    if (stack.length) {
      // Big component: finish marking it seen, keep it.
      while (stack.length) {
        const p = stack.pop()!;
        const x = p % w;
        for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p >= w ? p - w : -1, p < n - w ? p + w : -1]) {
          if (q >= 0 && !bg[q] && !seen[q]) (seen[q] = 1), stack.push(q);
        }
      }
      continue;
    }
    if (light >= comp.length * 0.8) for (const p of comp) bg[p] = 1;
  }

  // Trim to what is visibly there: silhouette pixels that aren't near-white. Pale
  // floor shadows and reflections don't stretch the box (and shrink the product);
  // anything near-white left outside the crop would have melted into the tile anyway.
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let p = 0; p < n; p++) {
    const i = p * 4;
    if (bg[p]) {
      data[i + 3] = 0;
      continue;
    }
    data[i] = data[i + 1] = data[i + 2] = 0; // the matte only needs alpha
    data[i + 3] = 255;
    const x = p % w, y = (p - x) / w;
    if (x < EDGE || y < EDGE || x >= w - EDGE || y >= h - EDGE) continue; // frame line, not product
    const lo = Math.min(photo[i], photo[i + 1], photo[i + 2]);
    if (lo >= 236 && Math.max(photo[i], photo[i + 1], photo[i + 2]) - lo < 16) continue;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  // Nothing found (or the product is the whole frame): keep the full canvas.
  if (x1 < 0) (x0 = 0), (y0 = 0), (x1 = w - 1), (y1 = h - 1);
  const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.02);
  const left = Math.max(0, x0 - pad), top = Math.max(0, y0 - pad);
  const crop = {
    left,
    top,
    width: Math.min(w, x1 + 1 + pad) - left,
    height: Math.min(h, y1 + 1 + pad) - top,
  };
  const fit = { fit: "inside", kernel: "lanczos3", withoutEnlargement: true } as const;

  // Some photos carry a thin grey frame line along their edge; when the crop keeps
  // the whole frame it would show as a faint box in the tile. Paint it out.
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x >= EDGE && y >= EDGE && x < w - EDGE && y < h - EDGE) {
        x = w - EDGE - 1; // jump to the right-hand strip
        continue;
      }
      const i = (y * w + x) * 4;
      if (Math.min(photo[i], photo[i + 1], photo[i + 2]) >= 200) photo[i] = photo[i + 1] = photo[i + 2] = 255;
    }
  }

  const [photoOut, matteOut] = await Promise.all([
    sharp(photo, { raw: { width: w, height: h, channels: 4 } })
      .extract(crop)
      .resize(OUT, OUT, fit)
      .flatten({ background: "#ffffff" })
      .webp({ quality: 86 })
      .toBuffer(),
    sharp(data, { raw: { width: w, height: h, channels: 4 } })
      .extract(crop)
      .resize(OUT, OUT, fit)
      .webp({ quality: 80, alphaQuality: 80 })
      .toBuffer(),
  ]);
  return { photo: photoOut, matte: matteOut };
}
