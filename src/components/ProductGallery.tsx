"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cx, img, lift } from "@/lib/utils";

/**
 * Height the gallery may use so the main photo and every thumbnail fit in one screen.
 * Uses the header's fixed height, not --header-offset: that flips to 0 when the header
 * hides on scroll, which would resize the photo mid-scroll.
 */
const FIT = "calc(100svh - var(--header-h, 72px) - 120px)";

/**
 * First image is the white-background studio shot (blended into the stage).
 * The rest are the brand's lifestyle and feature shots.
 *
 * Desktop: thumbnails sit in a column beside the main photo, which is capped to the
 * viewport height. Mobile: thumbnails scroll in a row below. Zoom is click-to-toggle.
 */
export default function ProductGallery({ images, bg, alt }: { images: string[]; bg: number; alt: string }) {
  const [i, setI] = useState(0);
  const [origin, setOrigin] = useState("50% 50%");
  const [zoom, setZoom] = useState(false);
  const lead = i === 0;
  const many = images.length > 1;
  const show = (k: number) => {
    setZoom(false);
    setI(k);
  };
  const go = (d: number) => show((i + d + images.length) % images.length);

  return (
    <div className="flex flex-col gap-3 lg:flex-row-reverse lg:items-start">
      <div className="min-w-0 flex-1">
        <div
          className={cx(
            "group relative mx-auto aspect-square w-full overflow-hidden rounded-[14px]",
            lead ? "bg-stone-150" : "bg-paper",
            zoom ? "cursor-zoom-out" : "cursor-zoom-in"
          )}
          style={{ maxWidth: `max(320px, ${FIT})` }}
          onClick={() => setZoom((z) => !z)}
          onMouseLeave={() => setZoom(false)}
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
          }}
        >
          {lead && (
            <div className="pointer-events-none absolute bottom-[13%] left-1/2 h-[6%] w-[52%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgb(16_26_21/0.22),transparent)]" />
          )}
          <img
            key={i}
            src={img(images[i], 832)}
            alt={alt}
            className={cx(
              "absolute object-contain transition-transform duration-300 ease-out",
              lead ? "hero-in cutout inset-[9%] h-[82%] w-[82%]" : "rise inset-0 h-full w-full"
            )}
            style={{
              filter: lead ? lift(bg) : undefined,
              transformOrigin: origin,
              transform: zoom ? "scale(2)" : undefined,
            }}
          />

          {many &&
            ([
              [-1, "Previous photo", ChevronLeft, "left-3"],
              [1, "Next photo", ChevronRight, "right-3"],
            ] as const).map(([d, label, Icon, side]) => (
              <button
                key={d}
                type="button"
                aria-label={label}
                onClick={(e) => {
                  e.stopPropagation();
                  go(d);
                }}
                className={cx(
                  "absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-paper/90 text-forest-900 shadow-[0_2px_10px_rgb(16_26_21/0.15)] backdrop-blur transition",
                  "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100",
                  "hover:bg-forest-900 hover:text-bone",
                  zoom && "pointer-events-none !opacity-0",
                  side
                )}
              >
                <Icon size={20} />
              </button>
            ))}
        </div>
      </div>

      {many && (
        <div
          className="flex gap-2 overflow-x-auto pb-1 lg:w-[76px] lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:pb-0 lg:pr-1 lg:[max-height:var(--fit)]"
          style={{ ["--fit" as string]: `max(320px, ${FIT})` }}
        >
          {images.map((src, k) => (
            <button
              key={src}
              type="button"
              onClick={() => show(k)}
              onMouseEnter={() => window.matchMedia("(hover: hover)").matches && show(k)}
              aria-label={`Show photo ${k + 1}`}
              className={cx(
                "relative aspect-square w-[64px] shrink-0 overflow-hidden rounded-[10px] border-2 transition lg:w-full",
                k === 0 ? "bg-stone-150" : "bg-paper",
                k === i ? "border-forest-900" : "border-transparent hover:border-stone-200"
              )}
            >
              <img
                src={img(src, 200)}
                alt=""
                loading="lazy"
                className={cx(
                  "absolute object-contain",
                  k === 0 ? "cutout inset-[10%] h-[80%] w-[80%]" : "inset-0 h-full w-full"
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
