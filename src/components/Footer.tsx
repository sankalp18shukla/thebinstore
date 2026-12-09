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
    <footer className="site-footer overflow-hidden bg-forest-950 text-bone">
      <div className="mx-auto grid max-w-[1400px] gap-x-8 gap-y-10 px-4 pt-16 sm:px-8 md:grid-cols-12 md:pt-20">
        {/* Brand */}
        <div className="md:col-span-4">
          <Link href="/" className="inline-flex items-center gap-3.5" aria-label="The Bin Store, home">
            <Logo size={52} still />
            <span className="leading-none">
              <span className="block text-[22px] font-semibold tracking-[-0.01em]">The Bin Store</span>
              <span className="mt-1.5 block text-[12.5px] text-bone/50">Branded deals · Jaipur</span>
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
        <nav className="md:col-span-2" aria-label="Shop">
          <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-bone/40">Shop</p>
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
        <nav className="md:col-span-2" aria-label="Help">
          <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-bone/40">Help</p>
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
        <div className="md:col-span-4">
          <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-bone/40">Stores</p>
          <ul className="mt-5 grid gap-6 sm:grid-cols-2">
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

      <div className="mx-auto mt-12 flex max-w-[1400px] flex-wrap justify-between gap-2 px-4 text-[12.5px] text-bone/40 sm:px-8">
        <span>© {new Date().getFullYear()} The Bin Store, Jaipur</span>
        <span>In-store prices. Stock and prices change often.</span>
      </div>

      {/* Wordmark, fading toward the bottom edge */}
      <div aria-hidden className="wordmark-fade pointer-events-none mt-4 select-none px-4 sm:px-8">
        <p className="wordmark -mb-[0.2em] whitespace-nowrap text-center font-display text-[clamp(56px,12.4vw,184px)] leading-none tracking-[-0.035em] text-forest-700" style={{ fontStretch: "86%" }}>
          <span className="font-[800]">The Bin</span> <span className="font-[250] text-forest-600">Store</span>
        </p>
      </div>
    </footer>
  );
}
