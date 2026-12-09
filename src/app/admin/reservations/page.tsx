"use client";

import { useState } from "react";
import { Clock, Info, MapPin, ShoppingBag } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminApp";
import { Avatar, Badge, Empty, PageHead, Segmented, Select, card, timeAgo, type Tone } from "@/components/admin/ui";
import { WhatsAppGlyph } from "@/components/Glyphs";
import type { Reservation } from "@/components/Cart";
import { cx, rupees } from "@/lib/utils";

const STATUS: { id: Reservation["status"]; label: string; tone: Tone }[] = [
  { id: "new", label: "New", tone: "saffron" },
  { id: "contacted", label: "Contacted", tone: "sky" },
  { id: "ready", label: "Set aside", tone: "forest" },
  { id: "picked-up", label: "Picked up", tone: "stone" },
  { id: "cancelled", label: "Cancelled", tone: "brick" },
];

const isOpen = (r: Reservation) => !["picked-up", "cancelled"].includes(r.status);

export default function Reservations() {
  const { reservations, setReservations, db, allowed, update } = useAdmin();
  const [filter, setFilter] = useState<string>("open");
  const editable = allowed("reservations.edit");
  const rows = reservations.filter((r) => (filter === "open" ? isOpen(r) : filter === "all" ? true : r.status === filter));

  const setStatus = (id: string, status: Reservation["status"]) => {
    setReservations(reservations.map((r) => (r.id === id ? { ...r, status } : r)));
    update((d) => d, `Marked pickup ${id} as ${STATUS.find((s) => s.id === status)?.label.toLowerCase()}`);
  };

  const tabs = [
    { value: "open", label: "Open", count: reservations.filter(isOpen).length },
    ...STATUS.map((s) => ({ value: s.id as string, label: s.label, count: reservations.filter((r) => r.status === s.id).length })),
    { value: "all", label: "All", count: reservations.length },
  ];

  return (
    <>
      <PageHead title="Pickups" description="Bags reserved from the shop for in-store pickup." />

      <div className="mb-5 flex items-start gap-3 rounded-[12px] border border-line bg-white/60 px-4 py-3 text-[13px] leading-relaxed text-stone-600">
        <Info size={16} className="mt-0.5 shrink-0 text-stone-400" />
        <p>
          When a shopper taps &ldquo;Reserve on WhatsApp&rdquo;, the full bag goes to the store&apos;s WhatsApp and lands here. No money changes hands online. In demo mode
          this list only shows bags reserved from this browser.
        </p>
      </div>

      <Segmented value={filter} onChange={setFilter} options={tabs} className="mb-5" />

      {rows.length === 0 ? (
        <Empty title="Nothing here" icon={ShoppingBag}>
          No pickups in this view.
        </Empty>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {rows.map((r) => {
            const st = STATUS.find((s) => s.id === r.status)!;
            const store = db.stores.find((s) => s.id === r.store);
            const phone = r.phone.replace(/[^\d]/g, "");
            const items = r.lines.reduce((n, l) => n + l.qty, 0);
            return (
              <article key={r.id} className={cx(card, "flex flex-col overflow-hidden", r.status === "new" && "ring-2 ring-saffron/40")}>
                <header className="flex items-start gap-3 px-5 pb-3 pt-4">
                  <Avatar name={r.name || "Shopper"} size={38} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[15px] font-semibold text-ink">{r.name || "Shopper"}</p>
                      <Badge tone={st.tone} dot>
                        {st.label}
                      </Badge>
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12.5px] text-stone-500">
                      <span className="num font-medium text-stone-600">#{r.id}</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={12.5} strokeWidth={2} /> {store?.area ?? r.store}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock size={12.5} strokeWidth={2} /> {timeAgo(r.createdAt)}
                      </span>
                    </p>
                  </div>
                </header>
                <ul className="mx-5 flex-1 divide-y divide-line rounded-[10px] border border-line bg-stone-50/60 px-3">
                  {r.lines.map((l) => (
                    <li key={l.slug} className="flex justify-between gap-3 py-2 text-[13.5px]">
                      <span className="min-w-0 truncate text-ink">
                        <span className="num mr-2 inline-block min-w-6 rounded-[5px] bg-white px-1 text-center text-[12px] font-medium text-stone-600 ring-1 ring-line">{l.qty}×</span>
                        {l.name}
                      </span>
                      <span className="num shrink-0 text-stone-600">{rupees(l.price * l.qty)}</span>
                    </li>
                  ))}
                </ul>
                <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-stone-50/50 px-5 py-3">
                  <div className="leading-tight">
                    <p className="text-[12px] text-stone-500">
                      {items} item{items === 1 ? "" : "s"}
                    </p>
                    <p className="num text-[17px] font-semibold tracking-[-0.01em] text-ink">{rupees(r.total)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {phone && (
                      <a
                        href={`https://wa.me/${phone.length === 10 ? "91" + phone : phone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1.5 rounded-[9px] border border-line-strong bg-white px-2.5 text-[13px] font-medium text-ink shadow-[0_1px_2px_rgb(16_26_21/0.05)] transition hover:border-[#25d366]/50 hover:bg-[#25d366]/[0.06]"
                      >
                        <span className="text-[#1faa53]">
                          <WhatsAppGlyph size={14} />
                        </span>
                        Message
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
