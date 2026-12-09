"use client";

import { useEffect, useState } from "react";
import { Database, Download, IndianRupee, Link2, MessageCircle, RotateCcw, Sparkles } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminApp";
import { Badge, Button, Field, Input, PageHead, Panel, SaveButton, IconInput } from "@/components/admin/ui";
import { repo } from "@/lib/admin/repo";
import type { Settings } from "@/lib/admin/types";

export default function SettingsPage() {
  const { db, update, allowed, toast, replaceDb, me } = useAdmin();
  const [s, setS] = useState<Settings>(db.settings);
  const [ai, setAi] = useState<boolean | null>(null);
  const ro = !allowed("settings.edit");
  const dirty = JSON.stringify(s) !== JSON.stringify(db.settings);

  useEffect(() => {
    fetch("/api/ai/catalog").then((r) => r.json()).then((d) => setAi(!!d.configured)).catch(() => setAi(false));
  }, []);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `binstore-catalogue-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  return (
    <>
      <PageHead title="Settings" description="Contact details, pricing defaults and your data.">
        {!ro && <SaveButton dirty={dirty} onClick={() => { update((d) => ({ ...d, settings: s }), "Updated settings"); toast("Settings saved"); }} />}
      </PageHead>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Contact" icon={MessageCircle} tone="forest" hint="Where shoppers reach you.">
          <div className="space-y-4">
            <Field label="WhatsApp number" hint="Country code + number, digits only. Bags and “check stock” messages go here.">
              <Input value={s.whatsapp} disabled={ro} onChange={(e) => setS({ ...s, whatsapp: e.target.value.replace(/[^\d]/g, "") })} className="num" />
            </Field>
            <Field label="Instagram page">
              <IconInput icon={Link2} value={s.instagram} disabled={ro} onChange={(e) => setS({ ...s, instagram: e.target.value })} placeholder="https://www.instagram.com/…" />
            </Field>
          </div>
        </Panel>

        <Panel title="Pricing & stock defaults" icon={IndianRupee} tone="sky" hint="Used across the product editor.">
          <div className="space-y-4">
            <Field label="Suggested store price, as % of online price" hint="Used by the “Use ₹…” helper in the product editor.">
              <Input type="number" min={10} max={100} value={Math.round(s.storeShareOfOnline * 100)} disabled={ro} onChange={(e) => setS({ ...s, storeShareOfOnline: Math.min(1, Math.max(0.1, Number(e.target.value) / 100)) })} className="num" />
            </Field>
            <Field label="Low-stock alert at (units, all stores)">
              <Input type="number" min={0} value={s.lowStockAt} disabled={ro} onChange={(e) => setS({ ...s, lowStockAt: Math.max(0, Number(e.target.value) || 0) })} className="num" />
            </Field>
          </div>
        </Panel>

        <Panel title="AI catalogue assistant" icon={Sparkles} tone="violet" action={ai == null ? <Badge>Checking…</Badge> : ai ? <Badge tone="forest" dot>Connected</Badge> : <Badge tone="saffron" dot>Not connected</Badge>}>
          <p className="text-[13.5px] leading-relaxed text-stone-600">
            The assistant calls your AI service through <code>/api/ai/catalog</code>. Set <code>CATALOG_AI_URL</code> and <code>CATALOG_AI_KEY</code> on the server. Keys are never sent to the browser.
          </p>
        </Panel>

        <Panel title="Data" icon={Database} tone="stone">
          <p className="text-[13.5px] leading-relaxed text-stone-600">Download everything as JSON (handy for importing into your backend), or reset this browser&apos;s demo data to the original catalogue.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="outline" onClick={exportJson}>
              <Download size={15} /> Export JSON
            </Button>
            {me.role === "owner" && (
              <Button
                variant="danger"
                onClick={async () => {
                  if (!window.confirm("Reset all demo data in this browser? Your edits here will be lost.")) return;
                  replaceDb(await repo.reset());
                  toast("Demo data reset");
                }}
              >
                <RotateCcw size={15} /> Reset demo data
              </Button>
            )}
          </div>
        </Panel>
      </div>
    </>
  );
}
