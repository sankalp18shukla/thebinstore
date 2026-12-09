"use client";

import Link from "next/link";
import { forwardRef } from "react";
import { ImageOff } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { cx as cxRaw } from "@/lib/utils";

const cx = (...a: Parameters<typeof cxRaw>) => twMerge(cxRaw(...a));

/* Small, consistent building blocks for /admin. Same palette and type as the shop. */

export function PageHead({ kicker, title, children }: { kicker?: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {kicker && <p className="text-[12.5px] font-medium text-stone-500">{kicker}</p>}
        <h1 className="display mt-1 text-[40px] uppercase leading-[0.9] text-forest-900 sm:text-[48px]">{title}</h1>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Panel({ title, hint, action, className, children, pad = true }: { title?: string; hint?: React.ReactNode; action?: React.ReactNode; className?: string; children: React.ReactNode; pad?: boolean }) {
  return (
    <section className={cx("rounded-[12px] border border-stone-200 bg-paper", className)}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-4 border-b border-stone-200 px-5 py-4">
          <div>
            {title && <h2 className="text-[15px] font-semibold text-ink">{title}</h2>}
            {hint && <p className="mt-0.5 text-[13px] leading-snug text-stone-500">{hint}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={pad ? "p-5" : ""}>{children}</div>
    </section>
  );
}

export function Field({ label, hint, children, className }: { label: string; hint?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="text-[12.5px] font-medium text-stone-600">{label}</span>
      <div className="mt-1.5">{children}</div>
      {hint && <span className="mt-1.5 block text-[12px] leading-snug text-stone-500">{hint}</span>}
    </label>
  );
}

const inputCls =
  "h-10 w-full rounded-[8px] border border-stone-200 bg-bone px-3 text-[14px] text-ink outline-none transition placeholder:text-stone-400 focus:border-forest-700 focus:bg-white disabled:opacity-60";

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...p }, ref) {
  return <input ref={ref} {...p} className={cx(inputCls, className)} />;
});

export function Textarea({ className, ...p }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...p} className={cx(inputCls, "h-auto min-h-[96px] py-2.5 leading-relaxed", className)} />;
}

export function Select({ className, children, ...p }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...p} className={cx(inputCls, "appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23716f68%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:14px] bg-[right_10px_center] bg-no-repeat pr-8", className)}>
      {children}
    </select>
  );
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "outline" | "danger" | "accent"; size?: "sm" | "md"; href?: string };

export function Button({ variant = "primary", size = "md", className, href, children, ...p }: BtnProps) {
  const cls = cx(
    "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] font-semibold transition active:scale-[0.99] disabled:pointer-events-none disabled:opacity-45",
    size === "sm" ? "h-8 px-3 text-[13px]" : "h-10 px-4 text-[14px]",
    variant === "primary" && "bg-forest-900 text-bone hover:bg-forest-800",
    variant === "accent" && "bg-saffron text-forest-950 hover:brightness-105",
    variant === "outline" && "border border-stone-200 bg-paper text-forest-900 hover:border-forest-900",
    variant === "ghost" && "text-forest-900 hover:bg-stone-150",
    variant === "danger" && "border border-brick/25 bg-paper text-brick hover:bg-brick hover:text-white",
    className
  );
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return (
    <button {...p} className={cls}>
      {children}
    </button>
  );
}

export function Badge({ tone = "stone", children, className }: { tone?: "stone" | "forest" | "saffron" | "brick" | "dark"; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-[5px] px-1.5 py-[3px] text-[11.5px] font-semibold leading-none",
        tone === "stone" && "bg-stone-150 text-stone-600",
        tone === "forest" && "bg-forest-100 text-forest-800",
        tone === "saffron" && "bg-saffron-soft text-forest-900",
        tone === "brick" && "bg-brick/10 text-brick",
        tone === "dark" && "bg-forest-900 text-bone",
        className
      )}
    >
      {children}
    </span>
  );
}

export function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2.5 text-[13.5px] text-ink disabled:opacity-50"
    >
      <span className={cx("relative h-[22px] w-[38px] rounded-full transition", checked ? "bg-forest-800" : "bg-stone-200")}>
        <span className={cx("absolute top-[3px] h-4 w-4 rounded-full bg-white shadow-sm transition-all duration-300 ease-[var(--ease-spring)]", checked ? "left-[19px]" : "left-[3px]")} />
      </span>
      {label}
    </button>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: React.ReactNode; hint?: React.ReactNode; tone?: "dark" }) {
  return (
    <div className={cx("rounded-[12px] border p-4 sm:p-5", tone === "dark" ? "border-forest-900 bg-forest-900 text-bone" : "border-stone-200 bg-paper")}>
      <p className={cx("text-[12.5px] font-medium", tone === "dark" ? "text-forest-300" : "text-stone-500")}>{label}</p>
      <p className={cx("display num mt-3 text-[36px] leading-[0.85] sm:text-[46px]", tone === "dark" ? "text-saffron" : "text-forest-900")}>{value}</p>
      {hint && <p className={cx("mt-2 text-[12.5px]", tone === "dark" ? "text-bone/60" : "text-stone-500")}>{hint}</p>}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start rounded-[12px] border border-dashed border-stone-200 px-6 py-10">
      <p className="display text-[28px] uppercase leading-none text-forest-900">{title}</p>
      {children && <div className="mt-2 text-[14px] text-stone-600">{children}</div>}
    </div>
  );
}

/**
 * Square product photo for lists and tables. The box has a fixed pixel size
 * and clips, and the photo fills it with object-contain, so a tall or wide
 * shot is scaled down to fit instead of spilling out of the row.
 */
export function Thumb({ src, size = 44, tone = "white", cutout = false, className }: { src?: string; size?: number; tone?: "white" | "stone"; cutout?: boolean; className?: string }) {
  return (
    <span
      style={{ width: size, height: size }}
      className={cx(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-[8px] border",
        tone === "white" ? "border-stone-200 bg-white" : "border-transparent bg-stone-150",
        className
      )}
    >
      {src ? (
        <img src={src} alt="" loading="lazy" decoding="async" className={cx("absolute inset-0 h-full w-full object-contain p-[10%]", cutout && "cutout")} />
      ) : (
        <ImageOff size={Math.round(size * 0.36)} strokeWidth={1.75} className="text-stone-400" aria-label="No photo" />
      )}
    </span>
  );
}

/** Small square icon button for row actions (reorder, remove, …). */
export function IconButton({ children, onClick, label, disabled, tone = "default" }: { children: React.ReactNode; onClick: () => void; label: string; disabled?: boolean; tone?: "default" | "danger" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cx(
        "grid h-8 w-8 shrink-0 place-items-center rounded-[7px] border border-transparent text-stone-500 transition disabled:pointer-events-none disabled:opacity-30",
        tone === "danger" ? "hover:border-brick/25 hover:bg-brick/10 hover:text-brick" : "hover:border-stone-200 hover:bg-paper hover:text-forest-900"
      )}
    >
      {children}
    </button>
  );
}

export const th = "px-4 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-[0.08em] text-stone-500";
export const td = "px-4 py-3 align-middle text-[13.5px]";

export function timeAgo(iso?: string) {
  if (!iso) return "—";
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}
