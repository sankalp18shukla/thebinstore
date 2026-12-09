"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminApp";
import { Button, Field, Input, PageHead, Panel, Textarea, Toggle } from "@/components/admin/ui";
import { mapsUrl } from "@/data/catalog";
import type { AdminStore } from "@/lib/admin/types";

export default function Stores() {
  const { db, update, allowed, toast } = useAdmin();
  const [rows, setRows] = useState<AdminStore[]>(db.stores);
  const ro = !allowed("settings.edit");
  const dirty = JSON.stringify(rows) !== JSON.stringify(db.stores);
  const set = (i: number, patch: Partial<AdminStore>) => setRows(rows.map((r, k) => (k === i ? { ...r, ...patch } : r)));

  return (
    <>
      <PageHead kicker="Addresses, phones and map pins" title="Stores">
        {!ro && (
          <Button disabled={!dirty} onClick={() => { update((d) => ({ ...d, stores: rows }), "Updated store details"); toast("Stores saved"); }}>
            {dirty ? "Save changes" : "Saved"}
          </Button>
        )}
      </PageHead>
      <div className="grid gap-6 lg:grid-cols-2">
        {rows.map((s, i) => (
          <Panel
            key={s.id}
            title={s.name}
            action={
              <a href={mapsUrl(s)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[13px] font-semibold text-forest-900">
                Open map <ArrowUpRight size={14} />
              </a>
            }
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Store name"><Input value={s.name} disabled={ro} onChange={(e) => set(i, { name: e.target.value })} /></Field>
              <Field label="Area (short)"><Input value={s.area} disabled={ro} onChange={(e) => set(i, { area: e.target.value })} /></Field>
              <Field label="Address" className="sm:col-span-2"><Textarea value={s.address} disabled={ro} onChange={(e) => set(i, { address: e.target.value })} rows={2} className="min-h-[64px]" /></Field>
              <Field label="Phone (shown)"><Input value={s.phone} disabled={ro} onChange={(e) => set(i, { phone: e.target.value })} /></Field>
              <Field label="Phone (dial, with +91)"><Input value={s.tel} disabled={ro} onChange={(e) => set(i, { tel: e.target.value })} className="num" /></Field>
              <Field label="Opening hours" className="sm:col-span-2" hint="Leave empty to hide."><Input value={s.hours ?? ""} disabled={ro} onChange={(e) => set(i, { hours: e.target.value })} placeholder="e.g. Mon–Sun, 11am–9pm" /></Field>
              <Field label="Google Maps search text" className="sm:col-span-2" hint="What the “directions” link searches for. Use the name and full address as on Google Maps.">
                <Input value={s.mapsQuery} disabled={ro} onChange={(e) => set(i, { mapsQuery: e.target.value })} />
              </Field>
            </div>
            <div className="mt-4"><Toggle checked={s.visible} disabled={ro} onChange={(v) => set(i, { visible: v })} label="Show this store on the site" /></div>
          </Panel>
        ))}
      </div>
    </>
  );
}
