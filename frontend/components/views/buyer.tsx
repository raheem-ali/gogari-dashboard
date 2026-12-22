"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Edit3, Heart, Home, MapPin, MessageSquare, Package, Plus, ShoppingBag, ShoppingCart, Star, Trash2, Wallet } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn, fmtDate, money, moneyCompact, relTime, SITE_URL, sum } from "@/lib/utils";
import { CITIES } from "@/lib/delivery";
import { discount, products, sellerBySlug, thumb, type Product } from "@/lib/data";
import { ME, STATUS_LABEL, buyerOrders, buyerViewed, buyerWishlist, monthLabels, overallStatus, reviews as seedReviews, savedAddresses, series } from "@/lib/mock";
import { Badge, Button, Card, CardHeader, Empty, Input, Segmented, Select, StarPicker, Stars, Textarea, Thumb, Toggle } from "@/components/ui/core";
import { Confirm, Modal, useToast } from "@/components/ui/overlay";
import { Hero, HeroStat, PageHeader, Rise, Stagger, StatCard } from "@/components/ui/stat";
import { BarChart, Donut } from "@/components/charts/charts";
import { Tracker } from "./orders";

const byId = (id: string) => products.find((p) => p.id === id)!;
const SPEND = series(6, 14500, 0.7, 0.4, 21);

