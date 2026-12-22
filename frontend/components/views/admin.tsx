"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowRight, BadgeCheck, Ban, Check, CircleDollarSign, Download, ExternalLink, LifeBuoy, Mail, MapPin, Phone, ShoppingBag, Star, Store, UserCheck, UserPlus, Users, X, Wallet, Sparkles, Package } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { cn, compact, fmtDate, fmtShort, money, moneyCompact, relTime, sum } from "@/lib/utils";
import { products, sellers, categories } from "@/lib/data";
import { COMMISSION, STATUS_LABEL, activity, applications as seedApps, customers as seedCust, dayLabels, orders, overallStatus, salesByCategory, salesByCity, series, tickets, type Application, type Customer } from "@/lib/mock";
import { Avatar, Badge, Button, Card, CardHeader, Input, Row, Segmented, Select, Textarea, Thumb, Toggle } from "@/components/ui/core";
import { Confirm, Drawer, Modal, useToast } from "@/components/ui/overlay";
import { DataTable } from "@/components/ui/table";
import { Hero, HeroStat, PageHeader, Rise, Stagger, StatCard } from "@/components/ui/stat";
import { AreaChart, Donut, HBars } from "@/components/charts/charts";

const gmvOf = (slug: string) => sum(products.filter((p) => p.seller === slug).map((p) => p.price * p.sold));
const GMV = series(180, 412000, 0.35, 0.38, 31);
const PERIODS = [{ value: "7", label: "7D" }, { value: "30", label: "30D" }, { value: "90", label: "90D" }];

