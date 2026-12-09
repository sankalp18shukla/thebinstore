# The Bin Store: website + admin

A Next.js 15 site for The Bin Store, Jaipur, plus an admin panel at `/admin`.

- **Shop** (`/`): Flipkart-style home page (search, category strip, hero, offers, filters, catalogue) in The Bin Store's own look. Every product has its own page.
- **Bag** instead of checkout: shoppers add items, pick a store and tap *Reserve on WhatsApp*. The full list (names, brands, quantities, prices, MRP, links, total, name and phone) goes to the store's WhatsApp. No online payment.
- **Share this deal** on every product page and card: the phone's share sheet on mobile; WhatsApp or copy-link on desktop.
- **Admin** (`/admin`): products, photos, pricing, stock per store, AI catalogue assistant, pickups, homepage, categories, stores, team access, settings.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000   admin: http://localhost:3000/admin
```

Production: `npm run build && npm start`. Deploys to Vercel as-is.

Demo admin sign-in: `owner@thebinstore.in` (no password until you connect real auth).

## Design notes

- **Colours** (`src/app/globals.css` → `@theme`): deep forest green from the logo, warm bone neutrals, one saffron accent.
- **Type:** *Archivo* (condensed, heavy) for headlines and prices; *Instrument Sans* for the rest.
- **Corners:** small radii throughout (6–14px), never fully square.
- **Favicon:** `src/app/icon.png` and `apple-icon.png`, the logo as a rounded square with transparent corners.
- **Product-card hover:** the first photo of every product is shown with `mix-blend-mode: multiply`. The white background vanishes into the tile, so on hover the product grows, tilts and spills past the card edge.
  - Tags (−%, *Few left*) sit in the text area under the photo, so the moving product never covers them.
  - Every text row in a card has a fixed height, so all cards line up.
  - **Keep this working:** don't add `transform`, `opacity`, `filter` or `z-index` to a card or anything that contains cards.
- **Hero** fits the first screen on laptops: its height is the window height minus whatever sits above it (`.hero-fit` in `globals.css`).
- **Shutter footer:** the page sits on a raised sheet with rounded bottom corners (`.shutter`); the footer is pinned underneath (`.site-footer`, `position: sticky`) and is revealed as the sheet scrolls up. On phones and short windows it's a normal footer.

## Admin panel

Everything lives under `src/app/admin` and `src/components/admin`.

| Screen | What it does |
|---|---|
| Overview | Live/draft counts, pickups to confirm, low stock, recent activity |
| Products | Search, filter, bulk publish/hide/delete, stock per store |
| Product editor | All fields, photo manager, pricing helper, highlights, search words, stock, “Few left”, live/draft/hidden, live hover preview |
| AI catalogue assistant | Type the model and price; the AI finds the product online and drafts the listing with photos; you review, then save or publish |
| Pickups | Bags reserved from the shop, with status and a WhatsApp button |
| Homepage | Hero products, announcement strip, offer tiles |
| Categories / Stores | Tile names and images; addresses, phones, map search text |
| Team & access | Invite by email with a role (Owner, Admin, Editor, Viewer), copy invite link, change roles, remove people |
| Settings | WhatsApp, Instagram, pricing default, low-stock level, AI status, export JSON |

### Lead photo rule

The photo manager says this on every product, and checks it automatically:

1. The **first** photo must be a **PNG** on a **pure white background**.
2. It shows **only the product**: no hands, boxes, text, badges, measurements or props.
3. Other photos can be anything.

The check reads the photo's outer edge. For photos on other websites the browser may block that check; the panel then asks you to check by eye.

### Connecting your backend

The admin only talks to one interface, `Repo`, in `src/lib/admin/repo.ts`. Today it's `localRepo` (data saved in the browser, seeded from `src/data/catalog.ts`). To go live:

1. Write an `HttpRepo` with the same methods (`load`, `save`, `reset`, `uploadImage`) that calls your API, and export it as `repo`.
2. Replace the demo sign-in (`src/app/admin/login`, `session` in `repo.ts`) with real auth. Check roles on the server too; `ROLE_INFO` in `src/lib/admin/types.ts` lists what each role may do.
3. Make the shop read products, homepage settings and stores from the same API instead of `src/data/catalog.ts`. Until then, admin edits don't change the public site.
4. Send bag reservations to your API as well as WhatsApp (`reserve()` in `src/components/Cart.tsx`), so Pickups shows every shopper's bag, not just this browser's.

Data shapes are in `src/lib/admin/types.ts`. *Settings → Export JSON* downloads everything in that shape.

### AI catalogue assistant

The admin page calls `/api/ai/catalog` (`src/app/api/ai/catalog/route.ts`), which forwards to your AI service. Add to `.env.local`:

```
CATALOG_AI_URL=https://your-ai-service.example.com/catalog
CATALOG_AI_KEY=your-secret-key
```

Your service receives a `CatalogRequest` and returns a `CatalogDraft` (both in `src/lib/admin/ai.ts`):

```jsonc
// request
{ "query": "Sparx SM-806 men's running shoes, black", "brand": "Sparx", "price": 899,
  "sources": ["amazon", "flipkart", "brand", "web"], "categories": [{ "id": "fashion", "label": "Fashion & footwear" }] }

// response
{ "name": "Sparx SM-806 Men's Running Shoes, Black", "brand": "Sparx", "category": "fashion",
  "mrp": 1499, "online": 1049,
  "highlights": ["…", "…", "…"], "description": "…", "tags": ["running shoes"],
  "images": [{ "url": "https://…/lead.png", "source": "amazon.in", "whiteBackground": true, "productOnly": true }],
  "sources": [{ "title": "Amazon listing", "url": "https://…" }], "confidence": 0.9 }
```

Put the cleanest white-background, product-only photo first. Until the service is connected, *Try a demo run* shows the review screen using the closest product already in the catalogue (clearly marked as demo; no web search happens).

## Where to change things (shop)

| What | File |
|---|---|
| Products, prices, highlights, deal lines | `src/data/catalog.ts` |
| Product photos (first = white-background lead) | `src/data/images.ts` |
| Stores, phone numbers, WhatsApp number | `src/data/catalog.ts` → `STORES`, `WHATSAPP_NUMBER` |
| Hero products | `src/components/Hero.tsx` → `FEATURED` |
| Bag and WhatsApp message | `src/components/Cart.tsx` |
| Share button | `src/components/ShareDeal.tsx` |
| Footer | `src/components/Footer.tsx` |

## Before going live

- **Prices** are demo values: MRP and online prices are a snapshot of public listings (9 Dec 2026); store prices default to about 18% under online. Replace them with the shop's real price list.
- **Stock** numbers in the admin are placeholders.
- **Photos** load from Flipkart's image CDN. For the shop's own photos, put them in `/public` (or upload them in the admin once your backend stores files).
- Confirm the Malviya Nagar address and which phone number belongs to which branch.
