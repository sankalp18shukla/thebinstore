"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Check, ChevronDown, X } from "lucide-react";
import { BRANDS, CATEGORIES, PRODUCTS, Product, categoryById, discountOf, leadImage } from "@/data/catalog";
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
  const hay = [p.name, p.brand, categoryById(p.category)?.label ?? "", ...(p.tags ?? [])].join(" ").toLowerCase();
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
  const q = params.get("q") ?? "";
  const sort = params.get("sort") ?? "rel";
  const price = params.get("price") ?? "";
  const off = Number(params.get("off") ?? 0);
  const brandParam = params.get("brand") ?? "";
  const brands = brandParam.split(",").filter(Boolean);

  const setParams: SetParams = (updates, opts = {}) => {
    const next = opts.reset ? new URLSearchParams() : new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === "" || v === "all") next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    if (opts.scroll) {
      requestAnimationFrame(() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  };

  const inCategory = useMemo(() => PRODUCTS.filter((p) => cat === "all" || p.category === cat), [cat]);
  const brandOptions = useMemo(() => BRANDS.filter((b) => inCategory.some((p) => p.brand === b)), [inCategory]);

  const results = useMemo(() => {
    const range = PRICE_RANGES.find((r) => r.id === price);
    const list = inCategory.filter(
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
  }, [inCategory, q, price, off, sort, brandParam]);

  const showPromos = cat === "all" && !q;
  const activeCount = (price ? 1 : 0) + (off ? 1 : 0) + brands.length + (q ? 1 : 0);
  const category = categoryById(cat);
  const spotlight = PRODUCTS.filter((p) => p.deal && p.limited).concat(PRODUCTS.filter((p) => p.deal && !p.limited)).slice(0, 5);

  return (
    <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
      <CategoryStrip cat={cat} setParams={setParams} />

      {showPromos ? (
        <>
          <div className="mt-2">
            <Hero />
          </div>
          <Offers setParams={setParams} />

          <section className="mt-20" aria-labelledby="spotlight">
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
          <div className="mt-4 grid items-end gap-6 rounded-[14px] bg-forest-900 px-7 py-9 text-bone sm:grid-cols-[1fr_auto] sm:px-10">
            <div>
              <p className="text-[13px] text-forest-300">Category</p>
              <h1 className="display mt-2 text-[52px] uppercase sm:text-[72px]">{category.label}</h1>
            </div>
            <p className="max-w-xs text-[14.5px] leading-relaxed text-bone/70">
              {inCategory.length} products in store right now. Stock moves fast. Ask us on WhatsApp before you visit.
            </p>
          </div>
        )
      )}

      {/* -------- Catalog -------- */}
      <section id="catalog" className="scroll-mt-[calc(var(--header-h,72px)+12px)] pt-20" aria-label="Products">
        <SectionHead
          kicker={`${results.length} ${results.length === 1 ? "product" : "products"}`}
          title={q ? `“${q}”` : category ? `All ${category.short.toLowerCase()}` : "Everything in store"}
        />

        <FilterBar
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
          <div className="mt-4 flex flex-col items-start rounded-[14px] border border-stone-200 bg-paper px-8 py-14">
            <p className="display text-[44px] uppercase text-forest-900">Nothing here, yet</p>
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
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[13px] font-medium text-stone-500">{kicker}</p>
        <h2 id={id} className="display mt-1 text-[44px] uppercase text-forest-900 sm:text-[56px]">
          {title}
        </h2>
      </div>
      {action}
    </div>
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

  const items = [{ id: "all", short: "All", img: "" }, ...CATEGORIES];

  return (
    <nav aria-label="Categories" className="-mx-4 sm:mx-0">
      <ul ref={ref} className="no-scrollbar relative flex gap-2 overflow-x-auto px-4 pb-1 pt-1.5 sm:gap-2 sm:px-0 lg:justify-between">
        {items.map((c) => {
          const active = cat === c.id;
          return (
            <li key={c.id} className="shrink-0">
              <button
                onClick={() => setParams({ cat: c.id, brand: null })}
                aria-pressed={active}
                className="group flex w-[68px] flex-col items-center gap-1.5 sm:w-[76px]"
              >
                <span
                  className={cx(
                    "relative grid h-[56px] w-[56px] place-items-center rounded-[9px] transition-colors duration-300 sm:h-[60px] sm:w-[60px]",
                    active ? "bg-forest-900" : "bg-stone-150"
                  )}
                >
                  {c.id === "all" ? (
                    <img src="/logo.png" alt="" className="h-[62%] w-[62%] rounded-[5px] object-cover" />
                  ) : (
                    <span
                      className={cx(
                        "grid h-[78%] w-[78%] place-items-center rounded-[6px] bg-stone-150 transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-rotate-6 group-hover:scale-110"
                      )}
                    >
                      <img src={img(leadImage(c.img), 160)} alt="" className="cutout h-[86%] w-[86%] object-contain" />
                    </span>
                  )}
                </span>
                <span
                  className={cx(
                    "whitespace-nowrap text-[12px] transition-colors",
                    active ? "font-semibold text-forest-900" : "text-stone-600 group-hover:text-ink"
                  )}
                >
                  {c.short}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Offers({ setParams }: { setParams: SetParams }) {
  const tile =
    "group relative flex min-h-[260px] flex-col overflow-hidden rounded-[12px] p-6 text-left transition-colors duration-300";
  return (
    <section aria-label="Offers" className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <button onClick={() => setParams({ off: "60", sort: "off" }, { reset: true, scroll: true })} className={cx(tile, "bg-forest-800 text-bone hover:bg-forest-700")}>
        <p className="text-[13px] text-forest-300">Markdowns</p>
        <p className="display mt-auto text-[120px] leading-[0.8] text-saffron">60%</p>
        <p className="mt-3 flex items-center justify-between text-[17px] font-semibold">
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
        onClick={() => setParams({ cat: "fashion", q: "shoes" }, { reset: true, scroll: true })}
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
      <ArrowRight size={18} className="absolute right-6 top-6 text-forest-900 transition-transform group-hover:translate-x-1" />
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
    <div ref={ref} className="relative shrink-0">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={cx(
          "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition sm:h-10 sm:px-4 sm:text-[14px]",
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
            "rise absolute z-40 mt-2 min-w-[230px] overflow-hidden rounded-[10px] border border-stone-200 bg-paper p-1.5 shadow-[0_24px_60px_-20px_rgb(16_26_21/0.35)]",
            align === "right" ? "right-0" : "left-0"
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
  sort,
  price,
  off,
  brands,
  brandOptions,
  q,
  activeCount,
  setParams,
}: {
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
      className="sticky z-30 -mx-4 bg-bone/90 px-4 py-3 backdrop-blur-xl sm:-mx-8 sm:px-8"
      style={{ top: "var(--header-h, 72px)" }}
    >
      <div className="flex flex-wrap items-center gap-2">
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
            className="h-10 px-2 text-[14px] font-medium text-stone-600 underline underline-offset-4 hover:text-ink"
          >
            Clear all
          </button>
        )}

        <div className="ml-auto">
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
    <span className="inline-flex h-10 items-center gap-1 rounded-full bg-stone-150 pl-4 pr-2 text-[14px] font-medium text-forest-900">
      {children}
      <button onClick={onRemove} className="grid h-6 w-6 place-items-center rounded-full hover:bg-stone-200" aria-label="Remove filter">
        <X size={13} />
      </button>
    </span>
  );
}
