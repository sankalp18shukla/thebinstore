"use client";

import Link from "next/link";
import { forwardRef } from "react";
import { Check, ImageOff, type LucideIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { cx as cxRaw } from "@/lib/utils";

export const cx = (...a: Parameters<typeof cxRaw>) => twMerge(cxRaw(...a));

/*
  Building blocks for /admin. One quiet system: a warm canvas, white cards
  with hairline borders, forest green for primary actions, and tinted icon
  tiles so every section is recognisable at a glance.
*/

/* ------------------------------------------------------------------ */
/*  Tones                                                              */
/* ------------------------------------------------------------------ */

export type Tone = "stone" | "forest" | "saffron" | "brick" | "sky" | "violet" | "dark";

const TILE: Record<Tone, string> = {
  stone: "bg-stone-100 text-stone-600 ring-stone-200/70",
  forest: "bg-[#e8f1eb] text-forest-700 ring-forest-600/15",
  saffron: "bg-[#fbf1d9] text-[#8a5a00] ring-saffron/25",
  brick: "bg-[#fbebe6] text-brick ring-brick/15",
  sky: "bg-[#e7f1fa] text-[#1f5f99] ring-[#1f5f99]/15",
  violet: "bg-[#efebfb] text-[#5b3fb8] ring-[#5b3fb8]/15",
  dark: "bg-forest-900 text-saffron ring-forest-900",
};

/** A rounded, tinted square holding an icon. Used in panel headers, stats and empty states. */
export function IconTile({ icon: Icon, tone = "stone", size = "md", className }: { icon: LucideIcon; tone?: Tone; size?: "sm" | "md" | "lg"; className?: string }) {
  const box = size === "sm" ? "h-7 w-7 rounded-[8px]" : size === "lg" ? "h-12 w-12 rounded-[14px]" : "h-9 w-9 rounded-[10px]";
  const px = size === "sm" ? 15 : size === "lg" ? 22 : 18;
  return (
    <span className={cx("grid shrink-0 place-items-center ring-1 ring-inset", box, TILE[tone], className)}>
      <Icon size={px} strokeWidth={1.85} />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Page layout                                                        */
/* ------------------------------------------------------------------ */

export function PageHead({ title, description, children }: { title: React.ReactNode; description?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 sm:mb-7">
      <div className="min-w-0">
        <h1 className="text-[24px] font-semibold leading-[1.15] tracking-[-0.025em] text-ink [overflow-wrap:anywhere] min-[400px]:text-[26px] sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-stone-500">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export const card = "rounded-[14px] border border-line bg-white shadow-card";

export function Panel({
  title,
  hint,
  icon,
  tone = "stone",
  action,
  className,
  children,
  pad = true,
}: {
  title?: React.ReactNode;
  hint?: React.ReactNode;
  icon?: LucideIcon;
  tone?: Tone;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
  pad?: boolean;
}) {
  return (
    <section className={cx(card, className)}>
      {(title || action) && (
        <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-line px-4 py-4 sm:px-5">
          <div className="flex min-w-0 flex-1 basis-[220px] items-start gap-3">
            {icon && <IconTile icon={icon} tone={tone} size="sm" className="mt-px" />}
            <div className="min-w-0">
              {title && <h2 className="text-[14.5px] font-semibold leading-7 tracking-[-0.01em] text-ink">{title}</h2>}
              {hint && <p className="text-[13px] leading-snug text-stone-500">{hint}</p>}
            </div>
          </div>
          {action && <div className="flex shrink-0 items-center gap-2 pt-0.5">{action}</div>}
        </header>
      )}
      <div className={pad ? "p-4 sm:p-5" : ""}>{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Forms                                                              */
/* ------------------------------------------------------------------ */

export function Field({ label, hint, children, className }: { label: React.ReactNode; hint?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="text-[13px] font-medium text-stone-700">{label}</span>
      <div className="mt-1.5">{children}</div>
      {hint && <span className="mt-1.5 block text-[12.5px] leading-snug text-stone-500">{hint}</span>}
    </label>
  );
}

/** Shared look for anything you type into, so custom inputs (money, slug) match. */
export const inputShell =
  "rounded-[9px] border border-line-strong bg-white shadow-[0_1px_2px_rgb(16_26_21/0.04)] transition hover:border-stone-300 focus-within:border-forest-600 focus-within:ring-4 focus-within:ring-forest-600/10";

const inputCls =
  "h-10 w-full rounded-[9px] border border-line-strong bg-white px-3 text-[16px] text-ink sm:h-9 sm:text-[14px] shadow-[0_1px_2px_rgb(16_26_21/0.04)] outline-none transition placeholder:text-stone-400 hover:border-stone-300 focus:border-forest-600 focus:ring-4 focus:ring-forest-600/10 disabled:cursor-not-allowed disabled:bg-stone-50 disabled:text-stone-500 disabled:hover:border-line-strong";

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...p }, ref) {
  return <input ref={ref} {...p} className={cx(inputCls, className)} />;
});

/** Input with an icon sitting inside it on the left. */
export function IconInput({ icon: Icon, className, ...p }: React.InputHTMLAttributes<HTMLInputElement> & { icon: LucideIcon }) {
  return (
    <span className="relative block w-full">
      <Icon size={16} strokeWidth={1.85} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
      <Input {...p} className={cx("pl-9", className)} />
    </span>
  );
}

export function Textarea({ className, ...p }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...p} className={cx(inputCls, "h-auto min-h-[96px] py-2 leading-relaxed", className)} />;
}

/* Up/down chevrons. Set inline: a Tailwind class can't hold the spaces in this SVG. */
const SELECT_CHEVRON = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#7c786e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>'
)}")`;

export function Select({ className, children, style, ...p }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...p}
      style={{ backgroundImage: SELECT_CHEVRON, ...style }}
      className={cx(inputCls, "cursor-pointer appearance-none bg-[length:14px] bg-[right_10px_center] bg-no-repeat pr-8", className)}
    >
      {children}
    </select>
  );
}

