"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BadgePercent, Boxes, Check, Eye, EyeOff, ImagePlus, LayoutGrid, List, Minus, PackageX, Pencil, Plus, Rocket, Save, Sparkles, Star, TrendingUp, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { cn, money, sum } from "@/lib/utils";
import { categories, collections, discount, occasions, products as allProducts, sellerBySlug, thumb, type Product } from "@/lib/data";
import { myProducts } from "@/lib/mock";
import { Badge, Button, Card, CardHeader, Chip, Empty, Input, Progress, Row, Segmented, Select, Stars, Textarea, Thumb, Toggle } from "@/components/ui/core";
import { Confirm, Drawer, SaveBar, useToast } from "@/components/ui/overlay";
import { DataTable } from "@/components/ui/table";
import { PageHeader, Rise, Stagger, StatCard } from "@/components/ui/stat";

const stockState = (p: { stock: number }) => (p.stock === 0 ? "Out of stock" : p.stock <= 8 ? "Low stock" : "In stock");
type PRow = Product & { hidden?: boolean };

/* ───────── Products list (seller + admin) ───────── */
export function ProductsView({ role }: { role: "seller" | "admin" }) {
  const toast = useToast();
  const [list, setList] = useState<PRow[]>(role === "seller" ? myProducts : allProducts);
  const [view, setView] = useState<"grid" | "table">("grid");
  const [q, setQ] = useState(""); const [cat, setCat] = useState(""); const [stock, setStock] = useState("");
  const [edit, setEdit] = useState<string | null>(null);
  const [del, setDel] = useState<PRow | null>(null);
  const patch = (id: string, v: Partial<PRow>) => setList((l) => l.map((p) => (p.id === id ? { ...p, ...v } : p)));
  const shown = list.filter((p) => (!q || `${p.name} ${p.sub} ${sellerBySlug(p.seller)?.name}`.toLowerCase().includes(q.toLowerCase())) && (!cat || p.category === cat) && (!stock || stockState(p) === stock));
  const sel = list.find((p) => p.id === edit) ?? null;

  return (
    <>
      <PageHeader title={role === "seller" ? "Products" : "All products"} eyebrow={role === "seller" ? "Selling" : "Marketplace"}
        sub={role === "seller" ? `${list.length} products in your shop. Hidden products stay off the store.` : "Moderate listings from every shop. Hide anything that breaks the rules."}
        actions={role === "seller" ? <Button href="/seller/products/new" icon={Plus}>Add product</Button> : undefined} />
      <Card pad={false}>
        <div className="flex flex-wrap items-center gap-2.5 p-4">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" aria-label="Search products" className="h-10 min-w-[200px] flex-1 rounded-xl border border-gg-border bg-gg-ivory/60 px-4 text-[13.5px] outline-none transition-all focus:border-gg-obsidian focus:bg-white focus:ring-4 focus:ring-gg-gold/20 sm:max-w-xs" />
          <select aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)} className="h-10 rounded-xl border border-gg-border bg-white px-3 text-[13px] font-medium outline-none"><option value="">Category: all</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
          <select aria-label="Stock" value={stock} onChange={(e) => setStock(e.target.value)} className="h-10 rounded-xl border border-gg-border bg-white px-3 text-[13px] font-medium outline-none"><option value="">Stock: all</option>{["In stock", "Low stock", "Out of stock"].map((s) => <option key={s}>{s}</option>)}</select>
          <Segmented className="ml-auto" size="sm" value={view} onChange={setView} options={[{ value: "grid", label: <LayoutGrid className="h-4 w-4" /> }, { value: "table", label: <List className="h-4 w-4" /> }]} />
        </div>
        {view === "grid" ? (
          shown.length === 0 ? <Empty icon={PackageX} title="No products match" text="Change the search or filters." /> : (
            <Stagger key={`${q}${cat}${stock}`} className="grid gap-4 border-t border-gg-border p-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {shown.slice(0, 24).map((p) => (
                <Rise key={p.id}>
                  <motion.article whileHover={{ y: -4 }} className="group overflow-hidden rounded-2xl border border-gg-border bg-white transition-shadow hover:shadow-lift">
                    <div className="relative aspect-[4/5] overflow-hidden bg-gg-surface">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={thumb(p.images[0])} alt={p.name} loading="lazy" className={cn("h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105", p.hidden && "opacity-40 grayscale")} />
                      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">{discount(p) > 0 && <span className="rounded-md bg-gg-green px-2 py-0.5 text-[11.5px] font-bold text-white">-{discount(p)}%</span>}{p.flash && <span className="rounded-md bg-gg-gold px-2 py-0.5 text-[11.5px] font-bold text-gg-obsidian">Deal</span>}{p.hidden && <span className="rounded-md bg-gg-obsidian px-2 py-0.5 text-[11.5px] font-bold text-white">Hidden</span>}</div>
                      <button onClick={() => setEdit(p.id)} aria-label={`Edit ${p.name}`} className="absolute bottom-3 right-3 grid h-10 w-10 translate-y-2 place-items-center rounded-xl bg-white opacity-0 shadow-lift transition-all duration-300 hover:bg-gg-obsidian hover:text-white group-hover:translate-y-0 group-hover:opacity-100"><Pencil className="h-4 w-4" /></button>
                    </div>
                    <div className="p-4">
                      <p className="truncate text-[14px] font-semibold">{p.name}</p>
                      <p className="mt-0.5 truncate text-[12.5px] text-gg-muted">{role === "admin" ? sellerBySlug(p.seller)?.name : p.fabric}</p>
                      <p className="mt-2 flex items-baseline gap-2"><b className="num text-[16px]">{money(p.price)}</b>{p.compareAt && <s className="num text-[12.5px] text-gg-muted">{money(p.compareAt)}</s>}</p>
                      <div className="mt-3 flex items-center justify-between text-[12.5px]"><span className="flex items-center gap-1 text-gg-muted"><Star className="h-3.5 w-3.5 text-gg-gold" fill="currentColor" strokeWidth={0} /><b className="text-gg-obsidian">{p.rating.toFixed(1)}</b> · {p.sold.toLocaleString()} sold</span><Badge>{stockState(p)}</Badge></div>
                      <Progress value={Math.min(100, p.stock * 3)} tone={p.stock === 0 ? "red" : p.stock <= 8 ? "amber" : "dark"} className="mt-3" />
                      <div className="mt-3 flex items-center justify-between border-t border-gg-border pt-3 text-[12.5px] font-medium"><span className="text-gg-muted">{p.hidden ? "Hidden" : "Visible"} in store</span><Toggle on={!p.hidden} onChange={(v) => { patch(p.id, { hidden: !v }); toast(v ? `${p.name} is live` : `${p.name} hidden`, "info"); }} label="Visible in store" /></div>
                    </div>
                  </motion.article>
                </Rise>
              ))}
            </Stagger>
          )
        ) : (
          <DataTable rows={shown} rowKey={(p) => p.id} onRow={(p) => setEdit(p.id)} pageSize={10}
            cols={[
              { key: "n", header: "Product", sort: (p) => p.name, cell: (p) => <div className="flex items-center gap-3"><Thumb src={p.images[0]} size={38} /><div className="min-w-0"><p className="max-w-[240px] truncate font-semibold">{p.name}</p><p className="text-[12px] text-gg-muted">{role === "admin" ? sellerBySlug(p.seller)?.name : categories.find((c) => c.slug === p.category)?.name}</p></div></div> },
              { key: "pr", header: "Price", sort: (p) => p.price, cell: (p) => <span className="num font-semibold">{money(p.price)}</span> },
              { key: "st", header: "Stock", sort: (p) => p.stock, cell: (p) => <span className="num">{p.stock}</span> },
              { key: "sold", header: "Sold", hideBelow: "md", sort: (p) => p.sold, cell: (p) => <span className="num">{p.sold.toLocaleString()}</span> },
              { key: "r", header: "Rating", hideBelow: "lg", cell: (p) => <span className="flex items-center gap-1.5"><Stars value={p.rating} size={12} /><span className="num text-[12px]">{p.rating.toFixed(1)}</span></span> },
              { key: "s", header: "Status", cell: (p) => <Badge tone={p.hidden ? "neutral" : undefined}>{p.hidden ? "Hidden" : stockState(p)}</Badge> },
            ]} />
        )}
      </Card>

      <Drawer open={!!sel} onClose={() => setEdit(null)} title={sel?.name ?? ""} sub={sel ? `${categories.find((c) => c.slug === sel.category)?.name} · ${sellerBySlug(sel.seller)?.name}` : ""}
        footer={sel && <><Button variant="dangerSoft" onClick={() => setDel(sel)}>{role === "admin" ? "Remove listing" : "Delete"}</Button><Button icon={Save} onClick={() => { toast("Product saved"); setEdit(null); }}>Save</Button></>}>
        {sel && <EditForm key={sel.id} p={sel} role={role} onChange={(v) => patch(sel.id, v)} />}
      </Drawer>
      <Confirm open={!!del} onClose={() => setDel(null)} danger title="Remove this product?" text="It disappears from the store and from customers’ wishlists." confirm="Remove"
        onConfirm={() => { if (del) { setList((l) => l.filter((p) => p.id !== del.id)); setEdit(null); toast("Product removed", "info"); } }} />
    </>
  );
}

