"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { productBySlug, STORES } from "@/data/catalog";
import { cx, img, lift, rupees } from "@/lib/utils";
import { VisitStoreButton } from "./StoreLocator";

const FEATURED = [
  "boat-partypal-600",
  "glen-digital-air-fryer-6l",
  "nike-vegam-run",
  "dreame-f9-pro-robot-vacuum",
  "zebronics-pixaplay-63-projector",
];
const INTERVAL = 4800;

export default function Hero() {
  const items = FEATURED.map((s) => productBySlug(s)!).filter(Boolean);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((x) => (x + 1) % items.length), INTERVAL);
    return () => clearTimeout(t);
  }, [i, paused, items.length]);

  const p = items[i];
  const off = Math.round((1 - p.price / p.mrp) * 100);

  // Fit the whole hero in the first screen: height = viewport minus whatever sits above it.
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => el.style.setProperty("--hero-top", `${el.getBoundingClientRect().top + window.scrollY}px`);
    set();
    window.addEventListener("resize", set);
    return () => window.removeEventListener("resize", set);
  }, []);

  return (
    <section ref={ref} className="hero-fit grid gap-3 lg:grid-cols-12">
      {/* Main stage */}
      <div
        className="relative overflow-hidden rounded-[14px] bg-stone-150 lg:col-span-8"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="grid h-full min-h-[520px] grid-rows-[auto_1fr] md:min-h-0 md:grid-cols-[1fr_1.05fr] md:grid-rows-1">
          <div className="relative z-10 flex flex-col justify-center p-7 sm:px-9 sm:py-8">
            <p className="text-[13px] font-medium text-stone-600">Jaipur&apos;s branded deals store</p>
            <h1 className="hero-title display mt-3 whitespace-nowrap uppercase text-forest-900">
              Big brands.
              <br />
              <span className="text-forest-600">Smaller</span>
              <br />
              prices.
            </h1>
            <p className="mt-4 max-w-[34ch] text-[14.5px] leading-relaxed text-stone-600">
              Sealed, original stock from the brands you know, at 35–70% under online prices. Come in, scan, compare.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <a
                href="#catalog"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-forest-900 pl-5 pr-4 text-[14.5px] font-semibold text-bone transition hover:bg-forest-800"
              >
                Browse deals <ArrowRight size={17} />
              </a>
              <VisitStoreButton className="inline-flex h-11 items-center rounded-full px-4 text-[14.5px] font-semibold text-forest-900 underline decoration-forest-900/25 underline-offset-[6px] transition hover:decoration-forest-900">
                Find a store
              </VisitStoreButton>
            </div>
          </div>

          {/* Product stage */}
          <Link href={`/product/${p.slug}`} className="group relative flex min-h-[320px] flex-col md:min-h-0" aria-label={p.name}>
            <div className="relative flex-1">
              <div className="absolute inset-x-[14%] bottom-[6%] h-[9%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(16_26_21/0.22),transparent)]" />
              <img
                key={p.slug}
                src={img(p.images[0], 832)}
                alt=""
                className="hero-in cutout absolute inset-x-[8%] top-[12%] h-[84%] w-[84%] object-contain transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04] group-hover:-rotate-2"
                style={{ filter: lift(p.bg) }}
              />
            </div>

            {/* Caption: plain type on a hairline, like a label in a shop window */}
            <div key={p.slug + "-cap"} className="rise relative mx-7 mb-6 flex items-end justify-between gap-4 border-t border-forest-900/15 pt-3 sm:mx-9" style={{ animationDelay: "200ms" }}>
              <div className="min-w-0">
                <p className="num text-[11px] font-medium tracking-[0.08em] text-stone-500">
                  {String(i + 1).padStart(2, "0")}/{String(items.length).padStart(2, "0")} · {p.brand.toUpperCase()}
                </p>
                <p className="mt-1 truncate text-[14px] font-medium text-ink">{p.name}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="num text-[12px] text-stone-500">
                  <span className="line-through">{rupees(p.mrp)}</span> <span className="font-semibold text-brick">−{off}%</span>
                </p>
                <p className="display-wide num flex items-center justify-end gap-1.5 text-[22px] leading-tight text-forest-900">
                  {rupees(p.price)}
                  <ArrowUpRight size={18} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </p>
              </div>
            </div>
          </Link>
        </div>

        {/* Progress */}
        <div className="absolute right-9 top-5 z-10 hidden w-[34%] gap-2 md:flex">
          {items.map((it, k) => (
            <button
              key={it.slug}
              onClick={() => setI(k)}
              className="group/bar relative h-6 flex-1"
              aria-label={`Show ${it.name}`}
            >
              <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 overflow-hidden rounded-full bg-forest-900/15">
                <span
                  key={k === i ? `on-${i}` : `off-${k}`}
                  className={cx(
                    "block h-full origin-left bg-forest-900",
                    k < i ? "scale-x-100" : k > i ? "scale-x-0" : ""
                  )}
                  style={
                    k === i
                      ? { animation: `progress ${INTERVAL}ms linear both`, animationPlayState: paused ? "paused" : "running" }
                      : undefined
                  }
                />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Side panel */}
      <aside className="flex flex-col justify-between rounded-[14px] bg-forest-900 p-7 text-bone sm:px-8 sm:py-7 lg:col-span-4">
        <div>
          <p className="text-[13px] font-medium text-forest-300">How it works</p>
          <ol className="mt-5 space-y-4">
            {[
              ["Walk in", "Two stores in Jaipur, open to everyone."],
              ["Scan & compare", "Check any product's Amazon or Flipkart price on your phone."],
              ["Pay less", "Branded, sealed stock at a fraction of MRP."],
            ].map(([t, d], k) => (
              <li key={t} className="grid grid-cols-[44px_1fr] gap-x-2">
                <span className="display num text-[30px] text-saffron">{String(k + 1).padStart(2, "0")}</span>
                <div>
                  <p className="text-[16px] font-semibold">{t}</p>
                  <p className="mt-0.5 text-[13.5px] leading-snug text-bone/65">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-6 border-t border-bone/15 pt-5">
          <p className="text-[13px] text-bone/60">Find us at</p>
          <p className="mt-1 text-[16px] font-semibold">
            {STORES[0].area} &amp; {STORES[1].area}
          </p>
          <VisitStoreButton className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-bone text-[14.5px] font-semibold text-forest-900 transition hover:bg-white">
            Get directions <ArrowUpRight size={16} />
          </VisitStoreButton>
        </div>
      </aside>
    </section>
  );
}
