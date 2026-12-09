"use client";

import { useState } from "react";
import { cx, img, lift } from "@/lib/utils";

/**
 * First image is the white-background studio shot (blended into the stage).
 * The rest are the brand's lifestyle and feature shots.
 */
export default function ProductGallery({ images, bg, alt }: { images: string[]; bg: number; alt: string }) {
  const [i, setI] = useState(0);
  const [origin, setOrigin] = useState("50% 50%");
  const [zoom, setZoom] = useState(false);
  const lead = i === 0;

  return (
    <div>
      <div
        className={cx(
          "relative aspect-square overflow-hidden rounded-[14px]",
          lead ? "bg-stone-150 cursor-zoom-in" : "bg-paper cursor-zoom-in"
        )}
        onMouseEnter={() => setZoom(true)}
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
            transform: zoom ? "scale(1.7)" : undefined,
          }}
        />
      </div>

      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2 sm:gap-3">
          {images.map((src, k) => (
            <button
              key={src}
              onClick={() => setI(k)}
              aria-label={`Show photo ${k + 1}`}
              className={cx(
                "relative aspect-square overflow-hidden rounded-[10px] border-2 transition",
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