function MiniProduct({ p, onRemove }: { p: Product; onRemove?: () => void }) {
  return (
    <motion.div whileHover={{ y: -4 }} className="group relative w-[168px] shrink-0 overflow-hidden rounded-2xl border border-gg-border bg-white transition-shadow hover:shadow-lift">
      <a href={`${SITE_URL}/product/${p.slug}`} target="_blank" rel="noopener noreferrer">
        <div className="aspect-[4/5] overflow-hidden bg-gg-surface">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={thumb(p.images[0])} alt={p.name} loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105" /></div>
        <div className="p-3"><p className="truncate text-[13px] font-semibold">{p.name}</p><p className="mt-0.5 flex items-baseline gap-1.5"><b className="num text-[13.5px]">{money(p.price)}</b>{discount(p) > 0 && <span className="text-[11.5px] font-bold text-gg-green">-{discount(p)}%</span>}</p></div>
      </a>
      {onRemove && <button aria-label="Remove" onClick={onRemove} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white/95 text-gg-red shadow"><Heart className="h-4 w-4" fill="currentColor" /></button>}
    </motion.div>
  );
}
const Rail = ({ children }: { children: React.ReactNode }) => <div className="no-scrollbar -mx-1 flex gap-3.5 overflow-x-auto px-1 pb-2">{children}</div>;

/* ───────── Overview ───────── */
export function BuyerOverview() {
  const active = buyerOrders.filter((o) => !["delivered", "cancelled", "returned"].includes(overallStatus(o)));
  const spent = sum(buyerOrders.filter((o) => overallStatus(o) !== "cancelled").map((o) => o.total));
  const track = active[0] ?? buyerOrders[0];
  const cats = [["Traditional", 38000], ["Shirts", 22000], ["Footwear", 18500], ["Accessories", 9000]];
  const rec = products.filter((p) => p.rating >= 4.6 && !buyerWishlist.includes(p.id)).slice(0, 8);
  return (
    <>
      <Hero eyebrow="Your Gogari" title={`Salaam, ${ME.buyer.name.split(" ")[0]}`} text={<>{active.length ? <><b className="text-white">{active.length} orders</b> are on their way to {ME.buyer.city}.</> : "No orders on the way right now."} Your wishlist has {buyerWishlist.length} saved pieces, and two have dropped in price.</>}
        actions={<><Button href="/buyer/orders" variant="gold" icon={Package}>Track orders</Button><Button href={SITE_URL} variant="outline" className="border-white/25 bg-white/5 text-white hover:border-white hover:bg-white/10">Keep shopping</Button></>}>
        <HeroStat label="Orders" value={buyerOrders.length} /><HeroStat label="Wishlist" value={buyerWishlist.length} /><HeroStat label="Spent" value={spent} format={moneyCompact} />
      </Hero>

      <Stagger className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Rise><StatCard label="Orders placed" value={buyerOrders.length} icon={ShoppingBag} hint="all time" spark={[2, 3, 3, 4, 6, 5, 7]} /></Rise>
        <Rise><StatCard label="Total spent" value={spent} format={money} icon={Wallet} tone="gold" delta={18} hint="vs last quarter" spark={SPEND} /></Rise>
        <Rise><StatCard label="Wishlist" value={buyerWishlist.length} icon={Heart} tone="red" hint="2 price drops" /></Rise>
        <Rise><StatCard label="Reviews to write" value={3} icon={Star} tone="amber" hint="help other buyers" /></Rise>
      </Stagger>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={`Order ${track.id}`} sub={`${fmtDate(track.createdAt)} · ${track.parts.map((p) => sellerBySlug(p.seller)?.name).join(" + ")}`} action={<Badge>{STATUS_LABEL[overallStatus(track)]}</Badge>} />
          <Tracker status={overallStatus(track)} dates />
          <div className="mt-4 flex items-center justify-between border-t border-gg-border pt-4"><div className="flex -space-x-3">{track.parts.flatMap((p) => p.items).slice(0, 4).map((i) => <Thumb key={i.productId + i.size} src={i.image} size={40} className="ring-2 ring-white" />)}</div><Link href="/buyer/orders" className="flex items-center gap-1 text-[13.5px] font-semibold underline">Details <ArrowRight className="h-4 w-4" /></Link></div>
        </Card>
        <Card><CardHeader title="Where you spend" sub="Last 6 months" /><Donut center={{ top: moneyCompact(sum(cats.map((c) => c[1] as number))), bottom: "total" }} items={cats.map(([label, value], i) => ({ label: label as string, value: value as number, color: ["#191919", "#B39A70", "#343A32", "#D5CEC0"][i] }))} /></Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card><CardHeader title="Spending" sub="Per month" /><BarChart labels={monthLabels(6)} height={220} format={moneyCompact} series={[{ name: "Spent", color: "#191919", data: SPEND }]} /></Card>
        <Card pad={false} className="xl:col-span-2"><div className="p-5 pb-2"><CardHeader className="mb-0" title="Recent orders" action={<Link href="/buyer/orders" className="text-[13px] font-semibold underline">View all</Link>} /></div>
          <ul className="divide-y divide-gg-border/70">{buyerOrders.slice(0, 4).map((o) => <li key={o.id}><Link href="/buyer/orders" className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-gg-ivory"><Thumb src={o.parts[0].items[0].image} size={42} /><div className="min-w-0 flex-1"><p className="text-[14px] font-semibold">{o.id}</p><p className="text-[12.5px] text-gg-muted">{relTime(o.createdAt)} · {o.parts.reduce((s, p) => s + p.items.length, 0)} items</p></div><Badge>{STATUS_LABEL[overallStatus(o)]}</Badge><b className="num hidden w-28 text-right text-[14px] sm:block">{money(o.total)}</b></Link></li>)}</ul></Card>
      </div>

      <section className="mt-8"><div className="mb-3 flex items-end justify-between"><h2 className="font-display text-[28px] font-semibold">From your wishlist</h2><Link href="/buyer/wishlist" className="text-[13px] font-semibold underline">See all</Link></div><Rail>{buyerWishlist.slice(0, 7).map((id) => <MiniProduct key={id} p={byId(id)} />)}</Rail></section>
      <section className="mt-6"><h2 className="mb-3 font-display text-[28px] font-semibold">Recently viewed</h2><Rail>{buyerViewed.map((id) => <MiniProduct key={id} p={byId(id)} />)}</Rail></section>
      <section className="mt-6"><h2 className="mb-3 font-display text-[28px] font-semibold">Picked for you</h2><Rail>{rec.map((p) => <MiniProduct key={p.id} p={p} />)}</Rail></section>
    </>
  );
}

/* ───────── Wishlist ───────── */
export function BuyerWishlist() {
  const toast = useToast();
  const [ids, setIds] = useState(buyerWishlist);
  const [f, setF] = useState("all");
  const list = ids.map(byId).filter((p) => f === "all" ? true : f === "sale" ? discount(p) > 0 : p.stock > 0 && p.stock <= 8);
  return (
    <>
      <PageHeader title="Wishlist" eyebrow="Shopping" sub="Pieces you saved. We’ll tell you when the price drops." />
      <Segmented className="mb-5" value={f} onChange={setF} options={[{ value: "all", label: "All", count: ids.length }, { value: "sale", label: "On sale" }, { value: "low", label: "Selling fast" }]} />
      {list.length === 0 ? <Card><Empty icon={Heart} title="Nothing here" text="Tap the heart on any product in the store to save it." action={<Button href={SITE_URL}>Start shopping</Button>} /></Card> : (
        <motion.div layout className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          <AnimatePresence>{list.map((p) => (
            <motion.article key={p.id} layout initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }} transition={{ type: "spring", stiffness: 380, damping: 30 }} className="group overflow-hidden rounded-2xl border border-gg-border bg-white transition-shadow hover:shadow-lift">
              <div className="relative aspect-[4/5] overflow-hidden bg-gg-surface">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={thumb(p.images[0])} alt={p.name} loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105" />
                {discount(p) > 0 && <span className="absolute left-3 top-3 rounded-md bg-gg-green px-2 py-0.5 text-[12px] font-bold text-white">-{discount(p)}%</span>}
                <button aria-label="Remove from wishlist" onClick={() => { setIds(ids.filter((x) => x !== p.id)); toast("Removed from wishlist", "info"); }} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white text-gg-red shadow transition-transform hover:scale-110 active:scale-90"><Heart className="h-[18px] w-[18px]" fill="currentColor" /></button></div>
              <div className="p-4"><p className="truncate text-[12.5px] text-gg-muted">{sellerBySlug(p.seller)?.name}</p><p className="truncate text-[14px] font-semibold">{p.name}</p>
                <p className="mt-1.5 flex items-baseline gap-2"><b className="num text-[15px]">{money(p.price)}</b>{p.compareAt && <s className="num text-[12.5px] text-gg-muted">{money(p.compareAt)}</s>}</p>
                <Button size="sm" variant={p.stock ? "primary" : "outline"} disabled={!p.stock} icon={ShoppingCart} className="mt-3 w-full" onClick={() => toast(`${p.name} added to your bag`)}>{p.stock ? "Add to bag" : "Sold out"}</Button></div>
            </motion.article>))}</AnimatePresence>
        </motion.div>)}
    </>
  );
}

/* ───────── Addresses ───────── */
type Addr = (typeof savedAddresses)[number];
export function BuyerAddresses() {
  const toast = useToast();
  const [list, setList] = useState<Addr[]>(savedAddresses);
  const [edit, setEdit] = useState<Addr | null>(null);
  const [del, setDel] = useState<Addr | null>(null);
  const blank: Addr = { id: "", label: "Home", name: ME.buyer.name, phone: ME.buyer.phone, line1: "", area: "", city: "Lahore", isDefault: false };
  const save = () => { if (!edit) return; if (!edit.line1.trim()) return toast("Enter the street address", "error"); setList(edit.id ? list.map((a) => (a.id === edit.id ? edit : a)) : [...list, { ...edit, id: `ad${list.length + 1}` }]); setEdit(null); toast("Address saved"); };
  return (
    <>
      <PageHeader title="Addresses" eyebrow="Shopping" sub="Saved addresses make checkout one tap." actions={<Button icon={Plus} onClick={() => setEdit(blank)}>Add address</Button>} />
      <Stagger className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((a) => (
          <Rise key={a.id}><Card hover className={cn(a.isDefault && "border-gg-obsidian")}>
            <div className="flex items-start justify-between"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-gg-stone/60">{a.label === "Home" ? <Home className="h-5 w-5" /> : <MapPin className="h-5 w-5" />}</span>{a.isDefault && <Badge tone="dark">Default</Badge>}</div>
            <p className="mt-4 text-[16px] font-semibold">{a.label}</p><p className="mt-1 text-[13.5px] leading-relaxed text-gg-muted">{a.name}<br />{a.line1}, {a.area}<br />{a.city} · {a.phone}</p>
            <div className="mt-4 flex gap-2 border-t border-gg-border pt-4"><Button size="sm" variant="soft" icon={Edit3} onClick={() => setEdit(a)}>Edit</Button>{!a.isDefault && <Button size="sm" variant="ghost" onClick={() => { setList(list.map((x) => ({ ...x, isDefault: x.id === a.id }))); toast("Default address updated", "info"); }}>Make default</Button>}<Button size="sm" variant="ghost" icon={Trash2} aria-label="Delete" className="ml-auto text-gg-red" onClick={() => setDel(a)} /></div>
          </Card></Rise>
        ))}
        <Rise><button onClick={() => setEdit(blank)} className="grid h-full min-h-[220px] w-full place-items-center rounded-2xl border-2 border-dashed border-gg-border text-gg-muted transition-all hover:border-gg-obsidian hover:bg-white hover:text-gg-obsidian"><span className="text-center"><Plus className="mx-auto h-7 w-7" strokeWidth={1.5} /><span className="mt-1 block text-[14px] font-semibold">New address</span></span></button></Rise>
      </Stagger>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Edit address" : "New address"} footer={<><Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={save}>Save address</Button></>}>
        {edit && <div className="grid gap-4 sm:grid-cols-2"><Select label="Label" value={edit.label} onChange={(e) => setEdit({ ...edit, label: e.target.value })}>{["Home", "Office", "Parents", "Other"].map((l) => <option key={l}>{l}</option>)}</Select><Select label="City" value={edit.city} onChange={(e) => setEdit({ ...edit, city: e.target.value })}>{CITIES.map((c) => <option key={c}>{c}</option>)}</Select><Input label="Full name" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /><Input label="Phone" value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /><Input className="sm:col-span-2" label="Street address" value={edit.line1} onChange={(e) => setEdit({ ...edit, line1: e.target.value })} placeholder="House, street" /><Input className="sm:col-span-2" label="Area" value={edit.area} onChange={(e) => setEdit({ ...edit, area: e.target.value })} /><label className="flex items-center gap-3 text-[13.5px] font-medium sm:col-span-2"><Toggle on={edit.isDefault} onChange={(v) => setEdit({ ...edit, isDefault: v })} label="Default" />Use as my default address</label></div>}
      </Modal>
      <Confirm open={!!del} onClose={() => setDel(null)} danger title="Delete this address?" text="You can always add it again at checkout." confirm="Delete" onConfirm={() => { if (del) { setList(list.filter((a) => a.id !== del.id)); toast("Address deleted", "info"); } }} />
    </>
  );
}