export function Checkbox({ className, ...p }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input type="checkbox" {...p} className={cx("h-4 w-4 cursor-pointer rounded-[4px] accent-forest-800", className)} />;
}

/* ------------------------------------------------------------------ */
/*  Buttons                                                            */
/* ------------------------------------------------------------------ */

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "outline" | "danger" | "accent";
  size?: "sm" | "md" | "lg";
  href?: string;
  target?: string;
};

export function Button({ variant = "primary", size = "md", className, href, target, children, ...p }: BtnProps) {
  const cls = cx(
    "inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-[9px] font-medium transition-[background-color,border-color,color,box-shadow,filter] duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-forest-600/20 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
    size === "sm" && "h-8 gap-1.5 px-2.5 text-[13px]",
    size === "md" && "h-9 gap-2 px-3.5 text-[13.5px]",
    size === "lg" && "h-11 gap-2 px-5 text-[14.5px]",
    variant === "primary" && "bg-forest-900 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_1px_2px_rgb(10_29_21/0.3)] hover:bg-forest-800",
    variant === "accent" && "bg-saffron text-forest-950 shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_1px_2px_rgb(120_80_0/0.25)] hover:brightness-[1.05]",
    variant === "outline" && "border border-line-strong bg-white text-ink shadow-[0_1px_2px_rgb(16_26_21/0.05)] hover:border-stone-300 hover:bg-stone-50",
    variant === "ghost" && "text-stone-600 hover:bg-stone-100 hover:text-ink",
    variant === "danger" && "border border-line-strong bg-white text-brick shadow-[0_1px_2px_rgb(16_26_21/0.05)] hover:border-brick/30 hover:bg-[#fbebe6]",
    className
  );
  if (href)
    return (
      <Link href={href} target={target} className={cls}>
        {children}
      </Link>
    );
  return (
    <button {...p} className={cls}>
      {children}
    </button>
  );
}

