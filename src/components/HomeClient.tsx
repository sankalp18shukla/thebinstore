"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  BRANDS,
  CATEGORIES,
  PRODUCTS,
  Product,
  SUBCATEGORIES,
  Subcategory,
  categoryById,
  discountOf,
  leadImage,
  subcategoryById,
} from "@/data/catalog";
import { CATEGORY_FIT, Fit } from "@/data/categoryFit";
import { cx, img } from "@/lib/utils";
import ProductCard, { ProductGrid } from "./ProductCard";
import Hero from "./Hero";

/* ------------------------------------------------------------------ */
/*  Filter definitions                                                 */
/* ------------------------------------------------------------------ */

const PRICE_RANGES = [
  { id: "u1k", label: "Under ₹1,000", test: (p: number) => p < 1000 },
  { id: "1-5k", label: "₹1,000 – ₹5,000", test: (p: number) => p >= 1000 && p < 5000 },
  { id: "5-15k", label: "₹5,000 – ₹15,000", test: (p: number) => p >= 5000 && p < 15000 },
  { id: "15k+", label: "Above ₹15,000", test: (p: number) => p >= 15000 },
];
const DISCOUNTS = [40, 60, 75];
const SORTS = [
  { id: "rel", label: "Featured" },
  { id: "off", label: "Biggest discount" },
  { id: "low", label: "Price, low to high" },
  { id: "high", label: "Price, high to low" },
];

function matchesSearch(p: Product, q: string) {
  if (!q) return true;
  const hay = [
    p.name,
    p.brand,
    categoryById(p.category)?.label ?? "",
    (p.sub && subcategoryById(p.category, p.sub)?.label) ?? "",
    ...(p.tags ?? []),
  ]
    .join(" ")
    .toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((t) => hay.includes(t) || hay.includes(t.replace(/s$/, "")));
}

