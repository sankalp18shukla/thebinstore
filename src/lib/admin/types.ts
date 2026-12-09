import type { CategoryId, Product, Store } from "@/data/catalog";

/* ------------------------------------------------------------------ */
/*  Admin data model. These are the shapes your backend should serve.  */
/* ------------------------------------------------------------------ */

export type Role = "owner" | "admin" | "editor" | "viewer";

export type Member = {
  id: string;
  email: string;
  name: string;
  role: Role;
  status: "active" | "invited";
  invitedAt: string;
  invitedBy?: string;
  lastActive?: string;
};

export type ProductStatus = "live" | "draft" | "hidden";

export type AdminProduct = Omit<Product, "img"> & {
  /** Image URLs or CDN paths, lead image first. The lead must be a PNG on pure white. */
  images: string[];
  status: ProductStatus;
  /** Units on the shelf, per store id */
  stock: Record<string, number>;
  updatedAt: string;
  updatedBy?: string;
  source: "seed" | "manual" | "ai";
  /** Free-text notes for staff, never shown on the site */
  notes?: string;
};

export type AdminCategory = {
  id: CategoryId | string;
  label: string;
  short: string;
  /** Tile image (URL or CDN path) */
  image: string;
  visible: boolean;
};

export type AdminStore = Store & { hours?: string; visible: boolean };

export type OfferTile = { id: string; kicker: string; title: string; link: string };

export type Settings = {
  whatsapp: string;
  instagram: string;
  /** In-store price as a share of the online price, used for suggestions */
  storeShareOfOnline: number;
  announcements: string[];
  heroFeatured: string[];
  offers: OfferTile[];
  lowStockAt: number;
};

export type Activity = { id: string; at: string; who: string; text: string };

export type Session = { email: string; name: string; role: Role };

export type Db = {
  version: 1;
  products: AdminProduct[];
  categories: AdminCategory[];
  stores: AdminStore[];
  settings: Settings;
  members: Member[];
  activity: Activity[];
};

/* ------------------------------------------------------------------ */
/*  Permissions                                                        */
/* ------------------------------------------------------------------ */

export type Permission =
  | "products.edit"
  | "products.delete"
  | "ai.use"
  | "homepage.edit"
  | "catalog.structure"
  | "reservations.edit"
  | "team.manage"
  | "settings.edit";

export const ROLE_INFO: Record<Role, { label: string; blurb: string; can: Permission[] }> = {
  owner: {
    label: "Owner",
    blurb: "Everything, including who has access and store settings.",
    can: ["products.edit", "products.delete", "ai.use", "homepage.edit", "catalog.structure", "reservations.edit", "team.manage", "settings.edit"],
  },
  admin: {
    label: "Admin",
    blurb: "Runs the catalogue and the team, but can't remove owners.",
    can: ["products.edit", "products.delete", "ai.use", "homepage.edit", "catalog.structure", "reservations.edit", "team.manage", "settings.edit"],
  },
  editor: {
    label: "Editor",
    blurb: "Adds and edits products, uses the AI assistant, handles pickups.",
    can: ["products.edit", "ai.use", "homepage.edit", "reservations.edit"],
  },
  viewer: {
    label: "Viewer",
    blurb: "Can look around. Can't change anything.",
    can: [],
  },
};

export const can = (role: Role | undefined, p: Permission) => !!role && ROLE_INFO[role].can.includes(p);