function EditForm({ p, role, onChange }: { p: PRow; role: "seller" | "admin"; onChange: (v: Partial<PRow>) => void }) {
  return (
    <div className="space-y-5">
      <div className="flex gap-4">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={thumb(p.images[0])} alt="" className="h-32 w-28 rounded-2xl object-cover object-top" /><div className="flex-1 space-y-1"><Row k="Rating" v={<span className="flex items-center gap-1.5"><Stars value={p.rating} size={13} />{p.rating.toFixed(1)}</span>} /><Row k="Sold" v={<span className="num">{p.sold.toLocaleString()}</span>} /><Row k="Reviews" v={<span className="num">{p.reviews}</span>} /></div></div>
      <Input label="Product name" defaultValue={p.name} onChange={(e) => onChange({ name: e.target.value })} />
      <div className="grid gap-4 sm:grid-cols-3"><Input label="Price" prefix="PKR" type="number" defaultValue={p.price} onChange={(e) => onChange({ price: +e.target.value })} /><Input label="Compare at" prefix="PKR" type="number" defaultValue={p.compareAt ?? ""} onChange={(e) => onChange({ compareAt: +e.target.value || undefined })} /><Input label="Stock" type="number" defaultValue={p.stock} onChange={(e) => onChange({ stock: +e.target.value })} /></div>
      <Textarea label="Description" defaultValue={p.description} onChange={(e) => onChange({ description: e.target.value })} />
      <Card className="space-y-4 bg-gg-ivory/60 shadow-none">
        <div className="flex items-center justify-between"><div><p className="text-[14px] font-semibold">Show in store</p><p className="text-[12.5px] text-gg-muted">Hidden products stay off every page.</p></div><Toggle on={!p.hidden} onChange={(v) => onChange({ hidden: !v })} label="Show in store" /></div>
        {role === "admin" && <><div className="flex items-center justify-between"><div><p className="text-[14px] font-semibold">Today’s deals</p><p className="text-[12.5px] text-gg-muted">Feature on the home page deal rail.</p></div><Toggle on={!!p.flash} onChange={(v) => onChange({ flash: v })} label="Feature" /></div><div className="flex items-center justify-between"><div><p className="text-[14px] font-semibold">New arrival tag</p><p className="text-[12.5px] text-gg-muted">Shows in “New arrivals”.</p></div><Toggle on={!!p.newArrival} onChange={(v) => onChange({ newArrival: v })} label="New arrival" /></div></>}
      </Card>
    </div>
  );
}

