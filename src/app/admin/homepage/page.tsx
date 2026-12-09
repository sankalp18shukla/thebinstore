"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, GalleryHorizontalEnd, GripVertical, LayoutTemplate, Megaphone, Plus, Trash2, X } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminApp";
import { Button, Field, IconButton, Input, PageHead, Panel, SaveButton, Select, Thumb } from "@/components/admin/ui";
import type { Settings } from "@/lib/admin/types";
import { img, rupees } from "@/lib/utils";

export default function Homepage() {
  const { db, update, allowed, toast } = useAdmin();
  const [s, setS] = useState<Settings>(db.settings);
  const ro = !allowed("homepage.edit");
  const dirty = JSON.stringify(s) !== JSON.stringify(db.settings);
  const live = db.products.filter((p) => p.status === "live");
  const [pick, setPick] = useState("");

  const move = (i: number, d: number) => {
    const a = [...s.heroFeatured];
    const j = i + d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    setS({ ...s, heroFeatured: a });
  };

  return (
    <>
      <PageHead title="Homepage" description="What shoppers see first when they open the shop.">
        {!ro && (
          <SaveButton
            dirty={dirty}
            onClick={() => {
              update((d) => ({ ...d, settings: s }), "Updated the homepage");
              toast("Homepage saved");
            }}
          />
        )}
      </PageHead>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel title="Hero carousel" icon={GalleryHorizontalEnd} tone="forest" hint="Up to 5 products rotate in the big card at the top. Their lead photos must be clean PNGs on white." action={<span className="num text-[12.5px] font-medium text-stone-500">{s.heroFeatured.length}/5</span>}>
          <ol className="space-y-2">
            {s.heroFeatured.map((slug, i) => {
              const p = db.products.find((x) => x.slug === slug);
              return (
                <li key={slug} className="flex items-center gap-3 rounded-[11px] border border-line bg-white p-2 pr-2 shadow-card">
                  <span className="flex items-center gap-0.5 pl-1 text-stone-300">
                    <GripVertical size={14} />
                    <span className="num w-4 text-center text-[12px] font-medium text-stone-400">{i + 1}</span>
                  </span>
                  <Thumb src={p?.images[0] && img(p.images[0], 160)} size={48} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium">{p?.name ?? slug}</span>
                    <span className="num text-[12.5px] text-stone-500">{p ? rupees(p.price) : "Missing product"}</span>
                  </span>
                  {!ro && (
                    <span className="flex items-center gap-0.5">
                      <IconButton onClick={() => move(i, -1)} disabled={i === 0} label="Move up"><ChevronUp size={16} strokeWidth={2} /></IconButton>
                      <IconButton onClick={() => move(i, 1)} disabled={i === s.heroFeatured.length - 1} label="Move down"><ChevronDown size={16} strokeWidth={2} /></IconButton>
                      <span className="mx-1 h-5 w-px bg-line" aria-hidden />
                      <IconButton tone="danger" onClick={() => setS({ ...s, heroFeatured: s.heroFeatured.filter((x) => x !== slug) })} label="Remove from carousel"><Trash2 size={15} strokeWidth={1.9} /></IconButton>
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          {!ro && s.heroFeatured.length < 5 && (
            <div className="mt-3 flex gap-2">
              <Select value={pick} onChange={(e) => setPick(e.target.value)}>
                <option value="">Choose a live product…</option>
                {live.filter((p) => !s.heroFeatured.includes(p.slug)).map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name}
                  </option>
                ))}
              </Select>
              <Button variant="outline" disabled={!pick} onClick={() => { setS({ ...s, heroFeatured: [...s.heroFeatured, pick] }); setPick(""); }}>
                <Plus size={15} /> Add
              </Button>
            </div>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel title="Announcement strip" icon={Megaphone} tone="saffron" hint="The scrolling line at the very top of the shop.">
            <ul className="space-y-2">
              {s.announcements.map((a, i) => (
                <li key={i} className="flex gap-2">
                  <Input value={a} disabled={ro} onChange={(e) => setS({ ...s, announcements: s.announcements.map((x, k) => (k === i ? e.target.value : x)) })} />
                  {!ro && <span className="self-center"><IconButton tone="danger" onClick={() => setS({ ...s, announcements: s.announcements.filter((_, k) => k !== i) })} label="Remove line"><X size={15} strokeWidth={2} /></IconButton></span>}
                </li>
              ))}
            </ul>
            {!ro && (
              <Button variant="ghost" size="sm" className="-ml-2.5 mt-2 text-forest-700 hover:text-forest-800" onClick={() => setS({ ...s, announcements: [...s.announcements, ""] })}>
                <Plus size={15} /> Add line
              </Button>
            )}
          </Panel>

          <Panel title="Offer tiles" icon={LayoutTemplate} tone="sky" hint="The four tiles under the hero. Link can be any shop filter, e.g. /?cat=baby#catalog">
            <div className="space-y-3">
              {s.offers.map((o, i) => (
                <div key={o.id} className="grid grid-cols-1 gap-3 rounded-[11px] border border-line bg-stone-50/50 p-3.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
                  <Field label={`Tile ${i + 1} · small label`}>
                    <Input value={o.kicker} disabled={ro} onChange={(e) => setS({ ...s, offers: s.offers.map((x) => (x.id === o.id ? { ...x, kicker: e.target.value } : x)) })} />
                  </Field>
                  <Field label="Headline">
                    <Input value={o.title} disabled={ro} onChange={(e) => setS({ ...s, offers: s.offers.map((x) => (x.id === o.id ? { ...x, title: e.target.value } : x)) })} />
                  </Field>
                  <Field label="Link" className="sm:col-span-2">
                    <Input value={o.link} disabled={ro} onChange={(e) => setS({ ...s, offers: s.offers.map((x) => (x.id === o.id ? { ...x, link: e.target.value } : x)) })} className="font-mono text-[12.5px]" />
                  </Field>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