/** "Save changes" while there are edits; a quiet "Saved" with a tick when there aren't. */
export function SaveButton({ dirty, onClick, label = "Save changes" }: { dirty: boolean; onClick: () => void; label?: string }) {
  return dirty ? (
    <Button onClick={onClick}>{label}</Button>
  ) : (
    <Button variant="outline" disabled className="opacity-100 text-stone-500">
      <Check size={15} strokeWidth={2.2} className="text-forest-600" /> Saved
    </Button>
  );
}

/** Small square icon button for row actions (reorder, remove, …). */
export function IconButton({
  children,
  onClick,
  label,
  disabled,
  tone = "default",
  className,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  disabled?: boolean;
  tone?: "default" | "danger";
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cx(
        "grid h-8 w-8 shrink-0 place-items-center rounded-[8px] text-stone-500 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-forest-600/20 disabled:pointer-events-none disabled:opacity-30",
        tone === "danger" ? "hover:bg-[#fbebe6] hover:text-brick" : "hover:bg-stone-100 hover:text-ink",
        className
      )}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Status                                                             */
/* ------------------------------------------------------------------ */

const BADGE: Record<Tone, { box: string; dot: string }> = {
  stone: { box: "bg-stone-50 text-stone-600 ring-line-strong", dot: "bg-stone-400" },
  forest: { box: "bg-[#ecf4ee] text-forest-700 ring-forest-600/20", dot: "bg-forest-600" },
  saffron: { box: "bg-[#fdf5e1] text-[#7d5200] ring-saffron/35", dot: "bg-saffron" },
  brick: { box: "bg-[#fdf0ec] text-brick ring-brick/20", dot: "bg-brick" },
  sky: { box: "bg-[#edf5fc] text-[#1f5f99] ring-[#1f5f99]/20", dot: "bg-[#3a86c8]" },
  violet: { box: "bg-[#f3f0fd] text-[#5b3fb8] ring-[#5b3fb8]/20", dot: "bg-[#7b5fe0]" },
  dark: { box: "bg-forest-900 text-white ring-forest-900", dot: "bg-saffron" },
};

export function Badge({ tone = "stone", dot, icon: Icon, children, className }: { tone?: Tone; dot?: boolean; icon?: LucideIcon; children: React.ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-[3px] text-[12px] font-medium leading-4 ring-1 ring-inset", BADGE[tone].box, className)}>
      {dot && <span className={cx("h-1.5 w-1.5 shrink-0 rounded-full", BADGE[tone].dot)} />}
      {Icon && <Icon size={12} strokeWidth={2.1} className="-ml-0.5 shrink-0" />}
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
      className="group inline-flex items-center gap-2.5 text-[13.5px] text-ink focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span
        className={cx(
          "relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors group-focus-visible:ring-4 group-focus-visible:ring-forest-600/20",
          checked ? "bg-forest-700" : "bg-stone-200"
        )}
      >
        <span
          className={cx(
            "absolute top-[3px] h-4 w-4 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.2)] transition-all duration-300 ease-[var(--ease-spring)]",
            checked ? "left-[19px]" : "left-[3px]"
          )}
        />
      </span>
      {label}
    </button>
  );
}

/** A row of pill tabs with optional counts. Scrolls sideways on small screens. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; count?: number; icon?: LucideIcon }[];
  className?: string;
}) {
  return (
    <div className={cx("no-scrollbar -mx-1 flex max-w-full gap-1 overflow-x-auto px-1", className)}>
      <div className="flex shrink-0 gap-0.5 rounded-[11px] border border-line bg-stone-100/60 p-[3px]">
        {options.map((o) => {
          const on = o.value === value;
          const Icon = o.icon;
          return (
            <button
              key={o.value}
              type="button"
              onClick={() => onChange(o.value)}
              className={cx(
                "inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-[8px] px-3 text-[13px] font-medium transition",
                on ? "bg-white text-ink shadow-[0_1px_2px_rgb(16_26_21/0.08),0_0_0_1px_rgb(16_26_21/0.04)]" : "text-stone-500 hover:text-ink"
              )}
            >
              {Icon && <Icon size={14} strokeWidth={1.9} className={on ? "text-forest-700" : ""} />}
              {o.label}
              {o.count != null && (
                <span className={cx("num rounded-full px-1.5 text-[11.5px] leading-[18px]", on ? "bg-forest-900 text-white" : "bg-stone-200/70 text-stone-600")}>{o.count}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Data display                                                       */
/* ------------------------------------------------------------------ */

export function Stat({
  label,
  value,
  hint,
  icon,
  tone = "stone",
  href,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: LucideIcon;
  tone?: Tone;
  href?: string;
}) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-stone-500">{label}</p>
        {icon && <IconTile icon={icon} tone={tone} size="sm" />}
      </div>
      <p className="num mt-2 text-[30px] font-semibold leading-none tracking-[-0.03em] text-ink">{value}</p>
      {hint && <p className="mt-2.5 text-[12.5px] text-stone-500">{hint}</p>}
    </>
  );
  const cls = cx(card, "block p-4 sm:p-5", href && "transition hover:border-line-strong hover:shadow-raised");
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export function Empty({ title, icon, children, className }: { title: string; icon?: LucideIcon; children?: React.ReactNode; className?: string }) {
  return (
    <div className={cx("flex flex-col items-center rounded-[14px] border border-dashed border-line-strong bg-white/50 px-6 py-14 text-center", className)}>
      {icon && <IconTile icon={icon} tone="stone" size="lg" className="mb-4" />}
      <p className="text-[15px] font-semibold text-ink">{title}</p>
      {children && <div className="mt-1 flex max-w-sm flex-col items-center text-[13.5px] leading-relaxed text-stone-500">{children}</div>}
    </div>
  );
}

