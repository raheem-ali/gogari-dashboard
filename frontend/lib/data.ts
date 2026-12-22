// Sample catalogue for the frontend (no backend yet).
// All products, prices, ratings, sold counts and shop names are SAMPLES, not
// real sales or reviews. Replace with the real API (products, sellers, homepage
// content) when the backend is ready.

export const CURRENCY = "PKR";
export const money = (n: number) => `${CURRENCY} ${n.toLocaleString("en-US")}`;

import type { DeliverySettings } from "./delivery";

const img = (f: string) => `/gogari/${f}`;
/** 600px copy of a product photo, for cards and lists. */
export const thumb = (src: string) => src.replace("/gogari/", "/gogari/t/");

export type Category = { slug: string; name: string; image: string; subs: { slug: string; name: string }[] };
export type Occasion = { slug: string; name: string; icon: string };
export type Collection = { slug: string; name: string; image: string };
export type Seller = {
  slug: string;
  name: string;
  city: string;
  about: string;
  /** Orders for this shop are emailed here by the backend. */
  orderEmail: string;
  logoText: string;
  /** Checked by the Gogari team. */
  verified: boolean;
  rating: number;
  reviews: number;
  joined: number;
  /** Set by the seller: charge per city. */
  delivery: DeliverySettings;
};
export type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAt?: number;
  images: string[];
  category: string;
  /** Sub-category slug (see categories[].subs). */
  sub: string;
  /** Main material, used by the Material filter. */
  material: string;
  fit?: string;
  /** Average rating and number of ratings (sample values). */
  rating: number;
  reviews: number;
  sold: number;
  occasions: string[];
  collection?: string;
  seller: string;
  sizes: string[];
  colors: { name: string; hex: string }[];
  stock: number;
  fabric: string;
  description: string;
  newArrival?: boolean;
  /** In today's deals. */
  flash?: boolean;
  createdAt: number;
};

export const categories: Category[] = [
  { slug: "shirts", name: "Shirts", image: img("cat-shirts.jpg"), subs: [{ slug: "formal-shirts", name: "Formal Shirts" }, { slug: "casual-shirts", name: "Casual Shirts" }, { slug: "linen-shirts", name: "Linen Shirts" }] },
  { slug: "t-shirts", name: "T-Shirts & Polos", image: img("cat-tees.jpg"), subs: [{ slug: "t-shirts", name: "T-Shirts" }, { slug: "polos", name: "Polos" }, { slug: "henleys", name: "Henleys" }] },
  { slug: "trousers", name: "Trousers", image: img("cat-trousers.jpg"), subs: [{ slug: "chinos", name: "Chinos" }, { slug: "cargo-pants", name: "Cargo Pants" }] },
  { slug: "jeans", name: "Jeans", image: img("cat-jeans.jpg"), subs: [{ slug: "slim-jeans", name: "Slim Jeans" }, { slug: "black-jeans", name: "Black Jeans" }] },
  { slug: "outerwear", name: "Jackets", image: img("cat-outerwear.jpg"), subs: [{ slug: "leather-jackets", name: "Leather Jackets" }, { slug: "denim-jackets", name: "Denim Jackets" }, { slug: "puffer-jackets", name: "Puffer Jackets" }] },
  { slug: "knitwear", name: "Sweaters & Hoodies", image: img("p-knit-cream.jpg"), subs: [{ slug: "sweaters", name: "Sweaters" }, { slug: "sweatshirts", name: "Sweatshirts" }, { slug: "hoodies", name: "Hoodies" }] },
  { slug: "traditional", name: "Traditional Wear", image: img("cat-traditional.jpg"), subs: [{ slug: "kurta", name: "Kurta" }, { slug: "kameez-shalwar", name: "Kameez Shalwar" }, { slug: "waistcoats", name: "Waistcoats" }, { slug: "sherwani", name: "Sherwani" }] },
  { slug: "suits", name: "Suits & Blazers", image: img("p-suit-black.jpg"), subs: [{ slug: "suits", name: "Suits" }, { slug: "blazers", name: "Blazers" }] },
  { slug: "footwear", name: "Footwear", image: img("cat-footwear.jpg"), subs: [{ slug: "formal-shoes", name: "Formal Shoes" }, { slug: "loafers", name: "Loafers" }, { slug: "boots", name: "Boots" }, { slug: "sneakers", name: "Sneakers" }, { slug: "sandals", name: "Sandals" }] },
  { slug: "activewear", name: "Activewear", image: img("p-tank-2.jpg"), subs: [{ slug: "tank-tops", name: "Tank Tops" }, { slug: "gym-tees", name: "Gym Tees" }] },
  { slug: "accessories", name: "Accessories", image: img("cat-accessories.jpg"), subs: [{ slug: "belts", name: "Belts" }, { slug: "wallets", name: "Wallets" }, { slug: "sunglasses", name: "Sunglasses" }] },
  { slug: "watches", name: "Watches", image: img("p-watch-black.jpg"), subs: [{ slug: "casual-watches", name: "Casual Watches" }, { slug: "dress-watches", name: "Dress Watches" }] },
];

export const occasions: Occasion[] = [
  { slug: "everyday", name: "Everyday", icon: "calendar" },
  { slug: "office", name: "Office", icon: "briefcase" },
  { slug: "eid", name: "Eid & Festive", icon: "party" },
  { slug: "weekend", name: "Weekend", icon: "palm" },
  { slug: "wedding", name: "Wedding", icon: "rings" },
  { slug: "gifting", name: "Gifting", icon: "gift" },
];

export const collections: Collection[] = [
  { slug: "eid-edit", name: "The Eid Edit", image: img("p-navy-sit.jpg") },
  { slug: "office-essentials", name: "Office Essentials", image: img("p-oxford.jpg") },
  { slug: "winter-layers", name: "Winter Layers", image: img("p-puffer.jpg") },
];

