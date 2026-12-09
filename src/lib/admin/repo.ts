"use client";

import { CATEGORIES, INSTAGRAM_URL, MEDIA_LEAD, PRODUCTS, STORES, WHATSAPP_NUMBER } from "@/data/catalog";
import type { Activity, AdminProduct, Db, Member, Session } from "./types";

/* ------------------------------------------------------------------ */
/*  Repository                                                         */
/*                                                                     */
/*  Every screen in /admin talks to this interface only. The demo      */
/*  implementation below keeps data in the browser (localStorage),     */
/*  seeded from src/data/catalog.ts. To go live, write an HttpRepo     */
/*  with the same methods that calls your API, and export it as `repo`.*/
/* ------------------------------------------------------------------ */

export interface Repo {
  load(): Promise<Db>;
  save(db: Db): Promise<void>;
  reset(): Promise<Db>;
  /** Images: return a URL the site can load. Demo keeps a data URL. */
  uploadImage(file: Blob, name: string): Promise<string>;
}

const KEY = "tbs.admin.v1";
const now = () => new Date().toISOString();

export function seed(): Db {
  const products: AdminProduct[] = PRODUCTS.map((p) => {
    const { img: _img, ...rest } = p;
    void _img;
    return {
      ...rest,
      status: "live",
      stock: Object.fromEntries(STORES.map((s) => [s.id, p.limited ? 2 : 6])),
      updatedAt: now(),
      source: "seed",
    };
  });
  return {
    version: 1,
    products,
    categories: CATEGORIES.map((c) => ({ id: c.id, label: c.label, short: c.short, image: MEDIA_LEAD(c.img) ?? "", visible: true })),
    stores: STORES.map((s) => ({ ...s, visible: true })),
    settings: {
      whatsapp: WHATSAPP_NUMBER,
      instagram: INSTAGRAM_URL,
      storeShareOfOnline: 0.82,
      announcements: [
        "Scan any product in store and compare it with Amazon & Flipkart",
        "Two stores in Jaipur: Adarsh Nagar and Model Town, Malviya Nagar",
        "New stock lands every week",
        "Branded products at 35–70% below online prices",
      ],
      heroFeatured: ["boat-partypal-600", "glen-digital-air-fryer-6l", "nike-vegam-run", "dreame-f9-pro-robot-vacuum", "zebronics-pixaplay-63-projector"],
      offers: [
        { id: "o1", kicker: "Markdowns", title: "60% off & more", link: "/?off=60&sort=off#catalog" },
        { id: "o2", kicker: "Under ₹999", title: "Small things, smaller prices", link: "/?price=u1k#catalog" },
        { id: "o3", kicker: "Footwear", title: "Nike, Skechers, Crocs & more", link: "/?cat=fashion&q=shoes#catalog" },
        { id: "o4", kicker: "Baby care", title: "Diaper sale, every size", link: "/?cat=baby#catalog" },
      ],
      lowStockAt: 2,
    },
    members: [
      {
        id: "m-owner",
        email: "owner@thebinstore.in",
        name: "Store owner",
        role: "owner",
        status: "active",
        invitedAt: now(),
        lastActive: now(),
      },
    ],
    activity: [{ id: "a0", at: now(), who: "System", text: `Catalogue imported: ${products.length} products` }],
  };
}

const fileToDataUrl = (file: Blob, max = 1000) =>
  new Promise<string>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => {
      const scale = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.round(im.naturalWidth * scale);
      c.height = Math.round(im.naturalHeight * scale);
      c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL(file.type === "image/png" ? "image/png" : "image/jpeg", 0.9));
    };
    im.onerror = reject;
    im.src = url;
  });

export const localRepo: Repo = {
  async load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const db = JSON.parse(raw) as Db;
        if (db.version === 1) return db;
      }
    } catch {}
    const db = seed();
    localStorage.setItem(KEY, JSON.stringify(db));
    return db;
  },
  async save(db) {
    localStorage.setItem(KEY, JSON.stringify(db));
  },
  async reset() {
    const db = seed();
    localStorage.setItem(KEY, JSON.stringify(db));
    return db;
  },
  async uploadImage(file) {
    return fileToDataUrl(file);
  },
};

export const repo: Repo = localRepo;

/* Session (demo). Replace with your auth provider's session. */
const SKEY = "tbs.admin.session";
export const session = {
  get(): Session | null {
    try {
      return JSON.parse(localStorage.getItem(SKEY) ?? "null");
    } catch {
      return null;
    }
  },
  set(s: Session | null) {
    if (s) localStorage.setItem(SKEY, JSON.stringify(s));
    else localStorage.removeItem(SKEY);
  },
};

export const newId = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export const activity = (who: string, text: string): Activity => ({ id: newId("a"), at: now(), who, text });
export const isMember = (db: Db, email: string): Member | undefined =>
  db.members.find((m) => m.email.toLowerCase() === email.trim().toLowerCase());
