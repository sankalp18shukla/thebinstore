"use client";

import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminApp";
import { Badge, Empty, PageHead, Select, timeAgo } from "@/components/admin/ui";
import { WhatsAppGlyph } from "@/components/Glyphs";
import type { Reservation } from "@/components/Cart";
import { cx, rupees } from "@/lib/utils";

const STATUS: { id: Reservation["status"]; label: string; tone: "saffron" | "forest" | "dark" | "stone" | "brick" }[] = [
  { id: "new", label: "New", tone: "saffron" },
  { id: "contacted", label: "Contacted", tone: "stone" },
  { id: "ready", label: "Set aside", tone: "forest" },
  { id: "picked-up", label: "Picked up", tone: "dark" },
  { id: "cancelled", label: "Cancelled", tone: "brick" },
];

export default function Reservations() {
  const { reservations, setReservations, db, allowed, update } = useAdmin();
  const [filter, setFilter] = useState<string>("open");
  const editable = allowed("reservations.edit");
  const rows = reservations.filter((r) => (filter === "open" ? !["picked-up", "cancelled"].includes(r.status) : filter ? r.status === filter : true));

  const setStatus = (id: string, status: Reservation["status"]) => {
    setReservations(reservations.map((r) => (r.id === id ? { ...r, status } : r)));
    update((d) => d, `Marked pickup ${id} as ${STATUS.find((s) => s.id === status)?.label.toLowerCase()}`);
  };

  return (
    <>
      <PageHead kicker="Bags reserved from the shop for in-store pickup" title="Pickups">
        <Select value={filter} onChange={(e) => setFilter(e.target.value)} className="w-auto min-w-[150px]">
          <option value="open">Open</option>
          <option value="">All</option>
          {STATUS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </Select>
      </PageHead>

      <p className="-mt-3 mb-6 max-w-2xl text-[13.5px] text-stone-500">
        When a shopper taps &ldquo;Reserve on WhatsApp&rdquo;, the full bag goes to the store&apos;s WhatsApp and lands here. No money changes hands online.
        In demo mode this list only shows bags reserved from this browser; your backend can collect them from every shopper.
      </p>

      {rows.length === 0 ? (
        <Empty title="Nothing here">No pickups in this view.</Empty>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {rows.map((r) => {
            const st = STATUS.find((s) => s.id === r.status)!;
            const store = db.stores.find((s) => s.id === r.store);
            const phone = r.phone.replace(/[^\d]/g, "");
            return (
              <article key={r.id} className={cx("rounded-[12px] border bg-paper", r.status === "new" ? "border-saffron/60" : "border-stone-200")}>
                <header className="flex items-start justify-between gap-3 border-b border-stone-200 px-5 py-4">
                  <div>
                    <p className="text-[15px] font-semibold">{r.name || "Shopper"}</p>
                    <p className="mt-0.5 text-[12.5px] text-stone-500">
                      <span className="num">{r.id}</span> · {store?.area ?? r.store} · {timeAgo(r.createdAt)}
                    </p>
                  </div>
                  <Badge tone={st.tone}>{st.label}</Badge>
                </header>
                <ul className="divide-y divide-stone-200 px-5">
                  {r.lines.map((l) => (
                    <li key={l.slug} className="flex justify-between gap-3 py-2.5 text-[13.5px]">
                      <span className="min-w-0 truncate">
                        <span className="num mr-2 text-stone-500">{l.qty}×</span>
                        {l.name}
                      </span>
                      <span className="num shrink-0">{rupees(l.price * l.qty)}</span>
                    </li>
                  ))}
                </ul>
                <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 px-5 py-3">
                  <span className="display-wide num text-[18px] text-forest-900">{rupees(r.total)}</span>
                  <div className="flex items-center gap-2">
                    {phone && (
                      <a href={`https://wa.me/${phone.length === 10 ? "91" + phone : phone}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-stone-200 px-3 text-[13px] font-semibold text-forest-900 hover:border-forest-900">
                        <WhatsAppGlyph size={14} /> Message
                      </a>
                    )}
                    <Select value={r.status} disabled={!editable} onChange={(e) => setStatus(r.id, e.target.value as Reservation["status"])} className="h-8 w-auto text-[13px]">
                      {STATUS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </Select>
                  </div>
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
