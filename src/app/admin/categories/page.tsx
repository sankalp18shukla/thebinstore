"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminApp";
import { Button, Input, PageHead, Thumb, Toggle, td, th } from "@/components/admin/ui";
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
      <PageHead kicker="The strip of tiles under the search bar" title="Categories">
        {!ro && (
          <Button disabled={!dirty} onClick={() => { update((d) => ({ ...d, categories: rows }), "Updated categories"); toast("Categories saved"); }}>
            {dirty ? "Save changes" : "Saved"}
          </Button>
        )}
      </PageHead>
      <div className="overflow-x-auto rounded-[12px] border border-stone-200 bg-paper">
        <table className="w-full min-w-[820px]">
          <thead className="border-b border-stone-200">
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
          <tbody className="divide-y divide-stone-200">
            {rows.map((c, i) => (
              <tr key={c.id}>
                <td className={td}>
                  <Thumb src={c.image ? img(c.image, 160) : undefined} tone="stone" cutout />
                </td>
                <td className={td}><Input value={c.short} disabled={ro} onChange={(e) => set(i, { short: e.target.value })} className="h-9" /></td>
                <td className={td}><Input value={c.label} disabled={ro} onChange={(e) => set(i, { label: e.target.value })} className="h-9" /></td>
                <td className={td}><Input value={c.image} disabled={ro} onChange={(e) => set(i, { image: e.target.value })} className="h-9 font-mono text-[12px]" /></td>
                <td className={cx(td, "num text-right text-stone-600")}>{db.products.filter((p) => p.category === c.id).length}</td>
                <td className={td}><Toggle checked={c.visible} disabled={ro} onChange={(v) => set(i, { visible: v })} /></td>
                <td className={td}>
                  {!ro && (
                    <span className="flex gap-0.5">
                      <button onClick={() => move(i, -1)} className="grid h-8 w-8 place-items-center rounded-[7px] text-stone-500 hover:bg-stone-150" aria-label="Move up"><ArrowUp size={14} /></button>
                      <button onClick={() => move(i, 1)} className="grid h-8 w-8 place-items-center rounded-[7px] text-stone-500 hover:bg-stone-150" aria-label="Move down"><ArrowDown size={14} /></button>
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
