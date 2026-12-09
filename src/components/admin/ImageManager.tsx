"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CircleCheck, ImagePlus, Link2, LoaderCircle, Star, Trash2, TriangleAlert } from "lucide-react";
import { cx, img } from "@/lib/utils";
import { checkLead, type LeadCheck } from "@/lib/admin/images";
import { repo } from "@/lib/admin/repo";
import { Button, IconInput } from "./ui";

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
      <div className="mb-4 flex gap-3 rounded-[12px] border border-saffron/30 bg-[#fdf8ea] p-4">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-white text-[#b97c00] shadow-card ring-1 ring-saffron/25">
          <Star size={15} fill="currentColor" />
        </span>
        <div className="text-[13px] leading-relaxed text-stone-700">
          <p className="font-semibold text-ink">The first photo powers the hover animation</p>
          <p className="mt-0.5">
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
              "group relative cursor-grab overflow-hidden rounded-[12px] border bg-white transition active:cursor-grabbing",
              i === 0 ? "col-span-2 row-span-2 border-forest-700/50 ring-4 ring-forest-600/10" : "border-line hover:border-line-strong hover:shadow-raised",
              drag === i && "opacity-40"
            )}
          >
            <div className="aspect-square">
              <img src={img(src, i === 0 ? 500 : 240)} alt="" className="h-full w-full object-contain p-[8%]" />
            </div>
            {i === 0 && (
              <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-forest-900 py-1 pl-1.5 pr-2.5 text-[11.5px] font-medium text-white shadow-card">
                <Star size={11} fill="currentColor" className="text-saffron" /> Lead · hover photo
              </span>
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
              "group flex aspect-square flex-col items-center justify-center gap-2.5 rounded-[12px] border border-dashed text-[13px] font-medium transition",
              images.length === 0 && "col-span-2 row-span-2",
              over ? "border-forest-600 bg-[#ecf4ee] text-forest-800" : "border-line-strong bg-stone-50/50 text-stone-500 hover:border-forest-600 hover:bg-[#f5f9f6] hover:text-forest-800"
            )}
          >
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-stone-500 shadow-card ring-1 ring-line transition group-hover:text-forest-700">
              {busy ? <LoaderCircle size={18} className="animate-spin" /> : <ImagePlus size={18} strokeWidth={1.8} />}
            </span>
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
          <div className="flex-1">
            <IconInput icon={Link2} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…or paste an image URL" />
          </div>
          <Button variant="outline" type="submit">
            Add
          </Button>
        </form>
      )}
      {msg && <p className="mt-2 text-[12.5px] text-brick">{msg}</p>}

      {/* Lead checklist */}
      {lead && (
        <ul className="mt-4 grid grid-cols-1 gap-1.5 text-[13px] sm:grid-cols-3">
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
    <LoaderCircle size={15} className="animate-spin text-stone-400" />
  ) : ok ? (
    <CircleCheck size={15} className="text-forest-600" />
  ) : (
    <TriangleAlert size={15} className={ok === false ? "text-brick" : "text-[#b97c00]"} />
  );
  return (
    <li
      className={cx(
        "flex items-start gap-2 rounded-[10px] border px-3 py-2",
        pending || ok ? "border-line bg-white" : ok === false ? "border-brick/15 bg-[#fdf0ec]/60" : "border-saffron/25 bg-[#fdf8ea]"
      )}
    >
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
        "grid h-7 w-7 place-items-center rounded-[8px] bg-white/95 shadow-card ring-1 ring-line backdrop-blur transition disabled:opacity-30",
        danger ? "text-brick hover:bg-brick hover:text-white hover:ring-brick" : "text-stone-700 hover:bg-forest-900 hover:text-white hover:ring-forest-900"
      )}
    >
      {children}
    </button>
  );
}
