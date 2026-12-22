"use client";

import { motion } from "framer-motion";
import { Check, CreditCard, Download, MapPin, Package, Phone, RefreshCcw, Store, Truck, XCircle, Mail, StickyNote } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { cn, fmtDate, fmtShort, fmtTime, money, relTime } from "@/lib/utils";
import { sellerBySlug } from "@/lib/data";
import { ME, STATUS_FLOW, STATUS_LABEL, buyerOrders as seedBuyer, orders as seedAll, overallStatus, type Order, type OrderPart, type OrderStatus } from "@/lib/mock";
import { Avatar, Badge, Button, Card, Empty, Input, Row, Segmented, Thumb } from "@/components/ui/core";
import { Confirm, Drawer, useToast } from "@/components/ui/overlay";
import { DataTable } from "@/components/ui/table";
import { PageHeader, Rise, Stagger } from "@/components/ui/stat";

/* ───────── helpers ───────── */
const NEXT: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  placed: { to: "confirmed", label: "Confirm order" }, confirmed: { to: "packed", label: "Mark packed" }, packed: { to: "shipped", label: "Mark shipped" }, shipped: { to: "delivered", label: "Mark delivered" },
};
export const payLabel = (p: Order["payment"]) => (p === "cod" ? "Cash on delivery" : "Card on delivery");
const qty = (p: OrderPart) => p.items.reduce((s, i) => s + i.qty, 0);

export function useOrders(seed: Order[]) {
  const [list, setList] = useState(seed);
  const setPart = (id: string, seller: string, patch: Partial<OrderPart>) =>
    setList((l) => l.map((o) => (o.id !== id ? o : { ...o, parts: o.parts.map((p) => (p.seller === seller ? { ...p, ...patch } : p)) })));
  return { list, setPart };
}

/* ───────── Animated tracker ───────── */
export function Tracker({ status, dates }: { status: OrderStatus; dates?: boolean }) {
  if (status === "cancelled" || status === "returned") return <Badge tone="red">{STATUS_LABEL[status]}</Badge>;
  const idx = STATUS_FLOW.indexOf(status);
  const labels = ["Placed", "Confirmed", "Packed", "Shipped", "Delivered"];
  return (
    <div className="relative px-3 pb-1 pt-3">
      <div className="absolute left-[10%] right-[10%] top-[26px] h-0.5 rounded bg-gg-stone" />
      <motion.div className="absolute left-[10%] top-[26px] h-0.5 rounded bg-gg-obsidian" initial={{ width: 0 }} animate={{ width: `${(idx / 4) * 80}%` }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }} />
      <ol className="relative grid grid-cols-5">
        {labels.map((l, i) => (
          <li key={l} className="flex flex-col items-center gap-2 text-center">
            <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ delay: i * 0.1, type: "spring", stiffness: 400, damping: 20 }}
              className={cn("relative grid h-7 w-7 place-items-center rounded-full border-2 text-[11px]", i <= idx ? "border-gg-obsidian bg-gg-obsidian text-white" : "border-gg-stone bg-white text-gg-muted")}>
              {i < idx || status === "delivered" ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}
              {i === idx && status !== "delivered" && <span className="absolute inset-0 animate-ping2 rounded-full border-2 border-gg-gold" />}
            </motion.span>
            <span className={cn("text-[11.5px] font-semibold", i <= idx ? "text-gg-obsidian" : "text-gg-muted")}>{l}</span>
          </li>
        ))}
      </ol>
      {dates && <p className="mt-3 text-center text-[12px] text-gg-muted">Estimated delivery 2–4 days</p>}
    </div>
  );
}

const Items = ({ part }: { part: OrderPart }) => (
  <ul className="divide-y divide-gg-border/70">
    {part.items.map((i) => (
      <li key={i.productId + i.size} className="flex items-center gap-3 py-3">
        <Thumb src={i.image} size={46} />
        <div className="min-w-0 flex-1"><p className="truncate text-[13.5px] font-semibold">{i.name}</p><p className="text-[12.5px] text-gg-muted">Size {i.size} · {i.color} · Qty {i.qty}</p></div>
        <p className="num text-[13.5px] font-semibold">{money(i.price * i.qty)}</p>
      </li>
    ))}
  </ul>
);