/* ───────── Overview ───────── */
export function AdminOverview() {
  const [p, setP] = useState("30");
  const n = +p, cur = GMV.slice(-n), prev = GMV.slice(-2 * n, -n);
  const gmv = sum(cur), delta = Math.round(((gmv - sum(prev)) / (sum(prev) || 1)) * 100);
  const byStatus = (["placed", "confirmed", "packed", "shipped", "delivered", "cancelled"] as const).map((s) => ({ s, c: orders.filter((o) => overallStatus(o) === s).length }));
  const pending = seedApps.filter((a) => a.status === "pending");
  const top = [...sellers].map((s) => ({ label: s.name, value: gmvOf(s.slug), sub: s.city })).sort((a, b) => b.value - a.value).slice(0, 6);
  const toast = useToast();
  const [apps, setApps] = useState(pending);
  return (
    <>
      <Hero eyebrow="Gogari · Platform" title="Marketplace pulse" text={<>{apps.length} shops are waiting for approval and {tickets.filter((t) => t.priority === "high" && t.status !== "resolved").length} high-priority tickets need an answer today.</>}
        actions={<><Button href="/admin/applications" variant="gold" icon={UserPlus}>Review applications</Button><Button href="/admin/reports" variant="outline" className="border-white/25 bg-white/5 text-white hover:border-white hover:bg-white/10">Reports</Button></>}>
        <HeroStat label={`GMV · ${n}d`} value={gmv} format={moneyCompact} /><HeroStat label="Commission" value={Math.round((gmv * COMMISSION) / 100)} format={moneyCompact} /><HeroStat label="Active shops" value={sellers.length} />
      </Hero>

      <Stagger className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Rise><StatCard label="Gross sales (GMV)" value={gmv} format={moneyCompact} icon={CircleDollarSign} delta={delta} spark={cur.slice(-14)} hint="vs previous" /></Rise>
        <Rise><StatCard label="Commission earned" value={Math.round((gmv * COMMISSION) / 100)} format={moneyCompact} icon={Wallet} tone="gold" delta={delta} spark={cur.slice(-14).map((x) => x * 0.08)} hint={`${COMMISSION}% avg`} /></Rise>
        <Rise><StatCard label="Orders" value={Math.round(gmv / 7400)} icon={ShoppingBag} tone="green" delta={7} spark={cur.slice(-14)} hint="vs previous" /></Rise>
        <Rise><StatCard label="Shops" value={sellers.length} icon={Store} hint={`${sellers.filter((s) => s.verified).length} verified`} /></Rise>
        <Rise><StatCard label="Customers" value={8426} icon={Users} tone="amber" delta={12} hint="42 new today" /></Rise>
      </Stagger>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2"><CardHeader title="Gross sales" sub="Everything customers ordered across all shops" action={<Segmented size="sm" value={p} onChange={setP} options={PERIODS} />} />
          <AreaChart key={p} height={300} format={moneyCompact} labels={dayLabels(180).slice(-n)} series={[{ name: "GMV", color: "#191919", data: cur }, { name: "Previous", color: "#B39A70", dashed: true, data: prev }]} /></Card>
        <Card><CardHeader title="Orders by status" sub="Last 45 days" />
          <Donut center={{ top: String(orders.length), bottom: "orders" }} format={(x) => String(x)} items={byStatus.map((b, i) => ({ label: STATUS_LABEL[b.s], value: b.c, color: ["#C98A10", "#B39A70", "#8A7347", "#343A32", "#1B7A3D", "#B42318"][i] }))} /></Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card pad={false}><div className="p-5 pb-3"><CardHeader className="mb-0" title="Waiting for approval" action={<Link href="/admin/applications" className="flex items-center gap-1 text-[13px] font-semibold underline">All <ArrowRight className="h-3.5 w-3.5" /></Link>} /></div>
          <ul className="divide-y divide-gg-border/70"><AnimatePresence initial={false}>{apps.map((a) => (
            <motion.li key={a.id} layout exit={{ opacity: 0, x: 40, height: 0 }} className="flex items-center gap-3 px-5 py-3.5">
              <Avatar name={a.shop} /><div className="min-w-0 flex-1"><p className="truncate text-[14px] font-semibold">{a.shop}</p><p className="text-[12.5px] text-gg-muted">{a.city} · {a.category}</p></div>
              <button aria-label="Approve" onClick={() => { setApps(apps.filter((x) => x.id !== a.id)); toast(`${a.shop} approved`); }} className="grid h-9 w-9 place-items-center rounded-xl bg-gg-green-tint text-gg-green transition-transform hover:scale-110 active:scale-90"><Check className="h-4 w-4" strokeWidth={2.5} /></button>
              <button aria-label="Reject" onClick={() => { setApps(apps.filter((x) => x.id !== a.id)); toast(`${a.shop} rejected`, "info"); }} className="grid h-9 w-9 place-items-center rounded-xl bg-gg-red-tint text-gg-red transition-transform hover:scale-110 active:scale-90"><X className="h-4 w-4" strokeWidth={2.5} /></button>
            </motion.li>))}</AnimatePresence>{apps.length === 0 && <li className="px-5 py-10 text-center text-[13.5px] text-gg-muted">Nothing waiting. Nice.</li>}</ul></Card>
        <Card><CardHeader title="Top shops" sub="By lifetime sales" /><HBars items={top} format={moneyCompact} /></Card>
        <Card><CardHeader title="Live activity" />
          <ul className="relative space-y-4 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-gg-border">{activity.map((a, i) => (
            <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.07 }} className="relative flex gap-3"><span className={cn("relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full ring-4 ring-white", a.icon === "alert" ? "bg-gg-red-tint text-gg-red" : a.icon === "payout" ? "bg-gg-gold-tint text-gg-gold-deep" : "bg-gg-stone text-gg-obsidian")}>{a.icon === "shop" ? <Store className="h-4 w-4" /> : a.icon === "alert" ? <AlertTriangle className="h-4 w-4" /> : a.icon === "payout" ? <Wallet className="h-4 w-4" /> : a.icon === "user" ? <UserPlus className="h-4 w-4" /> : <Package className="h-4 w-4" />}</span><div><p className="text-[13.5px] leading-snug">{a.text}</p><p className="text-[12px] text-gg-muted">{relTime(a.at)}</p></div></motion.li>))}</ul></Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card><CardHeader title="Sales by city" /><HBars items={salesByCity.slice(0, 6)} format={(v) => `${v}%`} color="#B39A70" /></Card>
        <Card><CardHeader title="Sales by category" /><HBars items={salesByCategory.slice(0, 6).map((c) => ({ label: c.label, value: c.value }))} format={moneyCompact} /></Card>
      </div>
    </>
  );
}

