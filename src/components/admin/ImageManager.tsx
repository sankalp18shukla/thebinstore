"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ImagePlus, Link2, Loader2, Star, Trash2, TriangleAlert } from "lucide-react";
import { cx, img } from "@/lib/utils";
import { checkLead, type LeadCheck } from "@/lib/admin/images";
import { repo } from "@/lib/admin/repo";
import { Button, Input } from "./ui";

/**
 * Photos for one product. The first photo is the "lead": it's what shoppers
 * see in the grid, and it pops out of the card on hover. That effect blends
 * the photo into the card, so the lead must be a PNG on a pure white
 * background with nothing but the product in it.
 */
export default function ImageManager({
  images,
  onChange,
  onLeadChecked,
  disabled,
}: {
  images: string[];
  onChange: (imgs: string[]) => void;
  onLeadChecked?: (c: LeadCheck) => void;
  disabled?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");
  const [check, setCheck] = useState<LeadCheck | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState(false);
  const [msg, setMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const lead = images[0];

  useEffect(() => {
    let live = true;
    setCheck(null);
    if (!lead) return;
    checkLead(lead).then((c) => {
      if (!live) return;
      setCheck(c);
      onLeadChecked?.(c);
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lead]);

  const addFiles = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!list.length) return;
    setBusy(true);
    setMsg("");
    try {
      const urls: string[] = [];
      for (const f of list) urls.push(await repo.uploadImage(f, f.name));
      const next = [...images, ...urls];
      onChange(next);
      if (images.length === 0 && list[0].type !== "image/png") setMsg("Heads up: the first photo should be a PNG. Add a PNG and make it the lead.");
    } finally {
      setBusy(false);
    }
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= images.length || from === to) return;
    const next = [...images];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    onChange(next);
  };

  return (
    <div>
      {/* Rule banner */}
      <div className="mb-4 grid gap-3 rounded-[10px] border border-saffron/40 bg-saffron-soft/50 p-4 sm:grid-cols-[auto_1fr]">
        <span className="grid h-9 w-9 place-items-center rounded-[8px] bg-forest-900 text-saffron">
          <Star size={16} fill="currentColor" />
        </span>
        <div className="text-[13px] leading-relaxed text-forest-900">
          <p className="font-semibold">The first photo powers the hover animation</p>
          <p className="mt-0.5 text-forest-900/80">
            Make it a <b>PNG on a pure white background</b>, showing <b>only the product</b>: no hands, boxes, text, badges, measurements or props.
            The shop blends the white away so the product can lift and tilt out of its card. Other photos can be anything (lifestyle, details, box).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {images.map((src, i) => (
          <figure
            key={src.slice(0, 80) + i}
            draggable={!disabled}
            onDragStart={() => setDrag(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (drag !== null) move(drag, i);
              setDrag(null);
            }}
            className={cx(
              "group relative overflow-hidden rounded-[10px] border bg-white",
              i === 0 ? "col-span-2 row-span-2 border-forest-900" : "border-stone-200",
              drag === i && "opacity-40"
            )}
          >
            <div className="aspect-square">
              <img src={img(src, i === 0 ? 500 : 240)} alt="" className="h-full w-full object-contain p-[8%]" />
            </div>
            {i === 0 && (
              <span className="absolute left-2.5 top-2.5 rounded-[5px] bg-forest-900 px-2 py-1 text-[11px] font-semibold text-bone">Lead · hover photo</span>
            )}
            {!disabled && (
              <div className="absolute inset-x-2 bottom-2 flex justify-between gap-1 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                <div className="flex gap-1">
                  <IconBtn label="Move left" onClick={() => move(i, i - 1)} disabled={i === 0}>
                    <ArrowLeft size={14} />
                  </IconBtn>
                  <IconBtn label="Move right" onClick={() => move(i, i + 1)} disabled={i === images.length - 1}>
                    <ArrowRight size={14} />
                  </IconBtn>
                  {i > 0 && (
                    <IconBtn label="Make lead photo" onClick={() => move(i, 0)}>
                      <Star size={14} />
                    </IconBtn>
                  )}
                </div>
                <IconBtn label="Remove" onClick={() => onChange(images.filter((_, k) => k !== i))} danger>
                  <Trash2 size={14} />
                </IconBtn>
              </div>
            )}
          </figure>
        ))}

        {!disabled && (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            className={cx(
              "flex aspect-square flex-col items-center justify-center gap-2 rounded-[10px] border border-dashed text-[13px] transition",
              images.length === 0 && "col-span-2 row-span-2",
              over ? "border-forest-700 bg-forest-100 text-forest-900" : "border-stone-200 text-stone-500 hover:border-forest-700 hover:text-forest-900"
            )}
          >
            {busy ? <Loader2 size={20} className="animate-spin" /> : <ImagePlus size={20} strokeWidth={1.6} />}
            <span className="px-3 text-center">{images.length === 0 ? "Drop the lead PNG here, or click to upload" : "Add photos"}</span>
          </button>
        )}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {!disabled && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const u = url.trim();
            if (!u) return;
            onChange([...images, u]);
            setUrl("");
          }}
          className="mt-3 flex gap-2"
        >
          <label className="relative flex-1">
            <Link2 size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…or paste an image URL" className="pl-9" />
          </label>
          <Button variant="outline" type="submit">
            Add
          </Button>
        </form>
      )}
      {msg && <p className="mt-2 text-[12.5px] text-brick">{msg}</p>}

      {/* Lead checklist */}
      {lead && (
        <ul className="mt-4 grid gap-1.5 text-[13px] sm:grid-cols-3">
          <CheckRow ok={check?.png ?? null} pending={!check} label="PNG file" unknown="Format unknown (URL has no extension)" bad="Not a PNG. Export the photo as PNG." />
          <CheckRow
            ok={check?.white ?? null}
            pending={!check}
            label={`White background${check?.edge != null ? ` (edge ${check.edge}/255)` : ""}`}
            unknown="Couldn't read pixels from this host. Check by eye."
            bad="Edges aren't white. Use a clean cut-out on #FFFFFF."
          />
          <CheckRow
            ok={check?.size ? Math.min(check.size.w, check.size.h) >= 600 : null}
            pending={!check}
            label={check?.size ? `${check.size.w}×${check.size.h}px` : "Size"}
            unknown="Size unknown"
            bad="Small. 800px or more looks sharper."
          />
        </ul>
      )}
    </div>
  );
}