type SetParams = (u: Record<string, string | null>, o?: { reset?: boolean; scroll?: boolean }) => void;

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function HomeClient() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const cat = params.get("cat") ?? "all";
  // A subcategory only counts inside its own category; a stale one is ignored.
  const sub = subcategoryById(cat, params.get("sub") ?? "")?.id ?? "";
  const q = params.get("q") ?? "";
  const sort = params.get("sort") ?? "rel";
  const price = params.get("price") ?? "";
  const off = Number(params.get("off") ?? 0);
  const brandParam = params.get("brand") ?? "";
  const brands = brandParam.split(",").filter(Boolean);

  const scrollWanted = useRef(false);
  const setParams: SetParams = (updates, opts = {}) => {
    const next = opts.reset ? new URLSearchParams() : new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === "" || v === "all") next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    // The scroll waits for the new view to render (see the layout effect below): the
    // promos above the catalog may be about to disappear, and the catalog moves up with them.
    if (opts.scroll) scrollWanted.current = true;
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const inCategory = useMemo(() => PRODUCTS.filter((p) => cat === "all" || p.category === cat), [cat]);
  // Subcategories that have stock right now, with counts. The row only shows when there is a real choice.
  const subOptions = useMemo(() => {
    const defs = SUBCATEGORIES[cat as keyof typeof SUBCATEGORIES] ?? [];
    return defs
      .map((s) => ({ ...s, count: inCategory.filter((p) => p.sub === s.id).length }))
      .filter((s) => s.count > 0);
  }, [cat, inCategory]);
  const inSub = useMemo(() => (sub ? inCategory.filter((p) => p.sub === sub) : inCategory), [inCategory, sub]);
  const brandOptions = useMemo(() => BRANDS.filter((b) => inSub.some((p) => p.brand === b)), [inSub]);

  const results = useMemo(() => {
    const range = PRICE_RANGES.find((r) => r.id === price);
    const list = inSub.filter(
      (p) =>
        matchesSearch(p, q) &&
        (!range || range.test(p.price)) &&
        (!off || discountOf(p) >= off) &&
        (brands.length === 0 || brands.includes(p.brand))
    );
    const sorted = [...list];
    if (sort === "low") sorted.sort((a, b) => a.price - b.price);
    else if (sort === "high") sorted.sort((a, b) => b.price - a.price);
    else if (sort === "off") sorted.sort((a, b) => discountOf(b) - discountOf(a));
    return sorted;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inSub, q, price, off, sort, brandParam]);

  const showPromos = cat === "all" && !q;
  const activeCount = (price ? 1 : 0) + (off ? 1 : 0) + brands.length + (q ? 1 : 0);
  const category = categoryById(cat);
  const subcategory = subcategoryById(cat, sub);
  const shown = useRef({ promos: showPromos, q });
  // Runs after the new filters have rendered, before paint. Moving between the home view and
  // a filtered one swaps everything above the catalog (hero and offers out, category banner
  // in) and changes the page height a lot, so the old scroll position means nothing: start
  // the new view from the top. Within one view, a scroll request glides to the catalog.
  useLayoutEffect(() => {
    const switched = shown.current.promos !== showPromos;
    const searched = !!q && q !== shown.current.q;
    shown.current = { promos: showPromos, q };
    const wanted = scrollWanted.current || searched;
    scrollWanted.current = false;
    if (switched) window.scrollTo({ top: 0, behavior: "instant" });
    else if (wanted) document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [params, showPromos, q]);

  const spotlight = PRODUCTS.filter((p) => p.deal && p.limited).concat(PRODUCTS.filter((p) => p.deal && !p.limited)).slice(0, 5);

  return (
    <div className="site-frame px-4 sm:px-8">
      <CategoryStrip cat={cat} setParams={setParams} />

      {showPromos ? (
        <>
          <div className="mt-2">
            <Hero />
          </div>
          <Offers setParams={setParams} />

          <section className="mt-14 sm:mt-20" aria-labelledby="spotlight">
            <SectionHead
              id="spotlight"
              kicker="As seen on our Instagram"
              title="This week's steals"
              action={
                <button
                  onClick={() => setParams({ sort: "off" }, { reset: true, scroll: true })}
                  className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-forest-900 underline decoration-forest-900/25 underline-offset-[6px] hover:decoration-forest-900"
                >
                  All deals <ArrowRight size={15} />
                </button>
              }
            />
            <ProductGrid>
              {spotlight.map((p) => (
                <ProductCard key={p.slug} p={p} />
              ))}
            </ProductGrid>
          </section>
        </>
      ) : (
        category && (
          <div className="mt-4 grid grid-cols-1 items-end gap-6 rounded-[14px] bg-forest-900 px-6 py-8 text-bone min-[400px]:px-7 min-[400px]:py-9 sm:grid-cols-[minmax(0,1fr)_auto] sm:px-10">
            <div className="min-w-0">
              <p className="text-[13px] text-forest-300">Category</p>
              <h1 className="display mt-2 text-[40px] uppercase [overflow-wrap:anywhere] min-[400px]:text-[52px] sm:text-[72px]">{category.label}</h1>
            </div>
            <p className="max-w-xs text-[14.5px] leading-relaxed text-bone/70">
              {inCategory.length} products in store right now. Stock moves fast. Ask us on WhatsApp before you visit.
            </p>
          </div>
        )
      )}

      {/* -------- Catalog -------- */}
      <section id="catalog" className="scroll-mt-[calc(var(--header-h,72px)+12px)] pt-14 sm:pt-20" aria-label="Products">
        <SectionHead
          kicker={`${results.length} ${results.length === 1 ? "product" : "products"}`}
          title={
            q ? `“${q}”` : subcategory ? subcategory.label : category ? `All ${category.short.toLowerCase()}` : "Everything in store"
          }
        />

        <FilterBar
          sub={sub}
          subOptions={subOptions.length > 1 ? subOptions : []}
          categoryTotal={inCategory.length}
          sort={sort}
          price={price}
          off={off}
          brands={brands}
          brandOptions={brandOptions}
          q={q}
          activeCount={activeCount}
          setParams={setParams}
        />

        {results.length > 0 ? (
          <ProductGrid className="mt-4">
            {results.map((p, i) => (
              <ProductCard key={p.slug} p={p} eager={i < 5} />
            ))}
          </ProductGrid>
        ) : (
          <div className="mt-4 flex flex-col items-start rounded-[14px] border border-stone-200 bg-paper px-6 py-12 sm:px-8 sm:py-14">
            <p className="display text-[36px] uppercase text-forest-900 sm:text-[44px]">Nothing here, yet</p>
            <p className="mt-2 max-w-md text-[15px] text-stone-600">
              New stock lands every week. Try another filter, or message us and we&apos;ll tell you if it&apos;s coming in.
            </p>
            <button
              onClick={() => setParams({}, { reset: true })}
              className="mt-6 inline-flex h-11 items-center rounded-full bg-forest-900 px-5 text-[14px] font-semibold text-bone hover:bg-forest-800"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sections                                                           */
/* ------------------------------------------------------------------ */

function SectionHead({ id, kicker, title, action }: { id?: string; kicker: string; title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 sm:mb-6">
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-stone-500">{kicker}</p>
        <h2 id={id} className="display mt-1 text-[38px] uppercase text-forest-900 [overflow-wrap:anywhere] min-[400px]:text-[44px] sm:text-[56px]">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

/* Category bar photos. Each category's lead shot is pre-cut to a transparent PNG
   trimmed to the product (scripts/measure-category-images.mjs → src/data/categoryFit.ts),
   so it can stand on the arch tile and rise out of it without any blend mode: a white
   product stays solid white instead of letting the tile show through. */
// size: target sqrt(width x height) of the product. Wide items may spread past the
// 64px arch up to maxW (the slot is 76px plus the 8px gap); tall ones stop at maxH,
// which keeps them close to the visual weight of the flat ones (the running shoes).
const PHOTO = { size: 56, maxW: 84, maxH: 50, floor: 6 };

function fitSize(fit: Fit, size: number, maxW: number, maxH: number) {
  // Airy products (a pair of chairs, a dumbbell set) cover little of their box and
  // read small at equal box area, so they get up to 15% more.
  const airy = Math.min(1.15, Math.max(1, (0.7 / fit.fill) ** 0.3));
  const s = Math.min((size * airy) / Math.sqrt(fit.w * fit.h), maxW / fit.w, maxH / fit.h);
  return { width: fit.w * s, height: fit.h * s };
}

const PHOTO_CLS =
  "pointer-events-none absolute max-w-none origin-bottom transition-transform duration-500 ease-[var(--ease-spring)]";

function CategoryPhoto({ imgKey }: { imgKey: string }) {
  const fit = CATEGORY_FIT[imgKey];
  if (!fit) {
    // A category image changed without re-running the script: fall back to the
    // white-backdrop photo, blended, sitting inside the arch.
    return (
      <img
        src={img(leadImage(imgKey), 200)}
        alt=""
        className={cx(PHOTO_CLS, "cutout bottom-[8px] left-1/2 h-[44px] w-[52px] -translate-x-1/2 object-contain group-hover:-translate-y-0.5")}
      />
    );
  }
  const { width, height } = fitSize(fit, PHOTO.size, PHOTO.maxW, PHOTO.maxH);
  return (
    <img
      src={fit.src}
      alt=""
      className={cx(PHOTO_CLS, "group-hover:-translate-y-0.5 group-hover:scale-[1.06]")}
      style={{ width, height, left: `calc(50% - ${width / 2}px)`, bottom: PHOTO.floor }}
    />
  );
}

/* "All": a little heap of three products from different aisles, with a seal tag.
   The category list scrolls sideways, so it clips anything past its edges and
   "All" sits flush against the left one. Every piece is sized and placed to stay
   at least ~4px inside the 76px mobile slot at its hover pose too (tilt and hover
   rotation add up around the image's bottom centre), and hover lifts pieces up
   rather than out. */
const ALL_PILE = [
  // size: sqrt(w x h) target; x: offset of the piece's centre from the slot centre
  { k: "philips-airfryer", size: 34, x: -12, bottom: 15, tilt: -6, hover: "group-hover:-translate-y-1 group-hover:-rotate-3" },
  { k: "huggies", size: 33, x: 12, bottom: 15, tilt: 6, hover: "group-hover:-translate-y-1.5 group-hover:rotate-3" },
  { k: "nike-run", size: 35, x: -2, bottom: 3, tilt: -4, hover: "group-hover:-translate-y-0.5 group-hover:scale-[1.05]" },
] as const;

// Scalloped seal: 16 soft points. Radii leave room for the rounded stroke inside the viewBox.
const SEAL_POINTS = Array.from({ length: 32 }, (_, i) => {
  const a = (Math.PI * i) / 16 - Math.PI / 2;
  const r = i % 2 ? 40.5 : 46;
  return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
}).join(" ");

function AllPile() {
  return (
    <>
      {ALL_PILE.map((p) => {
        const fit = CATEGORY_FIT[p.k];
        if (!fit) return null;
        const { width, height } = fitSize(fit, p.size, 60, 44);
        return (
          <img
            key={p.k}
            src={fit.src}
            alt=""
            className={cx(PHOTO_CLS, p.hover, "drop-shadow-[0_2px_2px_rgb(16_26_21/0.18)]")}
            style={{ width, height, left: `calc(50% + ${p.x - width / 2}px)`, bottom: p.bottom, transform: `rotate(${p.tilt}deg)` }}
          />
        );
      })}
      {/* Seal sticker: forest green like the logo, saffron lettering, a fine inner ring */}
      <span className="pointer-events-none absolute left-[calc(50%+7px)] top-[3px] grid h-[28px] w-[28px] -rotate-12 place-items-center transition-transform duration-500 ease-[var(--ease-spring)] group-hover:rotate-0 group-hover:scale-[1.08]">
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full drop-shadow-[0_1.5px_1.5px_rgb(16_26_21/0.3)]" aria-hidden>
          <polygon points={SEAL_POINTS} className="fill-forest-900 stroke-forest-900" strokeWidth={5} strokeLinejoin="round" />
          <circle cx="50" cy="50" r="31" fill="none" className="stroke-saffron/55" strokeWidth={2.5} />
        </svg>
        <span className="display relative text-[8.5px] uppercase leading-none tracking-[0.03em] text-saffron">All</span>
      </span>
    </>
  );
}

function CategoryStrip({ cat, setParams }: { cat: string; setParams: SetParams }) {
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = ref.current;
    const active = ul?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!ul || !active) return;
    ul.scrollTo({ left: active.offsetLeft - ul.clientWidth / 2 + active.clientWidth / 2, behavior: "smooth" });
  }, [cat]);

  // Which ends have more categories past the edge. On a phone the row scrolls, and
  // without a cue it can look complete: each hidden side gets a fade and an arrow.
  const [more, setMore] = useState({ left: false, right: false });
  useEffect(() => {
    const ul = ref.current;
    if (!ul) return;
    const update = () => {
      const left = ul.scrollLeft > 4;
      const right = ul.scrollLeft + ul.clientWidth < ul.scrollWidth - 4;
      setMore((m) => (m.left === left && m.right === right ? m : { left, right }));
    };
    update();
    ul.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(ul);
    return () => {
      ul.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);
  const page = (dir: 1 | -1) => {
    const ul = ref.current;
    if (ul) ul.scrollBy({ left: dir * ul.clientWidth * 0.7, behavior: "smooth" });
  };

  const items = [{ id: "all", short: "All", img: "" }, ...CATEGORIES];
  const FADE = "56px";
  const mask = `linear-gradient(to right, ${more.left ? "transparent" : "#000"} 0, #000 ${more.left ? FADE : "0px"}, #000 calc(100% - ${more.right ? FADE : "0px"}), ${more.right ? "transparent" : "#000"} 100%)`;
  const arrow =
    "absolute top-[30px] z-10 grid h-8 w-8 place-items-center rounded-full border border-stone-200 bg-paper text-forest-900 shadow-[0_6px_16px_-8px_rgb(16_26_21/0.45)] transition duration-300 hover:border-forest-900";

  return (
    <nav aria-label="Categories" className="relative -mx-4 sm:mx-0">
      <ul
        ref={ref}
        style={{ maskImage: mask, WebkitMaskImage: mask }}
        className="no-scrollbar relative flex gap-2 overflow-x-auto px-4 pb-1 pt-1.5 sm:gap-2 sm:px-0 lg:justify-between"
      >
        {items.map((c) => {
          const active = cat === c.id;
          return (
            <li key={c.id} className="shrink-0">
              <button
                onClick={() => setParams({ cat: c.id, sub: null, brand: null })}
                aria-pressed={active}
                className="group flex w-[76px] flex-col items-center gap-1 sm:w-[84px]"
              >
                {/* Arch tile with the product standing in it; the photo is taller than the
                    arch so its top rises out. Room for that is reserved inside the button,
                    because the scrolling list clips anything that overflows it. */}
                <span className="relative block h-[78px] w-full">
                  <span className="absolute bottom-0 left-1/2 h-[56px] w-[64px] -translate-x-1/2 rounded-b-[8px] rounded-t-full bg-stone-150 transition-colors duration-300 group-hover:bg-stone-200/70" />
                  {c.id === "all" ? (
                    <AllPile />
                  ) : (
                    <CategoryPhoto imgKey={c.img} />
                  )}
                </span>
                <span
                  className={cx(
                    "mt-0.5 whitespace-nowrap text-[12px] transition-colors",
                    active ? "font-medium text-forest-900" : "text-stone-600 group-hover:text-ink"
                  )}
                >
                  {c.short}
                </span>
                {/* Selected marker: one green dot. Always laid out so selecting doesn't shift the row. */}
                <span
                  aria-hidden
                  className={cx(
                    "h-[5px] w-[5px] rounded-full bg-forest-700 transition duration-300",
                    active ? "scale-100 opacity-100" : "scale-0 opacity-0"
                  )}
                />
              </button>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        onClick={() => page(-1)}
        aria-label="Earlier categories"
        tabIndex={-1}
        className={cx(arrow, "left-1.5 sm:-left-1", more.left ? "opacity-100" : "pointer-events-none scale-75 opacity-0")}
      >
        <ChevronLeft size={16} strokeWidth={2.2} />
      </button>
      <button
        type="button"
        onClick={() => page(1)}
        aria-label="More categories"
        tabIndex={-1}
        className={cx(arrow, "right-1.5 sm:-right-1", more.right ? "opacity-100" : "pointer-events-none scale-75 opacity-0")}
      >
        <ChevronRight size={16} strokeWidth={2.2} />
      </button>
    </nav>
  );
}

function Offers({ setParams }: { setParams: SetParams }) {
  const tile =
    "group relative flex min-h-[220px] min-w-0 flex-col overflow-hidden rounded-[12px] p-5 text-left transition-colors duration-300 min-[400px]:p-6 sm:min-h-[260px]";
  return (
    <section aria-label="Offers" className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <button onClick={() => setParams({ off: "60", sort: "off" }, { reset: true, scroll: true })} className={cx(tile, "bg-forest-800 text-bone hover:bg-forest-700")}>
        <FallingGraph />
        <p className="relative text-[13px] text-forest-300">Markdowns</p>
        <p className="display relative mt-auto pt-6 text-[96px] leading-[0.8] text-saffron min-[400px]:text-[120px]">60%</p>
        <p className="relative mt-3 flex items-center justify-between text-[17px] font-semibold">
          off &amp; more <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
        </p>
      </button>

      <OfferTile
        className={tile}
        kicker="Under ₹999"
        title="Small things, smaller prices"
        imgs={["hotcold-bottle", "tplink-ub500", "samsung-25w"]}
        onClick={() => setParams({ price: "u1k" }, { reset: true, scroll: true })}
      />
      <OfferTile
        className={tile}
        kicker="Footwear"
        title="Nike, Skechers, Crocs & more"
        imgs={["nike-run"]}
        big
        onClick={() => setParams({ cat: "fashion", sub: "footwear" }, { reset: true, scroll: true })}
      />
      <OfferTile
        className={tile}
        kicker="Baby care"
        title="Diaper sale, every size"
        imgs={["huggies"]}
        big
        onClick={() => setParams({ cat: "baby" }, { reset: true, scroll: true })}
      />
    </section>
  );
}

/** Faded green "prices falling" line chart that draws itself behind the Markdowns tile. */
const FALL_LINE =
  "M0,38 L28,52 L48,44 L78,84 L102,74 L130,118 L154,106 L182,150 L206,140 L234,186 L258,176 L288,226";

function FallingGraph() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <svg viewBox="0 0 300 260" preserveAspectRatio="none" className="h-full w-full">
        <defs>
          <linearGradient id="markdown-fall-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9db8a8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#9db8a8" stopOpacity="0" />
          </linearGradient>
          <clipPath id="markdown-fall-reveal">
            <rect className="markdown-reveal" x="-10" y="-10" width="320" height="280" />
          </clipPath>
        </defs>
        {/* Faint chart grid */}
        <g stroke="#9db8a8" strokeOpacity="0.08" vectorEffect="non-scaling-stroke">
          {[52, 104, 156, 208].map((y) => (
            <line key={y} x1="0" x2="300" y1={y} y2={y} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
        <g className="markdown-graph" clipPath="url(#markdown-fall-reveal)">
          <path d={`${FALL_LINE} L288,260 L0,260 Z`} fill="url(#markdown-fall-fill)" />
          <path
            d={FALL_LINE}
            fill="none"
            stroke="#9db8a8"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      </svg>
      {/* End-of-line marker (HTML so it stays round when the SVG stretches) */}
      <span className="markdown-dot absolute left-[96%] top-[87%] h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-forest-300/70" />
    </div>
  );
}

function OfferTile({
  className,
  kicker,
  title,
  imgs,
  big,
  onClick,
}: {
  className: string;
  kicker: string;
  title: string;
  imgs: string[];
  big?: boolean;
  onClick: () => void;
}) {
  return (
    <button onClick={onClick} className={cx(className, "bg-stone-150 hover:bg-stone-200")}>
      <p className="text-[13px] text-stone-500">{kicker}</p>
      <p className="mt-1 max-w-[12ch] text-[22px] font-semibold leading-tight text-forest-900">{title}</p>
      <div className="relative mt-auto h-[140px]">
        {imgs.map((k, j) => (
          <img
            key={k}
            src={img(leadImage(k), 300)}
            alt=""
            className={cx(
              "cutout absolute object-contain transition-transform duration-700 ease-[var(--ease-out-expo)]",
              big
                ? "-bottom-4 right-[-6%] h-[180px] w-[78%] group-hover:-translate-y-2 group-hover:-rotate-[8deg] group-hover:scale-110"
                : cx(
                    "h-[110px] w-[110px]",
                    j === 0 && "bottom-0 right-[34%] group-hover:-translate-y-3 group-hover:-rotate-6",
                    j === 1 && "bottom-6 right-[4%] group-hover:-translate-y-2 group-hover:rotate-6",
                    j === 2 && "-bottom-2 right-[58%] group-hover:-translate-y-1 group-hover:-rotate-3"
                  )
            )}
          />
        ))}
      </div>
      <ArrowRight size={18} className="absolute right-5 top-5 text-forest-900 min-[400px]:right-6 min-[400px]:top-6 transition-transform group-hover:translate-x-1" />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Filters                                                            */
/* ------------------------------------------------------------------ */

function useOutsideClose(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);
  return ref;
}

function Dropdown({
  label,
  active,
  children,
  align = "left",
}: {
  label: React.ReactNode;
  active?: boolean;
  children: (close: () => void) => React.ReactNode;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const ref = useOutsideClose(open, close);
  return (
    <div ref={ref} className="shrink-0 max-sm:static sm:relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={cx(
          "inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[13.5px] font-medium transition sm:h-10 sm:px-4 sm:text-[14px]",
          active
            ? "border-forest-900 bg-forest-900 text-bone"
            : "border-stone-200 bg-paper text-ink hover:border-stone-400"
        )}
      >
        {label}
        <ChevronDown size={15} className={cx("transition-transform duration-300", open && "rotate-180")} />
      </button>
      {open && (
        <div
          className={cx(
            "rise absolute z-40 overflow-hidden rounded-[10px] border border-stone-200 bg-paper p-1.5 shadow-[0_24px_60px_-20px_rgb(16_26_21/0.35)]",
            "max-sm:inset-x-4 max-sm:top-full max-sm:-mt-1 sm:mt-2 sm:min-w-[230px]",
            align === "right" ? "sm:right-0" : "sm:left-0"
          )}
        >
          {children(close)}
        </div>
      )}
    </div>
  );
}

function Option({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cx(
        "flex w-full items-center justify-between gap-3 rounded-[7px] px-3 py-2.5 text-left text-[14px] transition",
        selected ? "bg-stone-150 font-semibold text-forest-900" : "text-ink hover:bg-stone-100"
      )}
    >
      {children}
      {selected && <Check size={15} className="text-forest-700" />}
    </button>
  );
}

function FilterBar({
  sub,
  subOptions,
  categoryTotal,
  sort,
  price,
  off,
  brands,
  brandOptions,
  q,
  activeCount,
  setParams,
}: {
  sub: string;
  subOptions: (Subcategory & { count: number })[];
  categoryTotal: number;
  sort: string;
  price: string;
  off: number;
  brands: string[];
  brandOptions: string[];
  q: string;
  activeCount: number;
  setParams: SetParams;
}) {
  const priceLabel = PRICE_RANGES.find((r) => r.id === price)?.label;
  const sortLabel = SORTS.find((s) => s.id === sort)?.label ?? "Featured";
  const toggleBrand = (b: string) => {
    const next = brands.includes(b) ? brands.filter((x) => x !== b) : [...brands, b];
    setParams({ brand: next.join(",") || null });
  };

  return (
    <div
      className="sticky z-40 -mx-4 bg-bone/90 px-4 py-3 backdrop-blur-xl transition-[top] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:-mx-8 sm:px-8"
      style={{ top: "var(--header-offset, 72px)" }}
    >
      {subOptions.length > 0 && (
        <div role="group" aria-label="Subcategories" className="-mx-4 mb-2.5 sm:mx-0">
          <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 sm:flex-wrap sm:px-0">
            {[{ id: "", label: "All", count: categoryTotal }, ...subOptions].map((s) => {
              const active = sub === s.id;
              return (
                <button
                  key={s.id || "all"}
                  onClick={() => setParams({ sub: s.id || null, brand: null })}
                  aria-pressed={active}
                  className={cx(
                    "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition sm:text-[14px]",
                    active
                      ? "border-forest-900 bg-forest-900 text-bone"
                      : "border-stone-200 bg-paper text-ink hover:border-stone-400"
                  )}
                >
                  {s.label}
                  <span className={cx("text-[12px] tabular-nums", active ? "text-bone/60" : "text-stone-500")}>{s.count}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        <Dropdown label={priceLabel ?? "Price"} active={!!price}>
          {(close) =>
            PRICE_RANGES.map((r) => (
              <Option
                key={r.id}
                selected={price === r.id}
                onClick={() => {
                  setParams({ price: price === r.id ? null : r.id });
                  close();
                }}
              >
                {r.label}
              </Option>
            ))
          }
        </Dropdown>

        <Dropdown label={off ? `${off}%+ off` : "Discount"} active={!!off}>
          {(close) =>
            DISCOUNTS.map((d) => (
              <Option
                key={d}
                selected={off === d}
                onClick={() => {
                  setParams({ off: off === d ? null : String(d) });
                  close();
                }}
              >
                {d}% off or more
              </Option>
            ))
          }
        </Dropdown>

        <Dropdown label={brands.length ? `Brand · ${brands.length}` : "Brand"} active={brands.length > 0}>
          {() => (
            <div className="max-h-80 overflow-y-auto">
              {brandOptions.map((b) => (
                <Option key={b} selected={brands.includes(b)} onClick={() => toggleBrand(b)}>
                  {b}
                </Option>
              ))}
            </div>
          )}
        </Dropdown>

        {q && <Chip onRemove={() => setParams({ q: null })}>“{q}”</Chip>}
        {brands.map((b) => (
          <Chip key={b} onRemove={() => toggleBrand(b)}>
            {b}
          </Chip>
        ))}
        {activeCount > 0 && (
          <button
            onClick={() => setParams({ q: null, price: null, off: null, brand: null })}
            className="h-9 shrink-0 whitespace-nowrap px-2 text-[14px] font-medium text-stone-600 underline underline-offset-4 hover:text-ink sm:h-10"
          >
            Clear all
          </button>
        )}

        <div className="ml-auto shrink-0 pl-2 sm:pl-0">
          <Dropdown
            align="right"
            label={
              <>
                <span className="hidden text-stone-500 sm:inline">Sort:</span> {sortLabel}
              </>
            }
          >
            {(close) =>
              SORTS.map((s) => (
                <Option
                  key={s.id}
                  selected={sort === s.id}
                  onClick={() => {
                    setParams({ sort: s.id === "rel" ? null : s.id });
                    close();
                  }}
                >
                  {s.label}
                </Option>
              ))
            }
          </Dropdown>
        </div>
      </div>
    </div>
  );
}

function Chip({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  return (
    <span className="inline-flex h-9 max-w-[70vw] shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-stone-150 pl-4 pr-2 text-[13.5px] font-medium text-forest-900 sm:h-10 sm:max-w-none sm:text-[14px]">
      {children}
      <button onClick={onRemove} className="grid h-6 w-6 place-items-center rounded-full hover:bg-stone-200" aria-label="Remove filter">
        <X size={13} />
      </button>
    </span>
  );
}
