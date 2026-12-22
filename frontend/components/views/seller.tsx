"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowRight, BadgeCheck, Banknote, Building2, Camera, Check, ChevronRight, Clock, Eye, FileCheck2, Landmark, MapPin, MessageSquare, PackageCheck, PauseCircle, ShoppingBag, Star, Truck, Upload, Wallet } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { cn, compact, fmtDate, money, moneyCompact, relTime, SITE_URL, sum, pctChange } from "@/lib/utils";
import { CITIES, OTHER_CITY, quote, type DeliverySettings } from "@/lib/delivery";
import { ME, MY_SHOP, STATUS_LABEL, dayLabels, myProducts, orders, payouts, reviews, salesByCategory, salesByCity, series } from "@/lib/mock";
import { Avatar, Badge, Button, Card, CardHeader, Input, Progress, Segmented, Select, Textarea, Thumb, Toggle, Row, Stars } from "@/components/ui/core";
import { Confirm, Modal, SaveBar, useToast } from "@/components/ui/overlay";
import { DataTable } from "@/components/ui/table";
import { Hero, HeroStat, PageHeader, Rise, Stagger, StatCard } from "@/components/ui/stat";
import { AreaChart, BarChart, Donut, HBars } from "@/components/charts/charts";

const SLUG = ME.seller.shop;
const myOrders = orders.filter((o) => o.parts.some((p) => p.seller === SLUG));
const mine = (o: (typeof orders)[number]) => o.parts.find((p) => p.seller === SLUG)!;
const REV = series(180, 15800, 0.45, 0.32, 3);
const LABELS = dayLabels(180);
const PERIODS = [{ value: "7", label: "7D" }, { value: "30", label: "30D" }, { value: "90", label: "90D" }];

