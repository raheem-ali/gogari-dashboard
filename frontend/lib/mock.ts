// Demo data for the dashboard. Everything here is a SAMPLE, built from the same
// catalogue and shops as the website (lib/data.ts) so the two feel like one product.
// Replace each export with a call to the Laravel API (see README "Connecting Laravel").

import { products, sellers, categories, sellerBySlug, type Product } from "./data";
import { quote } from "./delivery";
import { NOW, DAY, fmtShort, sum } from "./utils";

function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(20261218);
const pick = <T>(a: T[]): T => a[Math.floor(rnd() * a.length)];
const between = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));

/* ───────────── Personas (who is "logged in" in the preview) ───────────── */
export const COMMISSION = 8; // % platform commission, set by admin
export const ME = {
  buyer: { id: "c1", name: "Hamza Ali", email: "hamza.ali@example.com", phone: "0300 4567891", city: "Lahore" },
  seller: { name: "Bilal Darzi", email: "orders@darzi-and-co.example", phone: "0321 7788990", shop: "darzi-and-co" },
  admin: { name: "Ayesha Khan", email: "ayesha@gogari.example", phone: "0333 1122334", title: "Super admin" },
};
export const MY_SHOP = sellerBySlug(ME.seller.shop)!;
// Demo: a few of this shop's products are low / sold out so the alerts have something to show.
export const myProducts: Product[] = products.filter((p) => p.seller === ME.seller.shop).map((p, i) => (i === 0 ? { ...p, stock: 4 } : i === 1 ? { ...p, stock: 0 } : i === 2 ? { ...p, stock: 7 } : p));

