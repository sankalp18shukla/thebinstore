import { NextResponse } from "next/server";
import { PRODUCTS } from "@/data/catalog";
import type { CatalogDraft, CatalogRequest } from "@/lib/admin/ai";

/**
 * Bridge between the admin panel and your AI service.
 *
 *   CATALOG_AI_URL   e.g. https://your-ai.example.com/catalog
 *   CATALOG_AI_KEY   sent as "Authorization: Bearer <key>"
 *
 * Put both in .env.local (or your host's env settings). Keys stay on the
 * server; the browser never sees them. Protect this route with your admin
 * auth before going live.
 */

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function GET() {
  return NextResponse.json({ configured: Boolean(process.env.CATALOG_AI_URL) });
}

export async function POST(req: Request) {
  let body: CatalogRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request", message: "Send JSON." }, { status: 400 });
  }
  if (!body?.query?.trim()) return NextResponse.json({ error: "bad_request", message: "Describe the product." }, { status: 400 });

  const demo = new URL(req.url).searchParams.get("demo") === "1";
  if (demo) return NextResponse.json(demoDraft(body));

  const url = process.env.CATALOG_AI_URL;
  if (!url) {
    return NextResponse.json(
      { error: "not_configured", message: "Set CATALOG_AI_URL (and CATALOG_AI_KEY) to connect your AI service." },
      { status: 501 }
    );
  }

  try {
    const r = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(process.env.CATALOG_AI_KEY ? { authorization: `Bearer ${process.env.CATALOG_AI_KEY}` } : {}),
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(110_000),
    });
    const data = await r.json().catch(() => null);
    if (!r.ok || !data) {
      return NextResponse.json({ error: "upstream", message: data?.message ?? `AI service answered ${r.status}` }, { status: 502 });
    }
    return NextResponse.json(normalise(data, body));
  } catch (e) {
    return NextResponse.json({ error: "upstream", message: e instanceof Error ? e.message : "AI service unreachable" }, { status: 502 });
  }
}

/** Fill gaps so the admin UI can always render a draft. */
function normalise(d: Partial<CatalogDraft>, req: CatalogRequest): CatalogDraft {
  return {
    name: d.name ?? req.query,
    brand: d.brand ?? req.brand ?? "",
    category: d.category ?? req.category ?? req.categories[0]?.id ?? "",
    mrp: Number(d.mrp) || req.mrp || 0,
    online: Number(d.online) || 0,
    highlights: Array.isArray(d.highlights) ? d.highlights.slice(0, 6) : [],
    description: d.description ?? "",
    tags: Array.isArray(d.tags) ? d.tags : [],
    images: Array.isArray(d.images) ? d.images.filter((i) => i && typeof i.url === "string") : [],
    sources: Array.isArray(d.sources) ? d.sources : [],
    confidence: d.confidence,
    warnings: d.warnings,
  };
}

/**
 * Demo only: no web lookup happens. It reuses the closest product already
 * in the catalogue so you can try the review flow before your AI is wired.
 */
function demoDraft(req: CatalogRequest): CatalogDraft {
  const words = req.query.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
  const scored = PRODUCTS.map((p) => {
    const hay = `${p.name} ${p.brand} ${(p.tags ?? []).join(" ")} ${p.category}`.toLowerCase();
    return { p, s: words.filter((w) => hay.includes(w)).length + (req.category && p.category === req.category ? 0.5 : 0) };
  }).sort((a, b) => b.s - a.s);
  const m = scored[0].p;
  return {
    name: req.query.trim(),
    brand: req.brand || m.brand,
    category: req.category || m.category,
    mrp: req.mrp || m.mrp,
    online: m.online,
    highlights: m.highlights,
    description: m.description,
    tags: m.tags ?? [],
    images: m.images.map((url, i) => ({ url, source: "flipkart.com", whiteBackground: i === 0, productOnly: i === 0 })),
    sources: [{ title: `Closest match in your catalogue: ${m.name}`, url: `/product/${m.slug}` }],
    confidence: scored[0].s > 0 ? 0.4 : 0.1,
    warnings: [`Demo run: no internet search was made. Details and photos are copied from “${m.name}”. Connect your AI service for real lookups.`],
    demo: true,
  };
}
