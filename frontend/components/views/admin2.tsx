"use client";

import { AnimatePresence, Reorder, motion, useDragControls } from "framer-motion";
import { Banknote, BarChart3, Calendar, Check, Download, FileSpreadsheet, GripVertical, Layers, Mail, Pencil, Plus, Send, Trash2, Truck, UserCog, Users, Wallet, X } from "lucide-react";
import { useMemo, useState } from "react";
import { cn, fmtDate, fmtShort, money, moneyCompact, relTime, sum } from "@/lib/utils";
import { CITIES } from "@/lib/delivery";
import { categories as seedCats, collections, heroBanners, occasions, products, promoTiles, sellerBySlug, sideBanners, thumb, trending } from "@/lib/data";
import { COMMISSION, PERMISSIONS, ROLE_NAMES, ROLE_PERMS, audit, monthLabels, orders, payouts as seedPayouts, series, staff as seedStaff, type Payout } from "@/lib/mock";
import { Avatar, Badge, Button, Card, CardHeader, Chip, Input, Segmented, Select, Thumb, Toggle } from "@/components/ui/core";
import { Confirm, Modal, SaveBar, useToast } from "@/components/ui/overlay";
import { DataTable } from "@/components/ui/table";
import { PageHeader, Rise, Stagger, StatCard } from "@/components/ui/stat";
import { AreaChart, BarChart } from "@/components/charts/charts";
import { SettingsView } from "./shared";

/* ───────── Catalogue ───────── */
export function AdminCatalog() {
  const toast = useToast();
  const [tab, setTab] = useState("categories");
  const [cats, setCats] = useState(seedCats.map((c) => ({ ...c, subs: [...c.subs] })));
  const [edit, setEdit] = useState<{ i: number; name: string; subs: string[] } | null>(null);
  const [occ, setOcc] = useState(Object.fromEntries(occasions.map((o) => [o.slug, true])));
  const [col, setCol] = useState(Object.fromEntries(collections.map((c) => [c.slug, true])));
  return (
    <>
      <PageHeader title="Catalogue" eyebrow="Storefront" sub="Categories, occasions and campaigns shown across the store." actions={<Button icon={Plus} onClick={() => toast("New category form opens here", "info")}>Add category</Button>} />
      <Segmented className="mb-5" value={tab} onChange={setTab} options={[{ value: "categories", label: "Categories", count: cats.length }, { value: "occasions", label: "Occasions", count: occasions.length }, { value: "collections", label: "Campaigns", count: collections.length }]} />
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          {tab === "categories" && <Stagger className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{cats.map((c, i) => (
            <Rise key={c.slug}><Card hover pad={false} className="group overflow-hidden">
              <div className="relative h-36 overflow-hidden bg-gg-surface">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={thumb(c.image)} alt="" className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" /><p className="absolute bottom-3 left-4 font-display text-[24px] font-semibold text-white">{c.name}</p>
                <button aria-label={`Edit ${c.name}`} onClick={() => setEdit({ i, name: c.name, subs: c.subs.map((s) => s.name) })} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-xl bg-white/95 opacity-0 shadow transition-all group-hover:opacity-100"><Pencil className="h-4 w-4" /></button></div>
              <div className="p-4"><p className="mb-2.5 text-[12.5px] text-gg-muted"><b className="text-gg-obsidian">{products.filter((p) => p.category === c.slug).length}</b> products</p><div className="flex flex-wrap gap-1.5">{c.subs.map((s) => <span key={s.slug} className="rounded-full bg-gg-stone/60 px-2.5 py-1 text-[12px] font-medium">{s.name}</span>)}</div></div>
            </Card></Rise>))}</Stagger>}
          {tab === "occasions" && <Card pad={false}><ul className="divide-y divide-gg-border/70">{occasions.map((o) => <li key={o.slug} className="flex items-center gap-4 px-5 py-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gg-stone/60 font-display text-[20px] font-semibold">{o.name[0]}</span><div className="flex-1"><p className="text-[14.5px] font-semibold">{o.name}</p><p className="text-[12.5px] text-gg-muted">{products.filter((p) => p.occasions.includes(o.slug)).length} products</p></div><Toggle on={occ[o.slug]} onChange={(v) => { setOcc({ ...occ, [o.slug]: v }); toast(v ? "Shown in filters" : "Hidden from filters", "info"); }} label={o.name} /></li>)}</ul></Card>}
          {tab === "collections" && <div className="grid gap-4 md:grid-cols-3">{collections.map((c) => <Card key={c.slug} hover pad={false} className="overflow-hidden">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={thumb(c.image)} alt="" className="h-44 w-full object-cover object-top" /><div className="flex items-center justify-between p-4"><div><p className="text-[15px] font-semibold">{c.name}</p><p className="text-[12.5px] text-gg-muted">{products.filter((p) => p.collection === c.slug).length} products</p></div><Toggle on={col[c.slug]} onChange={(v) => setCol({ ...col, [c.slug]: v })} label={c.name} /></div></Card>)}</div>}
        </motion.div>
      </AnimatePresence>
      <Modal open={!!edit} onClose={() => setEdit(null)} title="Edit category" footer={<><Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={() => { if (edit) { setCats(cats.map((c, i) => (i === edit.i ? { ...c, name: edit.name, subs: edit.subs.map((n, k) => ({ slug: c.subs[k]?.slug ?? n.toLowerCase().replace(/\W+/g, "-"), name: n })) } : c))); toast("Category saved"); setEdit(null); } }}>Save</Button></>}>
        {edit && <div className="space-y-4"><Input label="Category name" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /><div><p className="mb-2 text-[12.5px] font-semibold">Types</p><div className="space-y-2">{edit.subs.map((s, i) => <div key={i} className="flex gap-2"><input aria-label="Type name" value={s} onChange={(e) => setEdit({ ...edit, subs: edit.subs.map((x, j) => (j === i ? e.target.value : x)) })} className="h-10 flex-1 rounded-xl border border-gg-border px-3 text-[14px] outline-none focus:border-gg-obsidian" /><button aria-label="Remove type" onClick={() => setEdit({ ...edit, subs: edit.subs.filter((_, j) => j !== i) })} className="grid h-10 w-10 place-items-center rounded-xl text-gg-red hover:bg-gg-red-tint"><Trash2 className="h-4 w-4" /></button></div>)}<Button variant="soft" size="sm" icon={Plus} onClick={() => setEdit({ ...edit, subs: [...edit.subs, ""] })}>Add type</Button></div></div></div>}
      </Modal>
    </>
  );
}

