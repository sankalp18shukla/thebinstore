/** Build a Flipkart CDN image URL at a given square size. Local paths (/...) pass through. */
export function img(path: string | undefined, size = 416) {
  if (!path) return "/logo.png";
  if (/^(\/|https?:|data:|blob:)/.test(path)) return path;
  return `https://rukminim2.flixcart.com/image/${size}/${size}/${path}?q=85`;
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
