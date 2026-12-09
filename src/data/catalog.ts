import { MEDIA } from "./images";

/* ------------------------------------------------------------------ */
/*  Stores                                                             */
/* ------------------------------------------------------------------ */

export type Store = {
  id: string;
  name: string;
  area: string;
  address: string;
  phone: string;
  tel: string;
  mapsQuery: string;
};

export const STORES: Store[] = [
  {
    id: "adarsh-nagar",
    name: "Adarsh Nagar",
    area: "Adarsh Nagar",
    address: "C-60, Saket Colony, Adarsh Nagar, Jaipur, Rajasthan 302004",
    phone: "+91 90796 92635",
    tel: "+919079692635",
    mapsQuery: "The Bin Store, C-60, Saket Colony, Adarsh Nagar, Jaipur, Rajasthan 302004",
  },
  {
    id: "malviya-nagar",
    name: "Model Town, Malviya Nagar",
    area: "Malviya Nagar",
    address: "36, Vinoba Vihar, Model Town, Malviya Nagar, Jaipur, Rajasthan",
    phone: "+91 72968 73153",
    tel: "+917296873153",
    mapsQuery: "The Bin Store, 36, Vinoba Vihar, Model Town, Malviya Nagar, Jaipur",
  },
];

export const INSTAGRAM_URL = "https://www.instagram.com/thebinstore_jpr/";
export const WHATSAPP_NUMBER = "917296873153";