export const sellers: Seller[] = [
  { slug: "darzi-and-co", name: "Darzi & Co.", city: "Lahore", verified: true, rating: 4.6, reviews: 412, joined: 2024, logoText: "DARZI & CO.", orderEmail: "orders@darzi-and-co.example", about: "Tailored shirts and trousers cut in Lahore, in small runs.", delivery: { rates: { Lahore: 150, Faisalabad: 250, Sialkot: 250, Islamabad: 300, Rawalpindi: 300, Karachi: 400 }, otherCities: 400, freeFrom: 12000, days: "3–5 days" } },
  { slug: "karigar-studio", name: "Karigar Studio", city: "Karachi", verified: true, rating: 4.8, reviews: 655, joined: 2023, logoText: "KARIGAR", orderEmail: "orders@karigar-studio.example", about: "Kurtas and kameez shalwar with quiet, hand-finished details.", delivery: { rates: { Karachi: 200, Hyderabad: 300, Lahore: 350, Islamabad: 400, Rawalpindi: 400 }, otherCities: 450, freeFrom: 10000, days: "2–4 days" } },
  { slug: "northline", name: "Northline Outfitters", city: "Islamabad", verified: true, rating: 4.4, reviews: 238, joined: 2025, logoText: "NORTHLINE", orderEmail: "orders@northline.example", about: "Jackets and layers made for northern winters.", delivery: { rates: { Islamabad: 150, Rawalpindi: 150, Peshawar: 300, Lahore: 300, Karachi: 450 }, otherCities: null, freeFrom: 15000, days: "2–5 days" } },
  { slug: "atlas-denim", name: "Atlas Denim", city: "Faisalabad", verified: true, rating: 4.3, reviews: 520, joined: 2024, logoText: "ATLAS DENIM", orderEmail: "orders@atlas-denim.example", about: "Jeans, tees and denim jackets from a Faisalabad mill.", delivery: { rates: { Faisalabad: 0, Lahore: 200, Multan: 250, Karachi: 400, Quetta: null }, otherCities: 350, days: "3–6 days" } },
  { slug: "stride-leather", name: "Stride Leather", city: "Sialkot", verified: true, rating: 4.7, reviews: 389, joined: 2023, logoText: "STRIDE", orderEmail: "orders@stride-leather.example", about: "Hand-lasted leather shoes and boots from Sialkot.", delivery: { rates: { Sialkot: 0, Lahore: 200, Islamabad: 250, Karachi: 350 }, otherCities: 350, days: "4–6 days" } },
  { slug: "regal-sadar", name: "Regal Sadar Tailors", city: "Rawalpindi", verified: true, rating: 4.7, reviews: 301, joined: 2023, logoText: "REGAL SADAR", orderEmail: "orders@regal-sadar.example", about: "Suits, blazers and sherwanis from Saddar, Rawalpindi.", delivery: { rates: { Rawalpindi: 0, Islamabad: 150, Lahore: 350, Karachi: 500 }, otherCities: 500, freeFrom: 20000, days: "4–7 days" } },
  { slug: "loom-and-layer", name: "Loom & Layer", city: "Multan", verified: true, rating: 4.2, reviews: 276, joined: 2025, logoText: "LOOM & LAYER", orderEmail: "orders@loom-and-layer.example", about: "Knits, polos and everyday basics from Multan cotton.", delivery: { rates: { Multan: 100, Lahore: 200, Karachi: 250, Faisalabad: 200 }, otherCities: 300, freeFrom: 5000, days: "2–5 days" } },
  { slug: "khyber-footworks", name: "Khyber Footworks", city: "Peshawar", verified: false, rating: 4.5, reviews: 198, joined: 2025, logoText: "KHYBER", orderEmail: "orders@khyber-footworks.example", about: "Sandals, sneakers and easy shoes made in Peshawar.", delivery: { rates: { Peshawar: 100, Islamabad: 250, Rawalpindi: 250, Lahore: 350, Karachi: 450 }, otherCities: 450, freeFrom: 9000, days: "3–6 days" } },
  { slug: "meridian-time", name: "Meridian Time", city: "Karachi", verified: true, rating: 4.6, reviews: 344, joined: 2024, logoText: "MERIDIAN", orderEmail: "orders@meridian-time.example", about: "Watches, sunglasses and small leather goods.", delivery: { rates: { Karachi: 0, Hyderabad: 150, Lahore: 250, Islamabad: 250 }, otherCities: 300, freeFrom: 6000, days: "1–3 days" } },
  { slug: "fitline", name: "Fitline Active", city: "Lahore", verified: false, rating: 4.1, reviews: 143, joined: 2026, logoText: "FITLINE", orderEmail: "orders@fitline.example", about: "Training tops and shorts for the gym and the ground.", delivery: { rates: { Lahore: 120, Faisalabad: 180, Karachi: 250 }, otherCities: 300, freeFrom: 4000, days: "2–4 days" } },
];

const S = ["S", "M", "L", "XL", "XXL"];
const W = ["30", "32", "34", "36", "38"];
const F = ["40", "41", "42", "43", "44", "45"];
const day = 86_400_000;
const T = Date.UTC(2026, 11, 10);

