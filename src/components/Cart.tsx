"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Check, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { Product, STORES, discountOf, WHATSAPP_NUMBER, productBySlug } from "@/data/catalog";
import { cx, img, lift, rupees } from "@/lib/utils";
import { WhatsAppGlyph } from "./Glyphs";

/* ------------------------------------------------------------------ */
/*  Cart = a pickup list. Nothing is paid online: the list is sent to   */
/*  the store on WhatsApp and the items are held for pickup.           */
/* ------------------------------------------------------------------ */

type Line = { slug: string; qty: number };
export type Reservation = {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  store: string;
  lines: { slug: string; name: string; qty: number; price: number }[];
  total: number;
  status: "new" | "contacted" | "ready" | "picked-up" | "cancelled";
};

const KEY = "tbs.cart";
export const RESERVATIONS_KEY = "tbs.reservations";

type Ctx = {
  lines: Line[];
  count: number;
  open: boolean;
  setOpen: (o: boolean) => void;
  add: (slug: string) => void;
  setQty: (slug: string, qty: number) => void;
  has: (slug: string) => boolean;
  clear: () => void;
};

const CartCtx = createContext<Ctx | null>(null);

export function useCart() {
  return useContext(CartCtx);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setLines((JSON.parse(raw) as Line[]).filter((l) => productBySlug(l.slug)));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, ready]);

  const add = useCallback((slug: string) => {
    setLines((ls) => (ls.some((l) => l.slug === slug) ? ls.map((l) => (l.slug === slug ? { ...l, qty: l.qty + 1 } : l)) : [...ls, { slug, qty: 1 }]));
  }, []);
  const setQty = useCallback((slug: string, qty: number) => {
    setLines((ls) => (qty <= 0 ? ls.filter((l) => l.slug !== slug) : ls.map((l) => (l.slug === slug ? { ...l, qty } : l))));
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      open,
      setOpen,
      add,
      setQty,
      has: (slug) => lines.some((l) => l.slug === slug),
      clear: () => setLines([]),
    }),
    [lines, open, add, setQty]
  );

  return (
    <CartCtx.Provider value={value}>
      {children}
      <CartDrawer />
    </CartCtx.Provider>
  );
}

/* ------------------------------------------------------------------ */
/*  Buttons                                                            */
/* ------------------------------------------------------------------ */

export function CartButton() {
  const cart = useCart();
  if (!cart) return null;
  return (
    <button
      onClick={() => cart.setOpen(true)}
      className="relative grid h-10 w-10 place-items-center rounded-full text-forest-900 outline-none transition hover:bg-stone-150 focus-visible:ring-2 focus-visible:ring-forest-700"
      aria-label={`Pickup bag, ${cart.count} items`}
    >
      <ShoppingBag size={18} strokeWidth={1.8} />
      {cart.count > 0 && (
        <span key={cart.count} className="num rise absolute right-0.5 top-0.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-saffron px-1 text-[10.5px] font-bold leading-none text-forest-950">
          {cart.count}
        </span>
      )}
    </button>
  );
}

export function OpenBagButton({ className, children }: { className?: string; children: React.ReactNode }) {
  const cart = useCart();
  return (
    <button type="button" onClick={() => cart?.setOpen(true)} className={className}>
      {children}
    </button>
  );
}

/** Small square add button used on product cards. */
export function AddToCartMini({ slug, name }: { slug: string; name: string }) {
  const cart = useCart();
  const [flash, setFlash] = useState(false);
  if (!cart) return null;
  const inCart = cart.has(slug);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        cart.add(slug);
        setFlash(true);
        setTimeout(() => setFlash(false), 1200);
      }}
      className={cx(
        "relative z-30 grid h-8 w-8 shrink-0 place-items-center rounded-[7px] border transition duration-300",
        inCart
          ? "border-forest-900 bg-forest-900 text-bone"
          : "border-stone-200 bg-paper text-forest-900 hover:border-forest-900 hover:bg-forest-900 hover:text-bone"
      )}
      aria-label={inCart ? `Add another ${name} to bag` : `Add ${name} to bag`}
      title={inCart ? "In your bag. Add one more" : "Add to bag"}
    >
      {flash || inCart ? <Check size={15} strokeWidth={2.2} /> : <Plus size={16} strokeWidth={2} />}
    </button>
  );
}

