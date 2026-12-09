"use client";

import Link from "next/link";
import { ArrowRight, Bot, Plus } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminApp";
import { Badge, Button, PageHead, Panel, Stat, Thumb, timeAgo } from "@/components/admin/ui";
import { discountOf } from "@/data/catalog";
import { img, rupees } from "@/lib/utils";

export default function Overview() {
  const { db, me, reservations, allowed } = useAdmin();
  const live = db.products.filter((p) => p.status === "live");
  const drafts = db.products.filter((p) => p.status === "draft");
  const total = (p: (typeof db.products)[number]) => Object.values(p.stock).reduce((a, b) => a + b, 0);
  const low = live.filter((p) => total(p) <= db.settings.lowStockAt);
  const avgOff = live.length ? Math.round(live.reduce((s, p) => s + discountOf(p), 0) / live.length) : 0;
  const newPickups = reservations.filter((r) => r.status === "new");
  const noImages = db.products.filter((p) => p.images.length === 0);

  return (
    <>
      <PageHead kicker={`Signed in as ${me.name}`} title="Overview">
        {allowed("ai.use") && (
          <Button href="/admin/ai" variant="accent">
            <Bot size={16} /> Add with AI
          </Button>
        )}
        {allowed("products.edit") && (
          <Button href="/admin/products/new">
            <Plus size={16} /> New product
          </Button>
        )}
      </PageHead>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat label="Live on the site" value={live.length} hint={`${drafts.length} drafts waiting`} tone="dark" />
        <Stat label="Pickups to confirm" value={newPickups.length} hint={`${reservations.length} reservations in total`} />
        <Stat label="Low stock" value={low.length} hint={`${db.settings.lowStockAt} or fewer units across stores`} />
        <Stat label="Average discount" value={`${avgOff}%`} hint="Off MRP, live products" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Needs attention" hint="Low stock, drafts and listings without photos." pad={false}>
          <ul className="divide-y divide-stone-200">
            {[...noImages, ...drafts, ...low].slice(0, 8).map((p, i) => (
              <li key={p.slug + i}>
                <Link href={`/admin/products/${p.slug}`} className="flex items-center gap-4 px-5 py-3 transition hover:bg-stone-100">
                  <Thumb src={p.images[0] && img(p.images[0], 160)} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium text-ink">{p.name}</span>
                    <span className="num text-[12.5px] text-stone-500">{rupees(p.price)} · {total(p)} in stock</span>
                  </span>
                  {p.images.length === 0 ? <Badge tone="brick">No photos</Badge> : p.status === "draft" ? <Badge tone="saffron">Draft</Badge> : <Badge tone="brick">Low stock</Badge>}
                </Link>
              </li>
            ))}
            {noImages.length + drafts.length + low.length === 0 && <li className="px-5 py-8 text-[14px] text-stone-500">All clear.</li>}
          </ul>
        </Panel>

        <div className="space-y-6">
          <Panel
            title="Latest pickups"
            action={
              <Link href="/admin/reservations" className="inline-flex items-center gap-1 text-[13px] font-semibold text-forest-900">
                All <ArrowRight size={14} />
              </Link>
            }
            pad={false}
          >
            <ul className="divide-y divide-stone-200">
              {reservations.slice(0, 4).map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 px-5 py-3 text-[13.5px]">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{r.name || "Walk-in customer"}</span>
                    <span className="text-[12.5px] text-stone-500">
                      {r.lines.reduce((n, l) => n + l.qty, 0)} items · {timeAgo(r.createdAt)}
                    </span>
                  </span>
                  <span className="num font-semibold text-forest-900">{rupees(r.total)}</span>
                </li>
              ))}
              {reservations.length === 0 && (
                <li className="px-5 py-6 text-[13.5px] text-stone-500">
                  No pickups yet. When a shopper taps &ldquo;Reserve on WhatsApp&rdquo; in their bag, it shows up here.
                </li>
              )}
            </ul>
          </Panel>

          <Panel title="Activity" pad={false}>
            <ul className="max-h-[300px] divide-y divide-stone-200 overflow-y-auto">
              {db.activity.slice(0, 12).map((a) => (
                <li key={a.id} className="px-5 py-3 text-[13.5px]">
                  <span className="font-medium">{a.who}</span> <span className="text-stone-600">{a.text}</span>
                  <span className="block text-[12px] text-stone-400">{timeAgo(a.at)}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
