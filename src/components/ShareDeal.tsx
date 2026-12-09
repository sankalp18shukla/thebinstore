"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import { cx, rupees } from "@/lib/utils";
import { WhatsAppGlyph } from "./Glyphs";

/**
 * Share a product. Uses the phone's share sheet when there is one; on
 * desktop it opens a small menu: WhatsApp, or copy the link.
 */
export default function ShareDeal({
  slug,
  name,
  price,
  mrp,
  variant = "button",
  className,
}: {
  slug: string;
  name: string;
  price: number;
  mrp: number;
  variant?: "button" | "icon";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Leaving the button or menu closes it only after a short grace period, so the
  // pointer can travel between them (or wobble out for a moment) without losing it.
  const cancelClose = () => clearTimeout(closeTimer.current);
  const closeSoon = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(false), 350);
  };

  // While open: a click anywhere else, or Escape, closes it.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  useEffect(() => cancelClose, []);

  const url = () => `${window.location.origin}/product/${slug}`;
  const text = () =>
    `${name} for ${rupees(price)}${mrp > price ? ` (MRP ${rupees(mrp)})` : ""} at The Bin Store, Jaipur`;

  const share = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    if (nav.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await nav.share({ title: name, text: text(), url: url() });
      } catch {}
      return;
    }
    setOpen((o) => !o);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url());
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setOpen(false);
      }, 1300);
    } catch {}
  };

  return (
    <div
      ref={root}
      className={cx("relative", open && "z-40", className)}
      onMouseEnter={cancelClose}
      onMouseLeave={() => open && closeSoon()}
    >
      {variant === "icon" ? (
        <button
          type="button"
          onClick={share}
          aria-expanded={open}
          className="relative z-30 grid h-8 w-8 place-items-center rounded-[7px] border border-stone-200 bg-paper text-forest-900 transition hover:border-forest-900"
          aria-label={`Share ${name}`}
          title="Share this deal"
        >
          <Share2 size={14} strokeWidth={2} />
        </button>
      ) : (
        <button
          type="button"
          onClick={share}
          aria-expanded={open}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-stone-200 bg-paper px-5 text-[15px] font-semibold text-forest-900 transition hover:border-forest-900"
        >
          <Share2 size={16} strokeWidth={2} /> Share this deal
        </button>
      )}

      {open && (
        // The padding, not a margin, makes the gap above the button: it stays part of
        // the hover area, so moving up to the menu never counts as leaving it.
        <div className="absolute bottom-full right-0 z-40 pb-2">
          <div className="rise w-[220px] rounded-[10px] border border-stone-200 bg-paper p-1.5 shadow-[0_24px_60px_-20px_rgb(16_26_21/0.35)]">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${text()}\n${typeof window !== "undefined" ? url() : ""}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-2.5 rounded-[7px] px-3 py-2.5 text-[14px] text-ink hover:bg-stone-100"
            >
              <WhatsAppGlyph size={16} /> Send on WhatsApp
            </a>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                copy();
              }}
              className="flex w-full items-center gap-2.5 rounded-[7px] px-3 py-2.5 text-left text-[14px] text-ink hover:bg-stone-100"
            >
              {copied ? <Check size={16} className="text-forest-700" /> : <Link2 size={16} />}
              {copied ? "Link copied" : "Copy link"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