export const products: Product[] = [
  { id: "m1", slug: "white-oxford-shirt", name: "White Oxford Shirt", price: 4200, images: [img("p-oxford.jpg"), img("cat-shirts.jpg")], category: "shirts", sub: "formal-shirts", material: "Cotton", fit: "Regular", rating: 4.6, reviews: 128, sold: 640, occasions: ["office", "everyday"], collection: "office-essentials", seller: "darzi-and-co", sizes: S, colors: [{ name: "White", hex: "#F4F2EC" }, { name: "Sky", hex: "#BCD0E3" }], stock: 14, fabric: "100% cotton oxford", description: "A crisp oxford shirt with a button-down collar and a regular fit. Wears well tucked or untucked.", newArrival: true, createdAt: T },
  { id: "m2", slug: "essential-crew-tee", name: "Essential Crew Tee", price: 1800, compareAt: 2400, images: [img("p-tee.jpg"), img("cat-tees.jpg")], category: "t-shirts", sub: "t-shirts", material: "Cotton", fit: "Regular", rating: 4.4, reviews: 311, sold: 1850, occasions: ["everyday", "weekend"], seller: "atlas-denim", sizes: S, colors: [{ name: "White", hex: "#F5F5F2" }, { name: "Black", hex: "#1B1B1B" }], stock: 40, fabric: "Combed cotton jersey", description: "A heavyweight crew neck tee that keeps its shape after washing.", newArrival: true, createdAt: T - day },
  { id: "m3", slug: "pleated-chino-trousers", name: "Pleated Chino Trousers", price: 4800, images: [img("p-chino.jpg"), img("cat-trousers.jpg")], category: "trousers", sub: "chinos", material: "Cotton", fit: "Relaxed", rating: 4.3, reviews: 74, sold: 290, occasions: ["office", "weekend"], collection: "office-essentials", seller: "darzi-and-co", sizes: W, colors: [{ name: "Stone", hex: "#C7B49A" }], stock: 9, fabric: "Cotton twill", description: "Single-pleat chinos with a relaxed leg and a clean hem.", newArrival: true, createdAt: T - 2 * day },
  { id: "m4", slug: "slim-indigo-jeans", name: "Slim Indigo Jeans", price: 5200, images: [img("p-jeans.jpg"), img("cat-jeans.jpg")], category: "jeans", sub: "slim-jeans", material: "Denim", fit: "Slim", rating: 4.5, reviews: 206, sold: 980, occasions: ["everyday", "weekend"], seller: "atlas-denim", sizes: W, colors: [{ name: "Mid Blue", hex: "#5A7FA6" }], stock: 18, fabric: "Stretch denim", description: "Slim through the thigh with a tapered leg. Light stretch for all-day wear.", createdAt: T - 6 * day },
  { id: "m5", slug: "leather-biker-jacket", name: "Leather Biker Jacket", price: 24000, compareAt: 28000, images: [img("p-biker.jpg"), img("cat-outerwear.jpg")], category: "outerwear", sub: "leather-jackets", material: "Leather", fit: "Regular", rating: 4.8, reviews: 59, sold: 130, occasions: ["weekend"], collection: "winter-layers", seller: "northline", sizes: S, colors: [{ name: "Black", hex: "#1A1716" }], stock: 3, fabric: "Lambskin leather", description: "A classic biker jacket in soft lambskin with an asymmetric zip.", newArrival: true, createdAt: T - 3 * day },
  { id: "m6", slug: "olive-kurta-shalwar", name: "Olive Kurta Shalwar", price: 7800, images: [img("p-olive-kurta.jpg"), img("cat-traditional.jpg")], category: "traditional", sub: "kameez-shalwar", material: "Wash & Wear", fit: "Regular", rating: 4.7, reviews: 164, sold: 720, occasions: ["eid", "everyday"], collection: "eid-edit", seller: "karigar-studio", sizes: S, colors: [{ name: "Olive", hex: "#6E6A3E" }], stock: 11, fabric: "Wash and wear", description: "Olive kurta with a band collar and matching shalwar.", newArrival: true, createdAt: T - day },
  { id: "m7", slug: "navy-kameez-shalwar", name: "Navy Kameez Shalwar", price: 8400, images: [img("p-navy-kameez.jpg"), img("p-navy-sit.jpg")], category: "traditional", sub: "kameez-shalwar", material: "Cotton", fit: "Regular", rating: 4.9, reviews: 188, sold: 810, occasions: ["eid", "wedding", "gifting"], collection: "eid-edit", seller: "karigar-studio", sizes: S, colors: [{ name: "Navy", hex: "#1F2C55" }], stock: 7, fabric: "Cotton blend", description: "Deep navy kameez shalwar with a collar and cuffs. Smart for Eid and family events.", newArrival: true, createdAt: T - 2 * day },
  { id: "m8", slug: "beige-cotton-kurta", name: "Beige Cotton Kurta", price: 6200, images: [img("p-beige-kurta.jpg")], category: "traditional", sub: "kurta", material: "Cotton", fit: "Regular", rating: 4.5, reviews: 92, sold: 410, occasions: ["eid", "everyday"], collection: "eid-edit", seller: "karigar-studio", sizes: S, colors: [{ name: "Beige", hex: "#D7C3A0" }], stock: 0, fabric: "Cotton", description: "Light cotton kurta in beige with a mandarin collar.", createdAt: T - 10 * day },
  { id: "m9", slug: "denim-trucker-jacket", name: "Denim Trucker Jacket", price: 7600, images: [img("p-trucker.jpg"), img("p-denim.jpg")], category: "outerwear", sub: "denim-jackets", material: "Denim", fit: "Boxy", rating: 4.2, reviews: 67, sold: 240, occasions: ["weekend", "everyday"], seller: "atlas-denim", sizes: S, colors: [{ name: "Light Wash", hex: "#8FB0CF" }], stock: 12, fabric: "Rigid denim", description: "A light-wash trucker jacket with chest pockets. Layers over tees and knits.", createdAt: T - 8 * day },
  { id: "m10", slug: "camp-collar-shirt", name: "Camp Collar Shirt", price: 3600, images: [img("p-camp.jpg")], category: "shirts", sub: "casual-shirts", material: "Viscose", fit: "Boxy", rating: 3.9, reviews: 41, sold: 160, occasions: ["weekend"], seller: "darzi-and-co", sizes: S, colors: [{ name: "White Print", hex: "#EFECE6" }], stock: 10, fabric: "Viscose", description: "Short-sleeve camp collar shirt with a small chest print. Boxy fit.", createdAt: T - 12 * day },
  { id: "m11", slug: "quilted-puffer-jacket", name: "Quilted Puffer Jacket", price: 12500, images: [img("p-puffer.jpg")], category: "outerwear", sub: "puffer-jackets", material: "Nylon", fit: "Regular", rating: 4.6, reviews: 83, sold: 310, occasions: ["everyday"], collection: "winter-layers", seller: "northline", sizes: S, colors: [{ name: "Slate Blue", hex: "#7D8FB8" }], stock: 6, fabric: "Nylon shell, synthetic fill", description: "Warm, light puffer with a high collar and zip pockets.", newArrival: true, createdAt: T - 4 * day },
  { id: "m12", slug: "linen-half-sleeve-shirt", name: "Linen Half-Sleeve Shirt", price: 3900, images: [img("p-linen.jpg")], category: "shirts", sub: "linen-shirts", material: "Linen", fit: "Regular", rating: 4.3, reviews: 57, sold: 225, occasions: ["weekend", "everyday"], seller: "darzi-and-co", sizes: S, colors: [{ name: "Grey", hex: "#B7B4AE" }], stock: 13, fabric: "Linen blend", description: "Breathable linen-blend shirt for warm days.", createdAt: T - 9 * day },
  { id: "m13", slug: "brown-leather-boots", name: "Brown Leather Boots", price: 11800, images: [img("p-chelsea.jpg")], category: "footwear", sub: "boots", material: "Leather", rating: 4.7, reviews: 102, sold: 350, occasions: ["weekend", "everyday"], collection: "winter-layers", seller: "stride-leather", sizes: F, colors: [{ name: "Brown", hex: "#5B3A26" }], stock: 8, fabric: "Full-grain leather, rubber sole", description: "Lace-up leather boots with a grippy rubber sole.", createdAt: T - 5 * day },
  { id: "m14", slug: "suede-penny-loafers", name: "Suede Penny Loafers", price: 8900, images: [img("p-loafer.jpg"), img("cat-footwear.jpg")], category: "footwear", sub: "loafers", material: "Suede", rating: 4.6, reviews: 119, sold: 470, occasions: ["office", "wedding", "gifting"], seller: "stride-leather", sizes: F, colors: [{ name: "Tan", hex: "#8A5A3A" }, { name: "Black", hex: "#151515" }], stock: 10, fabric: "Suede and leather", description: "Hand-stitched penny loafers. Leather lining and sole.", newArrival: true, createdAt: T - 2 * day },
  { id: "m15", slug: "white-band-collar-shirt", name: "White Band-Collar Shirt", price: 4400, images: [img("p-mandarin.jpg")], category: "shirts", sub: "formal-shirts", material: "Cotton", fit: "Slim", rating: 4.4, reviews: 63, sold: 280, occasions: ["office", "eid"], seller: "darzi-and-co", sizes: S, colors: [{ name: "White", hex: "#F4F2EC" }], stock: 9, fabric: "Cotton poplin", description: "Band collar shirt in white poplin. Pairs with trousers or shalwar.", createdAt: T - 7 * day },
  { id: "m16", slug: "black-leather-derbies", name: "Black Leather Derbies", price: 9800, images: [img("p-derby.jpg")], category: "footwear", sub: "formal-shoes", material: "Leather", rating: 4.5, reviews: 96, sold: 390, occasions: ["office", "wedding"], collection: "office-essentials", seller: "stride-leather", sizes: F, colors: [{ name: "Black", hex: "#141414" }], stock: 5, fabric: "Polished calf leather", description: "Plain-toe derbies in polished leather for office and formal wear.", createdAt: T - 11 * day },
  { id: "m17", slug: "leather-belt-set", name: "Leather Belt Set", price: 2900, images: [img("cat-accessories.jpg")], category: "accessories", sub: "belts", material: "Leather", rating: 4.2, reviews: 148, sold: 760, occasions: ["gifting", "office"], seller: "stride-leather", sizes: ["32", "34", "36", "38"], colors: [{ name: "Dark Brown", hex: "#3E2A1E" }], stock: 20, fabric: "Leather", description: "Reversible leather belt with a brushed buckle. Gift boxed.", createdAt: T - 13 * day },
  { id: "m18", slug: "polo-blue", name: "Classic Pique Polo", price: 2600, compareAt: 3400, images: [img("p-polo-blue.jpg")], category: "t-shirts", sub: "polos", material: "Cotton", fit: "Regular", rating: 4.4, reviews: 172, sold: 905, occasions: ["everyday", "office"], seller: "loom-and-layer", sizes: S, colors: [{ name: "Blue", hex: "#4F93DD" }], stock: 32, fabric: "Cotton pique", description: "Sky blue polo in breathable pique with a ribbed collar and two-button placket.", flash: true, createdAt: T - 14 * day },
  { id: "m19", slug: "oversized-resort-polo", name: "Oversized Resort Polo", price: 2900, images: [img("p-polo-sand.jpg")], category: "t-shirts", sub: "polos", material: "Cotton", fit: "Relaxed", rating: 4.1, reviews: 48, sold: 190, occasions: ["weekend", "everyday"], seller: "loom-and-layer", sizes: S, colors: [{ name: "Sand", hex: "#CDBFA9" }], stock: 21, fabric: "Cotton blend", description: "Open collar polo with dropped shoulders and a boxy body.", newArrival: true, createdAt: T - 2 * day },
  { id: "m20", slug: "short-sleeve-henley", name: "Short-Sleeve Henley", price: 2200, compareAt: 2800, images: [img("p-henley.jpg")], category: "t-shirts", sub: "henleys", material: "Cotton", fit: "Regular", rating: 4.2, reviews: 66, sold: 310, occasions: ["weekend", "everyday"], seller: "loom-and-layer", sizes: S, colors: [{ name: "Sand", hex: "#CDBFA9" }], stock: 18, fabric: "Slub cotton", description: "Soft slub henley with a three-button neck.", createdAt: T - 16 * day },
  { id: "m21", slug: "mint-relaxed-tee", name: "Relaxed Mint Tee", price: 1900, images: [img("p-tee-mint.jpg")], category: "t-shirts", sub: "t-shirts", material: "Cotton", fit: "Relaxed", rating: 3.9, reviews: 39, sold: 175, occasions: ["weekend"], seller: "atlas-denim", sizes: S, colors: [{ name: "Mint", hex: "#BFE0D6" }], stock: 27, fabric: "Cotton jersey", description: "Washed mint tee with a relaxed shoulder.", newArrival: true, createdAt: T - 4 * day },
  { id: "m22", slug: "pink-formal-shirt", name: "Pink Formal Shirt", price: 3800, compareAt: 4900, images: [img("p-pink-shirt.jpg")], category: "shirts", sub: "formal-shirts", material: "Cotton", fit: "Slim", rating: 4.5, reviews: 131, sold: 580, occasions: ["office", "wedding"], seller: "darzi-and-co", sizes: S, colors: [{ name: "Pink", hex: "#EDB4CC" }], stock: 16, fabric: "Easy-iron cotton", description: "A slim formal shirt in soft pink with a semi-spread collar.", flash: true, createdAt: T - 18 * day },
  { id: "m23", slug: "charcoal-casual-shirt", name: "Charcoal Casual Shirt", price: 3400, images: [img("p-charcoal-shirt.jpg")], category: "shirts", sub: "casual-shirts", material: "Cotton", fit: "Regular", rating: 4.2, reviews: 54, sold: 260, occasions: ["everyday", "weekend"], seller: "darzi-and-co", sizes: S, colors: [{ name: "Grey", hex: "#8C8C8A" }], stock: 22, fabric: "Brushed cotton", description: "Dark casual shirt with chest pockets. Good with the sleeves rolled.", createdAt: T - 19 * day },
  { id: "m24", slug: "black-utility-shirt", name: "Black Utility Shirt", price: 3700, compareAt: 4300, images: [img("p-black-fit.jpg")], category: "shirts", sub: "casual-shirts", material: "Cotton", fit: "Slim", rating: 4.3, reviews: 71, sold: 305, occasions: ["weekend", "everyday"], seller: "atlas-denim", sizes: S, colors: [{ name: "Black", hex: "#1A1A1A" }], stock: 12, fabric: "Cotton twill", description: "Black twill shirt with twin pockets, cut slim.", createdAt: T - 20 * day },
  { id: "m25", slug: "white-linen-kurta-shirt", name: "White Linen Shirt", price: 4100, images: [img("p-white-linen.jpg")], category: "shirts", sub: "linen-shirts", material: "Linen", fit: "Relaxed", rating: 4.4, reviews: 45, sold: 170, occasions: ["eid", "weekend"], seller: "karigar-studio", sizes: S, colors: [{ name: "White", hex: "#F5F5F2" }], stock: 14, fabric: "Linen blend", description: "Airy white linen-blend shirt for hot days.", newArrival: true, createdAt: T - 2 * day },
  { id: "m26", slug: "olive-slim-trousers", name: "Olive Slim Trousers", price: 4300, compareAt: 5200, images: [img("p-olive-trouser.jpg")], category: "trousers", sub: "chinos", material: "Cotton", fit: "Slim", rating: 4.4, reviews: 88, sold: 365, occasions: ["office", "everyday"], seller: "darzi-and-co", sizes: W, colors: [{ name: "Olive", hex: "#6E6A3E" }], stock: 19, fabric: "Stretch cotton", description: "Slim olive trousers with a little stretch.", createdAt: T - 22 * day },
  { id: "m27", slug: "black-cargo-pants", name: "Black Cargo Pants", price: 3900, compareAt: 5200, images: [img("p-cargo-black.jpg")], category: "trousers", sub: "cargo-pants", material: "Cotton", fit: "Relaxed", rating: 4.3, reviews: 142, sold: 690, occasions: ["weekend", "everyday"], seller: "fitline", sizes: W, colors: [{ name: "Black", hex: "#1A1A1A" }], stock: 25, fabric: "Ripstop cotton", description: "Six-pocket cargos with an elasticated hem.", flash: true, createdAt: T - 23 * day },
  { id: "m28", slug: "brown-wide-cargos", name: "Brown Wide-Leg Cargos", price: 4200, images: [img("p-cargo-brown.jpg")], category: "trousers", sub: "cargo-pants", material: "Cotton", fit: "Relaxed", rating: 3.6, reviews: 37, sold: 150, occasions: ["weekend"], seller: "atlas-denim", sizes: W, colors: [{ name: "Brown", hex: "#5B3A26" }], stock: 11, fabric: "Cotton canvas", description: "Wide-leg canvas cargos with deep side pockets.", newArrival: true, createdAt: T - 5 * day },
  { id: "m29", slug: "black-skinny-jeans", name: "Black Tapered Jeans", price: 4900, compareAt: 6100, images: [img("p-black-fit.jpg")], category: "jeans", sub: "black-jeans", material: "Denim", fit: "Slim", rating: 4.3, reviews: 117, sold: 540, occasions: ["everyday", "weekend"], seller: "atlas-denim", sizes: W, colors: [{ name: "Black", hex: "#1A1A1A" }], stock: 20, fabric: "Stretch denim", description: "Deep black tapered jeans that keep their colour.", createdAt: T - 25 * day },
  { id: "m30", slug: "blue-crew-sweater", name: "Blue Crew Neck Sweater", price: 4600, compareAt: 5900, images: [img("p-knit-blue.jpg")], category: "knitwear", sub: "sweaters", material: "Wool Blend", fit: "Regular", rating: 4.6, reviews: 99, sold: 420, occasions: ["office", "everyday"], seller: "loom-and-layer", sizes: S, colors: [{ name: "Blue", hex: "#4F93DD" }], stock: 17, fabric: "Wool blend", description: "Mid-weight crew neck sweater in dusty blue.", flash: true, createdAt: T - 26 * day },
  { id: "m31", slug: "navy-fine-knit", name: "Navy Fine-Knit Sweater", price: 4400, images: [img("p-knit-navy.jpg")], category: "knitwear", sub: "sweaters", material: "Cotton", fit: "Slim", rating: 4.5, reviews: 81, sold: 330, occasions: ["office"], seller: "loom-and-layer", sizes: S, colors: [{ name: "Navy", hex: "#1F2C55" }], stock: 23, fabric: "Cotton knit", description: "Fine-gauge sweater that layers neatly over a shirt.", createdAt: T - 27 * day },
  { id: "m32", slug: "black-roll-neck", name: "Black Roll Neck", price: 3900, images: [img("p-turtleneck.jpg")], category: "knitwear", sub: "sweaters", material: "Cotton", fit: "Slim", rating: 4.4, reviews: 62, sold: 245, occasions: ["weekend", "office"], seller: "loom-and-layer", sizes: S, colors: [{ name: "Black", hex: "#1A1A1A" }], stock: 15, fabric: "Cotton rib", description: "Close-fitting roll neck in ribbed cotton.", newArrival: true, createdAt: T - 3 * day },
  { id: "m33", slug: "cream-raglan-sweater", name: "Cream Raglan Sweater", price: 5400, images: [img("p-knit-cream.jpg")], category: "knitwear", sub: "sweaters", material: "Wool Blend", fit: "Relaxed", rating: 4.7, reviews: 44, sold: 160, occasions: ["weekend", "gifting"], seller: "northline", sizes: S, colors: [{ name: "Cream", hex: "#EEE6D3" }], stock: 9, fabric: "Wool blend", description: "Chunky raglan sweater with contrast sleeves.", newArrival: true, createdAt: T - 4 * day },
  { id: "m34", slug: "black-sweatshirt", name: "Heavyweight Sweatshirt", price: 3600, compareAt: 4500, images: [img("p-sweat-black.jpg")], category: "knitwear", sub: "sweatshirts", material: "Fleece", fit: "Regular", rating: 4.4, reviews: 134, sold: 610, occasions: ["everyday"], seller: "northline", sizes: S, colors: [{ name: "Black", hex: "#1A1A1A" }], stock: 28, fabric: "Brushed fleece", description: "Heavy fleece sweatshirt with a clean crew neck.", createdAt: T - 30 * day },
  { id: "m35", slug: "colour-block-sweatshirt", name: "Colour-Block Sweatshirt", price: 3300, compareAt: 3900, images: [img("p-sweat-block.jpg")], category: "knitwear", sub: "sweatshirts", material: "Fleece", fit: "Regular", rating: 3.7, reviews: 52, sold: 215, occasions: ["weekend"], seller: "atlas-denim", sizes: S, colors: [{ name: "Black", hex: "#1A1A1A" }], stock: 13, fabric: "Cotton fleece", description: "Panelled sweatshirt in black and grey.", createdAt: T - 31 * day },
  { id: "m36", slug: "pullover-hoodie", name: "Everyday Pullover Hoodie", price: 4200, compareAt: 5600, images: [img("p-hoodie.jpg")], category: "knitwear", sub: "hoodies", material: "Fleece", fit: "Relaxed", rating: 4.5, reviews: 221, sold: 1120, occasions: ["everyday", "weekend"], seller: "northline", sizes: S, colors: [{ name: "Grey", hex: "#8C8C8A" }], stock: 30, fabric: "Cotton fleece", description: "Grey pullover hoodie with a lined hood and front pocket.", flash: true, createdAt: T - 32 * day },
  { id: "m37", slug: "brown-leather-jacket", name: "Brown Leather Jacket", price: 22500, compareAt: 27500, images: [img("p-jacket-brown.jpg")], category: "outerwear", sub: "leather-jackets", material: "Leather", fit: "Regular", rating: 4.7, reviews: 38, sold: 95, occasions: ["weekend"], seller: "northline", sizes: S, colors: [{ name: "Brown", hex: "#5B3A26" }], stock: 4, fabric: "Sheep leather", description: "Quilted-shoulder leather jacket in deep brown.", createdAt: T - 33 * day },
  { id: "m38", slug: "navy-cotton-kurta", name: "Navy Cotton Kurta", price: 5800, compareAt: 6900, images: [img("p-kurta-navy.jpg")], category: "traditional", sub: "kurta", material: "Cotton", fit: "Regular", rating: 4.7, reviews: 203, sold: 940, occasions: ["eid", "everyday"], seller: "karigar-studio", sizes: S, colors: [{ name: "Navy", hex: "#1F2C55" }], stock: 24, fabric: "Cotton", description: "Navy kurta with a band collar and side slits.", flash: true, createdAt: T - 34 * day },
  { id: "m39", slug: "clay-kurta", name: "Clay Band-Collar Kurta", price: 5400, images: [img("p-kurta-clay.jpg")], category: "traditional", sub: "kurta", material: "Wash & Wear", fit: "Regular", rating: 4.5, reviews: 87, sold: 360, occasions: ["eid", "everyday"], seller: "karigar-studio", sizes: S, colors: [{ name: "Clay", hex: "#A07060" }], stock: 18, fabric: "Wash and wear", description: "Warm clay kurta in easy-care fabric.", newArrival: true, createdAt: T - 4 * day },
  { id: "m40", slug: "midnight-kurta-shalwar", name: "Midnight Kurta Shalwar", price: 8200, images: [img("p-kurta-long.jpg")], category: "traditional", sub: "kameez-shalwar", material: "Cotton", fit: "Relaxed", rating: 4.6, reviews: 73, sold: 280, occasions: ["eid", "weekend"], seller: "karigar-studio", sizes: S, colors: [{ name: "Navy", hex: "#1F2C55" }], stock: 10, fabric: "Cotton", description: "Loose two-piece kurta shalwar in midnight blue.", createdAt: T - 36 * day },
  { id: "m41", slug: "blue-kurta-shawl", name: "Blue Kurta with Shawl", price: 9600, compareAt: 11500, images: [img("p-kurta-shawl.jpg")], category: "traditional", sub: "kurta", material: "Cotton", fit: "Regular", rating: 4.8, reviews: 41, sold: 120, occasions: ["eid", "gifting", "wedding"], seller: "karigar-studio", sizes: S, colors: [{ name: "Blue", hex: "#4F93DD" }], stock: 6, fabric: "Cotton, wool shawl", description: "Blue kurta paired with a soft mustard shawl.", createdAt: T - 37 * day },
  { id: "m42", slug: "brown-waistcoat", name: "Brown Textured Waistcoat", price: 5900, compareAt: 7200, images: [img("p-waistcoat-brown.jpg")], category: "traditional", sub: "waistcoats", material: "Wool Blend", fit: "Regular", rating: 4.6, reviews: 94, sold: 370, occasions: ["eid", "wedding"], seller: "regal-sadar", sizes: S, colors: [{ name: "Brown", hex: "#5B3A26" }], stock: 14, fabric: "Wool blend", description: "Textured waistcoat with a band collar and flap pockets.", createdAt: T - 38 * day },
  { id: "m43", slug: "navy-waistcoat", name: "Navy Waistcoat", price: 5600, images: [img("p-waistcoat-navy.jpg")], category: "traditional", sub: "waistcoats", material: "Wool Blend", fit: "Regular", rating: 4.5, reviews: 76, sold: 295, occasions: ["eid", "wedding", "office"], seller: "regal-sadar", sizes: S, colors: [{ name: "Navy", hex: "#1F2C55" }], stock: 16, fabric: "Wool blend", description: "Plain navy waistcoat to wear over kameez shalwar.", createdAt: T - 39 * day },
  { id: "m44", slug: "ivory-sherwani", name: "Ivory Groom Sherwani", price: 48000, compareAt: 56000, images: [img("p-sherwani.jpg")], category: "traditional", sub: "sherwani", material: "Jamawar", fit: "Regular", rating: 4.9, reviews: 22, sold: 40, occasions: ["wedding"], seller: "regal-sadar", sizes: S, colors: [{ name: "Cream", hex: "#EEE6D3" }], stock: 3, fabric: "Jamawar", description: "Ivory sherwani with gold buttons. Turban and mala not included.", createdAt: T - 40 * day },
  { id: "m45", slug: "black-two-piece-suit", name: "Black Two-Piece Suit", price: 26500, compareAt: 32000, images: [img("p-suit-black.jpg")], category: "suits", sub: "suits", material: "Wool Blend", fit: "Slim", rating: 4.7, reviews: 108, sold: 310, occasions: ["office", "wedding"], seller: "regal-sadar", sizes: S, colors: [{ name: "Black", hex: "#1A1A1A" }], stock: 8, fabric: "Wool blend", description: "Single-breasted black suit, jacket and trousers.", createdAt: T - 41 * day },
  { id: "m46", slug: "sand-double-breasted-suit", name: "Sand Double-Breasted Suit", price: 29000, images: [img("p-suit-sand.jpg")], category: "suits", sub: "suits", material: "Cotton", fit: "Regular", rating: 4.6, reviews: 33, sold: 70, occasions: ["wedding"], seller: "regal-sadar", sizes: S, colors: [{ name: "Sand", hex: "#CDBFA9" }], stock: 5, fabric: "Cotton blend", description: "Double-breasted suit in warm sand for day weddings.", newArrival: true, createdAt: T - 5 * day },
  { id: "m47", slug: "charcoal-office-suit", name: "Charcoal Office Suit", price: 24500, compareAt: 28500, images: [img("p-suit-charcoal.jpg")], category: "suits", sub: "suits", material: "Wool Blend", fit: "Regular", rating: 4.5, reviews: 85, sold: 240, occasions: ["office"], seller: "regal-sadar", sizes: S, colors: [{ name: "Grey", hex: "#8C8C8A" }], stock: 9, fabric: "Wool blend", description: "Charcoal suit for work. Tie not included.", createdAt: T - 43 * day },
  { id: "m48", slug: "grey-tweed-blazer", name: "Grey Tweed Blazer", price: 15500, compareAt: 18900, images: [img("p-blazer-tweed.jpg")], category: "suits", sub: "blazers", material: "Wool Blend", fit: "Regular", rating: 4.6, reviews: 57, sold: 165, occasions: ["office", "weekend"], seller: "regal-sadar", sizes: S, colors: [{ name: "Grey", hex: "#8C8C8A" }], stock: 7, fabric: "Wool tweed", description: "Herringbone blazer that works with chinos or denim.", flash: true, createdAt: T - 44 * day },
  { id: "m49", slug: "tan-cap-toe-oxfords", name: "Tan Cap-Toe Oxfords", price: 10400, compareAt: 12900, images: [img("p-oxford-tan.jpg")], category: "footwear", sub: "formal-shoes", material: "Leather", rating: 4.7, reviews: 126, sold: 430, occasions: ["office", "wedding"], seller: "stride-leather", sizes: F, colors: [{ name: "Tan", hex: "#B5793F" }], stock: 11, fabric: "Calf leather", description: "Burnished tan oxfords with a stitched cap toe.", flash: true, createdAt: T - 45 * day },
  { id: "m50", slug: "black-penny-moccasins", name: "Black Leather Moccasins", price: 7900, images: [img("p-loafer-black.jpg")], category: "footwear", sub: "loafers", material: "Leather", rating: 4.5, reviews: 97, sold: 385, occasions: ["office", "everyday"], seller: "stride-leather", sizes: F, colors: [{ name: "Black", hex: "#1A1A1A" }], stock: 15, fabric: "Leather", description: "Easy slip-on moccasins in black leather.", createdAt: T - 46 * day },
  { id: "m51", slug: "white-striped-sneakers", name: "White Striped Sneakers", price: 5600, compareAt: 7200, images: [img("p-sneaker-white.jpg")], category: "footwear", sub: "sneakers", material: "Synthetic", rating: 4.2, reviews: 264, sold: 1340, occasions: ["everyday", "weekend"], seller: "khyber-footworks", sizes: F, colors: [{ name: "White", hex: "#F5F5F2" }], stock: 26, fabric: "Synthetic upper, rubber sole", description: "Clean white sneakers with a navy and red stripe.", flash: true, createdAt: T - 47 * day },
  { id: "m52", slug: "tan-leather-slides", name: "Tan Leather Slides", price: 3200, images: [img("p-slides-tan.jpg")], category: "footwear", sub: "sandals", material: "Leather", rating: 4.4, reviews: 118, sold: 520, occasions: ["weekend", "everyday"], seller: "khyber-footworks", sizes: F, colors: [{ name: "Tan", hex: "#B5793F" }], stock: 22, fabric: "Leather", description: "Wide-strap leather slides with a soft footbed.", newArrival: true, createdAt: T - 5 * day },
  { id: "m54", slug: "ribbed-gym-tank", name: "Ribbed Gym Tank", price: 1400, images: [img("p-tank-2.jpg")], category: "activewear", sub: "tank-tops", material: "Cotton", fit: "Slim", rating: 3.8, reviews: 93, sold: 410, occasions: ["everyday"], seller: "fitline", sizes: S, colors: [{ name: "Black", hex: "#1A1A1A" }], stock: 35, fabric: "Cotton rib", description: "Close-fitting ribbed tank.", createdAt: T - 50 * day },
  { id: "m55", slug: "camo-compression-tee", name: "Camo Compression Tee", price: 2300, compareAt: 3100, images: [img("p-gymtee.jpg")], category: "activewear", sub: "gym-tees", material: "Polyester", fit: "Slim", rating: 4.3, reviews: 109, sold: 495, occasions: ["everyday"], seller: "fitline", sizes: S, colors: [{ name: "Black", hex: "#1A1A1A" }], stock: 29, fabric: "Stretch polyester", description: "Compression tee with a dark camo print.", createdAt: T - 51 * day },
  { id: "m56", slug: "minimal-black-watch", name: "Minimal Black Watch", price: 6800, compareAt: 8900, images: [img("p-watch-black.jpg")], category: "watches", sub: "casual-watches", material: "Steel", rating: 4.5, reviews: 187, sold: 760, occasions: ["everyday", "gifting", "office"], seller: "meridian-time", sizes: ["One size"], colors: [{ name: "Black", hex: "#1A1A1A" }], stock: 18, fabric: "Steel case, silicone strap", description: "Slim black watch with a plain dial.", flash: true, createdAt: T - 52 * day },
  { id: "m57", slug: "rose-chronograph", name: "Rose Gold Chronograph", price: 14500, images: [img("p-watch-rose.jpg")], category: "watches", sub: "dress-watches", material: "Steel", rating: 4.6, reviews: 52, sold: 140, occasions: ["wedding", "gifting"], seller: "meridian-time", sizes: ["One size"], colors: [{ name: "Rose Gold", hex: "#C58F78" }], stock: 6, fabric: "Steel case and bracelet", description: "Three-dial chronograph with a mother-of-pearl look.", newArrival: true, createdAt: T - 4 * day },
  { id: "m58", slug: "black-square-sunglasses", name: "Black Square Sunglasses", price: 2700, compareAt: 3600, images: [img("p-sunglasses.jpg")], category: "accessories", sub: "sunglasses", material: "Acetate", rating: 4.2, reviews: 143, sold: 680, occasions: ["weekend", "gifting"], seller: "meridian-time", sizes: ["One size"], colors: [{ name: "Black", hex: "#1A1A1A" }], stock: 31, fabric: "Acetate frame", description: "Square frames with tinted lenses.", createdAt: T - 54 * day },
  { id: "m59", slug: "brown-leather-wallet", name: "Brown Leather Wallet", price: 2400, compareAt: 3000, images: [img("p-wallet.jpg")], category: "accessories", sub: "wallets", material: "Leather", rating: 4.5, reviews: 236, sold: 1180, occasions: ["gifting", "everyday"], seller: "meridian-time", sizes: ["One size"], colors: [{ name: "Brown", hex: "#5B3A26" }], stock: 37, fabric: "Full-grain leather", description: "Snap-close wallet in full-grain leather.", createdAt: T - 55 * day },
  { id: "m60", slug: "tan-card-holder", name: "Tan Card Holder", price: 1500, images: [img("p-cardholder.jpg")], category: "accessories", sub: "wallets", material: "Leather", rating: 4.3, reviews: 121, sold: 590, occasions: ["gifting"], seller: "meridian-time", sizes: ["One size"], colors: [{ name: "Tan", hex: "#B5793F" }], stock: 44, fabric: "Leather", description: "Slim holder for six cards and folded notes.", createdAt: T - 56 * day },
];