function CheckRow({ ok, pending, label, bad, unknown }: { ok: boolean | null; pending: boolean; label: string; bad: string; unknown: string }) {
  const icon = pending ? (
    <Loader2 size={14} className="animate-spin text-stone-400" />
  ) : ok ? (
    <Check size={14} className="text-forest-700" />
  ) : (
    <TriangleAlert size={14} className={ok === false ? "text-brick" : "text-[#a46a00]"} />
  );
  return (
    <li className="flex items-start gap-2 rounded-[8px] border border-stone-200 bg-bone px-3 py-2">
      <span className="mt-0.5">{icon}</span>
      <span>
        <span className="font-medium text-ink">{label}</span>
        {!pending && !ok && <span className="block text-[12px] text-stone-500">{ok === false ? bad : unknown}</span>}
      </span>
    </li>
  );
}

function IconBtn({ children, label, onClick, disabled, danger }: { children: React.ReactNode; label: string; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cx(
        "grid h-7 w-7 place-items-center rounded-[6px] bg-paper/95 shadow-sm ring-1 ring-stone-200 transition disabled:opacity-30",
        danger ? "text-brick hover:bg-brick hover:text-white" : "text-forest-900 hover:bg-forest-900 hover:text-bone"
      )}
    >
      {children}
    </button>
  );
}