/* ───────── Order drawer (all roles) ───────── */
export function OrderDrawer({ order, role, onClose, onPart }: { order: Order | null; role: "buyer" | "seller" | "admin"; onClose: () => void; onPart: (id: string, seller: string, patch: Partial<OrderPart>) => void }) {
  const toast = useToast();
  const [cancel, setCancel] = useState<OrderPart | null>(null);
  const [track, setTrack] = useState("");
  const last = useRef<Order | null>(null);
  if (order) last.current = order;
  const isOpen = !!order;
  order = order ?? last.current;
  if (!order) return null;
  const parts = role === "seller" ? order.parts.filter((p) => p.seller === ME.seller.shop) : order.parts;
  const total = parts.reduce((s, p) => s + p.subtotal + p.fee, 0);
  return (
    <>
      <Drawer open={isOpen} onClose={onClose} width={560} title={order.id} sub={`${fmtDate(order.createdAt)} · ${fmtTime(order.createdAt)} · ${payLabel(order.payment)}`}
        footer={<><Button variant="outline" icon={Download} onClick={() => toast("Invoice downloaded")}>Invoice</Button>{role === "buyer" && order.parts.every((p) => p.status === "delivered") && <Button icon={RefreshCcw} onClick={() => toast("Items added to your bag", "info")}>Order again</Button>}</>}>
        <div className="space-y-5">
          {parts.map((p) => {
            const s = sellerBySlug(p.seller)!, next = NEXT[p.status], canCancel = p.status === "placed" || p.status === "confirmed";
            return (
              <Card key={p.seller} pad={false} className="overflow-hidden">
                <div className="flex items-center justify-between gap-3 border-b border-gg-border bg-gg-ivory/70 px-5 py-3">
                  <p className="flex items-center gap-2 text-[14px] font-semibold"><Store className="h-4 w-4" />{s.name}</p><Badge>{STATUS_LABEL[p.status]}</Badge>
                </div>
                <div className="px-5 py-3"><Tracker status={p.status} /><Items part={p} />
                  <div className="mt-1 space-y-0.5 border-t border-gg-border pt-3 text-[13px]"><Row k="Items" v={<span className="num">{money(p.subtotal)}</span>} className="py-1" /><Row k={`Delivery to ${order.customer.city}`} v={<span className="num">{p.fee ? money(p.fee) : "Free"}</span>} className="py-1" /><Row k="Shop total" v={<b className="num">{money(p.subtotal + p.fee)}</b>} className="py-1" /></div>
                  {p.tracking && <p className="mt-3 flex items-center gap-2 rounded-xl bg-gg-gold-tint px-3 py-2 text-[13px] font-medium text-gg-gold-deep"><Truck className="h-4 w-4" /> Tracking <b className="num">{p.tracking}</b></p>}
                </div>
                {(role !== "buyer" || canCancel) && (
                  <div className="space-y-3 border-t border-gg-border bg-white px-5 py-4">
                    {role === "seller" && p.status === "packed" && <Input label="Courier tracking number" value={track} onChange={(e) => setTrack(e.target.value)} placeholder="e.g. TCS4567123" />}
                    <div className="flex flex-wrap gap-2">
                      {role === "seller" && next && <Button icon={Check} onClick={() => { onPart(order.id, p.seller, { status: next.to, ...(next.to === "shipped" ? { tracking: track || `TCS${4100000 + order.id.length * 1313}` } : {}) }); toast(`${order.id}: ${STATUS_LABEL[next.to]}`); }}>{next.label}</Button>}
                      {canCancel && role !== "admin" && <Button variant="dangerSoft" icon={XCircle} onClick={() => setCancel(p)}>{role === "buyer" ? "Cancel order" : "Cancel"}</Button>}
                      {role === "admin" && p.status !== "cancelled" && p.status !== "delivered" && <Button variant="dangerSoft" icon={XCircle} onClick={() => setCancel(p)}>Cancel part</Button>}
                      {role === "admin" && p.status === "delivered" && <Button variant="outline" icon={RefreshCcw} onClick={() => { onPart(order.id, p.seller, { status: "returned" }); toast("Marked as returned, refund queued", "info"); }}>Mark returned</Button>}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}

          {role !== "buyer" && (
            <Card>
              <h3 className="mb-2 text-[14px] font-semibold">Customer</h3>
              <div className="mb-3 flex items-center gap-3"><Avatar name={order.customer.name} /><div><p className="text-[14px] font-semibold">{order.customer.name}</p><p className="text-[12.5px] text-gg-muted">{order.customer.email}</p></div></div>
              <div className="space-y-1.5 text-[13.5px] text-gg-muted"><p className="flex items-center gap-2"><Phone className="h-4 w-4" />{order.customer.phone}</p><p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{order.customer.line1}, {order.customer.area}, {order.customer.city}</p><p className="flex items-center gap-2"><Mail className="h-4 w-4" />Order email sent to shop</p></div>
            </Card>
          )}
          {role === "buyer" && <Card><h3 className="mb-2 text-[14px] font-semibold">Delivering to</h3><p className="flex items-start gap-2 text-[13.5px] text-gg-muted"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{order.customer.name}, {order.customer.line1}, {order.customer.area}, {order.customer.city}</p></Card>}
          {order.notes && <p className="flex items-start gap-2 rounded-xl bg-gg-amber-tint px-4 py-3 text-[13.5px] text-gg-amber"><StickyNote className="mt-0.5 h-4 w-4 shrink-0" />Note from customer: {order.notes}</p>}
          <Card><div className="flex items-center justify-between"><span className="flex items-center gap-2 text-[14px] font-semibold"><CreditCard className="h-4 w-4" />{payLabel(order.payment)}</span><span className="num font-display text-[28px] font-semibold">{money(total)}</span></div><p className="mt-1 text-[12.5px] text-gg-muted">{parts.every((p) => p.status === "delivered") ? "Payment collected on delivery." : "Collected by the courier when the parcel arrives."}</p></Card>
        </div>
      </Drawer>
      <Confirm open={!!cancel && isOpen} onClose={() => setCancel(null)} danger title="Cancel this order?" text="The customer and the shop are told by email. This cannot be undone." confirm="Yes, cancel"
        onConfirm={() => { if (cancel) { onPart(order.id, cancel.seller, { status: "cancelled" }); toast(`${order.id} cancelled`, "info"); } }} />
    </>
  );
}

const ItemStack = ({ part }: { part: OrderPart }) => (
  <div className="flex items-center gap-2">
    <div className="flex -space-x-3">{part.items.slice(0, 3).map((i) => <Thumb key={i.productId} src={i.image} size={32} className="ring-2 ring-white" />)}</div>
    <span className="text-[12.5px] text-gg-muted">{qty(part)} {qty(part) === 1 ? "item" : "items"}</span>
  </div>
);

/* ───────── Buyer: order cards ───────── */
export function BuyerOrders() {
  const { list, setPart } = useOrders(seedBuyer);
  const [tab, setTab] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const shown = list.filter((o) => { const s = overallStatus(o); return tab === "all" || (tab === "active" ? !["delivered", "cancelled", "returned"].includes(s) : tab === "delivered" ? s === "delivered" : ["cancelled", "returned"].includes(s)); });
  const sel = list.find((o) => o.id === open) ?? null;
  return (
    <>
      <PageHeader title="My orders" sub="Every order is split by shop, so each parcel is tracked on its own." eyebrow="Shopping" actions={<Button href={process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"} variant="outline">Continue shopping</Button>} />
      <Segmented className="mb-5" value={tab} onChange={setTab} options={[{ value: "all", label: "All", count: list.length }, { value: "active", label: "In progress" }, { value: "delivered", label: "Delivered" }, { value: "closed", label: "Cancelled" }]} />
      {shown.length === 0 ? <Card><Empty icon={Package} title="No orders here" text="Orders in this state will appear here." /></Card> : (
        <Stagger className="space-y-4">
          {shown.map((o) => {
            const st = overallStatus(o);
            return (
              <Rise key={o.id}>
                <Card hover pad={false} className="cursor-pointer overflow-hidden" >
                  <button className="block w-full text-left" onClick={() => setOpen(o.id)}>
                    <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
                      <div><p className="text-[15px] font-semibold">{o.id}</p><p className="text-[12.5px] text-gg-muted">{fmtDate(o.createdAt)} · {payLabel(o.payment)}</p></div>
                      <div className="flex items-center gap-4"><Badge>{STATUS_LABEL[st]}</Badge><p className="num text-[17px] font-semibold">{money(o.total)}</p></div>
                    </div>
                    <div className="px-5 py-3"><Tracker status={st} /></div>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-gg-border bg-gg-ivory/60 px-5 py-3">
                      {o.parts.map((p) => <div key={p.seller} className="flex items-center gap-3"><ItemStack part={p} /><span className="text-[12.5px] font-medium">{sellerBySlug(p.seller)?.name}</span></div>)}
                    </div>
                  </button>
                </Card>
              </Rise>
            );
          })}
        </Stagger>
      )}
      <OrderDrawer order={sel} role="buyer" onClose={() => setOpen(null)} onPart={setPart} />
    </>
  );
}

/* ───────── Seller: orders table with quick actions ───────── */
export function SellerOrders() {
  const toast = useToast();
  const { list, setPart } = useOrders(seedAll.filter((o) => o.parts.some((p) => p.seller === ME.seller.shop)));
  const [open, setOpen] = useState<string | null>(null);
  const mine = (o: Order) => o.parts.find((p) => p.seller === ME.seller.shop)!;
  const sel = list.find((o) => o.id === open) ?? null;
  const st = (o: Order) => mine(o).status;
  const tabs = [
    { value: "all", label: "All", match: () => true }, { value: "new", label: "New", match: (o: Order) => st(o) === "placed" },
    { value: "pack", label: "To pack", match: (o: Order) => ["confirmed", "packed"].includes(st(o)) }, { value: "ship", label: "Shipped", match: (o: Order) => st(o) === "shipped" },
    { value: "done", label: "Delivered", match: (o: Order) => st(o) === "delivered" }, { value: "closed", label: "Cancelled / returned", match: (o: Order) => ["cancelled", "returned"].includes(st(o)) },
  ];
  return (
    <>
      <PageHeader title="Orders" eyebrow="Selling" sub="Each order arrives here and by email. Confirm it, pack it and hand it to the courier." actions={<Button variant="outline" icon={Download} onClick={() => toast("Orders exported as CSV")}>Export</Button>} />
      <Card pad={false}>
        <DataTable rows={list} rowKey={(o) => o.id} onRow={(o) => setOpen(o.id)} tabs={tabs} selectable search={(o) => `${o.id} ${o.customer.name} ${o.customer.city}`} placeholder="Search order, customer or city…"
          bulk={(sel, clear) => <><button className="font-semibold underline" onClick={() => { sel.forEach((o) => NEXT[st(o)] && setPart(o.id, ME.seller.shop, { status: NEXT[st(o)]!.to })); toast(`${sel.length} orders moved forward`); clear(); }}>Move to next step</button><button className="text-white/70 underline" onClick={() => { toast("Packing slips ready"); clear(); }}>Print packing slips</button></>}
          cols={[
            { key: "id", header: "Order", sort: (o) => o.createdAt, cell: (o) => <div><p className="font-semibold">{o.id}</p><p className="text-[12px] text-gg-muted">{relTime(o.createdAt)}</p></div> },
            { key: "c", header: "Customer", cell: (o) => <div className="flex items-center gap-2.5"><Avatar name={o.customer.name} size={30} /><div><p className="font-medium">{o.customer.name}</p><p className="text-[12px] text-gg-muted">{o.customer.city}</p></div></div> },
            { key: "i", header: "Items", hideBelow: "md", cell: (o) => <ItemStack part={mine(o)} /> },
            { key: "t", header: "Amount", sort: (o) => mine(o).subtotal, cell: (o) => <div><p className="num font-semibold">{money(mine(o).subtotal)}</p><p className="text-[12px] text-gg-muted">+ {mine(o).fee ? money(mine(o).fee) : "free"} delivery</p></div> },
            { key: "p", header: "Payment", hideBelow: "lg", cell: (o) => <div><p className="text-[13px]">{o.payment === "cod" ? "COD" : "Card"}</p><p className={cn("text-[12px]", st(o) === "delivered" ? "text-gg-green" : "text-gg-muted")}>{st(o) === "delivered" ? "Collected" : "On delivery"}</p></div> },
            { key: "s", header: "Status", cell: (o) => <Badge>{STATUS_LABEL[st(o)]}</Badge> },
            { key: "a", header: "", align: "right", cell: (o) => NEXT[st(o)] ? <Button size="sm" variant="soft" onClick={(e) => { e.stopPropagation(); setPart(o.id, ME.seller.shop, { status: NEXT[st(o)]!.to }); toast(`${o.id}: ${STATUS_LABEL[NEXT[st(o)]!.to]}`); }}>{NEXT[st(o)]!.label}</Button> : null },
          ]} />
      </Card>
      <OrderDrawer order={sel} role="seller" onClose={() => setOpen(null)} onPart={setPart} />
    </>
  );
}

/* ───────── Admin: all orders ───────── */
export function AdminOrders() {
  const toast = useToast();
  const { list, setPart } = useOrders(seedAll);
  const [open, setOpen] = useState<string | null>(null);
  const sel = list.find((o) => o.id === open) ?? null;
  const st = overallStatus;
  const tabs = [
    { value: "all", label: "All", match: () => true }, { value: "new", label: "New", match: (o: Order) => st(o) === "placed" },
    { value: "prog", label: "In progress", match: (o: Order) => ["confirmed", "packed", "shipped"].includes(st(o)) }, { value: "done", label: "Delivered", match: (o: Order) => st(o) === "delivered" },
    { value: "closed", label: "Cancelled / returned", match: (o: Order) => ["cancelled", "returned"].includes(st(o)) },
  ];
  const cities = useMemo(() => [...new Set(seedAll.map((o) => o.customer.city))].sort(), []);
  return (
    <>
      <PageHeader title="All orders" eyebrow="Marketplace" sub="Every order across every shop. Open one to step in when something goes wrong." actions={<Button variant="outline" icon={Download} onClick={() => toast("Orders exported as CSV")}>Export</Button>} />
      <Card pad={false}>
        <DataTable rows={list} rowKey={(o) => o.id} onRow={(o) => setOpen(o.id)} tabs={tabs} search={(o) => `${o.id} ${o.customer.name} ${o.customer.city} ${o.parts.map((p) => p.seller).join(" ")}`} placeholder="Search order, customer or shop…"
          filters={[{ label: "City", options: cities, match: (o, v) => o.customer.city === v }, { label: "Payment", options: ["Cash on delivery", "Card on delivery"], match: (o, v) => payLabel(o.payment) === v }]}
          cols={[
            { key: "id", header: "Order", sort: (o) => o.createdAt, cell: (o) => <div><p className="font-semibold">{o.id}</p><p className="text-[12px] text-gg-muted">{fmtShort(o.createdAt)}</p></div> },
            { key: "c", header: "Customer", cell: (o) => <div className="flex items-center gap-2.5"><Avatar name={o.customer.name} size={30} /><div><p className="font-medium">{o.customer.name}</p><p className="text-[12px] text-gg-muted">{o.customer.city}</p></div></div> },
            { key: "sh", header: "Shops", hideBelow: "md", cell: (o) => <div className="space-y-0.5">{o.parts.map((p) => <p key={p.seller} className="text-[13px]">{sellerBySlug(p.seller)?.name}</p>)}</div> },
            { key: "pay", header: "Payment", hideBelow: "lg", cell: (o) => <span className="text-[13px]">{o.payment === "cod" ? "COD" : "Card on delivery"}</span> },
            { key: "t", header: "Total", align: "right", sort: (o) => o.total, cell: (o) => <b className="num">{money(o.total)}</b> },
            { key: "s", header: "Status", cell: (o) => <Badge>{STATUS_LABEL[st(o)]}</Badge> },
          ]} />
      </Card>
      <OrderDrawer order={sel} role="admin" onClose={() => setOpen(null)} onPart={setPart} />
    </>
  );
}