/** Trending: picked by the team for now; later from sales data. */
export const trending = ["m36", "m2", "m50", "m4", "m38", "m59", "m27", "m7", "m18", "m21"];

/** Shop the Look: a photo plus the pieces in it. */
export const looks = [
  { title: "Weekend denim", image: img("look-2.jpg"), products: ["m9", "m2", "m4"] },
  { title: "Office ready", image: img("look-1.jpg"), products: ["m1", "m3", "m16"] },
];

/** Home banners: three tall ones, then two wide ones on the right. */
export const heroBanners = [
  { title: "Winter layers", copy: "Jackets, knits and hoodies", cta: "Shop jackets", image: img("hero-3.jpg"), href: "/explore?category=outerwear", bg: "#2B2A28" },
  { title: "Dressed for Eid", copy: "Kurtas and kameez shalwar", cta: "Shop traditional", image: img("hero-2.jpg"), href: "/explore?category=traditional", bg: "#343A32" },
  { title: "Sharp, not stiff", copy: "Shirts, suits and derbies", cta: "Shop office", image: img("hero-1.jpg"), href: "/explore?occasion=office", bg: "#4A3F31" },
];
export const sideBanners = [
  { title: "Watches & wallets", copy: "From Karachi, free delivery in the city", image: img("p-watch-black.jpg"), href: "/explore?brand=meridian-time", bg: "#1B1D1E" },
  { title: "Shoes from Sialkot", copy: "Oxfords, loafers and boots", image: img("p-oxford-tan.jpg"), href: "/explore?category=footwear", bg: "#5A3D22" },
];

