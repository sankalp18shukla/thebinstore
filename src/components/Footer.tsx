import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { CATEGORIES, INSTAGRAM_URL, STORES, WHATSAPP_NUMBER, mapsUrl } from "@/data/catalog";
import Logo from "./Logo";
import { InstagramGlyph, WhatsAppGlyph } from "./Glyphs";
import { OpenBagButton } from "./Cart";
import { VisitStoreButton } from "./StoreLocator";

const social = "grid h-11 w-11 place-items-center rounded-full border border-bone/20 text-bone/85 transition duration-300 hover:border-saffron hover:bg-saffron hover:text-forest-950";

export default function Footer() {
  return (
    <footer className="site-footer isolate overflow-hidden bg-forest-950 text-bone">
      <div className="sunburst is-footer -z-10" aria-hidden="true">
        <div className="sunburst-rays" />
        <div className="sunburst-glow" />
      </div>
      {/* Darken the bottom so the wordmark stays legible over the rays */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[45%] bg-linear-to-t from-forest-950 via-forest-950/80 to-transparent" aria-hidden="true" />
      <div className="site-frame grid grid-cols-2 gap-x-6 gap-y-10 px-4 pt-14 sm:gap-x-8 sm:px-8 md:grid-cols-12 md:pt-20">
        {/* Brand */}
        <div className="col-span-2 md:col-span-4">
          <Link href="/" className="inline-flex items-center gap-3.5" aria-label="The Bin Store, home">
            <Logo size={84} still className="!h-[64px] !w-[64px] sm:!h-[84px] sm:!w-[84px]" />
            <span className="leading-none">
              <span className="block text-[22px] font-semibold tracking-[-0.01em]">The Bin Store</span>
              <span className="mt-1.5 block text-[12.5px] text-bone/50">Serving Jaipur</span>
            </span>
          </Link>
          <p className="mt-6 max-w-[34ch] text-[15px] leading-relaxed text-bone/60">
            Sealed, original stock from brands you know, at a fraction of what you pay online.
          </p>
          <div className="mt-7 flex gap-2.5">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={social} aria-label="Instagram" title="Instagram">
              <InstagramGlyph size={18} />
            </a>
            <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className={social} aria-label="WhatsApp" title="WhatsApp">
              <WhatsAppGlyph size={19} />
            </a>
            <a href={`tel:${STORES[1].tel}`} className={social} aria-label={`Call ${STORES[1].phone}`} title="Call">
              <Phone size={17} strokeWidth={1.7} />
            </a>
            <a href={mapsUrl(STORES[0])} target="_blank" rel="noopener noreferrer" className={social} aria-label="Directions" title="Directions">
              <MapPin size={17} strokeWidth={1.7} />
            </a>
          </div>
        </div>

        {/* Shop */}
        <nav className="min-w-0 md:col-span-2" aria-label="Shop">
          <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-bone/60">Shop</p>
          <ul className="mt-5 space-y-2.5 text-[14.5px]">
            {CATEGORIES.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link href={`/?cat=${c.id}#catalog`} className="text-bone/75 transition hover:text-bone">
                  {c.short}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Help */}
        <nav className="min-w-0 md:col-span-2" aria-label="Help">
          <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-bone/60">Help</p>
          <ul className="mt-5 space-y-2.5 text-[14.5px] text-bone/75">
            <li>
              <OpenBagButton className="transition hover:text-bone">Your bag</OpenBagButton>
            </li>
            <li>
              <VisitStoreButton className="transition hover:text-bone">Visit a store</VisitStoreButton>
            </li>
            <li>
              <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className="transition hover:text-bone">
                Ask on WhatsApp
              </a>
            </li>
            <li>
              <Link href="/?sort=off#catalog" className="transition hover:text-bone">
                Biggest discounts
              </Link>
            </li>
          </ul>
        </nav>

        {/* Stores */}
        <div className="col-span-2 md:col-span-4">
          <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-bone/60">Stores</p>
          <ul className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {STORES.map((s) => (
              <li key={s.id}>
                <p className="text-[15px] font-semibold">{s.area}</p>
                <a href={mapsUrl(s)} target="_blank" rel="noopener noreferrer" className="mt-1.5 block text-[13.5px] leading-relaxed text-bone/55 transition hover:text-bone">
                  {s.address}
                </a>
                <a href={`tel:${s.tel}`} className="num mt-2 block text-[13.5px] text-bone/80 hover:text-saffron">
                  {s.phone}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="site-frame mt-12 flex flex-wrap justify-between gap-x-6 gap-y-2 px-4 text-[12.5px] text-bone/60 sm:px-8">
        <span>© {new Date().getFullYear()} The Bin Store, Jaipur</span>
        <span>In-store prices. Stock and prices change often.</span>
      </div>

      {/* Wordmark, fading toward the bottom edge */}
      <div aria-hidden className="wordmark-fade pointer-events-none mt-4 select-none px-4 sm:px-8">
        <p className="wordmark -mb-[0.2em] whitespace-nowrap text-center font-display text-[clamp(36px,12.4vw,300px)] leading-none tracking-[-0.035em] text-forest-700" style={{ fontStretch: "86%" }}>
          <span className="font-[560]">The Bin</span> <span className="font-[250] text-forest-600">Store</span>
        </p>
      </div>
    </footer>
  );
}
