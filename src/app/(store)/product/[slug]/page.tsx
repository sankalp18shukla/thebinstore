import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Phone } from "lucide-react";
import { PRODUCTS, STORES, WHATSAPP_NUMBER, categoryById, discountOf, mapsUrl, productBySlug } from "@/data/catalog";
import { cx, rupees } from "@/lib/utils";
import ProductCard, { ProductGrid } from "@/components/ProductCard";
import ProductGallery from "@/components/ProductGallery";
import { VisitStoreButton } from "@/components/StoreLocator";
import { AddToCartButton } from "@/components/Cart";
import ShareDeal from "@/components/ShareDeal";
import { WhatsAppGlyph } from "@/components/Glyphs";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = productBySlug(slug);
  if (!p) return {};
  return {
    title: `${p.name}, ${rupees(p.price)} | The Bin Store Jaipur`,
    description: `${p.name} at ${discountOf(p)}% off MRP at The Bin Store, Jaipur. ${p.description}`,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const p = productBySlug(slug);
  if (!p) notFound();

  const cat = categoryById(p.category)!;
  const off = discountOf(p);
  const vsOnline = p.online - p.price;
  const similar = PRODUCTS.filter((x) => x.category === p.category && x.slug !== p.slug);
  const more = PRODUCTS.filter((x) => x.category !== p.category && x.deal);
  const related = [...similar, ...more].slice(0, 5);
  const wa = encodeURIComponent(`Hi The Bin Store! Is the "${p.name}" (${rupees(p.price)}) in stock? Which store has it?`);

  return (
    <div className="site-frame px-4 pt-5 sm:px-8 sm:pt-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] text-stone-500">
        <Link href="/" className="inline-flex items-center gap-1.5 font-medium text-forest-900 hover:underline">
          <ArrowLeft size={15} /> Back to catalogue
        </Link>
        <span className="text-stone-400">/</span>
        <Link href={`/?cat=${cat.id}#catalog`} className="hover:text-ink">
          {cat.label}
        </Link>
      </nav>

      <div className="mt-5 grid grid-cols-1 gap-8 sm:mt-6 sm:gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12 xl:gap-16">
        <div className="lg:sticky lg:top-[calc(var(--header-offset,72px)+24px)] lg:self-start lg:transition-[top] lg:duration-300">
          <ProductGallery images={p.images} bg={p.bg} alt={p.name} />
        </div>

        <div className="min-w-0 pb-4">
          <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-500">{p.brand}</p>
          <h1 className="mt-2 text-[26px] font-semibold leading-[1.12] tracking-[-0.015em] text-ink [overflow-wrap:anywhere] min-[400px]:text-[30px] sm:text-[38px]">{p.name}</h1>

          {(p.deal || p.limited) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {p.deal && (
                <span className="inline-flex items-center gap-2 rounded-full bg-saffron-soft px-3.5 py-1.5 text-[13px] font-medium text-forest-900">
                  <span className="h-1.5 w-1.5 rounded-full bg-saffron" />
                  {p.deal}
                </span>
              )}
              {p.limited && (
                <span className="inline-flex items-center rounded-full border border-brick/30 px-3.5 py-1.5 text-[13px] font-medium text-brick">
                  Only a few left
                </span>
              )}
            </div>
          )}

          {/* Price */}
          <div className="mt-7 border-y border-stone-200 py-6 sm:mt-8 sm:py-7">
            <p className="text-[13px] text-stone-500">In-store price</p>
            <div className="mt-1 flex flex-wrap items-end gap-x-4 gap-y-2">
              <span className="display num text-[56px] leading-[0.85] text-forest-900 min-[400px]:text-[64px] sm:text-[72px]">{rupees(p.price)}</span>
              <span className="mb-1 flex items-center gap-2">
                <span className="num text-[16px] text-stone-500 line-through">MRP {rupees(p.mrp)}</span>
                <span className="num rounded-[5px] bg-forest-900 px-2 py-1 text-[13px] font-semibold text-bone">−{off}%</span>
              </span>
            </div>
            <dl className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-[10px] border border-stone-200 bg-stone-200 text-[13px]">
              {[
                ["MRP", rupees(p.mrp)],
                ["Typical online", rupees(p.online)],
                ["You save", rupees(p.mrp - p.price)],
              ].map(([k, v], i) => (
                <div key={k} className={i === 2 ? "min-w-0 bg-forest-900 px-3 py-3 text-bone min-[400px]:px-4" : "min-w-0 bg-paper px-3 py-3 min-[400px]:px-4"}>
                  <dt className={cx("text-[12px] leading-tight min-[400px]:text-[13px]", i === 2 ? "text-bone/65" : "text-stone-500")}>{k}</dt>
                  <dd className="num mt-0.5 text-[15px] font-semibold min-[400px]:text-[16px]">{v}</dd>
                </div>
              ))}
            </dl>
            {vsOnline > 0 && (
              <p className="mt-3 text-[13.5px] text-stone-600">
                That&apos;s <span className="font-semibold text-forest-900">{rupees(vsOnline)} less</span> than buying it online today.
              </p>
            )}

            <div className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <AddToCartButton slug={p.slug} className="h-[52px] sm:col-span-2" />
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${wa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-forest-900 text-[15px] font-semibold text-forest-900 transition hover:bg-forest-900 hover:text-bone"
              >
                <WhatsAppGlyph size={17} /> Check stock
              </a>
              <ShareDeal slug={p.slug} name={p.name} price={p.price} mrp={p.mrp} />
            </div>
            <VisitStoreButton className="mt-3 inline-flex items-center gap-1.5 text-[14px] font-semibold text-forest-900 underline decoration-forest-900/25 underline-offset-[6px] hover:decoration-forest-900">
              Visit the store <ArrowUpRight size={15} />
            </VisitStoreButton>
            <p className="mt-3 text-[12.5px] text-stone-500">Add to your bag and reserve on WhatsApp. Pay at the counter: no online payment, no delivery charges.</p>
          </div>

          <div className="mt-8">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.1em] text-stone-500">Highlights</h2>
            <ul className="mt-4 divide-y divide-stone-200 border-y border-stone-200">
              {p.highlights.map((h, i) => (
                <li key={h} className="grid grid-cols-[36px_minmax(0,1fr)] py-3.5 text-[15px] text-ink sm:text-[15.5px]">
                  <span className="num text-[13px] text-stone-400">0{i + 1}</span>
                  {h}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[15.5px] leading-[1.65] text-stone-600">{p.description}</p>
          </div>

          <div className="mt-10">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.1em] text-stone-500">Where to find it</h2>
            <div className="mt-4 grid grid-cols-1 gap-px overflow-hidden rounded-[10px] border border-stone-200 bg-stone-200 sm:grid-cols-2">
              {STORES.map((s) => (
                <div key={s.id} className="bg-paper p-5">
                  <p className="font-semibold text-forest-900">{s.name}</p>
                  <a
                    href={mapsUrl(s)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 block text-[14px] leading-relaxed text-stone-600 underline decoration-stone-300 underline-offset-4 hover:text-forest-900 hover:decoration-forest-900"
                  >
                    {s.address}
                  </a>
                  <a href={`tel:${s.tel}`} className="num mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-forest-900">
                    <Phone size={13} /> {s.phone}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 sm:mt-24">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[13px] font-medium text-stone-500">More from the shelves</p>
              <h2 className="display mt-1 text-[38px] uppercase text-forest-900 min-[400px]:text-[44px] sm:text-[56px]">You might also like</h2>
            </div>
            <Link
              href={`/?cat=${cat.id}#catalog`}
              className="text-[14px] font-semibold text-forest-900 underline decoration-forest-900/25 underline-offset-[6px] hover:decoration-forest-900"
            >
              All {cat.short.toLowerCase()}
            </Link>
          </div>
          <ProductGrid>
            {related.map((x) => (
              <ProductCard key={x.slug} p={x} />
            ))}
          </ProductGrid>
        </section>
      )}
    </div>
  );
}