/* ───────────── Customers ───────────── */
export type Customer = { id: string; name: string; email: string; phone: string; city: string; area: string; line1: string; joined: number; status: "active" | "blocked" };
const people: [string, string, string, string][] = [
  ["Hamza Ali", "Lahore", "Gulberg III", "House 14, Street 6"],
  ["Sara Malik", "Karachi", "DHA Phase 6", "Flat 8B, Sea View Apartments"],
  ["Usman Tariq", "Islamabad", "F-8 Markaz", "House 22, Street 41"],
  ["Ayesha Siddiqui", "Lahore", "Johar Town", "House 7, Block G"],
  ["Bilal Ahmed", "Faisalabad", "Peoples Colony", "House 311, Street 9"],
  ["Zainab Raza", "Rawalpindi", "Bahria Town", "House 5, Phase 4"],
  ["Hassan Javed", "Karachi", "Gulshan-e-Iqbal", "Flat 3, Block 13-D"],
  ["Maryam Noor", "Multan", "Cantt", "House 18, Street 2"],
  ["Ali Raza", "Peshawar", "University Town", "House 9, Street 12"],
  ["Fatima Zahra", "Sialkot", "Cantt", "House 40, Main Road"],
  ["Daniyal Sheikh", "Lahore", "DHA Phase 5", "House 61, Street 14"],
  ["Hira Anwar", "Karachi", "Clifton Block 5", "Flat 12, Bay View"],
  ["Imran Qureshi", "Islamabad", "G-11/3", "House 8, Street 19"],
  ["Noman Butt", "Hyderabad", "Latifabad", "House 77, Unit 8"],
];
export const customers: Customer[] = people.map(([name, city, area, line1], i) => ({
  id: `c${i + 1}`, name, city, area, line1,
  email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`,
  phone: `03${between(0, 4)}${between(0, 9)} ${between(1000000, 9999999)}`,
  joined: NOW - (20 + i * 31) * DAY, status: i === 10 ? "blocked" : "active",
}));
export const customerById = (id: string) => customers.find((c) => c.id === id)!;

/* ───────────── Orders (one order can hold several shops, like the checkout) ───────────── */
export type OrderStatus = "placed" | "confirmed" | "packed" | "shipped" | "delivered" | "cancelled" | "returned";
export const STATUS_FLOW: OrderStatus[] = ["placed", "confirmed", "packed", "shipped", "delivered"];
export const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "New", confirmed: "Confirmed", packed: "Packed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled", returned: "Returned",
};
export type OrderItem = { productId: string; name: string; image: string; size: string; color: string; qty: number; price: number };
export type OrderPart = { seller: string; items: OrderItem[]; subtotal: number; fee: number; status: OrderStatus; tracking?: string };
export type Order = {
  id: string; createdAt: number; customerId: string;
  customer: { name: string; phone: string; email: string; city: string; area: string; line1: string };
  payment: "cod" | "card_on_delivery"; notes?: string; parts: OrderPart[]; total: number;
};

function statusFor(age: number): OrderStatus {
  const r = rnd();
  if (age < 1) return r < 0.7 ? "placed" : "confirmed";
  if (age < 3) return r < 0.2 ? "placed" : r < 0.5 ? "confirmed" : r < 0.8 ? "packed" : "shipped";
  if (age < 7) return r < 0.1 ? "confirmed" : r < 0.25 ? "packed" : r < 0.65 ? "shipped" : "delivered";
  if (r < 0.06) return "cancelled";
  if (r < 0.11) return "returned";
  return "delivered";
}

const notesPool = ["Please call before delivery.", "Gift: no price slip, please.", "Deliver after 5 pm.", "Leave with the guard.", ""];
const BUYER_AGES = [0.4, 1.3, 2.6, 6, 11, 24, 38];
const BUYER_STATUS: OrderStatus[] = ["placed", "confirmed", "shipped", "delivered", "delivered", "delivered", "delivered"];

export const orders: Order[] = Array.from({ length: 64 }, (_, i) => {
  const forBuyer = i < BUYER_AGES.length;
  const cust = forBuyer ? customers[0] : customers[1 + Math.floor(rnd() * (customers.length - 1))];
  const age = forBuyer ? BUYER_AGES[i] : 0.2 + (i / 64) * 44 + rnd() * 0.4;
  const nParts = rnd() < 0.28 ? 2 : 1;
  const used = new Set<string>();
  const parts: OrderPart[] = [];
  for (let k = 0; k < nParts; k++) {
    let slug = rnd() < 0.42 ? "darzi-and-co" : pick(sellers).slug;
    if (used.has(slug)) slug = pick(sellers.filter((s) => !used.has(s.slug))).slug;
    used.add(slug);
    const pool = products.filter((p) => p.seller === slug && p.stock > 0);
    const items: OrderItem[] = [];
    for (let j = 0; j < between(1, 2); j++) {
      const p = pick(pool);
      if (items.some((x) => x.productId === p.id)) continue;
      items.push({ productId: p.id, name: p.name, image: p.images[0], size: pick(p.sizes), color: p.colors[0].name, qty: between(1, 2), price: p.price });
    }
    const subtotal = sum(items.map((x) => x.price * x.qty));
    const q = quote(sellerBySlug(slug)!.delivery, cust.city, subtotal);
    const fee = q.available ? q.fee : sellerBySlug(slug)!.delivery.otherCities ?? 400;
    parts.push({ seller: slug, items, subtotal, fee, status: forBuyer ? BUYER_STATUS[i] : statusFor(age) });
  }
  parts.forEach((p) => { if (p.status === "shipped" || p.status === "delivered") p.tracking = `TCS${between(4000000, 4999999)}`; });
  return {
    id: `GG-${48210 - i * 13}`, createdAt: NOW - age * DAY, customerId: cust.id,
    customer: { name: cust.name, phone: cust.phone, email: cust.email, city: cust.city, area: cust.area, line1: cust.line1 },
    payment: rnd() < 0.78 ? "cod" : "card_on_delivery", notes: pick(notesPool) || undefined, parts,
    total: sum(parts.map((p) => p.subtotal + p.fee)),
  };
});
// Demo: guarantee this shop has orders at every step so the dashboard looks alive.
(() => {
  let k = 0;
  for (const o of orders) {
    const part = o.parts.find((p) => p.seller === ME.seller.shop);
    if (!part || o.customerId === ME.buyer.id) continue;
    if (k < 7) { part.status = k < 3 ? "placed" : k < 5 ? "confirmed" : "packed"; part.tracking = undefined; o.createdAt = NOW - (0.08 + k * 0.33) * DAY; }
    if (++k >= 7) break;
  }
})();
export const buyerOrders = orders.filter((o) => o.customerId === ME.buyer.id);
export const sellerOrders = (slug = ME.seller.shop) => orders.filter((o) => o.parts.some((p) => p.seller === slug));
export const overallStatus = (o: Order): OrderStatus => {
  const s = o.parts.map((p) => p.status);
  if (s.every((x) => x === "delivered")) return "delivered";
  if (s.every((x) => x === "cancelled")) return "cancelled";
  const order = [...STATUS_FLOW, "returned", "cancelled"] as OrderStatus[];
  return s.filter((x) => x !== "cancelled").sort((a, b) => order.indexOf(a) - order.indexOf(b))[0] ?? "placed";
};

/* ───────────── Time series ───────────── */
export function series(n: number, base: number, vol = 0.3, trend = 0.25, seed = 1) {
  const r = mulberry32(seed * 7919);
  return Array.from({ length: n }, (_, i) => Math.max(0, Math.round(base * (1 + (trend * i) / n) * (1 + (r() - 0.5) * vol) * (1 + 0.16 * Math.sin((i / 7) * Math.PI * 2)))));
}
export const dayLabels = (n: number) => Array.from({ length: n }, (_, i) => fmtShort(NOW - (n - 1 - i) * DAY));
export const monthLabels = (n: number) => Array.from({ length: n }, (_, i) => new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" }).format(Date.UTC(2026, 11 - (n - 1 - i), 1)));

/* Sales splits used by several charts */
export const salesByCategory = categories.map((c, i) => ({ label: c.name, slug: c.slug, value: Math.round(900_000 / (i + 1.4) + (i % 3) * 40_000) })).slice(0, 8);
export const salesByCity = [["Karachi", 34], ["Lahore", 27], ["Islamabad", 14], ["Rawalpindi", 8], ["Faisalabad", 6], ["Multan", 4], ["Peshawar", 3], ["Others", 4]].map(([label, value]) => ({ label: label as string, value: value as number }));

/* ───────────── Reviews ───────────── */
export type ReviewStatus = "published" | "hidden" | "flagged";
export type ReviewRow = { id: string; productId: string; seller: string; rating: number; name: string; text: string; date: number; status: ReviewStatus; reply?: string; mine?: boolean };
const reviewTexts: [number, string][] = [
  [5, "Fits exactly like the size chart. Fabric is soft and the stitching is clean."], [4, "Good quality for the price. Colour is slightly lighter than the photos."],
  [5, "Wore it to Eid. Got compliments all day. Delivery was quick too."], [3, "Nice material but the sleeves run long for me."],
  [5, "Third one I've ordered from this shop. Never disappointed."], [2, "Size M felt tight across the shoulders. Exchange took a week."],
  [4, "Looks premium. Would love more colour options."], [5, "Perfect office shirt, holds its shape after washing."],
  [1, "Arrived with a loose button and no apology from the shop."], [4, "Packaging was neat and the shirt was ironed. Good touch."],
  [5, "Exactly what I wanted for the wedding. Fabric breathes well."], [3, "Okay for the price. Not as thick as I expected."],
];
const reviewers = ["Hamza Ali", "Sara Malik", "Usman Tariq", "Ayesha Siddiqui", "Bilal Ahmed", "Zainab Raza", "Hassan Javed", "Maryam Noor"];
export const reviews: ReviewRow[] = Array.from({ length: 22 }, (_, i) => {
  const p: Product = i < 12 ? myProducts[i % myProducts.length] : pick(products);
  const [rating, text] = reviewTexts[i % reviewTexts.length];
  return {
    id: `r${i + 1}`, productId: p.id, seller: p.seller, rating, text, name: reviewers[i % reviewers.length], date: NOW - (i * 2.3 + 0.5) * DAY,
    status: i === 8 ? "flagged" : i === 13 ? "hidden" : "published", reply: i % 4 === 1 ? "Thank you for the feedback. We have noted the sizing and will update the chart." : undefined,
    mine: i % 8 === 0,
  };
});

/* ───────────── Support ───────────── */
export type Ticket = {
  id: string; subject: string; from: { name: string; role: "buyer" | "seller" }; orderId?: string;
  status: "open" | "pending" | "resolved"; priority: "low" | "normal" | "high"; updatedAt: number;
  messages: { from: "user" | "agent"; name: string; text: string; at: number }[];
};
export const tickets: Ticket[] = [
  { id: "TK-1042", subject: "Order not delivered after 7 days", from: { name: "Hamza Ali", role: "buyer" }, orderId: buyerOrders[2].id, status: "open", priority: "high", updatedAt: NOW - 2 * 3600_000, messages: [{ from: "user", name: "Hamza Ali", text: "My order was marked shipped five days ago but the tracking has not moved.", at: NOW - 26 * 3600_000 }, { from: "agent", name: "Gogari Support", text: "Sorry about this, Hamza. We have asked the courier for an update and will message you today.", at: NOW - 2 * 3600_000 }] },
  { id: "TK-1041", subject: "Wrong size received", from: { name: "Sara Malik", role: "buyer" }, orderId: orders[9].id, status: "pending", priority: "normal", updatedAt: NOW - 9 * 3600_000, messages: [{ from: "user", name: "Sara Malik", text: "I ordered M but got L. Can I exchange it?", at: NOW - 30 * 3600_000 }, { from: "agent", name: "Gogari Support", text: "Of course. Please send a photo of the label and we will arrange a pickup.", at: NOW - 9 * 3600_000 }] },
  { id: "TK-1040", subject: "Payout for week 49 is missing", from: { name: "Karigar Studio", role: "seller" }, status: "open", priority: "high", updatedAt: NOW - 20 * 3600_000, messages: [{ from: "user", name: "Karigar Studio", text: "Our week 49 payout has not reached the bank account.", at: NOW - 20 * 3600_000 }] },
  { id: "TK-1039", subject: "How do I change my delivery address?", from: { name: "Usman Tariq", role: "buyer" }, status: "resolved", priority: "low", updatedAt: NOW - 3 * DAY, messages: [{ from: "user", name: "Usman Tariq", text: "Can I change the address after ordering?", at: NOW - 3.2 * DAY }, { from: "agent", name: "Gogari Support", text: "Yes, before the shop packs it. We have updated it for you.", at: NOW - 3 * DAY }] },
  { id: "TK-1038", subject: "Product photos rejected", from: { name: "Fitline Active", role: "seller" }, status: "pending", priority: "normal", updatedAt: NOW - 1.4 * DAY, messages: [{ from: "user", name: "Fitline Active", text: "Why were our compression tee photos rejected?", at: NOW - 1.6 * DAY }, { from: "agent", name: "Gogari Support", text: "The images had a watermark. Please upload clean photos.", at: NOW - 1.4 * DAY }] },
  { id: "TK-1037", subject: "Refund for returned jacket", from: { name: "Ali Raza", role: "buyer" }, status: "open", priority: "normal", updatedAt: NOW - 2 * DAY, messages: [{ from: "user", name: "Ali Raza", text: "The jacket was returned last week. When do I get my refund?", at: NOW - 2 * DAY }] },
  { id: "TK-1036", subject: "Cannot set delivery charge for Quetta", from: { name: "Atlas Denim", role: "seller" }, status: "resolved", priority: "low", updatedAt: NOW - 5 * DAY, messages: [{ from: "user", name: "Atlas Denim", text: "Quetta shows no delivery. How do we enable it?", at: NOW - 5.1 * DAY }, { from: "agent", name: "Gogari Support", text: "Switch the Quetta row on in Delivery and enter a charge.", at: NOW - 5 * DAY }] },
];

/* ───────────── Seller applications (from /become-a-seller) ───────────── */
export type Application = { id: string; shop: string; name: string; phone: string; email: string; city: string; category: string; appliedAt: number; status: "pending" | "approved" | "rejected"; note?: string };
export const applications: Application[] = [
  { id: "AP-311", shop: "Qalam Menswear", name: "Rashid Mehmood", phone: "0300 1112233", email: "orders@qalam.example", city: "Lahore", category: "Shirts", appliedAt: NOW - 3 * 3600_000, status: "pending" },
  { id: "AP-310", shop: "Sindhri Kurtas", name: "Adeel Memon", phone: "0312 4455667", email: "hello@sindhri.example", city: "Hyderabad", category: "Traditional Wear", appliedAt: NOW - 1.1 * DAY, status: "pending" },
  { id: "AP-309", shop: "Peak Outerwear", name: "Tahir Khan", phone: "0345 9988776", email: "shop@peak.example", city: "Peshawar", category: "Jackets", appliedAt: NOW - 2.4 * DAY, status: "pending" },
  { id: "AP-308", shop: "Gold Leaf Watches", name: "Faisal Iqbal", phone: "0333 2200110", email: "sales@goldleaf.example", city: "Karachi", category: "Watches", appliedAt: NOW - 4 * DAY, status: "approved" },
  { id: "AP-307", shop: "Urban Soles", name: "Kamran Yousaf", phone: "0301 7766554", email: "urbansoles@example.com", city: "Multan", category: "Footwear", appliedAt: NOW - 6 * DAY, status: "approved" },
  { id: "AP-306", shop: "Cheap Deals PK", name: "Waqas Ali", phone: "0322 1010101", email: "cheapdeals@example.com", city: "Quetta", category: "Accessories", appliedAt: NOW - 7 * DAY, status: "rejected", note: "Could not verify business registration." },
];

/* ───────────── Money: payouts, commission ledger ───────────── */
export type Payout = { id: string; seller: string; period: string; orders: number; gross: number; commission: number; net: number; status: "paid" | "processing" | "pending" | "hold"; date: number };
export const payouts: Payout[] = Array.from({ length: 18 }, (_, i) => {
  const s = i < 6 ? sellerBySlug("darzi-and-co")! : sellers[(i * 3) % sellers.length];
  const gross = between(60, 340) * 1000;
  const commission = Math.round((gross * COMMISSION) / 100);
  const wk = i < 6 ? i : Math.floor(i / 3);
  return { id: `PO-${2260 - i}`, seller: s.slug, period: `${fmtShort(NOW - (wk * 7 + 7) * DAY)} – ${fmtShort(NOW - (wk * 7 + 1) * DAY)}`, orders: between(12, 70), gross, commission, net: gross - commission, status: i === 0 ? "pending" : i === 1 ? "processing" : i === 9 ? "hold" : "paid", date: NOW - (wk * 7) * DAY };
});

/* ───────────── Audit log & staff ───────────── */
export const audit = [
  ["Ayesha Khan", "Super admin", "Approved seller application", "Gold Leaf Watches", "182.185.14.22", 0.3],
  ["Omar Farooq", "Catalog", "Hid product", "Brown Wide-Leg Cargos", "39.45.201.9", 0.9],
  ["Ayesha Khan", "Super admin", "Changed commission", "Footwear → 9%", "182.185.14.22", 1.2],
  ["Nida Hussain", "Finance", "Marked payout paid", "PO-2255", "103.31.44.8", 1.8],
  ["Sana Iqbal", "Support", "Resolved ticket", "TK-1039", "119.160.7.61", 2.1],
  ["Ayesha Khan", "Super admin", "Rejected seller application", "Cheap Deals PK", "182.185.14.22", 3.6],
  ["Omar Farooq", "Catalog", "Edited homepage banner", "Dressed for Eid", "39.45.201.9", 4.0],
  ["Nida Hussain", "Finance", "Exported report", "Sales summary, Nov", "103.31.44.8", 5.2],
  ["Ayesha Khan", "Super admin", "Verified shop", "Stride Leather", "182.185.14.22", 6.1],
  ["Sana Iqbal", "Support", "Refunded order", "GG-47886", "119.160.7.61", 7.4],
  ["Ayesha Khan", "Super admin", "Invited staff", "waqar@gogari.example", "182.185.14.22", 9.0],
  ["Omar Farooq", "Catalog", "Created collection", "Winter Layers", "39.45.201.9", 12],
].map(([actor, role, action, target, ip, d], i) => ({ id: `a${i}`, actor: actor as string, role: role as string, action: action as string, target: target as string, ip: ip as string, at: NOW - (d as number) * DAY * 0.5 }));

export const staff = [
  { id: "s1", name: "Ayesha Khan", email: "ayesha@gogari.example", role: "Super admin", active: NOW - 0.01 * DAY, status: "active" },
  { id: "s2", name: "Omar Farooq", email: "omar@gogari.example", role: "Catalog manager", active: NOW - 0.2 * DAY, status: "active" },
  { id: "s3", name: "Nida Hussain", email: "nida@gogari.example", role: "Finance", active: NOW - 0.5 * DAY, status: "active" },
  { id: "s4", name: "Sana Iqbal", email: "sana@gogari.example", role: "Support", active: NOW - 1.1 * DAY, status: "active" },
  { id: "s5", name: "Waqar Hameed", email: "waqar@gogari.example", role: "Operations", active: 0, status: "invited" },
];
export const ROLE_NAMES = ["Super admin", "Operations", "Catalog manager", "Finance", "Support"];
export const PERMISSIONS = ["Manage sellers", "Moderate products", "Edit storefront", "View payments", "Run payouts", "Handle support", "Export reports", "Manage staff"];
export const ROLE_PERMS: Record<string, boolean[]> = {
  "Super admin": [true, true, true, true, true, true, true, true],
  Operations: [true, true, false, false, false, true, true, false],
  "Catalog manager": [false, true, true, false, false, false, false, false],
  Finance: [false, false, false, true, true, false, true, false],
  Support: [false, false, false, false, false, true, false, false],
};

/* ───────────── Notifications ───────────── */
export type Note = { id: string; type: "order" | "stock" | "review" | "payout" | "system" | "promo" | "support" | "shop"; title: string; body: string; at: number; unread: boolean };
export const notes: Record<"buyer" | "seller" | "admin", Note[]> = {
  buyer: [
    { id: "n1", type: "order", title: `${buyerOrders[2].id} is on its way`, body: "Karigar Studio handed your parcel to the courier. Tracking is live.", at: NOW - 1.5 * 3600_000, unread: true },
    { id: "n2", type: "order", title: `${buyerOrders[1].id} confirmed`, body: "Darzi & Co. confirmed your order and is packing it.", at: NOW - 6 * 3600_000, unread: true },
    { id: "n3", type: "support", title: "Reply on TK-1042", body: "Gogari Support answered your ticket about the delayed order.", at: NOW - 2 * 3600_000, unread: true },
    { id: "n4", type: "promo", title: "Price drop on your wishlist", body: "Heavyweight Sweatshirt is now PKR 3,600, down 20%.", at: NOW - 1 * DAY, unread: false },
    { id: "n5", type: "review", title: "How was your Oxford shirt?", body: "Tell other buyers about the fit. It takes a minute.", at: NOW - 2 * DAY, unread: false },
    { id: "n6", type: "system", title: "Welcome to your dashboard", body: "Track orders, save addresses and manage your wishlist here.", at: NOW - 30 * DAY, unread: false },
  ],
  seller: [
    { id: "n1", type: "order", title: "3 new orders to confirm", body: "Customers are waiting. Confirm within 12 hours to keep your response rating.", at: NOW - 0.4 * 3600_000, unread: true },
    { id: "n2", type: "stock", title: "Low stock: Pleated Chino Trousers", body: "Only 9 left across all sizes. Restock soon.", at: NOW - 3 * 3600_000, unread: true },
    { id: "n3", type: "review", title: "New 5-star review", body: "Sara M. reviewed White Oxford Shirt.", at: NOW - 5 * 3600_000, unread: true },
    { id: "n4", type: "payout", title: "Payout PO-2259 is processing", body: "PKR 163,400 will reach your bank within 2 working days.", at: NOW - 1 * DAY, unread: false },
    { id: "n5", type: "shop", title: "Your shop is verified", body: "The Gogari team verified Darzi & Co. A badge now shows on your shop.", at: NOW - 20 * DAY, unread: false },
    { id: "n6", type: "promo", title: "Join the Winter Layers campaign", body: "Featured placement on the home page until 31 Dec.", at: NOW - 2 * DAY, unread: false },
  ],
  admin: [
    { id: "n1", type: "shop", title: "3 seller applications waiting", body: "Qalam Menswear, Sindhri Kurtas and Peak Outerwear applied to sell.", at: NOW - 3 * 3600_000, unread: true },
    { id: "n2", type: "support", title: "2 high priority tickets", body: "TK-1042 and TK-1040 need a reply today.", at: NOW - 2 * 3600_000, unread: true },
    { id: "n3", type: "review", title: "Review flagged", body: "A review on Camp Collar Shirt was reported for abusive language.", at: NOW - 8 * 3600_000, unread: true },
    { id: "n4", type: "payout", title: "Weekly payouts ready", body: "18 payouts totalling PKR 2.4M are ready to approve.", at: NOW - 1 * DAY, unread: false },
    { id: "n5", type: "system", title: "COD remittance matched", body: "Courier remittance for 11 Dec reconciled with no differences.", at: NOW - 3 * DAY, unread: false },
  ],
};

/* ───────────── Admin activity feed ───────────── */
export const activity = [
  { icon: "shop", text: "Gold Leaf Watches was approved as a new shop", at: NOW - 0.4 * 3600_000 },
  { icon: "order", text: `Order ${orders[0].id} placed from Lahore`, at: NOW - 0.7 * 3600_000 },
  { icon: "alert", text: "Review flagged on Camp Collar Shirt", at: NOW - 2.5 * 3600_000 },
  { icon: "payout", text: "Payout PO-2255 marked paid to Stride Leather", at: NOW - 5 * 3600_000 },
  { icon: "order", text: `Order ${orders[2].id} delivered in Karachi`, at: NOW - 7 * 3600_000 },
  { icon: "user", text: "42 new customers signed up today", at: NOW - 9 * 3600_000 },
];

/* ───────────── Seller verification, addresses, bank ───────────── */
export const savedAddresses = [
  { id: "ad1", label: "Home", name: "Hamza Ali", phone: "0300 4567891", line1: "House 14, Street 6", area: "Gulberg III", city: "Lahore", isDefault: true },
  { id: "ad2", label: "Office", name: "Hamza Ali", phone: "0300 4567891", line1: "Suite 402, Arfa Tower", area: "Ferozepur Road", city: "Lahore", isDefault: false },
  { id: "ad3", label: "Parents", name: "Tariq Ali", phone: "0321 5550199", line1: "House 3, Sector B", area: "Satellite Town", city: "Rawalpindi", isDefault: false },
];

/* Wishlist & viewed ids for the buyer preview */
export const buyerWishlist = ["m36", "m5", "m14", "m7", "m56", "m27", "m38", "m4"];
export const buyerViewed = ["m1", "m18", "m45", "m59", "m51", "m11"];
