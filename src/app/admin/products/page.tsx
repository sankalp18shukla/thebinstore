"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EyeOff, FileText, Globe, PackageSearch, Plus, Search, Sparkles, Trash2, X } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminApp";
import { Badge, Button, Checkbox, Empty, IconInput, PageHead, Select, Thumb, tableWrap, td, th, timeAgo } from "@/components/admin/ui";
import { discountOf } from "@/data/catalog";
import { cx, img, rupees } from "@/lib/utils";
import type { ProductStatus } from "@/lib/admin/types";

const STATUS_TONE = { live: "forest", draft: "saffron", hidden: "stone" } as const;

export default function Products() {
  const { db, update, allowed, toast } = useAdmin();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [status, setStatus] = useState("");
  const [sel, setSel] = useState<string[]>([]);
  const editable = allowed("products.edit");

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return db.products
      .filter((p) => (!cat || p.category === cat) && (!status || p.status === status))
      .filter((p) => !t || `${p.name} ${p.brand} ${p.slug}`.toLowerCase().includes(t))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [db.products, q, cat, status]);

  const allSel = rows.length > 0 && rows.every((r) => sel.includes(r.slug));
  const setStatusFor = (s: ProductStatus) => {
    update(
      (d) => ({ ...d, products: d.products.map((p) => (sel.includes(p.slug) ? { ...p, status: s, updatedAt: new Date().toISOString() } : p)) }),
      `Set ${sel.length} products to ${s}`
    );
    toast(`${sel.length} products set to ${s}`);
    setSel([]);
  };
  const remove = () => {
    if (!confirmDelete(sel.length)) return;
    update((d) => ({ ...d, products: d.products.filter((p) => !sel.includes(p.slug)) }), `Deleted ${sel.length} products`);
    toast(`Deleted ${sel.length} products`);
    setSel([]);
  };

  return (
    <>
      <PageHead title="Products" description={`${db.products.length} products in your catalogue · ${db.products.filter((p) => p.status === "live").length} live`}>
        {allowed("ai.use") && (
          <Button href="/admin/ai" variant="outline">
            <Sparkles size={15} className="text-[#6d4fd6]" /> Add with AI
          </Button>
        )}
        {editable && (
          <Button href="/admin/products/new">
            <Plus size={16} strokeWidth={2.2} /> New product
          </Button>
        )}
      </PageHead>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="w-full sm:w-[320px]">
          <IconInput icon={Search} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, brand or slug" />
        </div>
        <Select value={cat} onChange={(e) => setCat(e.target.value)} className="w-auto min-w-0 flex-1 sm:min-w-[170px] sm:flex-none">
          <option value="">All categories</option>
          {db.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.short}
            </option>
          ))}
        </Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-auto min-w-0 flex-1 sm:min-w-[130px] sm:flex-none">
          <option value="">Any status</option>
          <option value="live">Live</option>
          <option value="draft">Draft</option>
          <option value="hidden">Hidden</option>
        </Select>
        {(q || cat || status) && (
          <Button variant="ghost" size="sm" onClick={() => { setQ(""); setCat(""); setStatus(""); }}>
            <X size={14} /> Clear
          </Button>
        )}
        <span className="num ml-auto whitespace-nowrap text-[13px] text-stone-500">{rows.length} shown</span>
      </div>

      {rows.length === 0 ? (
        <Empty title="No products match" icon={PackageSearch}>Try another search or clear the filters.</Empty>
      ) : (
        <div className={tableWrap}>
          <table className="w-full lg:min-w-[860px]">
            <thead className="border-b border-line">
              <tr>
                <th className={cx(th, "w-10 pr-0")}>
                  <Checkbox aria-label="Select all" checked={allSel} onChange={() => setSel(allSel ? [] : rows.map((r) => r.slug))} />
                </th>
                <th className={th}>Product</th>
                <th className={cx(th, "hidden md:table-cell")}>Category</th>
                <th className={cx(th, "hidden text-right sm:table-cell")}>Price</th>
                <th className={cx(th, "hidden text-right lg:table-cell")}>Off</th>
                {db.stores.map((s) => (
                  <th key={s.id} className={cx(th, "hidden text-right md:table-cell")} title={s.name}>
                    {s.area.split(" ")[0]}
                  </th>
                ))}
                <th className={cx(th, "w-px pl-2 sm:w-auto sm:pl-4")}>Status</th>
                <th className={cx(th, "hidden xl:table-cell")}>Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((p) => {
                const c = db.categories.find((x) => x.id === p.category);
                const checked = sel.includes(p.slug);
                return (
                  <tr key={p.slug} className={cx("group transition-colors hover:bg-stone-50", checked && "bg-[#f3f7f4] hover:bg-[#eef4f0]")}>
                    <td className={cx(td, "pr-0")}>
                      <Checkbox
                        aria-label={`Select ${p.name}`}
                        checked={checked}
                        onChange={() => setSel((s) => (checked ? s.filter((x) => x !== p.slug) : [...s, p.slug]))}
                      />
                    </td>
                    <td className={cx(td, "w-full max-w-0 pr-2 sm:w-auto sm:max-w-none sm:pr-4")}>
                      <Link href={`/admin/products/${p.slug}`} className="flex min-w-0 items-center gap-3">
                        <Thumb src={p.images[0] && img(p.images[0], 160)} size={42} />
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-ink group-hover:text-forest-700 sm:max-w-[340px]">{p.name}</span>
                          <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[12.5px] text-stone-500">
                            <span className="num font-semibold text-ink sm:hidden">{rupees(p.price)}</span>
                            <span className="truncate">{p.brand}</span>
                            {p.source === "ai" && <Badge tone="violet" icon={Sparkles} className="px-1.5 py-0 text-[11px]">AI</Badge>}
                            {p.limited && <Badge tone="brick" className="px-1.5 py-0 text-[11px]">Few left</Badge>}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className={cx(td, "hidden text-stone-600 md:table-cell")}>{c?.short ?? p.category}</td>
                    <td className={cx(td, "num hidden text-right sm:table-cell")}>
                      <span className="font-semibold text-ink">{rupees(p.price)}</span>
                      <span className="block text-[12px] text-stone-400 line-through">{rupees(p.mrp)}</span>
                    </td>
                    <td className={cx(td, "num hidden text-right text-stone-600 lg:table-cell")}>{discountOf(p)}%</td>
                    {db.stores.map((s) => {
                      const n = p.stock[s.id] ?? 0;
                      return (
                        <td key={s.id} className={cx(td, "num hidden text-right md:table-cell")}>
                          <span
                            className={cx(
                              "inline-block min-w-7 rounded-[6px] px-1.5 py-0.5 text-center",
                              n === 0 ? "bg-[#fdf0ec] font-medium text-brick" : n <= db.settings.lowStockAt ? "bg-[#fdf5e1] font-medium text-[#7d5200]" : "text-stone-600"
                            )}
                          >
                            {n}
                          </span>
                        </td>
                      );
                    })}
                    <td className={cx(td, "pl-2 sm:pl-4")}>
                      <Badge tone={STATUS_TONE[p.status]} dot className="capitalize">
                        {p.status}
                      </Badge>
                    </td>
                    <td className={cx(td, "hidden whitespace-nowrap text-[12.5px] text-stone-500 xl:table-cell")}>{timeAgo(p.updatedAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Bulk actions float above the table while rows are selected */}
      {sel.length > 0 && editable && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4 lg:pl-[256px]">
          <div className="rise pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-[14px] bg-ink p-1.5 text-[13px] text-white shadow-pop">
            <span className="num whitespace-nowrap px-2 font-medium sm:px-2.5">{sel.length}<span className="hidden min-[400px]:inline"> selected</span></span>
            <span className="mx-1 h-5 w-px bg-white/15" />
            <BulkBtn onClick={() => setStatusFor("live")} icon={Globe} label="Publish" />
            <BulkBtn onClick={() => setStatusFor("hidden")} icon={EyeOff} label="Hide" />
            <BulkBtn onClick={() => setStatusFor("draft")} icon={FileText} label="To draft" />
            {allowed("products.delete") && <BulkBtn onClick={remove} icon={Trash2} label="Delete" danger />}
            <span className="mx-1 h-5 w-px bg-white/15" />
            <button onClick={() => setSel([])} className="grid h-8 w-8 place-items-center rounded-[9px] text-white/60 transition hover:bg-white/10 hover:text-white" aria-label="Clear selection">
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function BulkBtn({ onClick, icon: Icon, label, danger }: { onClick: () => void; icon: typeof Globe; label: string; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={cx("inline-flex h-8 items-center gap-1.5 rounded-[9px] px-2.5 font-medium transition hover:bg-white/10", danger ? "text-[#f0a48f]" : "text-white/90 hover:text-white")}
    >
      <Icon size={15} strokeWidth={1.9} />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function confirmDelete(n: number) {
  // A plain confirm keeps this dependency-free; swap for a modal if you prefer.
  return window.confirm(`Delete ${n} product${n === 1 ? "" : "s"}? This can't be undone.`);
}
