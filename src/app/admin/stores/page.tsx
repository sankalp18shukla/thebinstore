"use client";

import { useState } from "react";
import { ArrowUpRight, Clock, MapPin, Phone, Store } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminApp";
import { Button, Field, IconInput, Input, PageHead, Panel, SaveButton, Textarea, Toggle } from "@/components/admin/ui";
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
      <PageHead title="Stores" description="Addresses, phone numbers, opening hours and map pins.">
        {!ro && <SaveButton dirty={dirty} onClick={() => { update((d) => ({ ...d, stores: rows }), "Updated store details"); toast("Stores saved"); }} />}
      </PageHead>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {rows.map((s, i) => (
          <Panel
            key={s.id}
            title={s.name}
            hint={s.area}
            icon={Store}
            tone="forest"
            action={
              <Button variant="outline" size="sm" href={mapsUrl(s)} target="_blank">
                <MapPin size={14} /> Map <ArrowUpRight size={13} className="-ml-0.5 text-stone-400" />
              </Button>
            }
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Store name"><Input value={s.name} disabled={ro} onChange={(e) => set(i, { name: e.target.value })} /></Field>
              <Field label="Area (short)"><Input value={s.area} disabled={ro} onChange={(e) => set(i, { area: e.target.value })} /></Field>
              <Field label="Address" className="sm:col-span-2"><Textarea value={s.address} disabled={ro} onChange={(e) => set(i, { address: e.target.value })} rows={2} className="min-h-[64px]" /></Field>
              <Field label="Phone (shown)"><IconInput icon={Phone} value={s.phone} disabled={ro} onChange={(e) => set(i, { phone: e.target.value })} /></Field>
              <Field label="Phone (dial, with +91)"><Input value={s.tel} disabled={ro} onChange={(e) => set(i, { tel: e.target.value })} className="num" /></Field>
              <Field label="Opening hours" className="sm:col-span-2" hint="Leave empty to hide."><IconInput icon={Clock} value={s.hours ?? ""} disabled={ro} onChange={(e) => set(i, { hours: e.target.value })} placeholder="e.g. Mon–Sun, 11am–9pm" /></Field>
              <Field label="Google Maps search text" className="sm:col-span-2" hint="What the “directions” link searches for. Use the name and full address as on Google Maps.">
                <Input value={s.mapsQuery} disabled={ro} onChange={(e) => set(i, { mapsQuery: e.target.value })} />
              </Field>
            </div>
            <div className="mt-5 border-t border-line pt-4"><Toggle checked={s.visible} disabled={ro} onChange={(v) => set(i, { visible: v })} label="Show this store on the site" /></div>
          </Panel>
        ))}
      </div>
    </>
  );
}
