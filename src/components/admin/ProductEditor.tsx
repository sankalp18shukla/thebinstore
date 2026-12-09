"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AlignLeft, ArrowLeft, ArrowUpRight, CircleAlert, Eye, EyeOff, FileText, Globe, GripVertical, Images, IndianRupee, Plus, Sparkles, Tag, Trash2, Wand2, Warehouse, X } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { useAdmin } from "./AdminApp";
import ImageManager from "./ImageManager";
import { Badge, Button, Field, IconButton, Input, Panel, SaveButton, Select, Textarea, Toggle, inputShell } from "./ui";
import type { AdminProduct, ProductStatus } from "@/lib/admin/types";
import type { CategoryId, Product } from "@/data/catalog";
import { cx, rupees } from "@/lib/utils";

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);

export function blankProduct(stores: string[]): AdminProduct {
  return {
    slug: "",
    name: "",
    brand: "",
    category: "mobiles",
    mrp: 0,
    online: 0,
    price: 0,
    highlights: ["", "", ""],
    description: "",
    tags: [],
    images: [],
    bg: 255,
    status: "draft",
    stock: Object.fromEntries(stores.map((s) => [s, 0])),
    updatedAt: new Date().toISOString(),
    source: "manual",
  };
}

export default function ProductEditor({ initial, isNew }: { initial: AdminProduct; isNew?: boolean }) {
  const router = useRouter();
  const { db, update, allowed, toast, me } = useAdmin();
  const [p, setP] = useState<AdminProduct>(initial);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [tagDraft, setTagDraft] = useState("");
  const ro = !allowed("products.edit");
  const dirty = JSON.stringify(p) !== JSON.stringify(initial);

  const set = <K extends keyof AdminProduct>(k: K, v: AdminProduct[K]) => setP((x) => ({ ...x, [k]: v }));
  const off = p.mrp > 0 && p.price > 0 ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  const suggested = p.online > 0 ? Math.round((p.online * db.settings.storeShareOfOnline) / 10) * 10 - 1 : 0;
  const slugTaken = db.products.some((x) => x.slug === p.slug && x.slug !== initial.slug);

  const problems = useMemo(() => {
    const out: string[] = [];
    if (!p.name.trim()) out.push("Add a product name");
    if (!p.slug) out.push("Add a URL slug");
    if (slugTaken) out.push("That URL slug is already used");
    if (!p.price) out.push("Set the in-store price");
    if (p.mrp && p.price > p.mrp) out.push("Price is above MRP");
    if (p.status === "live" && p.images.length === 0) out.push("A live product needs at least one photo");
    return out;
  }, [p, slugTaken]);

  const save = (status?: ProductStatus) => {
    const next: AdminProduct = {
      ...p,
      status: status ?? p.status,
      highlights: p.highlights.map((h) => h.trim()).filter(Boolean),
      updatedAt: new Date().toISOString(),
      updatedBy: me.name,
    };
    if (next.status === "live" && next.images.length === 0) {
      toast("Add a photo before publishing", "error");
      return;
    }
    update((d) => {
      const exists = d.products.some((x) => x.slug === initial.slug && !isNew);
      return {
        ...d,
        products: exists ? d.products.map((x) => (x.slug === initial.slug ? next : x)) : [next, ...d.products],
      };
    }, `${isNew ? "Added" : "Updated"} “${next.name}”${status && status !== p.status ? ` (${status})` : ""}`);
    toast(isNew ? "Product added" : "Saved");
    if (isNew || next.slug !== initial.slug) router.replace(`/admin/products/${next.slug}`);
    else setP(next);
  };

  const del = () => {
    if (!window.confirm(`Delete “${p.name}”? This can't be undone.`)) return;
    update((d) => ({ ...d, products: d.products.filter((x) => x.slug !== initial.slug) }), `Deleted “${p.name}”`);
    toast("Deleted");
    router.replace("/admin/products");
  };

  const previewProduct = { ...p, img: "", price: p.price || 0, mrp: p.mrp || p.price || 1 } as Product;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/products" className="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-stone-500 transition hover:text-ink">
          <ArrowLeft size={15} className="transition group-hover:-translate-x-0.5" /> All products
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {!isNew && p.status === "live" && (
            <Button variant="outline" href={`/product/${initial.slug}`} target="_blank">
              View on site <ArrowUpRight size={15} className="text-stone-400" />
            </Button>
          )}
          {!ro && !isNew && allowed("products.delete") && (
            <Button variant="danger" onClick={del}>
              <Trash2 size={15} /> Delete
            </Button>
          )}
        </div>
      </div>

      <div className="mb-7 flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="min-w-0 text-[24px] font-semibold leading-[1.15] tracking-[-0.025em] text-ink [overflow-wrap:anywhere] min-[400px]:text-[26px] sm:text-[28px]">{isNew ? "New product" : p.name || "Untitled"}</h1>
        <Badge tone={p.status === "live" ? "forest" : p.status === "draft" ? "saffron" : "stone"} dot className="capitalize">
          {p.status}
        </Badge>
        {p.source === "ai" && (
          <Badge tone="violet" icon={Sparkles}>
            Drafted by AI · check it
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <Panel title="Photos" icon={Images} tone="forest" hint="Drag to reorder. The first one is the lead." action={<span className="num text-[12.5px] font-medium text-stone-500">{p.images.length} photo{p.images.length === 1 ? "" : "s"}</span>}>
            <ImageManager
              images={p.images}
              onChange={(v) => set("images", v)}
              onLeadChecked={(c) => c.edge != null && set("bg", Math.min(255, c.edge))}
              disabled={ro}
            />
          </Panel>

          <Panel title="Basics" icon={Tag} tone="sky" hint="Name, brand, category and web address.">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Product name" className="sm:col-span-2">
                <Input
                  value={p.name}
                  disabled={ro}
                  onChange={(e) => {
                    const name = e.target.value;
                    setP((x) => ({ ...x, name, slug: slugTouched ? x.slug : slugify(name) }));
                  }}
                  placeholder="e.g. Sparx Men's SM-806 Running Shoes"
                />
              </Field>
              <Field label="Brand">
                <Input value={p.brand} disabled={ro} onChange={(e) => set("brand", e.target.value)} placeholder="Sparx" />
              </Field>
              <Field label="Category">
                <Select value={p.category} disabled={ro} onChange={(e) => set("category", e.target.value as CategoryId)}>
                  {db.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="URL" className="sm:col-span-2" hint={slugTaken ? <span className="text-brick">Already used by another product.</span> : undefined}>
                <div className={cx(inputShell, "flex items-center overflow-hidden text-[14px]")}>
                  <span className="flex h-10 shrink-0 items-center border-r border-line bg-stone-50 px-2.5 text-[13px] text-stone-500 sm:h-9 sm:px-3">/product/</span>
                  <input
                    value={p.slug}
                    disabled={ro}
                    onChange={(e) => {
                      setSlugTouched(true);
                      set("slug", slugify(e.target.value));
                    }}
                    className="h-10 min-w-0 flex-1 bg-transparent px-3 text-[16px] outline-none disabled:text-stone-500 sm:h-9 sm:text-[14px]"
                  />
                </div>
              </Field>
            </div>
          </Panel>

          <Panel title="Pricing" icon={IndianRupee} tone="saffron" hint="Shoppers see the in-store price, the MRP struck through, and how much less it is than online.">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label="MRP (on the box)">
                <Money value={p.mrp} onChange={(v) => set("mrp", v)} disabled={ro} />
              </Field>
              <Field label="Typical online price">
                <Money value={p.online} onChange={(v) => set("online", v)} disabled={ro} />
              </Field>
              <Field
                label="In-store price"
                hint={
                  suggested > 0 && suggested !== p.price && !ro ? (
                    <button type="button" onClick={() => set("price", suggested)} className="inline-flex items-center gap-1 rounded-[6px] bg-[#ecf4ee] px-1.5 py-0.5 font-medium text-forest-700 transition hover:bg-[#e0ede4]">
                      <Wand2 size={12} /> Use {rupees(suggested)} ({Math.round(db.settings.storeShareOfOnline * 100)}% of online)
                    </button>
                  ) : undefined
                }
              >
                <Money value={p.price} onChange={(v) => set("price", v)} disabled={ro} strong />
              </Field>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-[13px]">
              <Badge tone="dark" className="num">−{Math.max(0, off)}% off MRP</Badge>
              {p.online > p.price && p.price > 0 && <Badge tone="forest" className="num">{rupees(p.online - p.price)} less than online</Badge>}
              {p.mrp > 0 && p.price > p.mrp && <Badge tone="brick">Price is above MRP</Badge>}
            </div>
            <Field label="Deal line (optional)" className="mt-4" hint="One short line under the price, like the store's Instagram posts. e.g. “Flat 50% off online price”.">
              <Input value={p.deal ?? ""} disabled={ro} onChange={(e) => set("deal", e.target.value || undefined)} maxLength={48} />
            </Field>
          </Panel>

          <Panel title="Description" icon={AlignLeft} tone="violet" hint="Highlights, the full description and extra search words.">
            <Field label="Highlights" hint="Three short points work best.">
              <ul className="space-y-2">
                {p.highlights.map((h, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <GripVertical size={14} className="shrink-0 text-stone-300" />
                    <span className="num grid h-6 w-6 shrink-0 place-items-center rounded-full bg-stone-100 text-[11.5px] font-medium text-stone-500">{i + 1}</span>
                    <Input value={h} disabled={ro} onChange={(e) => set("highlights", p.highlights.map((x, k) => (k === i ? e.target.value : x)))} />
                    {!ro && (
                      <IconButton tone="danger" onClick={() => set("highlights", p.highlights.filter((_, k) => k !== i))} label="Remove highlight">
                        <X size={15} />
                      </IconButton>
                    )}
                  </li>
                ))}
              </ul>
              {!ro && p.highlights.length < 6 && (
                <Button type="button" variant="ghost" size="sm" className="mt-2 text-forest-700 hover:text-forest-800" onClick={() => set("highlights", [...p.highlights, ""])}>
                  <Plus size={15} /> Add highlight
                </Button>
              )}
            </Field>
            <Field label="About this product" className="mt-5">
              <Textarea value={p.description} disabled={ro} onChange={(e) => set("description", e.target.value)} rows={4} />
            </Field>
            <Field label="Search words" className="mt-5" hint="Extra words people might search for. Press Enter to add.">
              <div className={cx(inputShell, "flex min-h-9 flex-wrap items-center gap-1.5 p-1.5")}>
                {(p.tags ?? []).map((t) => (
                  <span key={t} className="inline-flex items-center gap-1 rounded-[6px] bg-stone-100 py-0.5 pl-2 pr-0.5 text-[12.5px] font-medium text-stone-700 ring-1 ring-inset ring-line">
                    {t}
                    {!ro && (
                      <button type="button" onClick={() => set("tags", (p.tags ?? []).filter((x) => x !== t))} aria-label={`Remove ${t}`} className="grid h-5 w-5 place-items-center rounded-[4px] text-stone-400 hover:bg-stone-200 hover:text-ink">
                        <X size={11} />
                      </button>
                    )}
                  </span>
                ))}
                {!ro && (
                  <input
                    value={tagDraft}
                    onChange={(e) => setTagDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.key === "Enter" || e.key === ",") && tagDraft.trim()) {
                        e.preventDefault();
                        const t = tagDraft.trim().toLowerCase();
                        if (!(p.tags ?? []).includes(t)) set("tags", [...(p.tags ?? []), t]);
                        setTagDraft("");
                      }
                    }}
                    placeholder="add a word"
                    className="h-7 min-w-[100px] flex-1 bg-transparent px-1.5 text-[16px] outline-none placeholder:text-stone-400 sm:h-6 sm:text-[13.5px]"
                  />
                )}
              </div>
            </Field>
          </Panel>

          <Panel title="Stock" icon={Warehouse} tone="stone" hint="Units on the shelf in each store. Shown to staff only.">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {db.stores.map((s) => (
                <Field key={s.id} label={s.name}>
                  <Input
                    type="number"
                    min={0}
                    value={p.stock[s.id] ?? 0}
                    disabled={ro}
                    onChange={(e) => set("stock", { ...p.stock, [s.id]: Math.max(0, Number(e.target.value) || 0) })}
                    className="num"
                  />
                </Field>
              ))}
            </div>
            <div className="mt-4">
              <Toggle checked={!!p.limited} disabled={ro} onChange={(v) => set("limited", v || undefined)} label="Show “Few left” tag on the site" />
            </div>
            <Field label="Staff notes" className="mt-4">
              <Textarea value={p.notes ?? ""} disabled={ro} onChange={(e) => set("notes", e.target.value)} rows={2} placeholder="Never shown to shoppers" className="min-h-[64px]" />
            </Field>
          </Panel>
        </div>

        {/* Right rail */}
        <aside className="space-y-4 xl:sticky xl:top-[72px] xl:self-start">
          <Panel title="Preview" icon={Eye} tone="stone" hint="Hover the card to test the pop-out.">
            <div className="mx-auto max-w-[260px] overflow-hidden rounded-[10px] border-l border-t border-line">
              <ProductCard p={previewProduct} preview />
            </div>
          </Panel>

          <Panel title="Visibility" icon={Globe} tone="forest">
            <div className="grid grid-cols-3 gap-0.5 rounded-[11px] border border-line bg-stone-100/60 p-[3px]">
              {(["live", "draft", "hidden"] as const).map((s) => {
                const Icon = s === "live" ? Globe : s === "draft" ? FileText : EyeOff;
                return (
                <button
                  key={s}
                  type="button"
                  disabled={ro}
                  onClick={() => set("status", s)}
                  className={cx(
                    "inline-flex h-8 items-center justify-center gap-1.5 rounded-[8px] text-[13px] font-medium capitalize transition",
                    p.status === s ? "bg-white text-ink shadow-[0_1px_2px_rgb(16_26_21/0.08),0_0_0_1px_rgb(16_26_21/0.04)]" : "text-stone-500 hover:text-ink"
                  )}
                >
                  <Icon size={14} className={p.status === s ? "text-forest-700" : ""} />
                  {s}
                </button>
                );
              })}
            </div>
            <p className="mt-2.5 text-[12.5px] text-stone-500">
              {p.status === "live" ? "Shown in the shop." : p.status === "draft" ? "Only the team can see it." : "Off the shop, kept for later."}
            </p>

            {problems.length > 0 && (
              <ul className="mt-4 space-y-1.5 rounded-[10px] border border-brick/15 bg-[#fdf0ec] p-3 text-[12.5px] text-brick">
                {problems.map((x) => (
                  <li key={x} className="flex items-start gap-2">
                    <CircleAlert size={14} className="mt-px shrink-0" />
                    {x}
                  </li>
                ))}
              </ul>
            )}

            {!ro && (
              <div className="mt-4 grid gap-2">
                {!dirty && !isNew ? (
                  <SaveButton dirty={false} onClick={() => {}} />
                ) : (
                  <Button onClick={() => save()} disabled={problems.length > 0}>
                    {isNew ? "Add product" : "Save changes"}
                  </Button>
                )}
                {p.status !== "live" && (
                  <Button variant="outline" onClick={() => save("live")} disabled={problems.length > 0}>
                    Save &amp; publish
                  </Button>
                )}
              </div>
            )}
            {ro && <p className="mt-4 flex items-center gap-2 rounded-[10px] bg-stone-100 px-3 py-2 text-[12.5px] text-stone-600"><Eye size={14} /> You have view-only access.</p>}
            {p.updatedBy && <p className="mt-3 border-t border-line pt-3 text-[12px] text-stone-400">Last edited by {p.updatedBy}</p>}
          </Panel>
        </aside>
      </div>
    </div>
  );
}

function Money({ value, onChange, disabled, strong }: { value: number; onChange: (n: number) => void; disabled?: boolean; strong?: boolean }) {
  return (
    <div className={cx(inputShell, "flex h-10 items-center pl-3 sm:h-9", strong && "border-forest-700/40 bg-[#f7faf8]")}>
      <span className="text-[14px] text-stone-400">₹</span>
      <input
        inputMode="numeric"
        value={value ? value.toLocaleString("en-IN") : ""}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value.replace(/[^\d]/g, "")) || 0)}
        className={cx("num h-full w-full min-w-0 bg-transparent px-2 text-[16px] outline-none sm:text-[14px]", strong && "font-semibold text-forest-900")}
        placeholder="0"
      />
    </div>
  );
}