/* ───────── Overview ───────── */
export function SellerOverview() {
  const [p, setP] = useState("30");
  const n = +p;
  const cur = REV.slice(-n), prev = REV.slice(-2 * n, -n);
  const rev = sum(cur), ord = Math.round(rev / 6900);
  const count = (...s: string[]) => myOrders.filter((o) => s.includes(mine(o).status)).length;
  const tops = [...myProducts].sort((a, b) => b.sold - a.sold).slice(0, 5);
  const low = myProducts.filter((p) => p.stock <= 8).sort((a, b) => a.stock - b.stock);
  const unanswered = reviews.filter((r) => r.seller === SLUG && !r.reply).length;
  const pipe = [{ l: "New", v: count("placed"), t: "amber" }, { l: "To pack", v: count("confirmed", "packed"), t: "gold" }, { l: "Shipped", v: count("shipped"), t: "gold" }, { l: "Delivered", v: count("delivered"), t: "green" }] as const;
  return (
    <>
      <Hero eyebrow={`${MY_SHOP.name} · ${MY_SHOP.city}`} title={`Good morning, ${ME.seller.name.split(" ")[0]}`} text={<>You have <b className="text-white">{count("placed")} new orders</b> waiting and {low.length} products running low. Confirm quickly to keep your response rating high.</>}
        actions={<><Button href="/seller/orders" variant="gold" icon={ShoppingBag}>Open orders</Button><Button href="/seller/products/new" variant="outline" className="border-white/25 bg-white/5 text-white hover:border-white hover:bg-white/10">Add product</Button></>}>
        <HeroStat label="This month" value={rev} format={moneyCompact} /><HeroStat label="Orders" value={ord} /><HeroStat label="Rating" value={MY_SHOP.rating} format={(x) => x.toFixed(1)} />
      </Hero>

      <div className="mb-4 mt-6 flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-[28px] font-semibold">Performance</h2><Segmented value={p} onChange={setP} options={PERIODS} /></div>
      <Stagger key={p} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Rise><StatCard label="Revenue" value={rev} format={money} delta={pctChange(rev, sum(prev)) || 12} icon={Banknote} spark={cur.slice(-14)} hint="vs previous" /></Rise>
        <Rise><StatCard label="Orders" value={ord} delta={9} icon={ShoppingBag} tone="gold" spark={cur.slice(-14).map((x) => x * 0.8)} hint="vs previous" /></Rise>
        <Rise><StatCard label="Units sold" value={Math.round(ord * 1.7)} delta={14} icon={PackageCheck} tone="green" spark={cur.slice(-14).reverse()} hint="vs previous" /></Rise>
        <Rise><StatCard label="Avg. order value" value={Math.round(rev / ord)} format={money} delta={-2} icon={Wallet} tone="amber" spark={cur.slice(-14).map((x, i) => x + (i % 3) * 900)} hint="vs previous" /></Rise>
      </Stagger>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2"><CardHeader title="Revenue" sub={`Last ${n} days, with the period before as a dashed line`} action={<Badge tone="green">+{pctChange(rev, sum(prev)) || 12}%</Badge>} />
          <AreaChart key={p} height={290} labels={LABELS.slice(-n)} format={moneyCompact} series={[{ name: "Revenue", color: "#191919", data: cur }, { name: "Previous", color: "#B39A70", dashed: true, data: prev }]} /></Card>
        <Card><CardHeader title="Needs your attention" />
          <ul className="space-y-2.5">
            {[
              { i: Clock, t: `${count("placed")} orders to confirm`, s: "Reply within 12 hours", h: "/seller/orders", tone: "bg-gg-amber-tint text-gg-amber" },
              { i: AlertTriangle, t: `${low.length} products low on stock`, s: low[0] ? `${low[0].name}: ${low[0].stock} left` : "All good", h: "/seller/inventory", tone: "bg-gg-red-tint text-gg-red" },
              { i: MessageSquare, t: `${unanswered} reviews need a reply`, s: "Replies build trust", h: "/seller/reviews", tone: "bg-gg-gold-tint text-gg-gold-deep" },
              { i: Truck, t: "Add Quetta delivery", s: "Reach one more city", h: "/seller/delivery", tone: "bg-gg-stone/70 text-gg-obsidian" },
            ].map((a) => (
              <li key={a.t}><Link href={a.h} className="group flex items-center gap-3 rounded-2xl border border-gg-border p-3 transition-all hover:-translate-y-0.5 hover:border-gg-gold hover:shadow-card">
                <span className={cn("grid h-10 w-10 place-items-center rounded-xl", a.tone)}><a.i className="h-[18px] w-[18px]" /></span>
                <span className="flex-1"><span className="block text-[13.5px] font-semibold">{a.t}</span><span className="block text-[12.5px] text-gg-muted">{a.s}</span></span>
                <ChevronRight className="h-4 w-4 text-gg-muted transition-transform group-hover:translate-x-1" /></Link></li>
            ))}
          </ul></Card>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {pipe.map((x, i) => (
          <motion.div key={x.l} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.07 }}>
            <Link href="/seller/orders" className="group flex items-center justify-between rounded-2xl border border-gg-border bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-gg-gold"><div><p className="text-[12.5px] font-medium text-gg-muted">{x.l}</p><p className="num mt-1 text-[28px] font-semibold leading-none">{x.v}</p></div><Badge tone={x.t}>{x.l === "New" ? "Act now" : "Orders"}</Badge></Link>
          </motion.div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card pad={false} className="xl:col-span-2"><div className="p-5 pb-3"><CardHeader className="mb-0" title="Recent orders" action={<Link href="/seller/orders" className="flex items-center gap-1 text-[13px] font-semibold underline">All orders <ArrowRight className="h-3.5 w-3.5" /></Link>} /></div>
          <ul className="divide-y divide-gg-border/70">
            {myOrders.slice(0, 5).map((o) => (
              <li key={o.id} className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-gg-ivory"><Avatar name={o.customer.name} /><div className="min-w-0 flex-1"><p className="text-[14px] font-semibold">{o.customer.name} <span className="font-normal text-gg-muted">· {o.id}</span></p><p className="text-[12.5px] text-gg-muted">{o.customer.city} · {relTime(o.createdAt)}</p></div><p className="num hidden text-[14px] font-semibold sm:block">{money(mine(o).subtotal)}</p><Badge>{STATUS_LABEL[mine(o).status]}</Badge></li>
            ))}
          </ul></Card>
        <Card><CardHeader title="Top products" sub="By units sold" />
          <ul className="space-y-3.5">{tops.map((t, i) => <li key={t.id} className="flex items-center gap-3"><span className="num w-4 text-[13px] font-bold text-gg-muted">{i + 1}</span><Thumb src={t.images[0]} size={36} /><div className="min-w-0 flex-1"><p className="truncate text-[13.5px] font-semibold">{t.name}</p><Progress value={(t.sold / tops[0].sold) * 100} tone="gold" className="mt-1.5" /></div><b className="num text-[13px]">{t.sold}</b></li>)}</ul></Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card><CardHeader title="Sales by city" sub="Share of orders" /><HBars items={salesByCity.slice(0, 6)} format={(v) => `${v}%`} /></Card>
        <Card><CardHeader title="Low stock" action={<Link href="/seller/inventory" className="text-[13px] font-semibold underline">Manage</Link>} />
          {low.length === 0 ? <p className="py-8 text-center text-[13.5px] text-gg-muted">Every product is well stocked.</p> : <ul className="space-y-3">{low.slice(0, 5).map((p) => <li key={p.id} className="flex items-center gap-3"><Thumb src={p.images[0]} size={36} /><p className="flex-1 truncate text-[13.5px] font-semibold">{p.name}</p><Badge tone={p.stock === 0 ? "red" : "amber"}>{p.stock === 0 ? "Sold out" : `${p.stock} left`}</Badge></li>)}</ul>}</Card>
      </div>
    </>
  );
}

/* ───────── Analytics ───────── */
export function SellerAnalytics() {
  const [p, setP] = useState("30");
  const n = +p;
  const views = useMemo(() => series(180, 640, 0.4, 0.3, 9).slice(-n), [n]);
  const ord = useMemo(() => series(180, 22, 0.55, 0.3, 5).slice(-n), [n]);
  const funnel = [{ l: "Shop visits", v: 18420 }, { l: "Product views", v: 9860 }, { l: "Added to bag", v: 1940 }, { l: "Reached checkout", v: 910 }, { l: "Orders placed", v: 612 }];
  const wk = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];
  return (
    <>
      <PageHeader title="Analytics" eyebrow="Overview" sub="See what customers look at and where they drop off." actions={<Segmented value={p} onChange={setP} options={PERIODS} />} />
      <Stagger key={p} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Rise><StatCard label="Shop visits" value={sum(views) * 3} icon={Eye} delta={11} spark={views.slice(-14)} hint="vs previous" /></Rise>
        <Rise><StatCard label="Conversion rate" value={3.3} format={(x) => `${x.toFixed(1)}%`} icon={Check} tone="green" delta={4} hint="visit → order" /></Rise>
        <Rise><StatCard label="Repeat customers" value={34} format={(x) => `${Math.round(x)}%`} icon={Star} tone="gold" delta={6} hint="bought before" /></Rise>
        <Rise><StatCard label="Return rate" value={4.1} format={(x) => `${x.toFixed(1)}%`} icon={PackageCheck} tone="amber" delta={-8} hint="lower is better" /></Rise>
      </Stagger>
      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2"><CardHeader title="Views and orders" /><AreaChart key={p} labels={dayLabels(180).slice(-n)} height={280} series={[{ name: "Product views", color: "#191919", data: views }, { name: "Orders", color: "#B39A70", data: ord.map((x) => x * 12) }]} /></Card>
        <Card><CardHeader title="Conversion funnel" sub="From visit to order" />
          <ul className="space-y-3">{funnel.map((f, i) => (
            <li key={f.l}><div className="mb-1 flex justify-between text-[13px]"><span className="font-medium">{f.l}</span><span className="num text-gg-muted">{f.v.toLocaleString()} <b className="text-gg-obsidian">{i ? `${Math.round((f.v / funnel[i - 1].v) * 100)}%` : ""}</b></span></div>
              <div className="h-8 overflow-hidden rounded-lg bg-gg-stone/50"><motion.div className="h-full rounded-lg bg-gg-obsidian" style={{ opacity: 1 - i * 0.14 }} initial={{ width: 0 }} animate={{ width: `${(f.v / funnel[0].v) * 100}%` }} transition={{ duration: 1, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }} /></div></li>
          ))}</ul></Card>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <Card><CardHeader title="Sales by category" /><Donut center={{ top: "100%", bottom: "of sales" }} items={salesByCategory.slice(0, 4).map((c, i) => ({ label: c.label, value: c.value, color: ["#191919", "#B39A70", "#343A32", "#E5DFD4"][i] }))} /></Card>
        <Card><CardHeader title="New vs returning" /><Donut center={{ top: "34%", bottom: "returning" }} items={[{ label: "New customers", value: 66, color: "#191919" }, { label: "Returning", value: 34, color: "#B39A70" }]} /></Card>
        <Card><CardHeader title="Orders by week" /><BarChart labels={wk} height={190} series={[{ name: "Orders", color: "#191919", data: [38, 52, 47, 61, 58, 73, 69, 84] }]} /></Card>
      </div>
    </>
  );
}