/* ───────── Inventory ───────── */
export function InventoryView() {
  const toast = useToast();
  const base = useMemo(() => Object.fromEntries(myProducts.map((p) => [p.id, p.stock])), []);
  const [s, setS] = useState<Record<string, number>>(base);
  const dirty = myProducts.filter((p) => s[p.id] !== base[p.id]).length;
  const set = (id: string, v: number) => setS((x) => ({ ...x, [id]: Math.max(0, Math.min(9999, v || 0)) }));
  const units = sum(Object.values(s));
  return (
    <>
      <PageHeader title="Inventory" eyebrow="Selling" sub="Adjust stock in one place. Customers can’t buy more than you have." />
      <Stagger className="mb-5 grid gap-4 sm:grid-cols-3">
        <Rise><StatCard label="Units in stock" value={units} icon={Boxes} hint={`${myProducts.length} products`} /></Rise>
        <Rise><StatCard label="Low stock" value={myProducts.filter((p) => s[p.id] > 0 && s[p.id] <= 8).length} icon={TrendingUp} tone="amber" hint="8 or fewer left" /></Rise>
        <Rise><StatCard label="Out of stock" value={myProducts.filter((p) => s[p.id] === 0).length} icon={PackageX} tone="red" hint="hidden from buyers" /></Rise>
      </Stagger>
      <Card pad={false}>
        <DataTable rows={myProducts} rowKey={(p) => p.id} pageSize={10} search={(p) => p.name} placeholder="Search products…"
          tabs={[{ value: "all", label: "All", match: () => true }, { value: "low", label: "Low", match: (p) => s[p.id] > 0 && s[p.id] <= 8 }, { value: "out", label: "Out of stock", match: (p) => s[p.id] === 0 }]}
          cols={[
            { key: "n", header: "Product", cell: (p) => <div className="flex items-center gap-3"><Thumb src={p.images[0]} size={38} /><div><p className="font-semibold">{p.name}</p><p className="text-[12px] text-gg-muted">{p.sizes.length} sizes · {money(p.price)}</p></div></div> },
            { key: "lvl", header: "Level", hideBelow: "md", cell: (p) => <div className="w-32"><Progress value={Math.min(100, s[p.id] * 3)} tone={s[p.id] === 0 ? "red" : s[p.id] <= 8 ? "amber" : "dark"} /></div> },
            { key: "st", header: "Status", cell: (p) => <Badge>{stockState({ stock: s[p.id] })}</Badge> },
            { key: "q", header: "Stock", align: "right", cell: (p) => (
              <div className="inline-flex items-center rounded-xl border border-gg-border bg-white">
                <button aria-label="Decrease" onClick={() => set(p.id, s[p.id] - 1)} className="grid h-9 w-9 place-items-center rounded-l-xl transition-colors hover:bg-gg-stone/60 active:scale-90"><Minus className="h-4 w-4" /></button>
                <input aria-label={`Stock for ${p.name}`} type="number" value={s[p.id]} onChange={(e) => set(p.id, +e.target.value)} className={cn("num h-9 w-14 border-x border-gg-border text-center text-[14px] font-semibold outline-none", s[p.id] !== base[p.id] && "bg-gg-gold-tint")} />
                <button aria-label="Increase" onClick={() => set(p.id, s[p.id] + 1)} className="grid h-9 w-9 place-items-center rounded-r-xl transition-colors hover:bg-gg-stone/60 active:scale-90"><Plus className="h-4 w-4" /></button>
              </div>) },
          ]} />
      </Card>
      <SaveBar show={dirty > 0} label={`${dirty} product${dirty > 1 ? "s" : ""} changed`} onReset={() => setS(base)} onSave={() => { Object.assign(base, s); setS({ ...s }); toast("Stock updated"); }} />
    </>
  );
}