export function AddToCartButton({ slug, className }: { slug: string; className?: string }) {
  const cart = useCart();
  if (!cart) return null;
  const inCart = cart.has(slug);
  return (
    <button
      onClick={() => {
        cart.add(slug);
        cart.setOpen(true);
      }}
      className={cx(
        "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-forest-900 px-6 text-[15px] font-semibold text-bone transition hover:bg-forest-800 active:scale-[0.99]",
        className
      )}
    >
      <ShoppingBag size={17} strokeWidth={2} />
      {inCart ? "Add one more" : "Add to bag"}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Drawer                                                             */
/* ------------------------------------------------------------------ */

function CartDrawer() {
  const cart = useCart()!;
  const [store, setStore] = useState(STORES[0].id);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!cart.open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && cart.setOpen(false);
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [cart.open, cart]);

  const items = cart.lines
    .map((l) => ({ ...l, p: productBySlug(l.slug) as Product }))
    .filter((l) => l.p);
  const total = items.reduce((s, l) => s + l.p.price * l.qty, 0);
  const online = items.reduce((s, l) => s + l.p.online * l.qty, 0);
  const st = STORES.find((s) => s.id === store)!;

  const reserve = () => {
    const lines = items.map((l) => ({ slug: l.slug, name: l.p.name, qty: l.qty, price: l.p.price }));
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const count = items.reduce((n, l) => n + l.qty, 0);
    const msg = [
      `*New pickup request* · The Bin Store`,
      `Store: *${st.name}*`,
      name.trim() ? `Name: ${name.trim()}` : null,
      phone.trim() ? `Phone: ${phone.trim()}` : null,
      "",
      `*${count} ${count === 1 ? "item" : "items"}*`,
      ...items.flatMap(({ p, qty }, i) => [
        "",
        `${i + 1}. *${p.name}*`,
        `   Brand: ${p.brand}`,
        `   Qty: ${qty} × ${rupees(p.price)} = *${rupees(p.price * qty)}*`,
        p.mrp > p.price ? `   MRP: ${rupees(p.mrp)} (${discountOf(p)}% off)` : null,
        `   ${origin}/product/${p.slug}`,
      ]),
      "",
      `*Total to pay at store: ${rupees(total)}*`,
      online > total ? `Saving ${rupees(online - total)} vs online` : null,
      "",
      "Please confirm these are available and keep them aside. Thank you!",
    ]
      .filter((x): x is string => x !== null)
      .join("\n");

    const r: Reservation = {
      id: `R${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      name: name.trim(),
      phone: phone.trim(),
      store,
      lines,
      total,
      status: "new",
    };
    try {
      const all = JSON.parse(localStorage.getItem(RESERVATIONS_KEY) ?? "[]");
      localStorage.setItem(RESERVATIONS_KEY, JSON.stringify([r, ...all]));
    } catch {}

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    setSent(true);
    cart.clear();
  };

  return (
    <div className={cx("fixed inset-0 z-[90] transition-[visibility] duration-500", cart.open ? "visible" : "invisible")} aria-hidden={!cart.open}>
      <div
        onClick={() => cart.setOpen(false)}
        className={cx("absolute inset-0 bg-forest-950/40 transition-opacity duration-500", cart.open ? "opacity-100" : "opacity-0")}
      />
      <aside
        role="dialog"
        aria-label="Your pickup bag"
        className={cx(
          "absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col overflow-y-auto overscroll-contain bg-bone shadow-[-30px_0_80px_-30px_rgb(10_29_21/0.45)] transition-transform duration-500 ease-[var(--ease-out-expo)]",
          cart.open ? "translate-x-0" : "translate-x-full"
        )}
      >
        <header className="flex items-center justify-between gap-4 border-b border-stone-200 px-5 py-4 min-[400px]:px-6 min-[400px]:py-5">
          <div>
            <p className="display text-[28px] uppercase leading-none text-forest-900">Your bag</p>
            <p className="mt-1.5 text-[12.5px] text-stone-500">Reserve online, pay at the store. No online payment.</p>
          </div>
          <button onClick={() => cart.setOpen(false)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-stone-150" aria-label="Close">
            <X size={18} />
          </button>
        </header>

        {sent && items.length === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center px-5 py-10 min-[400px]:px-6">
            <span className="grid h-12 w-12 place-items-center rounded-[10px] bg-forest-900 text-bone">
              <Check size={22} />
            </span>
            <p className="display mt-5 text-[34px] uppercase leading-none text-forest-900">Sent to the store</p>
            <p className="mt-3 max-w-xs text-[14.5px] leading-relaxed text-stone-600">
              Finish sending the WhatsApp message and the team will confirm your items are set aside at {st.name}.
            </p>
            <button onClick={() => { setSent(false); cart.setOpen(false); }} className="mt-6 text-[14px] font-semibold text-forest-900 underline underline-offset-4">
              Keep browsing
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center px-5 py-10 min-[400px]:px-6">
            <p className="display text-[34px] uppercase leading-none text-forest-900">Bag is empty</p>
            <p className="mt-3 max-w-xs text-[14.5px] leading-relaxed text-stone-600">
              Add what you like and we&apos;ll keep it aside at the store for you.
            </p>
            <button onClick={() => cart.setOpen(false)} className="mt-6 inline-flex h-11 items-center rounded-full bg-forest-900 px-5 text-[14px] font-semibold text-bone">
              Browse deals
            </button>
          </div>
        ) : (
          <>
            <ul className="min-h-[96px] flex-1 divide-y divide-stone-200 overflow-y-auto px-5 min-[400px]:px-6 [@media(max-height:620px)]:flex-none [@media(max-height:620px)]:overflow-visible">
              {items.map(({ p, qty }) => (
                <li key={p.slug} className="grid grid-cols-[72px_minmax(0,1fr)] gap-4 py-4">
                  <Link href={`/product/${p.slug}`} onClick={() => cart.setOpen(false)} className="grid h-[72px] w-[72px] place-items-center rounded-[8px] bg-white">
                    <img src={img(p.images[0], 160)} alt="" className="h-[84%] w-[84%] object-contain" style={{ filter: lift(p.bg) }} />
                  </Link>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-stone-500">{p.brand}</p>
                    <Link href={`/product/${p.slug}`} onClick={() => cart.setOpen(false)} className="line-clamp-2 text-[14px] font-medium leading-snug text-ink hover:underline">
                      {p.name}
                    </Link>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex h-8 items-center rounded-[7px] border border-stone-200 bg-paper">
                        <button onClick={() => cart.setQty(p.slug, qty - 1)} className="grid h-full w-8 place-items-center text-stone-600 hover:text-ink" aria-label="Fewer">
                          <Minus size={14} />
                        </button>
                        <span className="num w-6 text-center text-[13.5px] font-semibold">{qty}</span>
                        <button onClick={() => cart.setQty(p.slug, qty + 1)} className="grid h-full w-8 place-items-center text-stone-600 hover:text-ink" aria-label="More">
                          <Plus size={14} />
                        </button>
                      </div>
                      <span className="display-wide num text-[17px] text-forest-900">{rupees(p.price * qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="shrink-0 border-t border-stone-200 bg-paper px-5 pb-6 pt-5 min-[400px]:px-6">
              <fieldset>
                <legend className="text-[12.5px] font-medium text-stone-500">Pick up from</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {STORES.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setStore(s.id)}
                      className={cx(
                        "rounded-[8px] border px-3 py-2.5 text-left text-[13px] leading-tight transition",
                        store === s.id ? "border-forest-900 bg-forest-900 text-bone" : "border-stone-200 bg-bone hover:border-stone-400"
                      )}
                    >
                      <span className="block font-semibold">{s.area}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="mt-3 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" className="h-11 min-w-0 rounded-[8px] border border-stone-200 bg-bone px-3 text-[16px] outline-none focus:border-forest-700 sm:h-10 sm:text-[14px]" />
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone (optional)" inputMode="tel" autoComplete="tel" className="h-11 min-w-0 rounded-[8px] border border-stone-200 bg-bone px-3 text-[16px] outline-none focus:border-forest-700 sm:h-10 sm:text-[14px]" />
              </div>

              <div className="mt-4 flex items-end justify-between">
                <div>
                  <p className="text-[12.5px] text-stone-500">Pay at the store</p>
                  <p className="display-wide num text-[28px] leading-none text-forest-900">{rupees(total)}</p>
                </div>
                {online > total && (
                  <p className="num text-right text-[12.5px] text-forest-700">
                    {rupees(online - total)} less
                    <br />
                    <span className="text-stone-500">than online</span>
                  </p>
                )}
              </div>
              <button onClick={reserve} className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-forest-900 text-[15px] font-semibold text-bone transition hover:bg-forest-800">
                <WhatsAppGlyph size={18} /> Reserve on WhatsApp
              </button>
              <p className="mt-2.5 text-center text-[11.5px] text-stone-500">Stock moves fast. The store confirms availability on WhatsApp.</p>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}