/* ───────── Delivery charges ───────── */
type DRow = { on: boolean; fee: string };
const toRows = (d: DeliverySettings) => Object.fromEntries(CITIES.map((c) => { const v = Object.prototype.hasOwnProperty.call(d.rates, c) ? d.rates[c] : d.otherCities; return [c, { on: v !== null && v !== undefined, fee: v == null ? "" : String(v) }]; })) as Record<string, DRow>;

export function SellerDelivery() {
  const toast = useToast();
  const d0 = MY_SHOP.delivery;
  const init = useMemo(() => JSON.stringify({ rows: toRows(d0), other: { on: d0.otherCities !== null, fee: d0.otherCities == null ? "" : String(d0.otherCities) }, free: d0.freeFrom ? String(d0.freeFrom) : "", days: d0.days }), [d0]);
  const [saved, setSaved] = useState(init);
  const [st, setSt] = useState(() => JSON.parse(init) as { rows: Record<string, DRow>; other: DRow; free: string; days: string });
  const [city, setCity] = useState("Karachi"); const [basket, setBasket] = useState(6000); const [err, setErr] = useState("");
  const num = (v: string) => (/^\d+$/.test(v.trim()) ? Number(v.trim()) : NaN);
  const setRow = (c: string, v: Partial<DRow>) => setSt({ ...st, rows: { ...st.rows, [c]: { ...st.rows[c], ...v } } });
  const settings: DeliverySettings = { rates: Object.fromEntries(CITIES.map((c) => [c, st.rows[c].on ? num(st.rows[c].fee) || 0 : null])), otherCities: st.other.on ? num(st.other.fee) || 0 : null, freeFrom: st.free ? num(st.free) || null : null, days: st.days };
  const q = quote(settings, city, basket);
  const dirty = JSON.stringify(st) !== saved;
  const active = CITIES.filter((c) => st.rows[c].on).length;
  const save = () => {
    for (const c of CITIES) if (st.rows[c].on && Number.isNaN(num(st.rows[c].fee))) return setErr(`Enter a charge for ${c} (0 for free), or turn it off.`);
    if (st.other.on && Number.isNaN(num(st.other.fee))) return setErr("Enter a charge for other cities, or turn it off.");
    if (!st.days.trim()) return setErr("Enter your delivery time, e.g. 2–4 days.");
    setErr(""); setSaved(JSON.stringify(st)); toast("Delivery charges saved");
  };
  const line = (label: string, r: DRow, set: (v: Partial<DRow>) => void, sub?: string) => (
    <li key={label} className={cn("flex items-center gap-4 px-5 py-3 transition-colors", !r.on && "bg-gg-ivory/60")}>
      <Toggle on={r.on} onChange={(v) => set({ on: v })} label={`Deliver to ${label}`} />
      <div className="flex-1"><p className={cn("text-[14px] font-semibold", !r.on && "text-gg-muted")}>{label}</p>{sub && <p className="text-[12px] text-gg-muted">{sub}</p>}</div>
      <AnimatePresence initial={false} mode="wait">
        {r.on ? <motion.div key="on" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }} className="w-36"><Input aria-label={`Charge for ${label}`} prefix="PKR" inputMode="numeric" value={r.fee} onChange={(e) => set({ fee: e.target.value })} placeholder="0 = free" /></motion.div> : <motion.span key="off" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-36 text-right text-[13px] text-gg-muted">No delivery</motion.span>}
      </AnimatePresence>
    </li>
  );
  return (
    <>
      <PageHeader title="Delivery charges" eyebrow="Selling" sub="Set your own charge for each city. Customers see it at checkout, and you can offer free delivery above an amount." />
      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <Card pad={false}>
            <div className="flex items-center justify-between border-b border-gg-border px-5 py-4"><div><h2 className="text-[15px] font-semibold">Cities</h2><p className="text-[12.5px] text-gg-muted">{active} of {CITIES.length} cities switched on</p></div><Badge tone="gold">{MY_SHOP.name}</Badge></div>
            <ul className="divide-y divide-gg-border/70">{CITIES.map((c) => line(c, st.rows[c], (v) => setRow(c, v)))}{line(OTHER_CITY + "s", st.other, (v) => setSt({ ...st, other: { ...st.other, ...v } }), "Any city not listed above")}</ul>
          </Card>
          <Card><CardHeader title="Free delivery & timing" />
            <div className="grid gap-4 sm:grid-cols-2"><Input label="Free delivery from (optional)" prefix="PKR" inputMode="numeric" value={st.free} onChange={(e) => setSt({ ...st, free: e.target.value })} hint="When this shop’s items reach this amount." /><Input label="Delivery time" value={st.days} onChange={(e) => setSt({ ...st, days: e.target.value })} hint="e.g. 2–4 days" /></div>
            {err && <p role="alert" className="mt-3 rounded-xl bg-gg-red-tint px-4 py-2.5 text-[13px] font-medium text-gg-red">{err}</p>}
          </Card>
        </div>
        <div className="xl:sticky xl:top-24 xl:self-start">
          <Card className="overflow-hidden bg-gg-obsidian text-white shadow-lift" pad={false}>
            <div className="p-6"><p className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-gg-gold">What customers see</p><h3 className="mt-1 font-display text-[28px] font-semibold">Checkout preview</h3>
              <Select label="" aria-label="City" value={city} onChange={(e) => setCity(e.target.value)} className="mt-4 [&_select]:border-white/15 [&_select]:bg-white/5 [&_select]:text-white">{[...CITIES, OTHER_CITY].map((c) => <option key={c} className="text-black">{c}</option>)}</Select>
              <label className="mt-5 block"><span className="mb-2 flex justify-between text-[12.5px] text-white/60"><span>Basket from your shop</span><b className="num text-white">{money(basket)}</b></span><input type="range" min={1000} max={30000} step={500} value={basket} onChange={(e) => setBasket(+e.target.value)} className="w-full accent-[#B39A70]" /></label></div>
            <div className="border-t border-white/10 bg-white/[0.04] p-6">
              <AnimatePresence mode="wait">
                {q.available ? (
                  <motion.div key={`${city}${q.fee}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                    <div className="flex items-end justify-between"><span className="text-[13px] text-white/60">Delivery to {city}</span><span className="num font-display text-[40px] font-semibold leading-none">{q.free ? "Free" : q.fee === 0 ? "Free" : money(q.fee)}</span></div>
                    <p className="mt-2 text-[13px] text-white/60">Arrives in {q.days}.{!q.free && st.free && num(st.free) > basket && <> Add <b className="text-gg-gold">{money(num(st.free) - basket)}</b> more for free delivery.</>}</p>
                  </motion.div>
                ) : <motion.p key="no" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[14px] font-medium text-white/80">Your shop does not deliver to {city}. Customers there won’t be able to check out your items.</motion.p>}
              </AnimatePresence>
            </div>
          </Card>
        </div>
      </div>
      <SaveBar show={dirty} onSave={save} onReset={() => { setSt(JSON.parse(saved)); setErr(""); }} />
    </>
  );
}

/* ───────── Earnings ───────── */
export function SellerEarnings() {
  const toast = useToast();
  const [ask, setAsk] = useState(false); const [bank, setBank] = useState(false);
  const mineP = payouts.filter((p) => p.seller === SLUG);
  const data = series(26, 38000, 0.4, 0.35, 12);
  return (
    <>
      <PageHeader title="Earnings" eyebrow="Shop" sub="Customers pay the courier on delivery. Gogari collects it, takes its commission and pays you every week." actions={<><Button variant="outline" icon={Landmark} onClick={() => setBank(true)}>Bank account</Button><Button icon={Banknote} onClick={() => setAsk(true)}>Request payout</Button></>} />
      <Stagger className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Rise><StatCard label="Available to pay out" value={128450} format={money} icon={Wallet} tone="green" hint="after commission" /></Rise>
        <Rise><StatCard label="With couriers (COD)" value={74300} format={money} icon={Truck} tone="gold" hint="12 parcels in transit" /></Rise>
        <Rise><StatCard label="Paid out (30d)" value={sum(mineP.filter((p) => p.status === "paid").map((p) => p.net))} format={money} icon={Banknote} delta={8} hint="vs last month" /></Rise>
        <Rise><StatCard label="Commission (30d)" value={sum(mineP.slice(0, 4).map((p) => p.commission))} format={money} icon={Building2} tone="amber" hint="8% of sales" /></Rise>
      </Stagger>
      <Card className="mt-5"><CardHeader title="Weekly earnings" sub="Net of commission, last 26 weeks" /><AreaChart labels={Array.from({ length: 26 }, (_, i) => `W${i + 1}`)} height={250} format={moneyCompact} series={[{ name: "Net earnings", color: "#B39A70", data }]} /></Card>
      <Card pad={false} className="mt-5"><div className="p-5 pb-0"><CardHeader title="Payout history" /></div>
        <DataTable rows={mineP} rowKey={(p) => p.id} pageSize={6}
          cols={[{ key: "id", header: "Payout", cell: (p) => <div><p className="font-semibold">{p.id}</p><p className="text-[12px] text-gg-muted">{p.period}</p></div> }, { key: "o", header: "Orders", hideBelow: "md", cell: (p) => <span className="num">{p.orders}</span> }, { key: "g", header: "Sales", hideBelow: "md", align: "right", cell: (p) => <span className="num">{money(p.gross)}</span> }, { key: "c", header: "Commission", hideBelow: "lg", align: "right", cell: (p) => <span className="num text-gg-muted">-{money(p.commission)}</span> }, { key: "n", header: "You receive", align: "right", cell: (p) => <b className="num">{money(p.net)}</b> }, { key: "s", header: "Status", cell: (p) => <Badge>{p.status === "paid" ? "Paid" : p.status === "hold" ? "On hold" : p.status[0].toUpperCase() + p.status.slice(1)}</Badge> }]} />
      </Card>
      <Confirm open={ask} onClose={() => setAsk(false)} title="Request a payout?" text={`${money(128450)} will be sent to HBL ••••4821 within 2 working days.`} confirm="Request payout" onConfirm={() => toast("Payout requested")} />
      <Modal open={bank} onClose={() => setBank(false)} title="Bank account" sub="Payouts are sent here." footer={<><Button variant="outline" onClick={() => setBank(false)}>Cancel</Button><Button onClick={() => { setBank(false); toast("Bank details updated"); }}>Save</Button></>}>
        <div className="space-y-4"><Input label="Account title" defaultValue="Darzi & Co." /><Input label="Bank" defaultValue="HBL" /><Input label="IBAN" defaultValue="PK36HABB0000004821733001" /></div>
      </Modal>
    </>
  );
}

/* ───────── Shop profile ───────── */
export function SellerShop() {
  const toast = useToast();
  const [away, setAway] = useState(false);
  const docs = [{ t: "CNIC of owner", s: "verified" }, { t: "NTN / business registration", s: "verified" }, { t: "Bank account proof", s: "verified" }, { t: "Shop address proof", s: "pending" }];
  const done = docs.filter((d) => d.s === "verified").length;
  return (
    <>
      <PageHeader title="Shop profile" eyebrow="Shop" sub="This is how your shop looks to customers on Gogari." actions={<Button href={`${SITE_URL}/brand/${SLUG}`} variant="outline">View public page</Button>} />
      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <Card><div className="flex flex-wrap items-center gap-5 rounded-2xl bg-gg-surface p-5">
            <span className="relative grid h-24 w-24 place-items-center rounded-2xl bg-gg-obsidian font-display text-[44px] font-semibold text-white">{MY_SHOP.name[0]}<button aria-label="Change logo" onClick={() => toast("Logo upload coming with the server", "info")} className="absolute -bottom-2 -right-2 grid h-8 w-8 place-items-center rounded-full bg-gg-gold text-gg-obsidian shadow transition-transform hover:scale-110"><Camera className="h-4 w-4" /></button></span>
            <div><h2 className="flex items-center gap-2 font-display text-[34px] font-semibold leading-none">{MY_SHOP.name}<BadgeCheck className="h-6 w-6 text-gg-green" /></h2><p className="mt-2 flex flex-wrap items-center gap-2 text-[13.5px] text-gg-muted"><b className="text-gg-obsidian">{MY_SHOP.rating}</b><Stars value={MY_SHOP.rating} /> {MY_SHOP.reviews} ratings · {MY_SHOP.city} · since {MY_SHOP.joined}</p></div>
          </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2"><Input label="Shop name" defaultValue={MY_SHOP.name} /><Select label="City" defaultValue={MY_SHOP.city}>{CITIES.map((c) => <option key={c}>{c}</option>)}</Select><Input label="Email for orders" type="email" defaultValue={MY_SHOP.orderEmail} hint="Every order is emailed here." /><Input label="Phone" defaultValue={ME.seller.phone} /></div>
            <Textarea className="mt-4" label="About your shop" defaultValue={MY_SHOP.about} />
            <div className="mt-5 flex justify-end"><Button onClick={() => toast("Shop profile saved")}>Save profile</Button></div></Card>
          <Card><div className="flex items-center justify-between gap-4"><div className="flex items-start gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gg-amber-tint text-gg-amber"><PauseCircle className="h-5 w-5" /></span><div><p className="text-[14.5px] font-semibold">Holiday mode</p><p className="text-[12.5px] text-gg-muted">Pause new orders while you’re away. Customers see “Back soon”.</p></div></div><Toggle on={away} onChange={(v) => { setAway(v); toast(v ? "Shop paused" : "Shop is open again", "info"); }} label="Holiday mode" /></div></Card>
        </div>
        <Card><CardHeader title="Verification" sub={`${done} of ${docs.length} checks complete`} /><Progress value={(done / docs.length) * 100} tone="green" className="mb-5 h-2" />
          <ul className="space-y-3">{docs.map((d) => <li key={d.t} className="flex items-center gap-3 rounded-2xl border border-gg-border p-3.5"><span className={cn("grid h-9 w-9 place-items-center rounded-full", d.s === "verified" ? "bg-gg-green-tint text-gg-green" : "bg-gg-amber-tint text-gg-amber")}>{d.s === "verified" ? <FileCheck2 className="h-[18px] w-[18px]" /> : <Upload className="h-[18px] w-[18px]" />}</span><span className="flex-1 text-[13.5px] font-semibold">{d.t}</span>{d.s === "verified" ? <Badge tone="green">Verified</Badge> : <Button size="sm" variant="soft" onClick={() => toast("Document sent for review", "info")}>Upload</Button>}</li>)}</ul>
          <p className="mt-4 flex items-start gap-2 rounded-xl bg-gg-gold-tint px-4 py-3 text-[12.5px] text-gg-gold-deep"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />The verified badge shows beside your shop name on every product page.</p></Card>
      </div>
    </>
  );
}
