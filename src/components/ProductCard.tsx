import Link from "next/link";
import { Product, discountOf } from "@/data/catalog";
import { cutout, cx, img, lift, rupees } from "@/lib/utils";
import { AddToCartMini } from "./Cart";
import ShareDeal from "./ShareDeal";

/**
 * Grid cell. The product shot is a white-background photo blended into the
 * tile with multiply, so on hover it can scale, tilt and spill over the cell
 * edges without dragging a white box along. A multiplied photo is see-through,
 * though, so under it sits a tile-coloured matte in the product's silhouette
 * (src/app/cutout) that moves with it: on hover the grid hairlines run into the
 * matte instead of showing through the product. Uploaded photos have no matte.
 *
 * Every text row below the image has a fixed height, so all cards line up
 * no matter how long the name is or which tags a product carries. Tags sit
 * down here, out of the image's way.
 */
export default function ProductCard({
  p,
  eager = false,
  className,
  preview = false,
}: {
  p: Product;
  eager?: boolean;
  className?: string;
  /** Admin preview: no link, no add button. */
  preview?: boolean;
}) {
  const off = discountOf(p);
  const cut = cutout(p.images[0]);
  return (
    <div
      className={cx(
        "card group relative flex h-full flex-col border-b border-r border-stone-200 bg-stone-100 focus-within:ring-2 focus-within:ring-inset focus-within:ring-forest-700",
        className
      )}
    >
      <div className="relative aspect-square">
        <div className="shadow-blob pointer-events-none absolute bottom-[12%] left-1/2 h-[7%] w-[56%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgb(16_26_21/0.22),transparent)] opacity-40" />
        {cut && (
          <div
            aria-hidden
            className="pop pointer-events-none absolute left-[13%] top-[11%] h-[74%] w-[74%] bg-stone-100"
            style={{
              maskImage: `url("${cut.matte}")`,
              WebkitMaskImage: `url("${cut.matte}")`,
              maskSize: "contain",
              WebkitMaskSize: "contain",
              maskPosition: "center",
              WebkitMaskPosition: "center",
              maskRepeat: "no-repeat",
              WebkitMaskRepeat: "no-repeat",
            }}
          />
        )}
        <img
          src={cut?.photo ?? img(p.images[0], 500)}
          alt={p.name}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className="pop cutout pointer-events-none absolute left-[13%] top-[11%] h-[74%] w-[74%] object-contain"
          style={{ filter: lift(p.bg) }}
        />
        {off >= 5 && (
          <div
            aria-hidden
            className="deal-sticker pointer-events-none absolute right-[5%] top-[5%] z-[25] grid h-[clamp(52px,26%,72px)] w-[clamp(52px,26%,72px)] place-items-center rounded-full bg-saffron text-forest-950 shadow-[0_6px_16px_-6px_rgb(16_26_21/0.45)]"
          >
            <span className="absolute inset-[4px] rounded-full border border-dashed border-forest-950/30" />
            <span className="relative flex flex-col items-center leading-none">
              <span className="display-wide num text-[clamp(15px,1.6vw,20px)]">
                <span className="deal-pct" style={{ ["--off" as string]: off }} />%
              </span>
              <span className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.14em]">off</span>
            </span>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col px-3 pb-3.5 min-[400px]:px-4 min-[400px]:pb-4 sm:px-5 sm:pb-5">
        {/* brand + tags: one fixed row */}
        <div className="flex h-[20px] items-center gap-1.5 overflow-hidden">
          <p className="truncate text-[11px] font-semibold uppercase tracking-[0.08em] text-stone-500">{p.brand}</p>
          <span className="ml-auto flex shrink-0 items-center gap-1">
            {p.limited && (
              <span className="rounded-[4px] bg-brick/10 px-1.5 py-[3px] text-[10.5px] font-semibold leading-none text-brick">Few left</span>
            )}
            {off >= 5 && (
              <span className="num rounded-[4px] bg-forest-900 px-1.5 py-[3px] text-[10.5px] font-semibold leading-none text-bone">−{off}%</span>
            )}
          </span>
        </div>

        <h3 className="mt-1 h-[2.6em] overflow-hidden text-[13.5px] font-medium leading-[1.3] text-ink min-[400px]:text-[14.5px]">
          {preview ? (
            <span className="line-clamp-2">{p.name || "Product name"}</span>
          ) : (
            <Link href={`/product/${p.slug}`} className="line-clamp-2 outline-none after:absolute after:inset-0 after:z-10 after:content-['']">
              {p.name}
            </Link>
          )}
        </h3>

        <div className="mt-3 flex h-8 items-center justify-between gap-1.5 pt-0 min-[400px]:gap-2">
          <div className="flex min-w-0 items-baseline gap-2 overflow-hidden whitespace-nowrap">
            <span className="price-now display-wide num inline-block origin-left text-[17px] text-forest-900 min-[400px]:text-[19px]">{rupees(p.price)}</span>
            {p.mrp > p.price && (
              <span className="num hidden truncate text-[12.5px] text-stone-500 min-[420px]:inline">
                <s className="mrp-strike no-underline">{rupees(p.mrp)}</s>
              </span>
            )}
          </div>
          {!preview && (
            <div className="flex shrink-0 items-center gap-1">
              <ShareDeal variant="icon" slug={p.slug} name={p.name} price={p.price} mrp={p.mrp} className="hidden sm:block" />
              <AddToCartMini slug={p.slug} name={p.name} />
            </div>
          )}
        </div>
        <div className="mt-1 h-[16px] overflow-hidden text-[12px] font-medium leading-[16px] text-forest-700">
          <div className={cx("flex flex-col", p.mrp > p.price && "save-roll")}>
            <p className="h-[16px] truncate">
              {p.deal ? (
                <>
                  <span className="mr-1.5 inline-block h-1.5 w-1.5 -translate-y-px rounded-full bg-saffron" />
                  {p.deal}
                </>
              ) : p.online > p.price ? (
                <span className="text-stone-500">{rupees(p.online - p.price)} less than online</span>
              ) : (
                <span className="text-stone-500">In store now</span>
              )}
            </p>
            {p.mrp > p.price && (
              <p aria-hidden className="h-[16px] truncate text-brick">
                You save <span className="num font-semibold">{rupees(p.mrp - p.price)}</span>
                <span className="text-stone-500"> · {off}% off MRP</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Hairline grid like a printed catalogue: cells share 1px borders.
 *  Never make this a stacking context (no `isolate`, z-index, transform, opacity,
 *  filter): the multiplied photos would then blend only with the grid itself, and a
 *  hovered product spilling past the grid's edge would show its white backdrop over
 *  the page. The sticky filter bar sits at z-40, above the cards' buttons (z-30). */
export function ProductGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cx(
        "grid grid-cols-2 border-l border-t border-stone-200 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
        className
      )}
    >
      {children}
    </div>
  );
}
