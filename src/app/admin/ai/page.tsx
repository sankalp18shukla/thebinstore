"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Check, CircleAlert, ExternalLink, FileText, Globe, Images, LoaderCircle, Lock, PackageSearch, PlugZap, RotateCcw, ScanSearch, SearchCheck, Sparkles, Star, TriangleAlert } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminApp";
import { Badge, Button, Empty, Field, Input, PageHead, Panel, Select, Textarea, inputShell } from "@/components/admin/ui";
import { slugify } from "@/components/admin/ProductEditor";
import type { CatalogDraft, CatalogRequest, CatalogSource } from "@/lib/admin/ai";
import { checkLead, type LeadCheck } from "@/lib/admin/images";
import type { AdminProduct, ProductStatus } from "@/lib/admin/types";
import type { CategoryId } from "@/data/catalog";
import { cx, img, rupees } from "@/lib/utils";

const STEPS = [
  "Searching Amazon, Flipkart and the web",
  "Matching the exact model",
  "Collecting product photos",
  "Picking a clean white-background lead",
  "Writing highlights and description",
];

const SOURCES: { id: CatalogSource; label: string }[] = [
  { id: "amazon", label: "Amazon" },
  { id: "flipkart", label: "Flipkart" },
  { id: "brand", label: "Brand site" },
  { id: "web", label: "Rest of the web" },
];

type Phase = "idle" | "working" | "review" | "error" | "unconfigured";

