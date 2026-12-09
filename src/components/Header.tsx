"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search, MapPin, Phone, X } from "lucide-react";
import { STORES, INSTAGRAM_URL } from "@/data/catalog";
import { VisitStoreButton } from "./StoreLocator";
import Logo from "./Logo";
import { CartButton } from "./Cart";
import { InstagramGlyph } from "./Glyphs";

const SUGGESTIONS = ["air fryer", "Crocs", "party speaker", "diapers", "robot vacuum", "Skechers", "projector", "dinner set"];

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const urlQ = params.get("q") ?? "";
  const [q, setQ] = useState(urlQ);
  const [focused, setFocused] = useState(false);
  const [hint, setHint] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const focusedRef = useRef(false);
  const ref = useRef<HTMLElement>(null);
  const isHome = pathname === "/";
  // Product pages keep the header pinned: no hide-on-scroll.
  const pinned = pathname.startsWith("/product/");
  const pinnedRef = useRef(pinned);
  pinnedRef.current = pinned;

  useEffect(() => setQ(urlQ), [urlQ]);

  useEffect(() => {
    const t = setInterval(() => setHint((h) => (h + 1) % SUGGESTIONS.length), 2600);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    focusedRef.current = focused;
    if (focused) setHidden(false);
  }, [focused]);

  // Hide the header while scrolling down through the catalogue, bring it back on any scroll up.
  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const dy = y - lastY;
      setScrolled(y > 40);
      if (Math.abs(dy) < 6) return; // ignore jitter / tiny trackpad moves
      lastY = y;
      const headerH = ref.current?.offsetHeight ?? 72;
      const catalog = document.getElementById("catalog");
      const pastThreshold = catalog ? catalog.getBoundingClientRect().top <= headerH : y > 400;
      if (dy > 0 && pastThreshold && !focusedRef.current && !pinnedRef.current) setHidden(true);
      else if (dy < 0 || !pastThreshold) setHidden(false);
    };
    const on = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => setHidden(false), [pathname]);

  // Let other sticky elements (catalogue filter bar, product gallery) follow the header.
  useEffect(() => {
    const root = document.documentElement;
    if (hidden) root.setAttribute("data-header-hidden", "");
    else root.removeAttribute("data-header-hidden");
  }, [hidden]);
  useEffect(() => () => document.documentElement.removeAttribute("data-header-hidden"), []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => document.documentElement.style.setProperty("--header-h", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // live search on the home page
  useEffect(() => {
    if (!isHome || q === urlQ) return;
    const t = setTimeout(() => {
      const next = new URLSearchParams(params.toString());
      if (q.trim()) next.set("q", q.trim());
      else next.delete("q");
      router.replace(next.toString() ? `/?${next}` : "/", { scroll: false });
      if (q.trim()) document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 280);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, isHome]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    if (isHome) {
      document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    router.push(term ? `/?q=${encodeURIComponent(term)}#catalog` : "/");
  };

  return (
    <header
      ref={ref}
      className={`sticky top-0 z-50 border-b transition-[transform,background-color,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
        scrolled ? "border-stone-200 bg-bone/85 backdrop-blur-xl" : "border-transparent bg-bone"
      } ${hidden ? "-translate-y-full" : "translate-y-0"}`}
    >
      <div className="site-frame flex flex-wrap items-center gap-x-2 gap-y-2.5 px-4 py-2.5 min-[400px]:gap-x-3 sm:flex-nowrap sm:gap-x-5 sm:px-8">
        <Link href="/" className="group flex min-w-0 shrink items-center gap-2.5 min-[400px]:gap-3" aria-label="The Bin Store, home">
          <Logo size={42} className="min-[400px]:!h-[46px] min-[400px]:!w-[46px] sm:!h-[54px] sm:!w-[54px]" />
          <span className="leading-none">
            <span className="display block whitespace-nowrap text-[18px] uppercase tracking-[0.01em] text-forest-900 min-[400px]:text-[19px] sm:text-[22px]">The Bin Store</span>
            <span className="mt-1 hidden text-[11px] font-medium text-stone-500 md:block">Serving Jaipur</span>
          </span>
        </Link>

        <form onSubmit={submit} className="order-3 w-full sm:order-none sm:mx-auto sm:max-w-xl sm:flex-1" role="search">
          <label className="relative flex h-10 items-center gap-2.5 rounded-full border border-stone-200 bg-paper px-4 transition focus-within:border-forest-700 focus-within:bg-white">
            <Search size={18} strokeWidth={1.8} className="shrink-0 text-stone-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              className="peer h-full w-full min-w-0 bg-transparent text-[16px] outline-none sm:text-[15px]"
              aria-label="Search products"
            />
            {!q && (
              <span className="pointer-events-none absolute left-11 right-4 flex items-center gap-1 overflow-hidden whitespace-nowrap text-[16px] text-stone-400 sm:text-[15px]">
                Search
                <span key={hint} className={focused ? "" : "rise"}>
                  “{SUGGESTIONS[hint]}”
                </span>
              </span>
            )}
            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                className="grid h-6 w-6 place-items-center rounded-full text-stone-500 hover:bg-stone-150 hover:text-ink"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </label>
        </form>

        <nav className="ml-auto flex shrink-0 items-center gap-1 sm:ml-0">
          <VisitStoreButton className="inline-flex h-10 min-w-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-forest-900 px-2.5 text-[13px] font-semibold text-bone transition hover:bg-forest-800 active:scale-[0.98] min-[400px]:px-3.5 sm:gap-2 sm:px-4 sm:text-[14px]">
            <MapPin size={16} strokeWidth={2} />
            <span className="sr-only min-[400px]:not-sr-only">Visit store</span>
          </VisitStoreButton>
          <a
            href={`tel:${STORES[0].tel}`}
            className="hidden h-10 w-10 place-items-center rounded-full text-forest-900 transition hover:bg-stone-150 md:grid"
            aria-label={`Call ${STORES[0].phone}`}
          >
            <Phone size={17} strokeWidth={1.8} />
          </a>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-10 w-10 place-items-center rounded-full text-forest-900 transition hover:bg-stone-150 sm:grid"
            aria-label="The Bin Store on Instagram"
          >
            <InstagramGlyph />
          </a>
          <CartButton />
        </nav>
      </div>
    </header>
  );
}