/* ───────── Deals ───────── */
export function DealsView() {
  const toast = useToast();
  const init = () => Object.fromEntries(myProducts.map((p) => [p.id, { on: !!p.flash, pct: discount(p) || 15 }]));
  const [d, setD] = useState<Record<string, { on: boolean; pct: number }>>(init);
  const [camp, setCamp] = useState<Record<string, boolean>>({ "winter-layers": false, "office-essentials": true, "eid-edit": false });
  const active = myProducts.filter((p) => d[p.id].on);
  const base = (p: Product) => p.compareAt ?? p.price;
  return (
    <>
      <PageHeader title="Deals & discounts" eyebrow="Selling" sub="Put products in Today’s deals and set the discount. Customers see the old price crossed out." actions={<Button icon={Save} onClick={() => toast("Deals published to the store")}>Publish deals</Button>} />
      <Stagger className="mb-5 grid gap-4 sm:grid-cols-3">
        <Rise><StatCard label="Products in deals" value={active.length} icon={BadgePercent} tone="gold" hint="on Today’s deals" /></Rise>
        <Rise><StatCard label="Average discount" value={active.length ? Math.round(sum(active.map((p) => d[p.id].pct)) / active.length) : 0} format={(n) => `${Math.round(n)}%`} icon={Sparkles} /></Rise>
        <Rise><StatCard label="Deal sales (30d)" value={184200} format={money} icon={TrendingUp} tone="green" delta={22} hint="vs last month" /></Rise>
      </Stagger>
      <div className="grid gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Card pad={false}>
          <div className="p-5 pb-0"><CardHeader title="Your products" sub="Switch a product on and drag the discount." /></div>
          <ul className="divide-y divide-gg-border/70">
            {myProducts.map((p) => {
              const x = d[p.id], price = Math.round((base(p) * (100 - x.pct)) / 100 / 10) * 10;
              return (
                <li key={p.id} className={cn("flex flex-wrap items-center gap-4 px-5 py-4 transition-colors", x.on && "bg-gg-gold-tint/40")}>
                  <Thumb src={p.images[0]} size={44} />
                  <div className="min-w-[150px] flex-1"><p className="text-[14px] font-semibold">{p.name}</p><p className="text-[12.5px] text-gg-muted">Regular price {money(base(p))}</p></div>
                  <AnimatePresence initial={false}>
                    {x.on && (
                      <motion.div initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: "auto" }} exit={{ opacity: 0, width: 0 }} className="flex items-center gap-4 overflow-hidden">
                        <input type="range" min={5} max={60} step={5} value={x.pct} aria-label="Discount" onChange={(e) => setD({ ...d, [p.id]: { ...x, pct: +e.target.value } })} className="w-32 accent-[#191919]" />
                        <div className="w-28 text-right"><p className="num text-[15px] font-bold">{money(price)}</p><p className="text-[12px] font-bold text-gg-green">-{x.pct}%</p></div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <Toggle on={x.on} onChange={(v) => setD({ ...d, [p.id]: { ...x, on: v } })} label={`Deal for ${p.name}`} />
                </li>
              );
            })}
          </ul>
        </Card>
        <Card>
          <CardHeader title="Gogari campaigns" sub="Join to get featured on the home page." />
          <ul className="space-y-3">
            {collections.map((c) => (
              <li key={c.slug} className="flex items-center gap-3 rounded-2xl border border-gg-border p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(c.image)} alt="" className="h-14 w-14 rounded-xl object-cover object-top" />
                <div className="flex-1"><p className="text-[14px] font-semibold">{c.name}</p><p className="text-[12.5px] text-gg-muted">{camp[c.slug] ? "Your products are included" : "Not joined"}</p></div>
                <Toggle on={!!camp[c.slug]} onChange={(v) => { setCamp({ ...camp, [c.slug]: v }); toast(v ? `Joined ${c.name}` : `Left ${c.name}`, "info"); }} label={`Join ${c.name}`} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

/* ───────── Add product wizard with live preview ───────── */
const SW = ["#1A1A1A", "#F4F2EC", "#1F2C55", "#5B3A26", "#6E6A3E", "#8C8C8A", "#4F93DD", "#A07060", "#C7B49A"];
const sizeSet = (cat: string) => (cat === "footwear" ? ["40", "41", "42", "43", "44", "45"] : ["trousers", "jeans"].includes(cat) ? ["30", "32", "34", "36", "38"] : ["watches", "accessories"].includes(cat) ? ["One size"] : ["S", "M", "L", "XL", "XXL"]);
const STEPS = ["Basics", "Price & stock", "Photos & variants", "Review"];

export function NewProduct() {
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [done, setDone] = useState(false);
  const [f, setF] = useState({ name: "", category: categories[0].slug, sub: categories[0].subs[0].slug, material: "Cotton", fit: "Regular", fabric: "", description: "", price: "", compareAt: "", stock: "10", collection: "", newArrival: true });
  const [sizes, setSizes] = useState<string[]>(["M", "L"]);
  const [colors, setColors] = useState<{ name: string; hex: string }[]>([{ name: "Black", hex: "#1A1A1A" }]);
  const [occ, setOcc] = useState<string[]>(["everyday"]);
  const [imgs, setImgs] = useState<string[]>([]);
  const [err, setErr] = useState<Record<string, string>>({});
  const cat = categories.find((c) => c.slug === f.category)!;
  const up = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { setF({ ...f, [k]: e.target.value }); setErr({ ...err, [k]: "" }); };
  const tog = (a: string[], v: string) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v]);
  const price = +f.price || 0, cmp = +f.compareAt || 0, off = cmp > price && price ? Math.round((1 - price / cmp) * 100) : 0;

  const validate = () => {
    const e: Record<string, string> = {};
    if (step === 0) { if (f.name.trim().length < 3) e.name = "Enter a product name."; if (f.description.trim().length < 10) e.description = "Describe fit and fabric in a sentence."; }
    if (step === 1) { if (!price) e.price = "Enter a price."; if (cmp && cmp <= price) e.compareAt = "Must be higher than the price."; if (!/^\d+$/.test(f.stock)) e.stock = "Enter stock."; }
    if (step === 2 && !sizes.length) e.sizes = "Pick at least one size.";
    setErr(e); return !Object.keys(e).length;
  };
  const go = (n: number) => { if (n > step && !validate()) return; setDir(n > step ? 1 : -1); setStep(n); };

  if (done) return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-gg-green text-white"><Check className="h-10 w-10" strokeWidth={2.5} /></motion.span>
      <h1 className="mt-6 font-display text-[44px] font-semibold leading-none">{f.name} is live</h1>
      <p className="mx-auto mt-3 max-w-sm text-[14.5px] text-gg-muted">Customers can find it in {cat.name} right now. You can edit price and stock any time.</p>
      <div className="mt-7 flex justify-center gap-3"><Button href="/seller/products">View products</Button><Button variant="outline" onClick={() => { setDone(false); setStep(0); setF({ ...f, name: "", description: "", price: "", compareAt: "" }); setImgs([]); }}>Add another</Button></div>
    </div>
  );

  const body = [
    <div key="0" className="space-y-4">
      <Input label="Product name" value={f.name} onChange={up("name")} error={err.name} placeholder="e.g. White Oxford Shirt" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Category" value={f.category} onChange={(e) => { const c = categories.find((x) => x.slug === e.target.value)!; setF({ ...f, category: c.slug, sub: c.subs[0].slug }); setSizes([]); }}>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</Select>
        <Select label="Type" value={f.sub} onChange={up("sub")}>{cat.subs.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}</Select>
        <Select label="Main material" value={f.material} onChange={up("material")}>{["Cotton", "Linen", "Denim", "Leather", "Wool Blend", "Wash & Wear", "Fleece", "Polyester", "Suede", "Steel"].map((m) => <option key={m}>{m}</option>)}</Select>
        <Select label="Fit" value={f.fit} onChange={up("fit")}>{["Slim", "Regular", "Relaxed", "Boxy"].map((m) => <option key={m}>{m}</option>)}</Select>
      </div>
      <Input label="Fabric details" value={f.fabric} onChange={up("fabric")} placeholder="e.g. Combed cotton jersey" />
      <Textarea label="Description" value={f.description} onChange={up("description")} error={err.description} hint="Fit, fabric and how to wear it." />
    </div>,
    <div key="1" className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3"><Input label="Price" prefix="PKR" type="number" value={f.price} onChange={up("price")} error={err.price} /><Input label="Compare at (optional)" prefix="PKR" type="number" value={f.compareAt} onChange={up("compareAt")} error={err.compareAt} hint="Shows a crossed-out price." /><Input label="Stock" type="number" value={f.stock} onChange={up("stock")} error={err.stock} /></div>
      <div><p className="mb-2 text-[12.5px] font-semibold">Good for</p><div className="flex flex-wrap gap-2">{occasions.map((o) => <Chip key={o.slug} on={occ.includes(o.slug)} onClick={() => setOcc(tog(occ, o.slug))}>{o.name}</Chip>)}</div></div>
      <Select label="Campaign (optional)" value={f.collection} onChange={up("collection")}><option value="">None</option>{collections.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</Select>
      <div className="flex items-center justify-between rounded-2xl bg-gg-ivory p-4"><div><p className="text-[14px] font-semibold">Mark as new arrival</p><p className="text-[12.5px] text-gg-muted">Appears in “New arrivals” for 14 days.</p></div><Toggle on={f.newArrival} onChange={(v) => setF({ ...f, newArrival: v })} label="New arrival" /></div>
    </div>,
    <div key="2" className="space-y-5">
      <div><p className="mb-2 text-[12.5px] font-semibold">Photos <span className="font-normal text-gg-muted">· first photo is the cover</span></p>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {imgs.map((u, i) => <motion.div key={u} layout initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="group relative aspect-[4/5] overflow-hidden rounded-xl">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={u} alt="" className="h-full w-full object-cover" />{i === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-gg-obsidian px-1.5 py-0.5 text-[10px] font-bold text-white">COVER</span>}<button aria-label="Remove photo" onClick={() => setImgs(imgs.filter((x) => x !== u))} className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-white opacity-0 shadow transition-opacity group-hover:opacity-100"><X className="h-3.5 w-3.5" /></button></motion.div>)}
          {imgs.length < 6 && <button onClick={() => fileRef.current?.click()} className="grid aspect-[4/5] place-items-center rounded-xl border-2 border-dashed border-gg-border text-gg-muted transition-all hover:border-gg-obsidian hover:bg-gg-ivory hover:text-gg-obsidian"><span className="text-center"><ImagePlus className="mx-auto h-6 w-6" strokeWidth={1.5} /><span className="mt-1 block text-[12px] font-semibold">Add photo</span></span></button>}
        </div>
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { const u = [...(e.target.files ?? [])].map((x) => URL.createObjectURL(x)); setImgs([...imgs, ...u].slice(0, 6)); e.target.value = ""; }} />
      </div>
      <div><p className="mb-2 text-[12.5px] font-semibold">Sizes</p><div className="flex flex-wrap gap-2">{sizeSet(f.category).map((s) => <Chip key={s} on={sizes.includes(s)} onClick={() => { setSizes(tog(sizes, s)); setErr({ ...err, sizes: "" }); }}>{s}</Chip>)}</div>{err.sizes && <p className="mt-1 text-[12px] text-gg-red">{err.sizes}</p>}</div>
      <div><p className="mb-2 text-[12.5px] font-semibold">Colours</p><div className="flex flex-wrap items-center gap-2.5">{SW.map((h) => { const on = colors.some((c) => c.hex === h); return <button key={h} aria-label={`Colour ${h}`} aria-pressed={on} onClick={() => setColors(on ? colors.filter((c) => c.hex !== h) : [...colors, { name: h, hex: h }])} className={cn("grid h-9 w-9 place-items-center rounded-full border-2 transition-all hover:scale-110", on ? "border-gg-obsidian ring-2 ring-gg-gold/40" : "border-gg-border")} style={{ background: h }}>{on && <Check className="h-4 w-4" style={{ color: h === "#F4F2EC" || h === "#C7B49A" ? "#191919" : "#fff" }} strokeWidth={3} />}</button>; })}</div></div>
    </div>,
    <div key="3" className="space-y-3">
      <Row k="Name" v={f.name || "—"} /><Row k="Category" v={`${cat.name} · ${cat.subs.find((s) => s.slug === f.sub)?.name}`} /><Row k="Price" v={<span className="num">{money(price)}{off ? ` (-${off}%)` : ""}</span>} /><Row k="Stock" v={f.stock} /><Row k="Sizes" v={sizes.join(", ") || "—"} /><Row k="Photos" v={`${imgs.length} added`} />
      <p className="rounded-xl bg-gg-gold-tint px-4 py-3 text-[13px] text-gg-gold-deep">Orders for this product will be emailed to <b>{sellerBySlug("darzi-and-co")?.orderEmail}</b>.</p>
    </div>,
  ];

  return (
    <>
      <PageHeader title="Add product" eyebrow="Selling" sub="Four short steps. The preview on the right is how customers will see it." />
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card pad={false}>
          <div className="border-b border-gg-border px-6 py-5">
            <ol className="flex items-center gap-2">{STEPS.map((s, i) => (
              <li key={s} className="flex flex-1 items-center gap-2 last:flex-none">
                <button onClick={() => go(i)} className="flex items-center gap-2.5">
                  <span className={cn("grid h-8 w-8 place-items-center rounded-full text-[13px] font-bold transition-all duration-300", i < step ? "bg-gg-green text-white" : i === step ? "bg-gg-obsidian text-white ring-4 ring-gg-gold/30" : "bg-gg-stone text-gg-muted")}>{i < step ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}</span>
                  <span className={cn("hidden text-[13px] font-semibold sm:block", i === step ? "text-gg-obsidian" : "text-gg-muted")}>{s}</span>
                </button>
                {i < STEPS.length - 1 && <span className="relative h-0.5 flex-1 overflow-hidden rounded bg-gg-stone"><motion.span className="absolute inset-y-0 left-0 bg-gg-green" animate={{ width: i < step ? "100%" : "0%" }} transition={{ duration: 0.5 }} /></span>}
              </li>))}
            </ol>
          </div>
          <div className="relative min-h-[380px] overflow-hidden px-6 py-6">
            <AnimatePresence mode="wait" custom={dir}>
              <motion.div key={step} initial={{ opacity: 0, x: 40 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 * dir }} transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}>{body[step]}</motion.div>
            </AnimatePresence>
          </div>
          <div className="flex items-center justify-between border-t border-gg-border bg-gg-ivory/60 px-6 py-4">
            <Button variant="ghost" onClick={() => (step ? go(step - 1) : toast("Draft saved", "info"))}>{step ? "Back" : "Save draft"}</Button>
            {step < 3 ? <Button onClick={() => go(step + 1)}>Continue</Button> : <Button variant="gold" icon={Rocket} onClick={() => { setDone(true); toast("Product published"); }}>Publish product</Button>}
          </div>
        </Card>

        <div className="xl:sticky xl:top-24 xl:self-start">
          <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.16em] text-gg-muted">Live preview</p>
          <motion.article layout className="mx-auto max-w-[300px] overflow-hidden rounded-2xl border border-gg-border bg-white shadow-lift">
            <div className="relative aspect-[4/5] bg-gg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {imgs[0] ? <img src={imgs[0]} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-gg-muted"><ImagePlus className="h-10 w-10" strokeWidth={1.2} /></div>}
              {off > 0 && <span className="absolute left-3 top-3 rounded-md bg-gg-green px-2 py-0.5 text-[12px] font-bold text-white">-{off}%</span>}
              {f.newArrival && <span className="absolute right-3 top-3 rounded-md bg-gg-obsidian px-2 py-0.5 text-[11px] font-bold text-white">NEW</span>}
            </div>
            <div className="p-4"><p className="text-[12px] text-gg-muted">Darzi &amp; Co.</p><p className="truncate text-[15px] font-semibold">{f.name || "Product name"}</p>
              <p className="mt-1.5 flex items-baseline gap-2"><b className="num text-[17px]">{price ? money(price) : "PKR 0"}</b>{off > 0 && <s className="num text-[13px] text-gg-muted">{money(cmp)}</s>}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">{sizes.map((s) => <span key={s} className="rounded-md border border-gg-border px-2 py-0.5 text-[12px] font-medium">{s}</span>)}</div>
              <div className="mt-3 flex gap-1.5">{colors.map((c) => <span key={c.hex} className="h-4 w-4 rounded-full border border-gg-border" style={{ background: c.hex }} />)}</div></div>
          </motion.article>
        </div>
      </div>
    </>
  );
}