/* ───────── Seller applications ───────── */
export function AdminApplications() {
  const toast = useToast();
  const [list, setList] = useState<Application[]>(seedApps);
  const [open, setOpen] = useState<string | null>(null);
  const [rej, setRej] = useState<Application | null>(null); const [why, setWhy] = useState("");
  const sel = list.find((a) => a.id === open) ?? null;
  const set = (id: string, v: Partial<Application>) => setList((l) => l.map((a) => (a.id === id ? { ...a, ...v } : a)));
  return (
    <>
      <PageHeader title="Seller applications" eyebrow="Marketplace" sub="Shops that applied from “Sell on Gogari”. Approving creates the shop and emails the owner." />
      <Card pad={false}>
        <DataTable rows={list} rowKey={(a) => a.id} onRow={(a) => setOpen(a.id)} search={(a) => `${a.shop} ${a.name} ${a.city}`} placeholder="Search applications…"
          tabs={[{ value: "pending", label: "Pending", match: (a) => a.status === "pending" }, { value: "approved", label: "Approved", match: (a) => a.status === "approved" }, { value: "rejected", label: "Rejected", match: (a) => a.status === "rejected" }, { value: "all", label: "All", match: () => true }]}
          cols={[
            { key: "s", header: "Shop", cell: (a) => <div className="flex items-center gap-3"><Avatar name={a.shop} /><div><p className="font-semibold">{a.shop}</p><p className="text-[12px] text-gg-muted">{a.id}</p></div></div> },
            { key: "o", header: "Owner", hideBelow: "md", cell: (a) => <div><p className="font-medium">{a.name}</p><p className="text-[12px] text-gg-muted">{a.phone}</p></div> },
            { key: "c", header: "City", hideBelow: "md", cell: (a) => a.city }, { key: "k", header: "Sells", hideBelow: "lg", cell: (a) => a.category },
            { key: "d", header: "Applied", sort: (a) => a.appliedAt, cell: (a) => <span className="text-gg-muted">{relTime(a.appliedAt)}</span> },
            { key: "st", header: "Status", cell: (a) => <Badge>{a.status[0].toUpperCase() + a.status.slice(1)}</Badge> },
          ]} />
      </Card>
      <Drawer open={!!sel} onClose={() => setOpen(null)} title={sel?.shop ?? ""} sub={sel ? `${sel.id} · applied ${fmtDate(sel.appliedAt)}` : ""}
        footer={sel?.status === "pending" ? <><Button variant="dangerSoft" icon={X} onClick={() => setRej(sel)}>Reject</Button><Button icon={Check} onClick={() => { set(sel.id, { status: "approved" }); toast(`${sel.shop} approved. Welcome email sent.`); setOpen(null); }}>Approve shop</Button></> : undefined}>
        {sel && <div className="space-y-5"><Card className="space-y-1 bg-gg-ivory/60 shadow-none"><Row k="Status" v={<Badge>{sel.status[0].toUpperCase() + sel.status.slice(1)}</Badge>} /><Row k="Applicant" v={sel.name} /><Row k="Phone" v={sel.phone} /><Row k="Email for orders" v={sel.email} /><Row k="City" v={sel.city} /><Row k="Sells most" v={sel.category} /></Card>
          {sel.note && <p className="rounded-xl bg-gg-red-tint px-4 py-3 text-[13.5px] text-gg-red">Reason: {sel.note}</p>}
          <div className="rounded-2xl border border-gg-border p-4"><p className="mb-3 text-[13.5px] font-semibold">Checklist</p>{["Phone number verified", "Business registration provided", "Product photos look original"].map((c) => <label key={c} className="flex items-center gap-3 py-1.5 text-[13.5px]"><input type="checkbox" className="h-4 w-4 accent-[#191919]" defaultChecked={sel.status === "approved"} />{c}</label>)}</div></div>}
      </Drawer>
      <Modal open={!!rej} onClose={() => setRej(null)} title="Reject application" sub="The applicant receives your reason by email." footer={<><Button variant="outline" onClick={() => setRej(null)}>Cancel</Button><Button variant="danger" disabled={!why.trim()} onClick={() => { if (rej) { set(rej.id, { status: "rejected", note: why }); toast(`${rej.shop} rejected`, "info"); setRej(null); setOpen(null); setWhy(""); } }}>Reject</Button></>}>
        <Textarea label="Reason" value={why} onChange={(e) => setWhy(e.target.value)} placeholder="e.g. We could not verify the business registration." />
      </Modal>
    </>
  );
}