export const mapsUrl = (s: Store) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.mapsQuery)}`;

/* ------------------------------------------------------------------ */
/*  Categories                                                         */
/* ------------------------------------------------------------------ */

export type CategoryId =
  | "mobiles"
  | "audio"
  | "computers"
  | "security"
  | "kitchen"
  | "appliances"
  | "fashion"
  | "furniture"
  | "baby"
  | "sports"
  | "wellness"
  | "gifts";

/** `img` is a MEDIA key whose lead photo is used as the category tile. */
export type Category = { id: CategoryId; label: string; short: string; img: string };

export const CATEGORIES: Category[] = [
  { id: "mobiles", label: "Mobile & tech accessories", short: "Mobiles", img: "moto-buds" },
  { id: "audio", label: "Speakers & audio", short: "Audio", img: "boat-stone-1200" },
  { id: "computers", label: "Computers & gaming", short: "Gaming & PC", img: "gamepad" },
  { id: "security", label: "Home security", short: "Security", img: "cpplus-360" },
  { id: "kitchen", label: "Kitchen & dining", short: "Kitchen", img: "philips-airfryer" },
  { id: "appliances", label: "Home appliances", short: "Appliances", img: "dreame-f9" },
  { id: "fashion", label: "Fashion & footwear", short: "Fashion", img: "nike-run" },
  { id: "furniture", label: "Furniture & furnishing", short: "Furniture", img: "dining-chair" },
  { id: "baby", label: "Baby care", short: "Baby", img: "huggies" },
  { id: "sports", label: "Sports & fitness", short: "Sports", img: "dumbbells" },
  { id: "wellness", label: "Personal care & wellness", short: "Wellness", img: "hair-dryer" },
  { id: "gifts", label: "Gifts", short: "Gifts", img: "gift-combo" },
];

export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id);

/** Subcategories inside each category, in display order. A product's `sub` must be one of its category's ids. */
export type Subcategory = { id: string; label: string };

export const SUBCATEGORIES: Record<CategoryId, Subcategory[]> = {
  mobiles: [
    { id: "chargers", label: "Chargers & power banks" },
    { id: "earbuds", label: "Earbuds" },
    { id: "smartwatches", label: "Smartwatches" },
    { id: "pc-accessories", label: "PC accessories" },
  ],
  audio: [
    { id: "speakers", label: "Speakers" },
    { id: "soundbars", label: "Soundbars" },
    { id: "headphones", label: "Headphones" },
    { id: "mics", label: "Microphones" },
  ],
  computers: [
    { id: "laptops", label: "Laptops" },
    { id: "displays", label: "Monitors & projectors" },
    { id: "gaming", label: "Gaming" },
  ],
  security: [
    { id: "cameras", label: "Cameras" },
    { id: "safes", label: "Safes & lockers" },
  ],
  kitchen: [
    { id: "air-fryers", label: "Air fryers" },
    { id: "mixers", label: "Mixers & grinders" },
    { id: "cooking", label: "Cookers & cooktops" },
    { id: "tableware", label: "Cookware & tableware" },
    { id: "water-purifiers", label: "Water purifiers" },
  ],
  appliances: [
    { id: "large-appliances", label: "Large appliances" },
    { id: "vacuums", label: "Vacuum cleaners" },
    { id: "pressure-washers", label: "Pressure washers" },
    { id: "fans", label: "Fans & coolers" },
  ],
  fashion: [
    { id: "footwear", label: "Footwear" },
    { id: "bags", label: "Bags & luggage" },
    { id: "watches", label: "Watches" },
    { id: "riding-gear", label: "Riding gear" },
  ],
  furniture: [
    { id: "home-furniture", label: "Furniture" },
    { id: "bedding", label: "Bedding" },
  ],
  baby: [{ id: "diapers", label: "Diapers" }],
  sports: [
    { id: "fitness", label: "Gym & fitness" },
    { id: "cricket", label: "Cricket" },
  ],
  wellness: [
    { id: "grooming", label: "Grooming" },
    { id: "massagers", label: "Massagers" },
  ],
  gifts: [{ id: "hampers", label: "Gift boxes & hampers" }],
};

export const subcategoryById = (cat: string, sub: string) =>
  SUBCATEGORIES[cat as CategoryId]?.find((s) => s.id === sub);

/* ------------------------------------------------------------------ */
/*  Products                                                           */
/* ------------------------------------------------------------------ */

export type ProductInput = {
  slug: string;
  img: string; // MEDIA key
  name: string;
  brand: string;
  category: CategoryId;
  /** Subcategory id from SUBCATEGORIES[category] */
  sub?: string;
  /** MRP printed on the box */
  mrp: number;
  /** What it typically sells for online (snapshot) */
  online: number;
  /** In-store price. Leave out to use the default store discount. */
  price?: number;
  highlights: string[];
  description: string;
  tags?: string[];
  /** A deal line from the store's Instagram */
  deal?: string;
  limited?: boolean;
};

export type Product = ProductInput & { price: number; images: string[]; bg: number };

/**
 * DEMO PRICING. `mrp` and `online` are a snapshot of public online listings.
 * Store prices default to ~18% under the online price; replace them with the
 * shop's real price list before launch.
 */
const storePrice = (online: number) => {
  const x = online * 0.82;
  return x < 1000 ? Math.max(9, Math.round(x / 10) * 10 - 1) : Math.round(x / 50) * 50 - 1;
};

const RAW: ProductInput[] = [
  /* ------------------------------ Mobiles ------------------------------ */
  {
    slug: "apple-20w-usb-c-power-adapter", img: "apple-20w", name: "Apple 20W USB‑C Power Adapter", brand: "Apple",
    category: "mobiles", sub: "chargers", mrp: 2999, online: 1455,
    highlights: ["Fast charging for iPhone, iPad & AirPods", "USB‑C output", "Original Apple accessory"],
    description: "Apple's own 20W adapter. Charges an iPhone to about 50% in half an hour with any USB‑C cable.",
    tags: ["charger", "iphone", "adapter"],
  },
  {
    slug: "samsung-25w-fast-charger", img: "samsung-25w", name: "Samsung 25W Adaptive Fast Charger", brand: "Samsung",
    category: "mobiles", sub: "chargers", mrp: 2499, online: 342,
    highlights: ["25W Super Fast Charging", "USB‑C port", "Galaxy phones and tablets"],
    description: "Genuine Samsung travel adapter with Super Fast Charging support for Galaxy devices and other USB‑C phones.",
    tags: ["charger", "adapter", "galaxy"],
  },
  {
    slug: "portronics-luxcell-b-20k-power-bank", img: "philips-powerbank", name: "Portronics Luxcell B 20K Power Bank, 22.5W", brand: "Portronics",
    category: "mobiles", sub: "chargers", mrp: 3499, online: 1299,
    highlights: ["20000 mAh capacity", "22.5W fast charging", "Compact, bright orange body"],
    description: "A pocket-friendly 20000 mAh power bank that fast-charges phones and earbuds several times over.",
    tags: ["powerbank", "charger"],
  },
  {
    slug: "boat-airdopes-prime-413", img: "boat-airdopes", name: "boAt Airdopes Prime 413", brand: "boAt",
    category: "mobiles", sub: "earbuds", mrp: 4490, online: 1399,
    highlights: ["Up to 50 hours playback", "AI‑ENx call noise reduction", "Multi-connect with two devices"],
    description: "Everyday true-wireless earbuds with long battery life, clear calls and app EQ.",
    tags: ["earbuds", "earpods", "tws", "bluetooth"],
  },
  {
    slug: "motorola-moto-buds-plus", img: "moto-buds", name: "Motorola moto buds+ (Sound by Bose)", brand: "Motorola",
    category: "mobiles", sub: "earbuds", mrp: 11999, online: 4699,
    highlights: ["Tuned by Bose", "48dB active noise cancellation", "Dual dynamic drivers, Dolby Atmos"],
    description: "Premium earbuds with Bose tuning and strong ANC, at a fraction of the box price.",
    tags: ["earbuds", "earpods", "tws", "anc"],
  },
  {
    slug: "boat-sailor-nav-kids-smartwatch", img: "smartwatch", name: "boAt Sailor Nav Kids Smartwatch", brand: "boAt",
    category: "mobiles", sub: "smartwatches", mrp: 7999, online: 5999,
    highlights: ["2-way video and voice calling", "GPS tracking with geofencing", "SOS alerts to parents"],
    description: "A 4G watch for kids that keeps them reachable and lets parents see where they are.",
    tags: ["watch", "smartwatch", "kids"],
  },
  {
    slug: "logitech-mk220-wireless-combo", img: "logitech-mk220", name: "Logitech MK220 Wireless Keyboard & Mouse", brand: "Logitech",
    category: "mobiles", sub: "pc-accessories", mrp: 1995, online: 1803,
    highlights: ["Compact keyboard + mouse", "One nano USB receiver", "Up to 24 months keyboard battery"],
    description: "Plug in the receiver and both work instantly. A space-saving set for laptops and desktops.",
    tags: ["keyboard", "mouse", "it accessories"],
    deal: "New tech stock",
  },
  {
    slug: "tp-link-archer-t2ub-nano", img: "tplink-t2ub", name: "TP-Link Archer T2UB Nano Wi‑Fi + Bluetooth", brand: "TP-Link",
    category: "mobiles", sub: "pc-accessories", mrp: 1699, online: 1349,
    highlights: ["AC600 dual-band Wi‑Fi", "Bluetooth 4.2 in the same dongle", "Nano size"],
    description: "Adds dual-band Wi‑Fi and Bluetooth to a PC through one tiny USB adapter.",
    tags: ["wifi", "bluetooth", "receiver", "it accessories"],
  },
  {
    slug: "tp-link-ub500-bluetooth-adapter", img: "tplink-ub500", name: "TP-Link UB500 Bluetooth 5.3 Adapter", brand: "TP-Link",
    category: "mobiles", sub: "pc-accessories", mrp: 899, online: 498,
    highlights: ["Bluetooth 5.3", "Plug and play on Windows", "Headphones, controllers, speakers"],
    description: "Gives any desktop modern Bluetooth for wireless audio and gamepads.",
    tags: ["bluetooth", "receiver", "it accessories"],
  },

  /* ------------------------------ Audio ------------------------------ */
  {
    slug: "boat-aavante-bar-2400-pro", img: "boat-aavante", name: "boAt Aavante Bar 2400 Pro Soundbar, 220W", brand: "boAt",
    category: "audio", sub: "soundbars", mrp: 24990, online: 4999,
    highlights: ["220W output with subwoofer", "EQ modes, bass and treble controls", "Bluetooth, HDMI ARC, optical"],
    description: "Room-filling sound for the living room TV, with a wired subwoofer for proper bass.",
    tags: ["soundbar", "home theatre", "speaker"],
  },
  {
    slug: "boat-partypal-600", img: "boat-partypal", name: "boAt PartyPal 600 Party Speaker, 220W", brand: "boAt",
    category: "audio", sub: "speakers", mrp: 44990, online: 12999, price: 8500,
    highlights: ["220W boAt Signature Sound", "Animated text display and RGB lights", "Wireless karaoke mic included"],
    description: "A tower party speaker with a light show, wireless mic and serious bass. One of our most-asked-for deals.",
    tags: ["speaker", "party speaker", "karaoke", "bluetooth"],
    deal: "Party speakers at ₹8,500 in store",
    limited: true,
  },
  {
    slug: "boat-stone-1200-pro", img: "boat-stone-1200", name: "boAt Stone 1200 Pro Bluetooth Speaker", brand: "boAt",
    category: "audio", sub: "speakers", mrp: 14990, online: 5299,
    highlights: ["76.2mm drivers", "TWS mode to pair two speakers", "7.5 hours playback"],
    description: "Rugged, loud and portable. Made for terraces, picnics and road trips.",
    tags: ["speaker", "bluetooth", "portable"],
  },
  {
    slug: "boat-rockerz-plus-450", img: "boat-rockerz-450", name: "boAt Rockerz Plus 450 ANC Headphones", brand: "boAt",
    category: "audio", sub: "headphones", mrp: 4990, online: 2999,
    highlights: ["40dB hybrid ANC", "Spatial audio", "Up to 80 hours battery"],
    description: "Wireless over-ear headphones with real noise cancelling and huge battery life.",
    tags: ["headphones", "bluetooth", "anc"],
  },
  {
    slug: "vedram-ws858-karaoke-mic", img: "karaoke-mic", name: "VedRam WS‑858 Wireless Karaoke Mic", brand: "VedRam",
    category: "audio", sub: "mics", mrp: 1199, online: 520,
    highlights: ["Built-in Bluetooth speaker", "Echo effect", "USB and memory card play"],
    description: "A handheld mic with a speaker inside. A hit at parties and with kids.",
    tags: ["mic", "microphone", "karaoke", "speaker"],
  },

  /* ------------------------------ Computers ------------------------------ */
  {
    slug: "hp-15r-i3-13th-gen-laptop", img: "hp-victus", name: "HP 15R Laptop, i3 13th Gen, 8GB / 512GB", brand: "HP",
    category: "computers", sub: "laptops", mrp: 74990, online: 53899,
    highlights: ["Intel Core i3‑1315U", "8 GB RAM, 512 GB SSD", "15.6\" display, Windows 11 Pro"],
    description: "A dependable everyday laptop for study, office and home use.",
    tags: ["laptop"],
  },
  {
    slug: "lenovo-ideapad-slim-3-celeron", img: "lenovo-ideapad", name: "Lenovo IdeaPad Slim 3, 8GB / 256GB", brand: "Lenovo",
    category: "computers", sub: "laptops", mrp: 38990, online: 27990,
    highlights: ["Intel Celeron N4020", "8 GB RAM", "Thin and light, 15.6\" screen"],
    description: "A light, affordable laptop for browsing, classes and documents.",
    tags: ["laptop"],
  },
  {
    slug: "dell-e-series-20-monitor", img: "dell-24-monitor", name: "Dell E-Series 20\" HD+ Monitor", brand: "Dell",
    category: "computers", sub: "displays", mrp: 23679, online: 5899,
    highlights: ["20-inch HD+ panel", "Slim bezels", "VGA and DisplayPort"],
    description: "A reliable Dell monitor for home offices, billing counters and study desks.",
    tags: ["monitor", "pc"],
    deal: "Monitors 30% off online price",
  },
  {
    slug: "zebronics-pixaplay-63-projector", img: "zeb-pixaplay", name: "Zebronics PixaPlay 63 Smart Projector", brand: "Zebronics",
    category: "computers", sub: "displays", mrp: 18899, online: 8299, price: 5299,
    highlights: ["6000 lumens, wireless mirroring", "Built-in apps and speaker", "Rotating compact body"],
    description: "Turn any wall into a big screen for movies, cricket and gaming nights.",
    tags: ["projector", "home theatre"],
    deal: "Smart projectors from ₹5,299",
  },
  {
    slug: "picstar-handheld-500-games", img: "retro-console", name: "Picstar Handheld Console, 500 Retro Games", brand: "Picstar",
    category: "computers", sub: "gaming", mrp: 2799, online: 976,
    highlights: ["500 built-in classic games", "Colour screen", "Rechargeable battery"],
    description: "A pocket console loaded with classics for kids and grown-ups alike.",
    tags: ["gaming", "console", "handheld", "kids games"],
  },
  {
    slug: "spinbot-astro-gx2-wireless-controller", img: "gamepad", name: "SpinBot Astro GX2 Wireless Controller", brand: "SpinBot",
    category: "computers", sub: "gaming", mrp: 3499, online: 1799,
    highlights: ["1000Hz polling rate", "Hall-effect sticks, no drift", "PC, Android and Switch"],
    description: "A precise, low-latency gamepad with drift-free hall-effect sticks.",
    tags: ["gamepad", "controller", "gaming"],
    deal: "Gaming pads up to 60% off",
  },

  /* ------------------------------ Security ------------------------------ */
  {
    slug: "cp-plus-e45q-4mp-wifi-camera", img: "qubo-360", name: "CP PLUS E45Q 4MP 2K Wi‑Fi Camera", brand: "CP PLUS",
    category: "security", sub: "cameras", mrp: 3500, online: 2899,
    highlights: ["2K 4MP video", "Human detection and motion tracking", "Two-way talk, night vision"],
    description: "Watch your home or shop live from your phone, with smart alerts when someone walks in.",
    tags: ["cctv", "camera", "smart camera", "security"],
  },
  {
    slug: "cp-plus-e24q-360-wifi-camera", img: "cpplus-360", name: "CP PLUS E24Q 2MP 360° Wi‑Fi Camera", brand: "CP PLUS",
    category: "security", sub: "cameras", mrp: 2900, online: 2499,
    highlights: ["Full HD 1080p", "360° pan and tilt", "Night vision and motion alerts"],
    description: "Easy plug-in indoor camera with full-room coverage.",
    tags: ["cctv", "camera", "night vision"],
  },
  {
    slug: "godrej-nx-pro-30l-digital-safe", img: "godrej-nx-pro", name: "Godrej NX Pro 30L Digital Safe Locker", brand: "Godrej",
    category: "security", sub: "safes", mrp: 23199, online: 21679, price: 16999,
    highlights: ["Digital keypad plus key lock", "Solid steel body", "Floor or wall mounting"],
    description: "Keep cash, jewellery and documents secure with Godrej's trusted home locker.",
    tags: ["locker", "safe", "digital locker"],
  },

  /* ------------------------------ Kitchen ------------------------------ */
  {
    slug: "philips-hd9252-air-fryer", img: "philips-airfryer", name: "Philips HD9252 Air Fryer, 4.1L", brand: "Philips",
    category: "kitchen", sub: "air-fryers", mrp: 12995, online: 10332,
    highlights: ["Rapid Air technology", "Digital display", "Up to 90% less fat"],
    description: "Philips' best-selling air fryer for crisp food with little or no oil.",
    tags: ["air fryer", "kitchen appliance"],
  },
  {
    slug: "glen-digital-air-fryer-6l", img: "kent-airfryer", name: "Glen Digital Air Fryer, 6L", brand: "Glen",
    category: "kitchen", sub: "air-fryers", mrp: 8295, online: 3999, price: 1950,
    highlights: ["6 litre basket", "Digital touch controls", "Fry, bake, grill and roast"],
    description: "A family-size digital air fryer at our best price yet.",
    tags: ["air fryer"],
    deal: "Air fryer at just ₹1,950",
    limited: true,
  },
  {
    slug: "bajaj-gx1-ninja-500w-mixer-grinder", img: "bajaj-rex", name: "Bajaj GX1 Ninja 500W Mixer Grinder", brand: "Bajaj",
    category: "kitchen", sub: "mixers", mrp: 4125, online: 2599, price: 1750,
    highlights: ["500W motor", "3 stainless steel jars", "Overload protection"],
    description: "The everyday mixer for chutneys, masalas and batters.",
    tags: ["mixer", "grinder"],
    deal: "₹4,100 mixer for ₹1,750",
    limited: true,
  },
  {
    slug: "digismart-kitchen-mate-750w-mixer", img: "butterfly-mixer", name: "Digismart Kitchen Mate 750W Mixer, 4 Jars", brand: "Digismart",
    category: "kitchen", sub: "mixers", mrp: 4290, online: 1449,
    highlights: ["750W motor", "4 jars including juicer", "Sturdy ABS body"],
    description: "One machine for juicing, grinding and blending.",
    tags: ["mixer", "juicer", "grinder"],
  },
  {
    slug: "hawkins-contura-triply-cooker-5l", img: "hawkins-cooker", name: "Hawkins Contura Triply Pressure Cooker, 5L", brand: "Hawkins",
    category: "kitchen", sub: "cooking", mrp: 4400, online: 3939,
    highlights: ["Triply stainless steel", "Inner-lid design", "Gas and induction"],
    description: "Hawkins' premium triply cooker that heats evenly and lasts for years.",
    tags: ["pressure cooker", "cooker"],
  },
  {
    slug: "havells-2200w-infrared-cooktop", img: "infrared-cooktop", name: "Havells 2200W Infrared Cooktop", brand: "Havells",
    category: "kitchen", sub: "cooking", mrp: 6795, online: 3636,
    highlights: ["Works with every utensil", "Touch controls", "Auto shut-off"],
    description: "An electric cooktop that takes steel, aluminium, glass or clay.",
    tags: ["cooktop", "induction", "electric cooktop"],
  },
  {
    slug: "pigeon-multi-cooker-kettle", img: "pigeon-kettle", name: "Pigeon Multi-Cooker Electric Kettle, 1.2L", brand: "Pigeon",
    category: "kitchen", sub: "cooking", mrp: 1695, online: 899,
    highlights: ["Boil water, cook noodles, eggs", "1.2 litre", "Auto cut-off"],
    description: "Compact cooker-kettle for hostels, offices and quick meals.",
    tags: ["kettle", "electric cooker"],
  },
  {
    slug: "prestige-omega-select-plus-cookware", img: "cookware-set", name: "Prestige Omega Select Plus Non-Stick Set", brand: "Prestige",
    category: "kitchen", sub: "tableware", mrp: 1695, online: 1355,
    highlights: ["Fry pan and tawa", "Durable non-stick coating", "Gas compatible"],
    description: "Everyday non-stick essentials from Prestige.",
    tags: ["cookware", "utensils", "kitchenware", "pan", "tawa"],
    deal: "Kitchen utensils 40–60% off",
  },
  {
    slug: "cello-opalware-dinner-set-34", img: "cello-dinner", name: "Cello Opalware Dinner Set, 34 Pieces", brand: "Cello",
    category: "kitchen", sub: "tableware", mrp: 3699, online: 1899,
    highlights: ["Toughened opalware", "Microwave safe", "Service for six"],
    description: "Light, chip-resistant dinnerware for the whole family.",
    tags: ["dinner set", "crockery"],
  },
  {
    slug: "milton-duo-dlx-1000-thermosteel-bottle", img: "hotcold-bottle", name: "Milton Duo DLX 1000 Thermosteel Bottle", brand: "Milton",
    category: "kitchen", sub: "tableware", mrp: 1365, online: 1082,
    highlights: ["Hot or cold for 24 hours", "ISI-certified steel", "Leak-proof lid"],
    description: "An insulated 1 litre bottle for school, office and travel.",
    tags: ["bottle", "flask"],
    deal: "Hot & cold bottles from ₹275",
  },
  {
    slug: "aquaguard-sure-delight-ro-uv", img: "aquaguard-ro", name: "Aquaguard Sure Delight RO + UV Purifier", brand: "Aquaguard",
    category: "kitchen", sub: "water-purifiers", mrp: 14000, online: 8499,
    highlights: ["RO + UV purification", "6 litre storage", "Borewell, tanker or municipal water"],
    description: "Safe, great-tasting drinking water from a name you trust.",
    tags: ["ro", "water purifier"],
  },

  /* ------------------------------ Appliances ------------------------------ */
  {
    slug: "lg-6kg-steam-front-load-washer", img: "samsung-wm", name: "LG 6kg Steam Front Load Washing Machine", brand: "LG",
    category: "appliances", sub: "large-appliances", mrp: 33990, online: 33990,
    highlights: ["Steam wash", "Inverter direct drive", "In-built heater"],
    description: "A compact, quiet front loader with steam for cleaner clothes.",
    tags: ["washing machine", "washer"],
  },
  {
    slug: "samsung-236l-double-door-fridge", img: "samsung-fridge", name: "Samsung 236L Double Door Refrigerator", brand: "Samsung",
    category: "appliances", sub: "large-appliances", mrp: 39999, online: 28989,
    highlights: ["236 litres", "Frost free", "Digital inverter compressor"],
    description: "A sleek double-door fridge for small families.",
    tags: ["fridge", "refrigerator"],
  },
  {
    slug: "voltas-1-5-ton-inverter-split-ac", img: "voltas-ac", name: "Voltas 1.5 Ton 3 Star Inverter Split AC", brand: "Voltas",
    category: "appliances", sub: "large-appliances", mrp: 60990, online: 34787,
    highlights: ["Inverter compressor", "Copper condenser", "Built for Jaipur summers"],
    description: "A dependable split AC from India's AC leader.",
    tags: ["ac", "air conditioner"],
  },
  {
    slug: "inalsa-micro-wd15-vacuum", img: "inalsa-vac", name: "Inalsa Micro WD15 Wet & Dry Vacuum", brand: "Inalsa",
    category: "appliances", sub: "vacuums", mrp: 13995, online: 4654,
    highlights: ["Wet and dry cleaning", "15 litre tank, 1400W", "Blower function"],
    description: "Powerful drum vacuum for homes, cars and workshops.",
    tags: ["vacuum cleaner", "vacuum"],
  },
  {
    slug: "dreame-f9-pro-robot-vacuum", img: "dreame-f9", name: "Dreame F9 Pro Robot Vacuum", brand: "Dreame",
    category: "appliances", sub: "vacuums", mrp: 34999, online: 15999, price: 9950,
    highlights: ["Vacuums and mops", "App control over Wi‑Fi", "Smart navigation"],
    description: "Let the robot clean the floors while you're out.",
    tags: ["robot vacuum", "vacuum cleaner"],
    deal: "Online ₹19,950 → in store ₹9,950",
    limited: true,
  },
  {
    slug: "xexagon-lidar-robot-vacuum", img: "eureka-robot", name: "Xexagon LiDAR Robot Vacuum with Auto-Empty Dock", brand: "Xexagon",
    category: "appliances", sub: "vacuums", mrp: 64999, online: 59005,
    highlights: ["6000Pa suction", "LiDAR mapping", "2.5L self-empty dock"],
    description: "A smart robot cleaner that maps your home and empties itself.",
    tags: ["robot vacuum", "vacuum cleaner"],
  },
  {
    slug: "bosch-aquatak-125-pressure-washer", img: "bosch-aquatak", name: "Bosch Aquatak 125 Pressure Washer", brand: "Bosch",
    category: "appliances", sub: "pressure-washers", mrp: 18374, online: 9852,
    highlights: ["125 bar max pressure", "Cars, bikes and patios", "Compact and light"],
    description: "Service-centre clean for your car, at home.",
    tags: ["pressure washer", "car washer", "car cleaning"],
  },
  {
    slug: "shakti-s3-pressure-washer-1800w", img: "nirva-washer", name: "Shakti S3 Pressure Washer, 1800W", brand: "Shakti",
    category: "appliances", sub: "pressure-washers", mrp: 8999, online: 4924,
    highlights: ["1800W motor", "120 bar pressure", "Foam bottle and accessories"],
    description: "A strong all-round washer for cars, bikes and terraces.",
    tags: ["pressure washer", "car washer"],
  },
  {
    slug: "ampeva-rechargeable-table-fan", img: "mini-cooler", name: "Ampeva Rechargeable Table Fan with LED Light", brand: "Ampeva",
    category: "appliances", sub: "fans", mrp: 1999, online: 781,
    highlights: ["4000 mAh battery", "Built-in LED light", "Quiet, high-speed blades"],
    description: "A cordless desk fan that keeps going through power cuts.",
    tags: ["fan", "cooler", "rechargeable"],
  },

  /* ------------------------------ Fashion ------------------------------ */
  {
    slug: "skechers-go-walk-6", img: "skechers", name: "Skechers Go Walk 6", brand: "Skechers",
    category: "fashion", sub: "footwear", mrp: 5999, online: 3639, price: 2699,
    highlights: ["Ultra-light cushioned sole", "Breathable knit upper", "Slip-on comfort"],
    description: "Skechers comfort for long walks and longer days.",
    tags: ["shoes", "sneakers", "branded shoes", "walking"],
    deal: "Skechers flat 55% off",
  },
  {
    slug: "nike-vegam-run", img: "nike-run", name: "Nike Vegam Run", brand: "Nike",
    category: "fashion", sub: "footwear", mrp: 6999, online: 2693,
    highlights: ["Responsive foam cushioning", "Breathable mesh", "Durable rubber outsole"],
    description: "Original Nike runners in a bright volt colourway.",
    tags: ["shoes", "sneakers", "branded shoes", "running"],
  },
  {
    slug: "puma-blktop-rider", img: "puma-sneaker", name: "Puma Blktop Rider", brand: "Puma",
    category: "fashion", sub: "footwear", mrp: 8999, online: 3870,
    highlights: ["Retro runner silhouette", "Suede and mesh upper", "Cushioned midsole"],
    description: "A retro-inspired everyday sneaker.",
    tags: ["shoes", "sneakers", "branded shoes"],
  },
  {
    slug: "reebok-tread-motion", img: "adidas-run", name: "Reebok Tread Motion", brand: "Reebok",
    category: "fashion", sub: "footwear", mrp: 2499, online: 1033,
    highlights: ["Lightweight build", "Mesh upper", "Grippy outsole"],
    description: "Easy runners for the gym, jogging and daily wear.",
    tags: ["shoes", "sneakers", "branded shoes", "running"],
  },
  {
    slug: "crocs-bayaband-clog", img: "crocs", name: "Crocs Bayaband Clog, Black", brand: "Crocs",
    category: "fashion", sub: "footwear", mrp: 5995, online: 2158, price: 1079,
    highlights: ["Iconic Croslite comfort", "Light and waterproof", "Pivoting heel strap"],
    description: "The comfiest clogs around, at half the online price.",
    tags: ["crocs", "clogs", "footwear", "shoes"],
    deal: "Flat 50% off online price",
    limited: true,
  },
  {
    slug: "lavie-womens-brown-hobo-bag", img: "handbag", name: "Lavie Women's Brown Hobo Bag", brand: "Lavie",
    category: "fashion", sub: "bags", mrp: 4299, online: 1249,
    highlights: ["Signature monogram print", "Roomy main compartment", "Adjustable shoulder strap"],
    description: "An easy everyday shoulder bag. Ladies' bags up to 50% off in store.",
    tags: ["bag", "ladies bag", "handbag", "branded bags"],
  },
  {
    slug: "skybags-vesper-40l-laptop-backpack", img: "backpack", name: "Skybags Vesper 40L Laptop Backpack", brand: "Skybags",
    category: "fashion", sub: "bags", mrp: 3300, online: 1149,
    highlights: ["Fits 15.6\" laptops", "40 litre capacity", "Multiple organiser pockets"],
    description: "A tough, roomy backpack for college, office and travel.",
    tags: ["bag", "backpack", "branded bags"],
  },
  {
    slug: "safari-eclipse-neo-cabin-trolley", img: "trolley", name: "Safari Eclipse Neo Cabin Trolley, 55cm", brand: "Safari",
    category: "fashion", sub: "bags", mrp: 9275, online: 1549,
    highlights: ["Cabin size, 8 spinner wheels", "Hard shell", "Number lock"],
    description: "A light, sturdy carry-on for your next trip.",
    tags: ["trolley", "luggage", "travel bag", "suitcase"],
    deal: "Travel bags up to 50% off",
  },
  {
    slug: "daniel-klein-mens-analog-watch", img: "watch", name: "Daniel Klein Men's Analog Watch", brand: "Daniel Klein",
    category: "fashion", sub: "watches", mrp: 10300, online: 3269,
    highlights: ["Stainless steel case", "Mineral glass", "Water resistant"],
    description: "A classy everyday watch. Watches up to 60% off in store.",
    tags: ["watch", "branded watch"],
    deal: "Watches up to 60% off",
  },
  {
    slug: "royal-enfield-streetwind-v3-jacket", img: "riding-jacket", name: "Royal Enfield Streetwind V3 Riding Jacket", brand: "Royal Enfield",
    category: "fashion", sub: "riding-gear", mrp: 5950, online: 4705,
    highlights: ["CE-level armour", "Mesh panels for airflow", "Reflective details"],
    description: "Proper protective gear for city and highway rides.",
    tags: ["riding jacket", "biker", "jacket"],
  },
  {
    slug: "headfox-n2f-wolf-bluetooth-helmet", img: "helmet", name: "Headfox N2F Wolf Bluetooth Helmet", brand: "Headfox",
    category: "fashion", sub: "riding-gear", mrp: 7899, online: 4399,
    highlights: ["Built-in Bluetooth for calls and GPS", "Noise cancelling mic", "Full face, ISI certified"],
    description: "A smart full-face helmet that takes calls and navigation on the move.",
    tags: ["helmet", "riding"],
  },

  /* ------------------------------ Furniture ------------------------------ */
  {
    slug: "sleep-art-3-seater-fabric-sofa", img: "sofa-3seater", name: "Sleep Art 3-Seater Fabric Sofa", brand: "Sleep Art",
    category: "furniture", sub: "home-furniture", mrp: 22000, online: 9957, price: 5999,
    highlights: ["Soft velvet upholstery", "Solid wooden frame", "Easy DIY assembly"],
    description: "A warm beige sofa that suits most living rooms.",
    tags: ["sofa", "sofa set", "furniture"],
    deal: "Furniture flat 40% off",
  },
  {
    slug: "tarun-steel-dining-chairs-set-of-2", img: "dining-chair", name: "Tarun Steel Dining Chairs, Set of 2", brand: "Tarun",
    category: "furniture", sub: "home-furniture", mrp: 3999, online: 3374,
    highlights: ["Leatherette cushioned seat", "Stainless steel frame", "Dining or study use"],
    description: "Sturdy, easy-clean chairs for dining tables and study corners.",
    tags: ["chair", "dining chair", "furniture"],
  },
  {
    slug: "eagle-foldable-study-table", img: "study-table", name: "Eagle Foldable Study Table", brand: "Eagle",
    category: "furniture", sub: "home-furniture", mrp: 1999, online: 480,
    highlights: ["Folding legs", "Use on bed or floor", "Cup holder"],
    description: "A handy table for homework, laptop work or breakfast in bed.",
    tags: ["study table", "table", "laptop table"],
  },
  {
    slug: "indian-weavers-reversible-comforter", img: "comforter", name: "Indian Weavers Reversible Double Comforter", brand: "Indian Weavers",
    category: "furniture", sub: "bedding", mrp: 2999, online: 413,
    highlights: ["Double bed size", "Reversible two-tone", "All-season microfibre"],
    description: "Soft, light and warm. Ask about our ₹499/kg comforters and bedsheets.",
    tags: ["comforter", "blanket", "home furnishing"],
    deal: "₹499/kg comforters & bedsheets",
  },
  {
    slug: "cosito-cotton-double-bedsheet", img: "bedsheet", name: "Cosito Cotton Double Bedsheet Set", brand: "Cosito",
    category: "furniture", sub: "bedding", mrp: 1499, online: 288,
    highlights: ["Cotton, 144 TC", "With 2 pillow covers", "Traditional print"],
    description: "A soft cotton bedsheet set in a classic Jaipuri-style print.",
    tags: ["bedsheet", "home furnishing"],
  },

  /* ------------------------------ Baby ------------------------------ */
  {
    slug: "pampers-premium-care-pants-s", img: "pampers", name: "Pampers Premium Care Pants, S (72)", brand: "Pampers",
    category: "baby", sub: "diapers", mrp: 1030, online: 780,
    highlights: ["Softest Pampers", "Up to 12 hours dryness", "Aloe vera lotion"],
    description: "All sizes from newborn to XL in store.",
    tags: ["diapers", "pampers", "baby"],
    deal: "Diaper sale — up to 50% off",
  },
  {
    slug: "huggies-wonder-pants-xl", img: "huggies", name: "Huggies Wonder Pants, XL (56)", brand: "Huggies",
    category: "baby", sub: "diapers", mrp: 1399, online: 721,
    highlights: ["Bubble-bed softness", "Up to 12 hours absorption", "Every size in stock"],
    description: "Comfortable, leak-proof pants for active babies.",
    tags: ["diapers", "baby"],
  },
  {
    slug: "mamypoko-pants-standard", img: "mamypoko", name: "MamyPoko Pants Standard", brand: "MamyPoko",
    category: "baby", sub: "diapers", mrp: 999, online: 599,
    highlights: ["10-hour leakage protection", "Soft, breathable", "Easy pull-up"],
    description: "Reliable everyday diaper pants.",
    tags: ["diapers", "baby"],
  },
  {
    slug: "little-angel-soft-pure-pants", img: "little-angel", name: "Little Angel Soft & Pure Pants, S", brand: "Little Angel",
    category: "baby", sub: "diapers", mrp: 849, online: 345,
    highlights: ["Calendula infused", "Rash-free care", "Great value"],
    description: "Gentle pants with calendula for sensitive skin.",
    tags: ["diapers", "baby"],
  },

  /* ------------------------------ Sports ------------------------------ */
  {
    slug: "bodyfit-20kg-adjustable-dumbbells", img: "dumbbells", name: "BodyFit 20kg Adjustable Dumbbell Set", brand: "BodyFit",
    category: "sports", sub: "fitness", mrp: 4500, online: 980, price: 589,
    highlights: ["20 kg of plates", "Two rods and connector", "Home gym starter kit"],
    description: "Build a home gym without spending gym money.",
    tags: ["dumbbells", "gym equipment", "fitness"],
    deal: "Gym equipment 40% off",
  },
  {
    slug: "taj-sports-wheeled-kit-bag", img: "sg-kitbag", name: "Taj Sports Wheeled Cricket Kit Bag", brand: "Taj Sports",
    category: "sports", sub: "cricket", mrp: 4399, online: 1886,
    highlights: ["Fits a full kit", "Trolley wheels", "Tough black finish"],
    description: "Wheel your whole kit to the ground in one bag.",
    tags: ["cricket", "kit bag", "bag"],
  },
  {
    slug: "sg-t900-kashmir-willow-bat", img: "smart-bat", name: "SG T‑900 Kashmir Willow Cricket Bat", brand: "SG",
    category: "sports", sub: "cricket", mrp: 1899, online: 1709,
    highlights: ["Kashmir willow", "Short handle", "For players 15+"],
    description: "A well-balanced bat for gully cricket and club nets.",
    tags: ["cricket", "bat"],
  },

  /* ------------------------------ Wellness ------------------------------ */
  {
    slug: "philips-bt3101-beard-trimmer", img: "trimmer", name: "Philips BT3101 Beard Trimmer", brand: "Philips",
    category: "wellness", sub: "grooming", mrp: 1695, online: 1295,
    highlights: ["Lift & Trim comb", "Even trim in one pass", "Rechargeable"],
    description: "A precise beard trimmer. Trimmers and personal care up to 60% off.",
    tags: ["trimmer", "grooming"],
    deal: "Trimmers up to 60% off",
  },
  {
    slug: "philips-thermoprotect-hair-dryer", img: "hair-dryer", name: "Philips ThermoProtect Hair Dryer, 1000W", brand: "Philips",
    category: "wellness", sub: "grooming", mrp: 1095, online: 976,
    highlights: ["1000W", "ThermoProtect temperature", "Foldable handle"],
    description: "A compact, travel-friendly dryer that is gentle on hair.",
    tags: ["hair dryer", "beauty"],
  },
  {
    slug: "agaro-primo-massage-gun", img: "agaro-gun", name: "AGARO Primo Massage Gun", brand: "AGARO",
    category: "wellness", sub: "massagers", mrp: 2499, online: 719,
    highlights: ["4 heads, 6 speeds", "Rechargeable", "Neck, back and legs"],
    description: "Deep-tissue relief after workouts or long days.",
    tags: ["massager", "massage gun"],
  },
  {
    slug: "agaro-foot-calf-leg-massager", img: "foot-massager", name: "AGARO Foot, Calf & Leg Massager", brand: "AGARO",
    category: "wellness", sub: "massagers", mrp: 25281, online: 8099,
    highlights: ["Rolling and kneading", "Feet, calves and legs", "Adjustable intensity"],
    description: "A full leg massager to relax tired feet and calves at home.",
    tags: ["foot massager", "massager"],
  },

  /* ------------------------------ Gifts ------------------------------ */
  {
    slug: "meenakari-wooden-dry-fruit-box", img: "gift-combo", name: "Meenakari Wooden Dry Fruit Box", brand: "Penson",
    category: "gifts", sub: "hampers", mrp: 499, online: 233,
    highlights: ["Hand-painted meenakari", "Glass jar inside", "Festive and corporate gifting"],
    description: "A Jaipur-style gift box for Diwali, weddings and return gifts. Ask about bulk orders.",
    tags: ["gift", "hamper", "diwali", "corporate gift", "dry fruit"],
  },
];

export const PRODUCTS: Product[] = RAW.map((p) => {
  const m = MEDIA[p.img] ?? { images: [], bg: 255 };
  return { ...p, price: p.price ?? storePrice(p.online), images: m.images, bg: m.bg };
});

export const productBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);

export const BRANDS = Array.from(new Set(PRODUCTS.map((p) => p.brand))).sort((a, b) => a.localeCompare(b));

export const discountOf = (p: Pick<Product, "mrp" | "price">) => Math.round(((p.mrp - p.price) / p.mrp) * 100);

export const leadImage = (key: string) => MEDIA[key]?.images[0];

/** Lead image path for a MEDIA key (used by the admin seed). */
export const MEDIA_LEAD = (key: string) => MEDIA[key]?.images[0];
