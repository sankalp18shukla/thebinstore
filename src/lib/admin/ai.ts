/* ------------------------------------------------------------------ */
/*  AI catalogue assistant: request/response contract.                 */
/*                                                                     */
/*  The admin page POSTs a CatalogRequest to /api/ai/catalog. That     */
/*  route forwards it to your AI service (CATALOG_AI_URL) and expects  */
/*  a CatalogDraft back. Your service does the work: search Amazon,    */
/*  Flipkart, the brand site and the web for the exact model, collect  */
/*  its photos (lead photo on pure white, product only), and write the */
/*  listing.                                                           */
/* ------------------------------------------------------------------ */

export type CatalogSource = "amazon" | "flipkart" | "brand" | "web";

export type CatalogRequest = {
  /** What the staff typed, e.g. "Sparx SM-806 running shoes, black, size 9" */
  query: string;
  brand?: string;
  category?: string;
  /** In-store price the shop will charge */
  price: number;
  /** MRP if staff know it (otherwise the AI finds it) */
  mrp?: number;
  stock?: Record<string, number>;
  notes?: string;
  sources: CatalogSource[];
  /** Allowed category ids, so the AI picks one that exists */
  categories: { id: string; label: string }[];
};

export type CatalogImage = {
  url: string;
  /** Where it came from, e.g. "amazon.in" */
  source?: string;
  /** Your service's own check: pure white background */
  whiteBackground?: boolean;
  /** No hands, box, text, badges or measurements */
  productOnly?: boolean;
  width?: number;
  height?: number;
};

export type CatalogDraft = {
  name: string;
  brand: string;
  category: string;
  mrp: number;
  /** Typical online selling price found */
  online: number;
  highlights: string[];
  description: string;
  tags: string[];
  /** Best lead candidate first */
  images: CatalogImage[];
  sources: { title: string; url: string }[];
  /** 0–1: how sure the AI is it found the exact model */
  confidence?: number;
  warnings?: string[];
  demo?: boolean;
};