/* ───────── Shops ───────── */
export function AdminSellers() {
  const toast = useToast();
  const [st, setSt] = useState(() => Object.fromEntries(sellers.map((s) => [s.slug, { verified: s.verified, suspended: false, commission: COMMISSION }])));
  const [open, setOpen] = useState<string | null>(null);
  const sel = sellers.find((s) => s.slug === open) ?? null;
  const set = (slug: string, v: Partial<(typeof st)[string]>) => setSt({ ...st, [slug]: { ...st[slug], ...v } });
  return (
    <>
      <PageHeader title="Shops" eyebrow="Marketplace" sub="Verify shops, set commission and suspend anyone breaking the rules." actions={<Button variant="outline" icon={Download} onClick={() => toast("Shops exported")}>Export</Button>} />
      <Card pad={false}>
        <DataTable rows={sellers} rowKey={(s) => s.slug} onRow={(s) => setOpen(s.slug)} search={(s) => `${s.name} ${s.city}`} placeholder="Search shops…" filters={[{ label: "City", options: [...new Set(sellers.map((s) => s.city))], match: (s, v) => s.city === v }]}
          cols={[
            { key: "n", header: "Shop", sort: (s) => s.name, cell: (s) => <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gg-obsidian font-bold text-white">{s.name[0]}</span><div><p className="flex items-center gap-1 font-semibold">{s.name}{st[s.slug].verified && <BadgeCheck className="h-4 w-4 text-gg-green" />}</p><p className="text-[12px] text-gg-muted">{s.city} · since {s.joined}</p></div></div> },
            { key: "p", header: "Products", hideBelow: "md", sort: (s) => products.filter((p) => p.seller === s.slug).length, cell: (s) => <span className="num">{products.filter((p) => p.seller === s.slug).length}</span> },
            { key: "r", header: "Rating", hideBelow: "md", sort: (s) => s.rating, cell: (s) => <span className="flex items-center gap-1 num"><Star className="h-3.5 w-3.5 text-gg-gold" fill="currentColor" strokeWidth={0} />{s.rating.toFixed(1)} <span className="text-gg-muted">({s.reviews})</span></span> },
            { key: "g", header: "Sales", sort: (s) => gmvOf(s.slug), align: "right", cell: (s) => <b className="num">{moneyCompact(gmvOf(s.slug))}</b> },
            { key: "c", header: "Commission", hideBelow: "lg", align: "right", cell: (s) => <span className="num">{st[s.slug].commission}%</span> },
            { key: "s", header: "Status", cell: (s) => <Badge>{st[s.slug].suspended ? "Suspended" : "Active"}</Badge> },
          ]} />
      </Card>
      <Drawer open={!!sel} onClose={() => setOpen(null)} title={sel?.name ?? ""} sub={sel ? `${sel.city} · ${sel.orderEmail}` : ""} footer={sel && <Button variant="outline" icon={ExternalLink} href="/seller">View as this shop</Button>}>
        {sel && <div className="space-y-5">
          <p className="text-[14px] text-gg-muted">{sel.about}</p>
          <div className="grid grid-cols-3 gap-3 text-center">{[["Products", products.filter((p) => p.seller === sel.slug).length], ["Rating", sel.rating.toFixed(1)], ["Sales", moneyCompact(gmvOf(sel.slug))]].map(([k, v]) => <div key={String(k)} className="rounded-2xl bg-gg-ivory p-3"><p className="num font-display text-[26px] font-semibold leading-none">{v}</p><p className="mt-1 text-[12px] text-gg-muted">{k}</p></div>)}</div>
          <Card className="space-y-4"><div className="flex items-center justify-between"><div><p className="text-[14px] font-semibold">Verified shop</p><p className="text-[12.5px] text-gg-muted">Shows a badge on the store.</p></div><Toggle on={st[sel.slug].verified} onChange={(v) => { set(sel.slug, { verified: v }); toast(v ? "Shop verified" : "Verification removed", "info"); }} label="Verified" /></div>
            <div className="flex items-center justify-between"><div><p className="text-[14px] font-semibold">Suspended</p><p className="text-[12.5px] text-gg-muted">Hides the shop and its products.</p></div><Toggle on={st[sel.slug].suspended} onChange={(v) => { set(sel.slug, { suspended: v }); toast(v ? "Shop suspended" : "Shop reinstated", v ? "error" : "success"); }} label="Suspended" /></div>
            <Input label="Commission rate" type="number" value={st[sel.slug].commission} onChange={(e) => set(sel.slug, { commission: +e.target.value })} hint="Percent taken from each sale." /></Card>
          <Card><p className="mb-2 text-[14px] font-semibold">Delivery</p><Row k="Delivery time" v={sel.delivery.days} /><Row k="Free delivery from" v={sel.delivery.freeFrom ? money(sel.delivery.freeFrom) : "Not offered"} /><Row k="Cities served" v={Object.values(sel.delivery.rates).filter((v) => v !== null).length} /></Card></div>}
      </Drawer>
    </>
  );
}

/* ───────── Customers ───────── */
export function AdminCustomers() {
  const toast = useToast();
  const [list, setList] = useState<Customer[]>(seedCust);
  const [open, setOpen] = useState<string | null>(null);
  const sel = list.find((c) => c.id === open) ?? null;
  const ords = (id: string) => orders.filter((o) => o.customerId === id);
  const spent = (id: string) => sum(ords(id).filter((o) => overallStatus(o) !== "cancelled").map((o) => o.total));
  return (
    <>
      <PageHeader title="Customers" eyebrow="Marketplace" sub="Everyone who has an account on Gogari." />
      <Card pad={false}>
        <DataTable rows={list} rowKey={(c) => c.id} onRow={(c) => setOpen(c.id)} search={(c) => `${c.name} ${c.email} ${c.city}`} placeholder="Search customers…" filters={[{ label: "City", options: [...new Set(seedCust.map((c) => c.city))], match: (c, v) => c.city === v }]}
          cols={[
            { key: "n", header: "Customer", sort: (c) => c.name, cell: (c) => <div className="flex items-center gap-3"><Avatar name={c.name} /><div><p className="font-semibold">{c.name}</p><p className="text-[12px] text-gg-muted">{c.email}</p></div></div> },
            { key: "c", header: "City", hideBelow: "md", cell: (c) => c.city }, { key: "o", header: "Orders", sort: (c) => ords(c.id).length, hideBelow: "md", cell: (c) => <span className="num">{ords(c.id).length}</span> },
            { key: "s", header: "Spent", sort: (c) => spent(c.id), align: "right", cell: (c) => <b className="num">{money(spent(c.id))}</b> },
            { key: "j", header: "Joined", hideBelow: "lg", sort: (c) => c.joined, cell: (c) => <span className="text-gg-muted">{fmtShort(c.joined)}</span> },
            { key: "st", header: "Status", cell: (c) => <Badge>{c.status === "active" ? "Active" : "Blocked"}</Badge> },
          ]} />
      </Card>
      <Drawer open={!!sel} onClose={() => setOpen(null)} title={sel?.name ?? ""} sub={sel?.email} footer={sel && (sel.status === "active" ? <Button variant="dangerSoft" icon={Ban} onClick={() => { setList(list.map((c) => (c.id === sel.id ? { ...c, status: "blocked" } : c))); toast(`${sel.name} blocked`, "error"); }}>Block customer</Button> : <Button icon={UserCheck} onClick={() => { setList(list.map((c) => (c.id === sel.id ? { ...c, status: "active" } : c))); toast(`${sel.name} unblocked`); }}>Unblock</Button>)}>
        {sel && <div className="space-y-5"><div className="flex items-center gap-4"><Avatar name={sel.name} size={60} /><div className="space-y-1 text-[13.5px] text-gg-muted"><p className="flex items-center gap-2"><Phone className="h-4 w-4" />{sel.phone}</p><p className="flex items-center gap-2"><Mail className="h-4 w-4" />{sel.email}</p><p className="flex items-center gap-2"><MapPin className="h-4 w-4" />{sel.line1}, {sel.area}, {sel.city}</p></div></div>
          <div className="grid grid-cols-3 gap-3 text-center">{[["Orders", ords(sel.id).length], ["Spent", moneyCompact(spent(sel.id))], ["Joined", fmtShort(sel.joined)]].map(([k, v]) => <div key={String(k)} className="rounded-2xl bg-gg-ivory p-3"><p className="num font-display text-[24px] font-semibold leading-none">{v}</p><p className="mt-1 text-[12px] text-gg-muted">{k}</p></div>)}</div>
          <div><p className="mb-2 text-[14px] font-semibold">Recent orders</p><ul className="divide-y divide-gg-border/70 rounded-2xl border border-gg-border bg-white">{ords(sel.id).slice(0, 5).map((o) => <li key={o.id} className="flex items-center justify-between px-4 py-3 text-[13.5px]"><span><b>{o.id}</b> <span className="text-gg-muted">· {fmtShort(o.createdAt)}</span></span><span className="flex items-center gap-3"><Badge>{STATUS_LABEL[overallStatus(o)]}</Badge><b className="num">{money(o.total)}</b></span></li>)}{ords(sel.id).length === 0 && <li className="px-4 py-6 text-center text-gg-muted">No orders yet.</li>}</ul></div></div>}
      </Drawer>
    </>
  );
}
