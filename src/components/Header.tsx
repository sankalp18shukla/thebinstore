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
  const ref = useRef<HTMLElement>(null);
  const isHome = pathname === "/";

  useEffect(() => setQ(urlQ), [urlQ]);

  useEffect(() => {
    const t = setInterval(() => setHint((h) => (h + 1) % SUGGESTIONS.length), 2600);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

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
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        scrolled ? "border-stone-200 bg-bone/85 backdrop-blur-xl" : "border-transparent bg-bone"
      }`}
    >
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-3 gap-y-3 px-4 py-2.5 sm:flex-nowrap sm:gap-x-5 sm:px-8">
        <Link href="/" className="group flex shrink-0 items-center gap-3" aria-label="The Bin Store, home">
          <Logo size={36} className="sm:!h-[40px] sm:!w-[40px]" />
          <span className="leading-none">
            <span className="display block whitespace-nowrap text-[19px] uppercase tracking-[0.01em] text-forest-900 sm:text-[22px]">The Bin Store</span>
            <span className="mt-1 hidden text-[11px] font-medium text-stone-500 sm:block">Branded deals · Jaipur</span>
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
              className="peer h-full w-full bg-transparent text-[15px] outline-none"
              aria-label="Search products"
            />
            {!q && (
              <span className="pointer-events-none absolute left-11 flex items-center gap-1 text-[15px] text-stone-400">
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

        <nav className="ml-auto flex items-center gap-1 sm:ml-0">
          <VisitStoreButton className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-forest-900 px-3.5 text-[13px] font-semibold text-bone transition hover:bg-forest-800 active:scale-[0.98] sm:h-10 sm:gap-2 sm:px-4 sm:text-[14px]">
            <MapPin size={16} strokeWidth={2} />
            Visit store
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
