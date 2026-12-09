"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminApp";
import { IconButton, Input, PageHead, SaveButton, Thumb, Toggle, tableWrap, td, th } from "@/components/admin/ui";
import type { AdminCategory } from "@/lib/admin/types";
import { cx, img } from "@/lib/utils";

export default function Categories() {
  const { db, update, allowed, toast } = useAdmin();
  const [rows, setRows] = useState<AdminCategory[]>(db.categories);
  const ro = !allowed("catalog.structure");
  const dirty = JSON.stringify(rows) !== JSON.stringify(db.categories);
  const set = (i: number, patch: Partial<AdminCategory>) => setRows(rows.map((r, k) => (k === i ? { ...r, ...patch } : r)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= rows.length) return;
    const a = [...rows];
    [a[i], a[j]] = [a[j], a[i]];
    setRows(a);
  };

  return (
    <>
      <PageHead title="Categories" description="The strip of tiles under the search bar. Reorder, rename or hide them.">
        {!ro && <SaveButton dirty={dirty} onClick={() => { update((d) => ({ ...d, categories: rows }), "Updated categories"); toast("Categories saved"); }} />}
      </PageHead>
      <div className={tableWrap}>
        <table className="w-full max-md:block md:min-w-[820px]">
          <thead className="border-b border-line max-md:hidden">
            <tr>
              <th className={cx(th, "w-16")}>Tile</th>
              <th className={th}>Tile label</th>
              <th className={th}>Full name</th>
              <th className={th}>Tile image (PNG on white)</th>
              <th className={cx(th, "text-right")}>Products</th>
              <th className={th}>Shown</th>
              <th className={th} />
            </tr>
          </thead>
          <tbody className="divide-y divide-line max-md:block">
            {rows.map((c, i) => (
              <tr key={c.id} className={cx("transition-colors hover:bg-stone-50/60 max-md:grid max-md:grid-cols-[46px_minmax(0,1fr)_auto] max-md:items-end max-md:gap-x-3 max-md:gap-y-3 max-md:p-4 [&>td]:max-md:block [&>td]:max-md:p-0", !c.visible && "[&_img]:opacity-40")}>
                <td className={td}>
                  <Thumb src={c.image ? img(c.image, 160) : undefined} tone="stone" cutout size={46} />
                </td>
                <td className={cx(td, "max-md:col-start-2 max-md:row-start-1")}><span className="mb-1 block text-[12px] font-medium text-stone-500 md:hidden">Tile label</span><Input value={c.short} disabled={ro} onChange={(e) => set(i, { short: e.target.value })} className="h-9" /></td>
                <td className={cx(td, "max-md:col-span-3")}><span className="mb-1 block text-[12px] font-medium text-stone-500 md:hidden">Full name</span><Input value={c.label} disabled={ro} onChange={(e) => set(i, { label: e.target.value })} className="h-9" /></td>
                <td className={cx(td, "max-md:col-span-3")}><span className="mb-1 block text-[12px] font-medium text-stone-500 md:hidden">Tile image (PNG on white)</span><Input value={c.image} disabled={ro} onChange={(e) => set(i, { image: e.target.value })} className="h-9 font-mono text-[12px]" /></td>
                <td className={cx(td, "num text-right max-md:col-span-2 max-md:!flex max-md:items-center max-md:gap-2 max-md:text-left")}>
                  <span className="text-[12px] font-medium text-stone-500 md:hidden">Products</span>
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[12.5px] font-medium text-stone-600">{db.products.filter((p) => p.category === c.id).length}</span>
                </td>
                <td className={cx(td, "max-md:col-start-3 max-md:justify-self-end")}><Toggle checked={c.visible} disabled={ro} onChange={(v) => set(i, { visible: v })} /></td>
                <td className={cx(td, "max-md:col-start-3 max-md:row-start-1 max-md:self-start")}>
                  {!ro && (
                    <span className="flex justify-end gap-0.5">
                      <IconButton onClick={() => move(i, -1)} disabled={i === 0} label="Move up"><ChevronUp size={16} strokeWidth={2} /></IconButton>
                      <IconButton onClick={() => move(i, 1)} disabled={i === rows.length - 1} label="Move down"><ChevronDown size={16} strokeWidth={2} /></IconButton>
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