export default function AiAssistant() {
  const router = useRouter();
  const { db, update, allowed, toast, me } = useAdmin();
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState(0);
  const [mrp, setMrp] = useState(0);
  const [stock, setStock] = useState<Record<string, number>>(() => Object.fromEntries(db.stores.map((s) => [s.id, 1])));
  const [notes, setNotes] = useState("");
  const [sources, setSources] = useState<CatalogSource[]>(["amazon", "flipkart", "brand", "web"]);

  const [draft, setDraft] = useState<CatalogDraft | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [checks, setChecks] = useState<Record<string, LeadCheck>>({});

  useEffect(() => {
    fetch("/api/ai/catalog")
      .then((r) => r.json())
      .then((d) => setConfigured(!!d.configured))
      .catch(() => setConfigured(false));
  }, []);

  useEffect(() => {
    if (phase !== "working") return;
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 1400);
    return () => clearInterval(t);
  }, [phase]);

  // check each candidate photo for a white background
  useEffect(() => {
    if (!draft) return;
    draft.images.forEach((im) => {
      if (checks[im.url]) return;
      checkLead(im.url).then((c) => setChecks((x) => ({ ...x, [im.url]: c })));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  if (!allowed("ai.use")) {
    return (
      <>
        <PageHead title="AI catalogue assistant" />
        <Empty title="You don't have access to this" icon={Lock}>
          Your role can&apos;t create products. Ask an owner or admin for Editor access.
        </Empty>
      </>
    );
  }

  const run = async (demo = false) => {
    if (!query.trim() || !price) {
      setError("Tell the assistant what the product is and the price you'll sell it for.");
      return;
    }
    setError("");
    setPhase("working");
    setStep(0);
    const body: CatalogRequest = {
      query: query.trim(),
      brand: brand.trim() || undefined,
      category: category || undefined,
      price,
      mrp: mrp || undefined,
      stock,
      notes: notes.trim() || undefined,
      sources,
      categories: db.categories.map((c) => ({ id: String(c.id), label: c.label })),
    };
    try {
      const r = await fetch(`/api/ai/catalog${demo ? "?demo=1" : ""}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await r.json();
      if (r.status === 501) {
        setPhase("unconfigured");
        return;
      }
      if (!r.ok) throw new Error(data?.message ?? "The assistant couldn't finish.");
      const d = data as CatalogDraft;
      setDraft(d);
      setPicked(d.images.map((i) => i.url));
      setPhase("review");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setPhase("error");
    }
  };

  const create = (status: ProductStatus) => {
    if (!draft) return;
    const images = picked;
    let slug = slugify(draft.name);
    let n = 2;
    while (db.products.some((p) => p.slug === slug)) slug = `${slugify(draft.name)}-${n++}`;
    const product: AdminProduct = {
      slug,
      name: draft.name,
      brand: draft.brand,
      category: (draft.category || db.categories[0].id) as CategoryId,
      mrp: draft.mrp || mrp || price,
      online: draft.online || 0,
      price,
      highlights: draft.highlights,
      description: draft.description,
      tags: draft.tags,
      images,
      bg: checks[images[0]]?.edge ?? 255,
      status,
      stock,
      updatedAt: new Date().toISOString(),
      updatedBy: me.name,
      source: "ai",
      notes: draft.sources.length ? `Sources:\n${draft.sources.map((s) => `${s.title} ${s.url}`).join("\n")}` : undefined,
    };
    update((d) => ({ ...d, products: [product, ...d.products] }), `Added “${product.name}” with the AI assistant${status === "live" ? " and published it" : ""}`);
    toast(status === "live" ? "Published" : "Saved as draft");
    router.push(`/admin/products/${slug}`);
  };

  const reset = () => {
    setPhase("idle");
    setDraft(null);
    setChecks({});
  };

  const lead = picked[0];
  const leadCheck = lead ? checks[lead] : undefined;

  return (
    <>
      <PageHead title="AI catalogue assistant" description="New stock in? Type the model and let the assistant do the rest.">
        <Badge tone={configured ? "forest" : configured === false ? "saffron" : "stone"} dot className="px-2.5 py-1 text-[12.5px]">
          {configured ? "AI connected" : configured === false ? "AI not connected yet" : "Checking…"}
        </Badge>
      </PageHead>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[400px_minmax(0,1fr)]">
        {/* Brief */}
        <Panel title="What came in?" icon={PackageSearch} tone="violet" hint="Model name is enough. The more exact, the better the match.">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(false);
            }}
            className="space-y-4"
          >
            <Field label="Product & model">
              <Textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                rows={2}
                className="min-h-[72px]"
                placeholder="e.g. Sparx SM-806 men's running shoes, black/neon"
                disabled={phase === "working"}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Brand (optional)">
                <Input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Sparx" disabled={phase === "working"} />
              </Field>
              <Field label="Category">
                <Select value={category} onChange={(e) => setCategory(e.target.value)} disabled={phase === "working"}>
                  <option value="">Let AI choose</option>
                  {db.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.short}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Your price">
                <MoneyInput value={price} onChange={setPrice} disabled={phase === "working"} />
              </Field>
              <Field label="MRP (if known)">
                <MoneyInput value={mrp} onChange={setMrp} disabled={phase === "working"} />
              </Field>
              {db.stores.map((s) => (
                <Field key={s.id} label={`Units · ${s.area}`}>
                  <Input type="number" min={0} value={stock[s.id] ?? 0} onChange={(e) => setStock({ ...stock, [s.id]: Math.max(0, Number(e.target.value) || 0) })} className="num" disabled={phase === "working"} />
                </Field>
              ))}
            </div>
            <Field label="Look in">
              <div className="flex flex-wrap gap-1.5">
                {SOURCES.map((s) => {
                  const on = sources.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSources(on ? sources.filter((x) => x !== s.id) : [...sources, s.id])}
                      className={cx(
                        "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition",
                        on ? "border-forest-600/30 bg-[#ecf4ee] text-forest-800" : "border-line-strong bg-white text-stone-500 hover:text-ink"
                      )}
                    >
                      {on ? <Check size={13} strokeWidth={2.4} /> : <Globe size={13} className="text-stone-400" />} {s.label}
                    </button>
                  );
                })}
              </div>
            </Field>
            <Field label="Anything else? (optional)">
              <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Colour, size, variant, box condition…" disabled={phase === "working"} />
            </Field>
            {error && <p className="flex items-start gap-2 rounded-[10px] border border-brick/15 bg-[#fdf0ec] px-3 py-2.5 text-[13px] text-brick"><CircleAlert size={15} className="mt-px shrink-0" />{error}</p>}
            <Button type="submit" size="lg" className="w-full" disabled={phase === "working"}>
              {phase === "working" ? <LoaderCircle size={16} className="animate-spin" /> : <Sparkles size={16} className="text-saffron" />} Find it &amp; build the listing
            </Button>
          </form>
        </Panel>

        {/* Output */}
        <div className="min-w-0">
          {phase === "idle" && (
            <div className="relative overflow-hidden rounded-[16px] bg-gradient-to-br from-forest-800 via-forest-900 to-forest-950 p-7 text-white shadow-raised sm:p-9">
              <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-saffron/15 blur-3xl" aria-hidden />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.06)_1px,transparent_1px)] [background-size:18px_18px]" aria-hidden />
              <div className="relative">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[12px] font-medium text-white/80 ring-1 ring-inset ring-white/15">
                  <Sparkles size={13} className="text-saffron" /> How it works
                </span>
                <p className="mt-5 text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[38px]">
                  Type the model.
                  <br />
                  <span className="text-saffron">Get the listing.</span>
                </p>
                <ol className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    { icon: ScanSearch, t: "Finds the exact product on Amazon, Flipkart, the brand's site and the web" },
                    { icon: Images, t: "Pulls its photos and puts a clean white-background shot first" },
                    { icon: FileText, t: "Writes the name, highlights, description and search words" },
                    { icon: SearchCheck, t: "You review everything, then save it as a draft or publish" },
                  ].map(({ icon: Icon, t }) => (
                    <li key={t} className="flex gap-3 rounded-[12px] bg-white/[0.06] p-3.5 text-[13.5px] leading-snug text-white/80 ring-1 ring-inset ring-white/10">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-saffron/15 text-saffron">
                        <Icon size={16} strokeWidth={1.9} />
                      </span>
                      {t}
                    </li>
                  ))}
                </ol>
              </div>
              {configured === false && (
                <p className="relative mt-7 border-t border-white/10 pt-5 text-[13px] text-white/60">
                  Your AI service isn&apos;t connected yet. You can still{" "}
                  <button onClick={() => run(true)} className="font-semibold text-white underline decoration-white/40 underline-offset-2 hover:decoration-white">
                    try a demo run
                  </button>{" "}
                  to see the review screen.
                </p>
              )}
            </div>
          )}

          {phase === "working" && (
            <Panel title="Working on it" icon={Sparkles} tone="violet" hint={`“${query.trim()}”`}>
              <ol className="space-y-3">
                {STEPS.map((s, i) => (
                  <li key={s} className={cx("flex items-center gap-3 text-[14px] transition", i > step ? "text-stone-400" : "text-ink")}>
                    <span className={cx("grid h-6 w-6 place-items-center rounded-full ring-1 ring-inset", i < step ? "bg-forest-700 text-white ring-forest-700" : i === step ? "bg-[#efebfb] ring-[#5b3fb8]/20" : "bg-stone-50 ring-line")}>
                      {i < step ? <Check size={13} strokeWidth={2.6} /> : i === step ? <LoaderCircle size={13} className="animate-spin text-[#5b3fb8]" /> : null}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>
            </Panel>
          )}

          {phase === "unconfigured" && (
            <Panel title="Connect your AI service" icon={PlugZap} tone="saffron">
              <p className="text-[14px] leading-relaxed text-stone-600">
                The assistant forwards each request to your own AI service, which does the searching and photo work. Add these to <code>.env.local</code> (or your host&apos;s environment settings) and restart:
              </p>
              <pre className="mt-4 overflow-x-auto rounded-[10px] bg-ink p-4 font-mono text-[12.5px] leading-relaxed text-white/85">
{`CATALOG_AI_URL=https://your-ai-service.example.com/catalog
CATALOG_AI_KEY=your-secret-key`}
              </pre>
              <p className="mt-4 text-[13px] text-stone-500">
                Request and response shapes are in <code>src/lib/admin/ai.ts</code>. The README has a full example.
              </p>
              <div className="mt-5 flex gap-2">
                <Button onClick={() => run(true)}>
                  <Sparkles size={15} className="text-saffron" /> Try a demo run
                </Button>
                <Button variant="ghost" onClick={reset}>
                  Back
                </Button>
              </div>
            </Panel>
          )}

          {phase === "error" && (
            <Panel title="The assistant couldn't finish" icon={CircleAlert} tone="brick">
              <p className="text-[14px] text-stone-600">{error}</p>
              <Button variant="outline" className="mt-4" onClick={() => run(false)}>
                <RotateCcw size={15} /> Try again
              </Button>
            </Panel>
          )}

          {phase === "review" && draft && (
            <div className="space-y-5">
              {(draft.warnings?.length || draft.demo) && (
                <div className="flex gap-3 rounded-[12px] border border-saffron/30 bg-[#fdf8ea] p-4 text-[13px] leading-relaxed text-stone-700">
                  <TriangleAlert size={17} className="mt-0.5 shrink-0 text-[#b97c00]" />
                  <div>{draft.warnings?.map((w) => <p key={w}>{w}</p>)}</div>
                </div>
              )}

              <Panel
                title="Photos"
                icon={Images}
                tone="forest"
                hint="Untick anything that isn't right. Star the cleanest white-background shot to make it the lead."
                action={draft.confidence != null && <Badge dot tone={draft.confidence > 0.7 ? "forest" : "saffron"}>{Math.round(draft.confidence * 100)}% match</Badge>}
              >
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
                  {draft.images.map((im) => {
                    const on = picked.includes(im.url);
                    const isLead = picked[0] === im.url;
                    const c = checks[im.url];
                    return (
                      <figure key={im.url} className={cx("group relative overflow-hidden rounded-[12px] border bg-white transition", isLead ? "border-forest-700/50 ring-4 ring-forest-600/15" : on ? "border-line hover:shadow-raised" : "border-line opacity-40")}>
                        <button type="button" onClick={() => setPicked(on ? picked.filter((x) => x !== im.url) : [...picked, im.url])} className="block aspect-square w-full" aria-pressed={on}>
                          <img src={img(im.url, 240)} alt="" className="h-full w-full object-contain p-[8%]" />
                        </button>
                        <span className={cx("pointer-events-none absolute left-2 top-2 grid h-5 w-5 place-items-center rounded-[6px] border shadow-card", on ? "border-forest-700 bg-forest-700 text-white" : "border-line-strong bg-white")}>{on && <Check size={12} strokeWidth={2.6} />}</span>
                        {on && !isLead && (
                          <button type="button" onClick={() => setPicked([im.url, ...picked.filter((x) => x !== im.url)])} className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-[8px] bg-white text-[#b97c00] opacity-0 shadow-card ring-1 ring-line transition hover:bg-[#fdf8ea] group-hover:opacity-100" title="Make lead" aria-label="Make lead">
                            <Star size={13} />
                          </button>
                        )}
                        <figcaption className="flex items-center justify-between gap-1 border-t border-line bg-stone-50/70 px-2 py-1 text-[11px] text-stone-500">
                          <span className={cx("truncate", isLead && "font-medium text-forest-700")}>{isLead ? "★ Lead" : im.source ?? "web"}</span>
                          {(c?.white ?? im.whiteBackground) ? <span className="text-forest-700">white bg</span> : c ? <span className="text-brick">not white</span> : null}
                        </figcaption>
                      </figure>
                    );
                  })}
                </div>
                {lead && leadCheck && leadCheck.white === false && (
                  <p className="mt-3 text-[12.5px] text-brick">The lead photo&apos;s background isn&apos;t pure white, so the hover pop won&apos;t look right. Pick another or upload a clean PNG later.</p>
                )}
              </Panel>

              <Panel title="Listing" icon={FileText} tone="sky" hint="Edit anything the assistant got wrong.">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Name" className="sm:col-span-2">
                    <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                  </Field>
                  <Field label="Brand">
                    <Input value={draft.brand} onChange={(e) => setDraft({ ...draft, brand: e.target.value })} />
                  </Field>
                  <Field label="Category">
                    <Select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
                      {db.categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="MRP found">
                    <MoneyInput value={draft.mrp} onChange={(v) => setDraft({ ...draft, mrp: v })} />
                  </Field>
                  <Field label="Typical online price found">
                    <MoneyInput value={draft.online} onChange={(v) => setDraft({ ...draft, online: v })} />
                  </Field>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge tone="dark" className="num">You sell at {rupees(price)}</Badge>
                  {draft.mrp > price && <Badge tone="forest" className="num">−{Math.round((1 - price / draft.mrp) * 100)}% off MRP</Badge>}
                  {draft.online > price && <Badge tone="forest" className="num">{rupees(draft.online - price)} under online</Badge>}
                </div>
                <Field label="Highlights" className="mt-5">
                  <div className="space-y-2">
                    {draft.highlights.map((h, i) => (
                      <Input key={i} value={h} onChange={(e) => setDraft({ ...draft, highlights: draft.highlights.map((x, k) => (k === i ? e.target.value : x)) })} />
                    ))}
                  </div>
                </Field>
                <Field label="Description" className="mt-4">
                  <Textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={3} />
                </Field>
                {draft.sources.length > 0 && (
                  <div className="mt-5">
                    <p className="text-[13px] font-medium text-stone-700">Sources the AI used</p>
                    <ul className="mt-1.5 space-y-1">
                      {draft.sources.map((s) => (
                        <li key={s.url}>
                          <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[13px] text-forest-700 hover:text-forest-800 hover:underline">
                            {s.title} <ExternalLink size={12} />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Panel>

              <div className="flex flex-wrap items-center gap-2">
                <Button onClick={() => create("draft")} disabled={!picked.length || !draft.name.trim()}>
                  Save as draft <ArrowRight size={15} />
                </Button>
                <Button variant="outline" onClick={() => create("live")} disabled={!picked.length || !draft.name.trim()}>
                  <Globe size={15} /> Publish now
                </Button>
                <Button variant="ghost" onClick={reset}>
                  <RotateCcw size={15} /> Start over
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function MoneyInput({ value, onChange, disabled }: { value: number; onChange: (n: number) => void; disabled?: boolean }) {
  return (
    <div className={cx(inputShell, "flex h-10 items-center pl-3 sm:h-9")}>
      <span className="text-[14px] text-stone-400">₹</span>
      <input
        inputMode="numeric"
        value={value ? value.toLocaleString("en-IN") : ""}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value.replace(/[^\d]/g, "")) || 0)}
        className="num h-full w-full min-w-0 bg-transparent px-2 text-[16px] outline-none sm:text-[14px]"
        placeholder="0"
      />
    </div>
  );
}
