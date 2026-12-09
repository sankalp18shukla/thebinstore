/** Build a Flipkart CDN image URL at a given square size. Local paths (/...) pass through. */
export function img(path: string | undefined, size = 416) {
  if (!path) return "/logo.png";
  if (/^(\/|https?:|data:|blob:)/.test(path)) return path;
  return `https://rukminim2.flixcart.com/image/${size}/${size}/${path}?q=85`;
}

/** Trimmed product photo + its silhouette matte (see src/app/cutout). Null for
 *  local or uploaded images, which are shown as they are. */
export function cutout(path: string | undefined) {
  if (!path || /^(\/|https?:|data:|blob:)/.test(path)) return null;
  // v bumps the browser cache (responses are cached as immutable) when the output changes.
  return { photo: `/cutout/${path}?v=7`, matte: `/cutout/${path}?kind=matte&v=7` };
}

/**
 * Most lead shots are on pure white. A few sit on very light grey; brighten
 * those a touch so `mix-blend-mode: multiply` makes the backdrop disappear.
 */
export function lift(bg: number) {
  if (bg >= 247) return undefined;
  const b = Math.min(1.14, 252 / bg);
  return `brightness(${b.toFixed(3)}) contrast(1.02)`;
}

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
export const rupees = (n: number) => `₹${inr.format(n)}`;

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}