/** Initials in a soft square. Colour is picked from the name so people are easy to tell apart. */
export function Avatar({ name, size = 32, dashed, className }: { name: string; size?: number; dashed?: boolean; className?: string }) {
  const palettes = [
    "from-[#2b654b] to-[#163a2b]",
    "from-[#3a86c8] to-[#1f5f99]",
    "from-[#7b5fe0] to-[#5b3fb8]",
    "from-[#e2a31b] to-[#b97c00]",
    "from-[#c9573a] to-[#b43d22]",
    "from-[#5c594f] to-[#2f2d28]",
  ];
  const h = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % palettes.length;
  const initials = name
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("") || "?";
  return (
    <span
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      className={cx(
        "grid shrink-0 place-items-center rounded-full font-semibold uppercase",
        dashed ? "border border-dashed border-stone-300 bg-white text-stone-400" : cx("bg-gradient-to-br text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]", palettes[h]),
        className
      )}
    >
      {initials}
    </span>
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
        "relative grid shrink-0 place-items-center overflow-hidden rounded-[10px] border",
        tone === "white" ? "border-line bg-white" : "border-transparent bg-stone-100",
        className
      )}
    >
      {src ? (
        <img src={src} alt="" loading="lazy" decoding="async" className={cx("absolute inset-0 h-full w-full object-contain p-[10%]", cutout && "cutout")} />
      ) : (
        <ImageOff size={Math.round(size * 0.36)} strokeWidth={1.6} className="text-stone-300" aria-label="No photo" />
      )}
    </span>
  );
}

export const tableWrap = cx(card, "overflow-x-auto");
export const th = "h-10 whitespace-nowrap bg-stone-50/70 px-4 text-left text-[12px] font-medium text-stone-500";
export const td = "px-4 py-3 align-middle text-[13.5px] text-ink";

export function timeAgo(iso?: string) {
  if (!iso) return "—";
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}
