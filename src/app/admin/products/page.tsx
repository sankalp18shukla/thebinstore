"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Bot, Plus, Search } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminApp";
import { Badge, Button, Empty, Input, PageHead, Select, Thumb, td, th, timeAgo } from "@/components/admin/ui";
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
      <PageHead kicker={`${db.products.length} products`} title="Products">
        {allowed("ai.use") && (
          <Button href="/admin/ai" variant="accent">
            <Bot size={16} /> Add with AI
          </Button>
        )}
        {editable && (
          <Button href="/admin/products/new">
            <Plus size={16} /> New product
          </Button>
        )}
      </PageHead>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label className="relative w-full sm:w-[320px]">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, brand or slug" className="pl-9" />
        </label>
        <Select value={cat} onChange={(e) => setCat(e.target.value)} className="w-auto min-w-[170px]">
          <option value="">All categories</option>
          {db.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.short}
            </option>
          ))}
        </Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-auto min-w-[130px]">
          <option value="">Any status</option>
          <option value="live">Live</option>
          <option value="draft">Draft</option>
          <option value="hidden">Hidden</option>
        </Select>
        {sel.length > 0 && editable && (
          <div className="rise ml-auto flex items-center gap-1.5 rounded-[10px] bg-forest-950 p-1.5 pl-3 text-[13px] text-bone">
            <span className="mr-1">{sel.length} selected</span>
            <Button size="sm" variant="ghost" className="text-bone hover:bg-white/10" onClick={() => setStatusFor("live")}>
              Publish
            </Button>
            <Button size="sm" variant="ghost" className="text-bone hover:bg-white/10" onClick={() => setStatusFor("hidden")}>
              Hide
            </Button>
            <Button size="sm" variant="ghost" className="text-bone hover:bg-white/10" onClick={() => setStatusFor("draft")}>
              To draft
            </Button>
            {allowed("products.delete") && (
              <Button size="sm" variant="ghost" className="text-[#f0a48f] hover:bg-white/10" onClick={remove}>
                Delete
              </Button>
            )}
          </div>
        )}
      </div>

      {rows.length === 0 ? (
        <Empty title="No products match">Try another search or filter.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-[12px] border border-stone-200 bg-paper">
          <table className="w-full min-w-[860px]">
            <thead className="border-b border-stone-200">
              <tr>
                <th className={cx(th, "w-10")}>
                  <input type="checkbox" aria-label="Select all" checked={allSel} onChange={() => setSel(allSel ? [] : rows.map((r) => r.slug))} className="accent-forest-800" />
                </th>
                <th className={th}>Product</th>
                <th className={th}>Category</th>
                <th className={cx(th, "text-right")}>Price</th>
                <th className={cx(th, "text-right")}>Off</th>
                {db.stores.map((s) => (
                  <th key={s.id} className={cx(th, "text-right")} title={s.name}>
                    {s.area.split(" ")[0]}
                  </th>
                ))}
                <th className={th}>Status</th>
                <th className={th}>Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {rows.map((p) => {
                const c = db.categories.find((x) => x.id === p.category);
                const checked = sel.includes(p.slug);
                return (
                  <tr key={p.slug} className={cx("group transition hover:bg-stone-100", checked && "bg-stone-100")}>
                    <td className={td}>
                      <input
                        type="checkbox"
                        aria-label={`Select ${p.name}`}
                        checked={checked}
                        onChange={() => setSel((s) => (checked ? s.filter((x) => x !== p.slug) : [...s, p.slug]))}
                        className="accent-forest-800"
                      />
                    </td>
                    <td className={td}>
                      <Link href={`/admin/products/${p.slug}`} className="flex items-center gap-3">
                        <Thumb src={p.images[0] && img(p.images[0], 160)} />
                        <span className="min-w-0">
                          <span className="block max-w-[340px] truncate font-medium text-ink group-hover:underline">{p.name}</span>
                          <span className="text-[12px] text-stone-500">
                            {p.brand}
                            {p.source === "ai" && <Badge tone="saffron" className="ml-1.5">AI</Badge>}
                            {p.limited && <Badge tone="brick" className="ml-1.5">Few left</Badge>}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className={cx(td, "text-stone-600")}>{c?.short ?? p.category}</td>
                    <td className={cx(td, "num text-right")}>
                      <span className="font-semibold text-forest-900">{rupees(p.price)}</span>
                      <span className="block text-[12px] text-stone-400 line-through">{rupees(p.mrp)}</span>
                    </td>
                    <td className={cx(td, "num text-right text-stone-600")}>{discountOf(p)}%</td>
                    {db.stores.map((s) => {
                      const n = p.stock[s.id] ?? 0;
                      return (
                        <td key={s.id} className={cx(td, "num text-right", n === 0 ? "text-brick" : n <= db.settings.lowStockAt ? "text-[#a46a00]" : "text-stone-600")}>
                          {n}
                        </td>
                      );
                    })}
                    <td className={td}>
                      <Badge tone={STATUS_TONE[p.status]} className="capitalize">
                        {p.status}
                      </Badge>
                    </td>
                    <td className={cx(td, "whitespace-nowrap text-[12.5px] text-stone-500")}>{timeAgo(p.updatedAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function confirmDelete(n: number) {
  // A plain confirm keeps this dependency-free; swap for a modal if you prefer.
  return window.confirm(`Delete ${n} product${n === 1 ? "" : "s"}? This can't be undone.`);
}
