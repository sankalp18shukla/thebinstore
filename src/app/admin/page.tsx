"use client";

import Link from "next/link";
import { ArrowRight, CircleAlert, History, PackageCheck, Percent, Plus, ShoppingBag, Sparkles, TriangleAlert } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminApp";
import { Avatar, Badge, Button, PageHead, Panel, Stat, Thumb, timeAgo } from "@/components/admin/ui";
import { discountOf } from "@/data/catalog";
import { img, rupees } from "@/lib/utils";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function Overview() {
  const { db, me, reservations, allowed } = useAdmin();
  const live = db.products.filter((p) => p.status === "live");
  const drafts = db.products.filter((p) => p.status === "draft");
  const total = (p: (typeof db.products)[number]) => Object.values(p.stock).reduce((a, b) => a + b, 0);
  const low = live.filter((p) => total(p) <= db.settings.lowStockAt);
  const avgOff = live.length ? Math.round(live.reduce((s, p) => s + discountOf(p), 0) / live.length) : 0;
  const newPickups = reservations.filter((r) => r.status === "new");
  const noImages = db.products.filter((p) => p.images.length === 0);
  const attention = [...noImages, ...drafts, ...low];

  return (
    <>
      <PageHead title={`${greeting()}, ${me.name.split(" ")[0]}`} description="Here's what's happening across your stores.">
        {allowed("ai.use") && (
          <Button href="/admin/ai" variant="outline">
            <Sparkles size={15} className="text-[#6d4fd6]" /> Add with AI
          </Button>
        )}
        {allowed("products.edit") && (
          <Button href="/admin/products/new">
            <Plus size={16} strokeWidth={2.2} /> New product
          </Button>
        )}
      </PageHead>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label="Live on the site" value={live.length} hint={`${drafts.length} drafts waiting`} icon={PackageCheck} tone="forest" href="/admin/products" />
        <Stat label="Pickups to confirm" value={newPickups.length} hint={`${reservations.length} reservations in total`} icon={ShoppingBag} tone="saffron" href="/admin/reservations" />
        <Stat label="Low stock" value={low.length} hint={`${db.settings.lowStockAt} or fewer units across stores`} icon={TriangleAlert} tone="brick" />
        <Stat label="Average discount" value={`${avgOff}%`} hint="Off MRP, live products" icon={Percent} tone="sky" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel
          title="Needs attention"
          hint="Low stock, drafts and listings without photos."
          icon={CircleAlert}
          tone="brick"
          action={attention.length > 0 && <Badge tone="brick">{attention.length}</Badge>}
          pad={false}
        >
          <ul className="divide-y divide-line">
            {attention.slice(0, 8).map((p, i) => (
              <li key={p.slug + i}>
                <Link href={`/admin/products/${p.slug}`} className="group flex items-center gap-3.5 px-5 py-3 transition hover:bg-stone-50">
                  <Thumb src={p.images[0] && img(p.images[0], 160)} size={42} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium text-ink">{p.name}</span>
                    <span className="num text-[12.5px] text-stone-500">
                      {rupees(p.price)} · {total(p)} in stock
                    </span>
                  </span>
                  {p.images.length === 0 ? (
                    <Badge tone="brick" dot>
                      No photos
                    </Badge>
                  ) : p.status === "draft" ? (
                    <Badge tone="saffron" dot>
                      Draft
                    </Badge>
                  ) : (
                    <Badge tone="brick" dot>
                      Low stock
                    </Badge>
                  )}
                  <ArrowRight size={15} className="shrink-0 text-stone-300 transition group-hover:translate-x-0.5 group-hover:text-stone-500" />
                </Link>
              </li>
            ))}
            {attention.length === 0 && (
              <li className="flex flex-col items-center px-5 py-10 text-center">
                <PackageCheck size={22} className="text-forest-600" />
                <p className="mt-2 text-[14px] font-medium text-ink">All clear</p>
                <p className="text-[13px] text-stone-500">Every product has photos and enough stock.</p>
              </li>
            )}
          </ul>
        </Panel>

        <div className="space-y-6">
          <Panel
            title="Latest pickups"
            icon={ShoppingBag}
            tone="saffron"
            action={
              <Link href="/admin/reservations" className="inline-flex items-center gap-1 text-[13px] font-medium text-stone-500 transition hover:text-ink">
                View all <ArrowRight size={14} />
              </Link>
            }
            pad={false}
          >
            <ul className="divide-y divide-line">
              {reservations.slice(0, 4).map((r) => (
                <li key={r.id} className="flex items-center gap-3 px-5 py-3 text-[13.5px]">
                  <Avatar name={r.name || "Walk in"} size={32} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-ink">{r.name || "Walk-in customer"}</span>
                    <span className="text-[12.5px] text-stone-500">
                      {r.lines.reduce((n, l) => n + l.qty, 0)} items · {timeAgo(r.createdAt)}
                    </span>
                  </span>
                  <span className="num font-semibold text-ink">{rupees(r.total)}</span>
                </li>
              ))}
              {reservations.length === 0 && (
                <li className="px-5 py-6 text-[13.5px] leading-relaxed text-stone-500">
                  No pickups yet. When a shopper taps &ldquo;Reserve on WhatsApp&rdquo; in their bag, it shows up here.
                </li>
              )}
            </ul>
          </Panel>

          <Panel title="Activity" icon={History} tone="sky" pad={false}>
            <ol className="max-h-[320px] overflow-y-auto px-5 py-4">
              {db.activity.slice(0, 12).map((a, i, arr) => (
                <li key={a.id} className="relative flex gap-3 pb-4 last:pb-0">
                  {i < arr.length - 1 && <span className="absolute left-[13px] top-8 bottom-1 w-px bg-line" aria-hidden />}
                  <Avatar name={a.who} size={27} />
                  <p className="min-w-0 flex-1 pt-0.5 text-[13.5px] leading-snug">
                    <span className="font-medium text-ink">{a.who}</span> <span className="text-stone-600">{a.text}</span>
                    <span className="mt-0.5 block text-[12px] text-stone-400">{timeAgo(a.at)}</span>
                  </p>
                </li>
              ))}
              {db.activity.length === 0 && <li className="text-[13.5px] text-stone-500">Nothing yet.</li>}
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
}
