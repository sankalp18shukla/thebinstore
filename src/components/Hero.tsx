"use client";

import Link from "next/link";
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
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
  // `prev` is the slide on its way out, so it can cross-fade with the incoming one.
  const [{ i, prev }, setSlide] = useState<{ i: number; prev: number | null }>({ i: 0, prev: null });
  const [paused, setPaused] = useState(false);
  // Server HTML renders every slide hidden; flipping this after hydration lets the first one glide in.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const r = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(r);
  }, []);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setSlide((s) => ({ i: (s.i + 1) % items.length, prev: s.i })), INTERVAL);
    return () => clearTimeout(t);
  }, [i, paused, items.length]);

  const p = items[i];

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
    <section ref={ref} className="hero-fit grid grid-cols-1 gap-3 lg:grid-cols-12">
      {/* Main stage */}
      <div
        className="relative overflow-hidden rounded-[14px] bg-stone-150 lg:col-span-8"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="grid grid-cols-1 h-full min-h-[520px] grid-rows-[auto_1fr] md:min-h-0 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:grid-rows-1">
          <div className="@container relative z-10 flex min-w-0 flex-col justify-center p-6 min-[400px]:p-7 sm:px-9 sm:py-8">
            <p className="text-[13px] font-medium text-stone-600">Jaipur&apos;s branded deals store</p>
            <h1 className="hero-title display mt-3 whitespace-nowrap uppercase text-forest-900">
              <FallText text="Big brands." delay={150} step={38} />
              <br />
              <FallText text="Smaller" delay={150 + 11 * 38} step={38} className="text-forest-600" />
              <br />
              <FallText text="prices." delay={150 + 18 * 38} step={38} />
            </h1>
            <p className="mt-4 max-w-[34ch] text-[14px] leading-relaxed text-stone-600 sm:text-[14.5px]">
              Sealed, original stock from the brands you know, at 35–70% under online prices. Check the price online, then pay less here.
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
          <Link href={`/product/${p.slug}`} className="group relative flex min-h-[300px] min-w-0 flex-col min-[480px]:min-h-[360px] md:min-h-0" aria-label={p.name}>
            <div className="relative flex-1">
              <div key={p.slug + "-shadow"} className="hero-shadow absolute inset-x-[14%] bottom-[6%] h-[9%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(16_26_21/0.22),transparent)]" />
              {/* Every product stays mounted (and preloaded); classes move them between waiting, on stage and leaving. */}
              {items.map((it, k) => (
                <div
                  key={it.slug}
                  aria-hidden={k !== i}
                  className={cx(
                    "hero-slide cutout absolute inset-x-[8%] top-[12%] h-[84%] w-[84%]",
                    mounted && k === i && "is-active",
                    k === prev && "is-leaving"
                  )}
                >
                  <img
                    src={img(it.images[0], 832)}
                    alt=""
                    className="h-full w-full object-contain transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04] group-hover:-rotate-2"
                    style={{ filter: lift(it.bg) }}
                  />
                </div>
              ))}
            </div>

            {/* Caption: plain type on a hairline, like a label in a shop window.
                The old caption drops away while the new one falls in letter by letter. */}
            <div className="relative mx-6 mb-6 border-t border-forest-900/15 pt-3 min-[400px]:mx-7 sm:mx-9">
              {prev !== null && (
                <Caption key={items[prev].slug + "-out"} p={items[prev]} n={prev} total={items.length} leaving />
              )}
              <Caption key={p.slug} p={p} n={i} total={items.length} />
            </div>
          </Link>
        </div>
      </div>

      {/* Side panel */}
      <aside className="relative isolate flex min-w-0 flex-col justify-between overflow-hidden rounded-[14px] bg-forest-900 p-6 text-bone min-[400px]:p-7 sm:px-8 sm:py-7 lg:col-span-4">
        <div className="sunburst -z-10" aria-hidden="true">
          <div className="sunburst-rays" />
          <div className="sunburst-glow" />
        </div>
        {/* Soft scrim so the steps stay readable over the rays */}
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[62%] bg-linear-to-b from-forest-900/85 via-forest-900/60 to-transparent" aria-hidden="true" />
        <div className="[text-shadow:0_1px_10px_rgb(10_29_21/0.7)]">
          <p className="text-[13px] font-medium text-forest-300">How it works</p>
          <ol className="mt-5 space-y-4 md:max-lg:grid md:max-lg:grid-cols-3 md:max-lg:gap-6 md:max-lg:space-y-0">
            {[
              ["Walk in", "Two stores in Jaipur, open to everyone."],
              ["Check online price", "Look it up on Amazon or Flipkart and see the gap for yourself."],
              ["Pay less", "Branded, sealed stock at a fraction of MRP."],
            ].map(([t, d], k) => (
              <li key={t} className="grid grid-cols-[38px_minmax(0,1fr)] items-center gap-x-3 gap-y-1 md:max-lg:content-start">
                <span className="display num row-span-2 self-center text-[26px] leading-none text-saffron">{String(k + 1).padStart(2, "0")}</span>
                <p className="text-[16px] font-semibold leading-tight">{t}</p>
                <p className="col-start-2 text-[13.5px] leading-snug text-bone/85">{d}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-6 border-t border-bone/15 pt-5 md:max-lg:flex md:max-lg:items-end md:max-lg:justify-between md:max-lg:gap-6">
          <div className="min-w-0">
            <p className="text-[13px] text-bone/60">Find us at</p>
            <p className="mt-1 text-[16px] font-semibold">
              {STORES[0].area} &amp; {STORES[1].area}
            </p>
          </div>
          <VisitStoreButton className="mt-4 inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-bone text-[14.5px] font-semibold text-forest-900 transition hover:bg-white md:max-lg:mt-0 md:max-lg:w-auto md:max-lg:px-6">
            Get directions <ArrowUpRight size={16} />
          </VisitStoreButton>
        </div>
      </aside>
    </section>
  );
}

type Product = NonNullable<ReturnType<typeof productBySlug>>;

function Caption({ p, n, total, leaving }: { p: Product; n: number; total: number; leaving?: boolean }) {
  const off = Math.round((1 - p.price / p.mrp) * 100);
  const head = `${String(n + 1).padStart(2, "0")}/${String(total).padStart(2, "0")} · ${p.brand.toUpperCase()}`;
  // The leaving copy is plain text that slides out as one piece; the arriving one is split into letters.
  const plain = !!leaving;
  return (
    <div
      aria-hidden={leaving}
      className={cx("flex items-end justify-between gap-4", leaving && "caption-out pointer-events-none absolute inset-x-0 top-3")}
    >
      <div className="min-w-0">
        <p className="num truncate text-[11px] font-medium tracking-[0.08em] text-stone-500">
          <FallText plain={plain} text={head} delay={260} />
        </p>
        <p className="mt-1 overflow-hidden whitespace-nowrap text-[14px] font-medium text-ink [mask-image:linear-gradient(to_right,#000_82%,transparent)]">
          <FallText plain={plain} text={p.name} delay={340} />
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="num text-[12px] text-stone-500">
          <FallText plain={plain} text={rupees(p.mrp)} delay={300} className={plain ? "line-through" : undefined} letterClassName="line-through" />{" "}
          <FallText plain={plain} text={`−${off}%`} delay={420} className="font-semibold text-brick" />
        </p>
        <p className="display-wide num flex items-center justify-end gap-1.5 text-[22px] leading-tight text-forest-900">
          <FallText plain={plain} text={rupees(p.price)} delay={460} step={45} />
          <ArrowUpRight size={18} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </p>
      </div>
    </div>
  );
}

/** Text whose letters drop into place one after another. Screen readers get the plain string. */
function FallText({
  text,
  delay = 0,
  step = 16,
  className,
  letterClassName,
  plain,
}: {
  text: string;
  plain?: boolean;
  delay?: number;
  step?: number;
  className?: string;
  letterClassName?: string;
}) {
  if (plain) return <span className={className}>{text}</span>;
  // Long names shouldn't take forever: squeeze the stagger so the last letter lands within ~550ms.
  const gap = Math.min(step, 550 / Math.max(text.length, 1));
  let n = 0;
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(" ").map((word, w) => (
          <Fragment key={w}>
            {w > 0 && " "}
            <span className="inline-block whitespace-nowrap">
              {[...word].map((ch, c) => (
                <span key={c} className={cx("fall-letter", letterClassName)} style={{ animationDelay: `${Math.round(delay + n++ * gap)}ms` }}>
                  {ch}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </span>
  );
}