/* ───────── My reviews ───────── */
export function BuyerReviews() {
  const toast = useToast();
  const waiting = buyerOrders.filter((o) => overallStatus(o) === "delivered").flatMap((o) => o.parts.flatMap((p) => p.items.map((i) => ({ ...i, order: o.id })))).slice(0, 3);
  const [done, setDone] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [stars, setStars] = useState(0); const [text, setText] = useState("");
  const mine = seedReviews.filter((r) => r.mine);
  return (
    <>
      <PageHeader title="My reviews" eyebrow="Shopping" sub="Honest reviews about fit and fabric help other buyers choose." />
      <h2 className="mb-3 font-display text-[28px] font-semibold">Waiting for your review</h2>
      <Stagger className="mb-8 space-y-3">
        {waiting.filter((w) => !done.includes(w.productId + w.order)).map((w) => { const k = w.productId + w.order; return (
          <Rise key={k}><Card>
            <div className="flex flex-wrap items-center gap-4"><Thumb src={w.image} size={52} /><div className="min-w-[160px] flex-1"><p className="text-[14.5px] font-semibold">{w.name}</p><p className="text-[12.5px] text-gg-muted">Delivered · Order {w.order} · Size {w.size}</p></div>{open !== k && <Button variant="soft" icon={Star} onClick={() => { setOpen(k); setStars(0); setText(""); }}>Write review</Button>}</div>
            <AnimatePresence>{open === k && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><div className="space-y-4 border-t border-gg-border pt-4 mt-4"><StarPicker value={stars} onChange={setStars} /><Textarea aria-label="Your review" value={text} onChange={(e) => setText(e.target.value)} placeholder="How was the fit and fabric?" /><div className="flex gap-2"><Button disabled={!stars} onClick={() => { setDone([...done, k]); setOpen(null); toast("Thanks! Your review is live."); }}>Post review</Button><Button variant="ghost" onClick={() => setOpen(null)}>Cancel</Button></div></div></motion.div>}</AnimatePresence>
          </Card></Rise>); })}
        {waiting.every((w) => done.includes(w.productId + w.order)) && <Card><Empty icon={Star} title="All caught up" text="You’ve reviewed everything you received." /></Card>}
      </Stagger>
      <h2 className="mb-3 font-display text-[28px] font-semibold">Your reviews</h2>
      <div className="grid gap-4 lg:grid-cols-2">{mine.map((r) => <Card key={r.id}><div className="flex gap-4"><Thumb src={byId(r.productId).images[0]} size={44} /><div className="min-w-0"><p className="truncate text-[14px] font-semibold">{byId(r.productId).name}</p><div className="mt-1 flex items-center gap-2"><Stars value={r.rating} /><span className="text-[12.5px] text-gg-muted">{fmtDate(r.date)}</span></div><p className="mt-2 text-[13.5px] text-gg-muted">{r.text}</p>{r.reply && <p className="mt-3 flex gap-2 rounded-xl bg-gg-ivory p-3 text-[13px]"><MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-gg-gold-deep" />{r.reply}</p>}</div></div></Card>)}</div>
    </>
  );
}