/* ───────── Storefront (home page) editor ───────── */
type Banner = (typeof heroBanners)[number] & { on: boolean };
function BannerRow({ b, onToggle, onEdit }: { b: Banner; onToggle: (v: boolean) => void; onEdit: () => void }) {
  const dc = useDragControls();
  return (
    <Reorder.Item value={b} dragListener={false} dragControls={dc} whileDrag={{ scale: 1.02, boxShadow: "0 24px 50px -12px rgba(25,25,25,.3)" }} className="flex items-center gap-4 rounded-2xl border border-gg-border bg-white p-3 pr-4">
      <button aria-label="Drag to reorder" onPointerDown={(e) => dc.start(e)} className="grid h-10 w-8 cursor-grab touch-none place-items-center text-gg-muted active:cursor-grabbing"><GripVertical className="h-5 w-5" /></button>
      <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl" style={{ background: b.bg }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={thumb(b.image)} alt="" className={cn("h-full w-full object-cover", !b.on && "opacity-30 grayscale")} /></div>
      <div className="min-w-0 flex-1"><p className="truncate text-[14.5px] font-semibold">{b.title}</p><p className="truncate text-[12.5px] text-gg-muted">{b.copy} → {b.cta}</p></div>
      <Button size="sm" variant="soft" icon={Pencil} onClick={onEdit}>Edit</Button><Toggle on={b.on} onChange={onToggle} label={`Show ${b.title}`} />
    </Reorder.Item>
  );
}
export function AdminStorefront() {
  const toast = useToast();
  const init = useMemo(() => heroBanners.map((b) => ({ ...b, on: true })), []);
  const [hero, setHero] = useState<Banner[]>(init);
  const [saved, setSaved] = useState(JSON.stringify(init));
  const [side, setSide] = useState(sideBanners.map((b) => ({ ...b, on: true })));
  const [tiles, setTiles] = useState(promoTiles.map((b) => ({ ...b, on: true })));
  const [trend, setTrend] = useState(trending);
  const [edit, setEdit] = useState<Banner | null>(null);
  const dirty = JSON.stringify(hero) !== saved || trend.length !== trending.length;
  return (
    <>
      <PageHeader title="Home page" eyebrow="Storefront" sub="Drag banners to reorder them. Changes go live when you publish." actions={<Button href={process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"} variant="outline" icon={Layers}>Open store</Button>} />
      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <Card><CardHeader title="Main banners" sub="Three tall banners at the top of the home page." />
            <Reorder.Group axis="y" values={hero} onReorder={setHero} className="space-y-3">{hero.map((b) => <BannerRow key={b.title} b={b} onToggle={(v) => setHero(hero.map((x) => (x.title === b.title ? { ...x, on: v } : x)))} onEdit={() => setEdit(b)} />)}</Reorder.Group></Card>
          <Card><CardHeader title="Side banners" sub="Two wide banners beside the main ones." />
            <div className="grid gap-3 sm:grid-cols-2">{side.map((b, i) => <div key={b.title} className="flex items-center gap-3 rounded-2xl border border-gg-border p-3"><div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl" style={{ background: b.bg }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={thumb(b.image)} alt="" className="h-full w-full object-cover" /></div><div className="min-w-0 flex-1"><p className="truncate text-[14px] font-semibold">{b.title}</p><p className="truncate text-[12.5px] text-gg-muted">{b.copy}</p></div><Toggle on={b.on} onChange={(v) => setSide(side.map((x, j) => (j === i ? { ...x, on: v } : x)))} label={b.title} /></div>)}</div></Card>
          <Card><CardHeader title="Promo tiles" sub="Four tiles beside Today’s deals." />
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{tiles.map((t, i) => <div key={t.title} className={cn("overflow-hidden rounded-2xl border border-gg-border transition-opacity", !t.on && "opacity-50")}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={thumb(t.image)} alt="" className="h-24 w-full object-cover object-top" /><div className="flex items-center justify-between gap-2 p-3"><div className="min-w-0"><p className="truncate text-[13px] font-semibold">{t.title}</p><p className="truncate text-[11.5px] text-gg-muted">{t.copy}</p></div><Toggle on={t.on} onChange={(v) => setTiles(tiles.map((x, j) => (j === i ? { ...x, on: v } : x)))} label={t.title} /></div></div>)}</div></Card>
        </div>
        <Card className="h-fit"><CardHeader title="Trending now" sub="Picked by the team. Later, from sales data." />
          <ul className="space-y-2">{trend.map((id, i) => { const p = products.find((x) => x.id === id)!; return <motion.li layout key={id} className="flex items-center gap-3 rounded-xl border border-gg-border p-2 pr-3"><span className="num w-5 text-center text-[12px] font-bold text-gg-muted">{i + 1}</span><Thumb src={p.images[0]} size={34} /><p className="min-w-0 flex-1 truncate text-[13.5px] font-medium">{p.name}</p><button aria-label={`Remove ${p.name}`} onClick={() => setTrend(trend.filter((x) => x !== id))} className="text-gg-muted hover:text-gg-red"><X className="h-4 w-4" /></button></motion.li>; })}</ul>
          <Select label="" aria-label="Add product" className="mt-3" value="" onChange={(e) => e.target.value && setTrend([...trend, e.target.value])}><option value="">+ Add a product…</option>{products.filter((p) => !trend.includes(p.id)).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select></Card>
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title="Edit banner" footer={<><Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={() => { if (edit) { setHero(hero.map((x) => (x.image === edit.image ? edit : x))); setEdit(null); } }}>Apply</Button></>}>
        {edit && <div className="space-y-4"><Input label="Headline" value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /><Input label="Sub-line" value={edit.copy} onChange={(e) => setEdit({ ...edit, copy: e.target.value })} /><div className="grid gap-4 sm:grid-cols-2"><Input label="Button text" value={edit.cta} onChange={(e) => setEdit({ ...edit, cta: e.target.value })} /><Input label="Links to" value={edit.href} onChange={(e) => setEdit({ ...edit, href: e.target.value })} /></div></div>}
      </Modal>
      <SaveBar show={dirty} label="Home page changes not published" onReset={() => { setHero(JSON.parse(saved)); setTrend(trending); }} onSave={() => { setSaved(JSON.stringify(hero)); setTrend([...trend]); toast("Home page published"); }} />
    </>
  );
}

/* ───────── Payouts ───────── */
export function AdminPayouts() {
  const toast = useToast();
  const [list, setList] = useState<Payout[]>(seedPayouts);
  const [tab, setTab] = useState("payouts");
  const ledger = useMemo(() => orders.flatMap((o) => o.parts.filter((p) => p.status === "delivered").map((p) => ({ id: `${o.id}-${p.seller}`, order: o.id, seller: p.seller, sales: p.subtotal, fee: Math.round((p.subtotal * COMMISSION) / 100), at: o.createdAt }))), []);
  const mark = (ids: string[]) => { setList((l) => l.map((p) => (ids.includes(p.id) ? { ...p, status: "paid" } : p))); toast(`${ids.length} payout${ids.length > 1 ? "s" : ""} marked paid`); };
  const due = sum(list.filter((p) => p.status !== "paid").map((p) => p.net));
  return (
    <>
      <PageHeader title="Payouts" eyebrow="Money & care" sub="Couriers hand COD cash to Gogari. Gogari keeps its commission and pays each shop weekly." actions={<Button variant="outline" icon={Download} onClick={() => toast("Payout file exported for the bank")}>Bank file</Button>} />
      <Stagger className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Rise><StatCard label="Due to shops" value={due} format={moneyCompact} icon={Wallet} tone="gold" hint={`${list.filter((p) => p.status !== "paid").length} payouts`} /></Rise>
        <Rise><StatCard label="COD with couriers" value={1284000} format={moneyCompact} icon={Truck} hint="to be remitted" /></Rise>
        <Rise><StatCard label="Commission (30d)" value={sum(list.map((p) => p.commission))} format={moneyCompact} icon={Banknote} tone="green" delta={11} hint="earned" /></Rise>
        <Rise><StatCard label="Paid this month" value={sum(list.filter((p) => p.status === "paid").map((p) => p.net))} format={moneyCompact} icon={Check} delta={6} hint="to shops" /></Rise>
      </Stagger>
      <Segmented className="mb-4 mt-5" value={tab} onChange={setTab} options={[{ value: "payouts", label: "Shop payouts" }, { value: "ledger", label: "Commission ledger" }]} />
      <Card pad={false}>
        {tab === "payouts" ? (
          <DataTable rows={list} rowKey={(p) => p.id} selectable pageSize={8} search={(p) => `${p.id} ${sellerBySlug(p.seller)?.name}`} placeholder="Search payouts…"
            tabs={[{ value: "all", label: "All", match: () => true }, { value: "due", label: "Due", match: (p) => p.status === "pending" || p.status === "processing" }, { value: "hold", label: "On hold", match: (p) => p.status === "hold" }, { value: "paid", label: "Paid", match: (p) => p.status === "paid" }]}
            bulk={(sel, clear) => <button className="font-semibold underline" onClick={() => { mark(sel.map((s) => s.id)); clear(); }}>Mark {sel.length} as paid</button>}
            cols={[{ key: "id", header: "Payout", cell: (p) => <div><p className="font-semibold">{p.id}</p><p className="text-[12px] text-gg-muted">{p.period}</p></div> }, { key: "s", header: "Shop", cell: (p) => sellerBySlug(p.seller)?.name }, { key: "g", header: "Sales", hideBelow: "md", align: "right", sort: (p) => p.gross, cell: (p) => <span className="num">{money(p.gross)}</span> }, { key: "c", header: "Commission", hideBelow: "lg", align: "right", cell: (p) => <span className="num text-gg-muted">{money(p.commission)}</span> }, { key: "n", header: "Net", align: "right", sort: (p) => p.net, cell: (p) => <b className="num">{money(p.net)}</b> }, { key: "st", header: "Status", cell: (p) => <Badge>{p.status === "hold" ? "On hold" : p.status[0].toUpperCase() + p.status.slice(1)}</Badge> }]} />
        ) : (
          <DataTable rows={ledger} rowKey={(r) => r.id} pageSize={8} search={(r) => `${r.order} ${sellerBySlug(r.seller)?.name}`} placeholder="Search order or shop…"
            cols={[{ key: "o", header: "Order", cell: (r) => <b>{r.order}</b> }, { key: "s", header: "Shop", cell: (r) => sellerBySlug(r.seller)?.name }, { key: "d", header: "Delivered", hideBelow: "md", sort: (r) => r.at, cell: (r) => <span className="text-gg-muted">{fmtShort(r.at)}</span> }, { key: "a", header: "Sales", align: "right", cell: (r) => <span className="num">{money(r.sales)}</span> }, { key: "f", header: `Commission (${COMMISSION}%)`, align: "right", cell: (r) => <b className="num text-gg-green">+{money(r.fee)}</b> }]} />
        )}
      </Card>
    </>
  );
}

/* ───────── Reports ───────── */
export function AdminReports() {
  const toast = useToast();
  const [range, setRange] = useState("30");
  const [sched, setSched] = useState([true, false, true]);
  const reports = [
    { i: BarChart3, t: "Sales summary", d: "GMV, orders, average basket by day and city." }, { i: Users, t: "Customer growth", d: "Sign-ups, repeat buyers and churn." },
    { i: Truck, t: "Delivery performance", d: "Delivery time and failed deliveries by courier and city." }, { i: Wallet, t: "Payout reconciliation", d: "COD remitted, commission kept, payouts sent." },
    { i: FileSpreadsheet, t: "Shop performance", d: "Sales, ratings, returns and response time per shop." }, { i: Banknote, t: "Tax & commission", d: "Commission invoices for each shop." },
  ];
  return (
    <>
      <PageHeader title="Reports" eyebrow="Overview" sub="Generate a report, download it as CSV or have it emailed on a schedule." actions={<Segmented value={range} onChange={setRange} options={[{ value: "7", label: "7 days" }, { value: "30", label: "30 days" }, { value: "90", label: "Quarter" }]} />} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card><CardHeader title="Monthly sales" sub="Gross sales across all shops" /><BarChart labels={monthLabels(8)} height={230} format={moneyCompact} series={[{ name: "GMV", color: "#191919", data: series(8, 5200000, 0.2, 0.6, 41) }, { name: "Commission", color: "#B39A70", data: series(8, 416000, 0.2, 0.6, 41) }]} /></Card>
        <Card><CardHeader title="Customers" sub="Total registered customers" /><AreaChart labels={monthLabels(8)} height={230} series={[{ name: "Customers", color: "#B39A70", data: [2100, 2900, 3600, 4300, 5200, 6100, 7200, 8426] }]} /></Card>
      </div>
      <Stagger className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reports.map((r) => (
          <Rise key={r.t}><Card hover className="h-full"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-gg-obsidian text-white"><r.i className="h-5 w-5" strokeWidth={1.7} /></span><p className="mt-4 text-[15.5px] font-semibold">{r.t}</p><p className="mt-1 min-h-[40px] text-[13.5px] text-gg-muted">{r.d}</p>
            <div className="mt-4 flex gap-2"><Button size="sm" icon={Download} onClick={() => toast(`${r.t} downloaded`)}>CSV</Button><Button size="sm" variant="outline" icon={Mail} onClick={() => toast("Report emailed to you", "info")}>Email me</Button></div></Card></Rise>))}
      </Stagger>
      <Card className="mt-5"><CardHeader title="Scheduled reports" sub="Sent to ayesha@gogari.example" />
        <ul className="divide-y divide-gg-border/70">{[["Daily sales summary", "Every day, 9:00 am"], ["Weekly payout reconciliation", "Mondays, 8:00 am"], ["Monthly shop performance", "1st of the month"]].map(([t, s], i) => <li key={t} className="flex items-center gap-4 py-3.5"><Calendar className="h-5 w-5 text-gg-muted" /><div className="flex-1"><p className="text-[14px] font-semibold">{t}</p><p className="text-[12.5px] text-gg-muted">{s}</p></div><Toggle on={sched[i]} onChange={(v) => setSched(sched.map((x, j) => (j === i ? v : x)))} label={t} /></li>)}</ul></Card>
    </>
  );
}

/* ───────── Staff & roles ───────── */
export function AdminStaff() {
  const toast = useToast();
  const [perms, setPerms] = useState(() => JSON.parse(JSON.stringify(ROLE_PERMS)) as Record<string, boolean[]>);
  const [saved, setSaved] = useState(JSON.stringify(ROLE_PERMS));
  const [inv, setInv] = useState(false);
  const [email, setEmail] = useState(""); const [role, setRole] = useState(ROLE_NAMES[1]);
  const toggle = (r: string, i: number) => r !== "Super admin" && setPerms({ ...perms, [r]: perms[r].map((v, j) => (j === i ? !v : v)) });
  return (
    <>
      <PageHeader title="Staff & roles" eyebrow="System" sub="Decide who on the Gogari team can do what." actions={<Button icon={Plus} onClick={() => setInv(true)}>Invite staff</Button>} />
      <Card pad={false}><DataTable rows={seedStaff} rowKey={(s) => s.id}
        cols={[{ key: "n", header: "Member", cell: (s) => <div className="flex items-center gap-3"><Avatar name={s.name} /><div><p className="font-semibold">{s.name}</p><p className="text-[12px] text-gg-muted">{s.email}</p></div></div> }, { key: "r", header: "Role", cell: (s) => <Badge tone={s.role === "Super admin" ? "dark" : "gold"} dot={false}>{s.role}</Badge> }, { key: "a", header: "Last active", hideBelow: "md", cell: (s) => <span className="text-gg-muted">{s.active ? relTime(s.active) : "Not yet"}</span> }, { key: "s", header: "Status", cell: (s) => <Badge>{s.status === "active" ? "Active" : "Invited"}</Badge> }]} /></Card>
      <Card className="mt-5" pad={false}>
        <div className="p-5 pb-3"><CardHeader className="mb-0" title="Permissions" sub="Tick what each role may do. Super admin always has everything." /></div>
        <div className="thin-scroll overflow-x-auto"><table className="w-full min-w-[640px] text-[13.5px]"><thead><tr className="border-y border-gg-border bg-gg-ivory/70 text-[12px] font-semibold text-gg-muted"><th className="px-5 py-3 text-left">Permission</th>{ROLE_NAMES.map((r) => <th key={r} className="px-3 py-3 text-center">{r}</th>)}</tr></thead>
          <tbody>{PERMISSIONS.map((p, i) => <tr key={p} className="border-b border-gg-border/70 last:border-0"><td className="px-5 py-3.5 font-medium">{p}</td>{ROLE_NAMES.map((r) => <td key={r} className="px-3 py-3.5 text-center"><button role="checkbox" aria-checked={perms[r][i]} aria-label={`${r}: ${p}`} disabled={r === "Super admin"} onClick={() => toggle(r, i)} className={cn("mx-auto grid h-6 w-6 place-items-center rounded-md border-2 transition-all duration-200 active:scale-90 disabled:opacity-60", perms[r][i] ? "border-gg-obsidian bg-gg-obsidian text-white" : "border-gg-border bg-white hover:border-gg-obsidian")}><AnimatePresence initial={false}>{perms[r][i] && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><Check className="h-3.5 w-3.5" strokeWidth={3.5} /></motion.span>}</AnimatePresence></button></td>)}</tr>)}</tbody></table></div>
      </Card>
      <Modal open={inv} onClose={() => setInv(false)} title="Invite staff" sub="They get an email to set a password." footer={<><Button variant="outline" onClick={() => setInv(false)}>Cancel</Button><Button icon={Send} disabled={!/^\S+@\S+\.\S+$/.test(email)} onClick={() => { setInv(false); toast(`Invite sent to ${email}`); setEmail(""); }}>Send invite</Button></>}>
        <div className="space-y-4"><Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /><Select label="Role" value={role} onChange={(e) => setRole(e.target.value)}>{ROLE_NAMES.map((r) => <option key={r}>{r}</option>)}</Select></div>
      </Modal>
      <SaveBar show={JSON.stringify(perms) !== saved} onReset={() => setPerms(JSON.parse(saved))} onSave={() => { setSaved(JSON.stringify(perms)); toast("Permissions updated"); }} />
    </>
  );
}

/* ───────── Audit log ───────── */
export function AdminAudit() {
  return (
    <>
      <PageHeader title="Audit log" eyebrow="System" sub="Every sensitive action by the team, kept for 12 months." />
      <Card pad={false}><DataTable rows={audit} rowKey={(a) => a.id} pageSize={10} search={(a) => `${a.actor} ${a.action} ${a.target}`} placeholder="Search the log…"
        filters={[{ label: "Team member", options: [...new Set(audit.map((a) => a.actor))], match: (a, v) => a.actor === v }, { label: "Role", options: [...new Set(audit.map((a) => a.role))], match: (a, v) => a.role === v }]}
        cols={[{ key: "a", header: "Who", cell: (a) => <div className="flex items-center gap-3"><Avatar name={a.actor} size={30} /><div><p className="font-semibold">{a.actor}</p><p className="text-[12px] text-gg-muted">{a.role}</p></div></div> }, { key: "x", header: "Action", cell: (a) => <div><p className="font-medium">{a.action}</p><p className="text-[12.5px] text-gg-muted">{a.target}</p></div> }, { key: "ip", header: "IP address", hideBelow: "lg", cell: (a) => <code className="rounded-md bg-gg-stone/50 px-2 py-0.5 text-[12px]">{a.ip}</code> }, { key: "t", header: "When", sort: (a) => a.at, cell: (a) => <div className="text-right"><p>{relTime(a.at)}</p><p className="text-[12px] text-gg-muted">{fmtDate(a.at)}</p></div> , align: "right" }]} /></Card>
    </>
  );
}

/* ───────── Platform settings ───────── */
export function AdminSettings() {
  const toast = useToast();
  const [tab, setTab] = useState("general");
  const [pay, setPay] = useState({ cod: true, card: true });
  const [cities, setCities] = useState(Object.fromEntries(CITIES.map((c) => [c, true])));
  const [over, setOver] = useState<Record<string, string>>({ footwear: "9", suits: "10" });
  return (
    <>
      <PageHeader title="Settings" eyebrow="System" sub="Platform rules that apply to every shop and customer." />
      <Segmented className="mb-5" value={tab} onChange={setTab} options={[{ value: "general", label: "General" }, { value: "commission", label: "Commission" }, { value: "payments", label: "Payments" }, { value: "delivery", label: "Cities" }, { value: "account", label: "My account" }]} />
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          {tab === "general" && <Card className="max-w-3xl"><div className="grid gap-4 sm:grid-cols-2"><Input label="Marketplace name" defaultValue="Gogari" /><Input label="Support email" defaultValue="support@gogari.example" /><Input label="Currency" defaultValue="PKR · Pakistani rupee" disabled /><Input label="Analytics container (GTM)" defaultValue="GTM-M5XTZH4V" /></div><div className="mt-6 flex justify-end"><Button onClick={() => toast("Settings saved")}>Save</Button></div></Card>}
          {tab === "commission" && <Card className="max-w-3xl"><Input label="Default commission" type="number" defaultValue={COMMISSION} hint="Percent of each sale kept by Gogari." className="max-w-xs" /><p className="mb-3 mt-6 text-[14px] font-semibold">Category overrides</p><ul className="divide-y divide-gg-border/70 rounded-2xl border border-gg-border">{seedCats.slice(0, 6).map((c) => <li key={c.slug} className="flex items-center gap-4 px-4 py-3"><span className="flex-1 text-[14px] font-medium">{c.name}</span><input aria-label={`${c.name} commission`} type="number" placeholder={String(COMMISSION)} value={over[c.slug] ?? ""} onChange={(e) => setOver({ ...over, [c.slug]: e.target.value })} className="num h-10 w-24 rounded-xl border border-gg-border px-3 text-right outline-none focus:border-gg-obsidian" /><span className="text-gg-muted">%</span></li>)}</ul><div className="mt-6 flex justify-end"><Button onClick={() => toast("Commission saved")}>Save</Button></div></Card>}
          {tab === "payments" && <Card className="max-w-3xl space-y-5">{[["Cash on delivery", "Customers pay the courier in cash.", "cod"], ["Card on delivery", "Customers pay the courier by card.", "card"]].map(([t, s, k]) => <div key={k} className="flex items-center justify-between gap-4"><div><p className="text-[14.5px] font-semibold">{t}</p><p className="text-[13px] text-gg-muted">{s}</p></div><Toggle on={pay[k as "cod"]} onChange={(v) => setPay({ ...pay, [k]: v })} label={t} /></div>)}<div className="grid gap-4 border-t border-gg-border pt-5 sm:grid-cols-2"><Select label="Payout schedule" defaultValue="Weekly"><option>Weekly</option><option>Every 2 weeks</option><option>Monthly</option></Select><Input label="Minimum payout" prefix="PKR" defaultValue="5000" /></div><div className="flex justify-end"><Button onClick={() => toast("Payment settings saved")}>Save</Button></div></Card>}
          {tab === "delivery" && <Card className="max-w-3xl"><p className="mb-4 text-[13.5px] text-gg-muted">Cities customers can pick at checkout. Each shop then sets its own charge for these cities.</p><div className="flex flex-wrap gap-2">{CITIES.map((c) => <Chip key={c} on={cities[c]} onClick={() => setCities({ ...cities, [c]: !cities[c] })}>{c}</Chip>)}</div><div className="mt-6 flex justify-end"><Button onClick={() => toast("Cities saved")}>Save</Button></div></Card>}
          {tab === "account" && <SettingsView role="admin" embedded />}
        </motion.div>
      </AnimatePresence>
    </>
  );
}