/** Four promo tiles beside today's deals. */
export const promoTiles = [
  { title: "New arrivals", copy: "Added this week", image: img("p-knit-cream.jpg"), href: "/explore?service=new" },
  { title: "Wedding season", copy: "Suits and sherwanis", image: img("p-suit-sand.jpg"), href: "/explore?occasion=wedding" },
  { title: "Under PKR 3,000", copy: "Everyday basics", image: img("p-polo-blue.jpg"), href: "/explore?max=3000" },
  { title: "Gifts for him", copy: "Wallets, watches, more", image: img("p-wallet.jpg"), href: "/explore?occasion=gifting" },
];

export const productBySlug = (slug: string) => products.find((p) => p.slug === slug);
export const sellerBySlug = (slug: string) => sellers.find((s) => s.slug === slug);
export const categoryBySlug = (slug: string) => categories.find((c) => c.slug === slug);

export const subName = (slug: string) => categories.flatMap((c) => c.subs).find((x) => x.slug === slug)?.name;
export const discount = (p: Product) => (p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0);

/** City -> province, for the "Shipped from" filter. */
export const PROVINCE: Record<string, string> = {
  Karachi: "Sindh", Hyderabad: "Sindh", Lahore: "Punjab", Faisalabad: "Punjab", Multan: "Punjab", Rawalpindi: "Punjab",
  Sialkot: "Punjab", Islamabad: "Islamabad", Peshawar: "Khyber Pakhtunkhwa", Quetta: "Balochistan",
};
export const provinceOf = (p: Product) => PROVINCE[sellerBySlug(p.seller)?.city ?? ""] ?? "";
