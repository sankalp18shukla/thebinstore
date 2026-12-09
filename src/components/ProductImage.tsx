"use client";

import { useState } from "react";

/** Large product photo with hover-to-zoom. */
export default function ProductImage({ src, alt }: { src: string; alt: string }) {
  const [origin, setOrigin] = useState("50% 50%");
  const [zoom, setZoom] = useState(false);
  return (
    <div
      className="relative aspect-square cursor-zoom-in overflow-hidden rounded-[14px] bg-white p-8 shadow-card sm:p-12"
      onMouseEnter={() => setZoom(true)}
      onMouseLeave={() => setZoom(false)}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
      }}
    >
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-contain transition-transform duration-200 ease-out"
        style={{ transformOrigin: origin, transform: zoom ? "scale(1.8)" : "scale(1)" }}
      />
    </div>
  );
}
