"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bell, CheckCheck, CornerDownRight, EyeOff, Flag, KeyRound, LifeBuoy, LogOut, Megaphone, MessageSquare, Package, Plus, Send, ShieldCheck, Smartphone, Star, Store, Trash2, Wallet, Boxes, Sparkles } from "lucide-react";
import { useState } from "react";
import { cn, fmtDate, relTime } from "@/lib/utils";
import { CITIES } from "@/lib/delivery";
import { productBySlug, products, sellerBySlug } from "@/lib/data";
import { ME, buyerOrders, notes as seedNotes, reviews as seedReviews, tickets as seedTickets, type Note, type ReviewRow, type Ticket } from "@/lib/mock";
import { Avatar, Badge, Button, Card, CardHeader, Empty, Input, Progress, Segmented, Select, Stars, Textarea, Thumb, Toggle } from "@/components/ui/core";
import { Confirm, Drawer, Modal, useToast } from "@/components/ui/overlay";
import { DataTable } from "@/components/ui/table";
import { PageHeader, Rise, Stagger } from "@/components/ui/stat";
import type { RoleKey } from "@/components/shell/nav";

const prod = (id: string) => products.find((p) => p.id === id)!;

/* ───────── Reviews: seller replies / admin moderation ───────── */
export function ReviewsView({ role }: { role: "seller" | "admin" }) {
  const toast = useToast();
  const [list, setList] = useState<ReviewRow[]>(role === "seller" ? seedReviews.filter((r) => r.seller === ME.seller.shop) : seedReviews);
  const [f, setF] = useState("all");
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [reply, setReply] = useState<string | null>(null);
  const [del, setDel] = useState<ReviewRow | null>(null);
  const patch = (id: string, v: Partial<ReviewRow>) => setList((l) => l.map((r) => (r.id === id ? { ...r, ...v } : r)));

  if (role === "admin") {
    return (
      <>
        <PageHeader title="Reviews" eyebrow="Marketplace" sub="Reviews are public as soon as they’re posted. Hide anything abusive or fake." />
        <Card pad={false}>
          <DataTable rows={list} rowKey={(r) => r.id} pageSize={8} search={(r) => `${r.name} ${r.text} ${prod(r.productId).name}`} placeholder="Search reviews…"
            tabs={[{ value: "all", label: "All", match: () => true }, { value: "flagged", label: "Flagged", match: (r) => r.status === "flagged" }, { value: "hidden", label: "Hidden", match: (r) => r.status === "hidden" }, { value: "low", label: "1–2 stars", match: (r) => r.rating <= 2 }]}
            cols={[
              { key: "p", header: "Product", cell: (r) => <div className="flex items-center gap-3"><Thumb src={prod(r.productId).images[0]} size={34} /><div><p className="max-w-[170px] truncate font-semibold">{prod(r.productId).name}</p><p className="text-[12px] text-gg-muted">{sellerBySlug(r.seller)?.name}</p></div></div> },
              { key: "r", header: "Review", cell: (r) => <div className="max-w-[320px]"><Stars value={r.rating} size={12} /><p className="mt-1 line-clamp-2 text-[13px]">{r.text}</p><p className="mt-0.5 text-[12px] text-gg-muted">{r.name} · {relTime(r.date)}</p></div> },
              { key: "s", header: "Status", cell: (r) => <Badge>{r.status[0].toUpperCase() + r.status.slice(1)}</Badge> },
              { key: "a", header: "", align: "right", cell: (r) => <div className="flex justify-end gap-1.5">{r.status !== "published" ? <Button size="sm" variant="soft" onClick={() => { patch(r.id, { status: "published" }); toast("Review published"); }}>Publish</Button> : <Button size="sm" variant="soft" icon={EyeOff} onClick={() => { patch(r.id, { status: "hidden" }); toast("Review hidden", "info"); }}>Hide</Button>}<Button size="sm" variant="dangerSoft" icon={Trash2} aria-label="Delete" onClick={() => setDel(r)} /></div> },
            ]} />
        </Card>
        <Confirm open={!!del} onClose={() => setDel(null)} danger title="Delete this review?" text="It is removed for good and the product rating is recalculated." confirm="Delete" onConfirm={() => { if (del) { setList((l) => l.filter((x) => x.id !== del.id)); toast("Review deleted", "info"); } }} />
      </>
    );
  }

  const avg = list.reduce((s, r) => s + r.rating, 0) / (list.length || 1);
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: list.filter((r) => r.rating === n).length }));
  const shown = list.filter((r) => (f === "all" ? true : f === "open" ? !r.reply : r.rating <= 3));
  return (
    <>
      <PageHeader title="Reviews" eyebrow="Shop" sub="Reply to reviews in public. A calm answer to a bad review wins trust." />
      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <Card className="h-fit lg:sticky lg:top-24">
          <p className="font-display text-[64px] font-semibold leading-none">{avg.toFixed(1)}</p><div className="mt-2 flex items-center gap-2"><Stars value={avg} size={18} /><span className="text-[13px] text-gg-muted">{list.length} reviews</span></div>
          <ul className="mt-5 space-y-2.5">{dist.map((d) => <li key={d.n} className="flex items-center gap-3 text-[13px]"><span className="flex w-6 items-center gap-0.5 font-semibold">{d.n}<Star className="h-3 w-3 text-gg-gold" fill="currentColor" strokeWidth={0} /></span><Progress value={(d.c / (list.length || 1)) * 100} tone="gold" className="flex-1" /><span className="num w-5 text-right text-gg-muted">{d.c}</span></li>)}</ul>
        </Card>
        <div>
          <Segmented className="mb-4" value={f} onChange={setF} options={[{ value: "all", label: "All", count: list.length }, { value: "open", label: "Needs reply", count: list.filter((r) => !r.reply).length }, { value: "low", label: "Critical" }]} />
          {shown.length === 0 ? <Card><Empty icon={Star} title="No reviews here" /></Card> : (
            <Stagger key={f} className="space-y-4">{shown.map((r) => (
              <Rise key={r.id}><Card hover>
                <div className="flex gap-4"><Thumb src={prod(r.productId).images[0]} size={48} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><Avatar name={r.name} size={28} /><b className="text-[14px]">{r.name}</b><span className="text-[12.5px] text-gg-muted">· {relTime(r.date)}</span></div><Stars value={r.rating} size={14} /></div>
                    <p className="mt-0.5 text-[12.5px] text-gg-muted">{prod(r.productId).name}</p><p className="mt-2 text-[14px] leading-relaxed">{r.text}</p>
                    {r.reply ? <div className="mt-3 flex gap-2 rounded-xl bg-gg-ivory p-3 text-[13.5px]"><CornerDownRight className="mt-0.5 h-4 w-4 shrink-0 text-gg-gold-deep" /><div><p className="mb-0.5 text-[12px] font-bold text-gg-gold-deep">Your reply</p>{r.reply}</div></div>
                      : reply === r.id ? <div className="mt-3 space-y-2"><Textarea aria-label="Reply" value={draft[r.id] ?? ""} onChange={(e) => setDraft({ ...draft, [r.id]: e.target.value })} placeholder="Write a polite public reply…" /><div className="flex gap-2"><Button size="sm" icon={Send} disabled={!(draft[r.id] ?? "").trim()} onClick={() => { patch(r.id, { reply: draft[r.id] }); setReply(null); toast("Reply posted"); }}>Post reply</Button><Button size="sm" variant="ghost" onClick={() => setReply(null)}>Cancel</Button></div></div>
                      : <Button size="sm" variant="soft" icon={MessageSquare} className="mt-3" onClick={() => setReply(r.id)}>Reply</Button>}
                  </div></div></Card></Rise>))}</Stagger>)}
        </div>
      </div>
    </>
  );
}

/* ───────── Support tickets: buyer + admin ───────── */
export function SupportView({ role }: { role: "buyer" | "admin" }) {
  const toast = useToast();
  const [list, setList] = useState<Ticket[]>(role === "buyer" ? seedTickets.filter((t) => t.from.name === ME.buyer.name) : seedTickets);
  const [open, setOpen] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [nw, setNw] = useState(false);
  const [form, setForm] = useState({ subject: "", order: "", text: "" });
  const sel = list.find((t) => t.id === open) ?? null;
  const send = () => {
    if (!sel || !msg.trim()) return;
    setList((l) => l.map((t) => (t.id === sel.id ? { ...t, status: role === "admin" ? "pending" : "open", updatedAt: Date.now(), messages: [...t.messages, { from: role === "admin" ? "agent" : "user", name: role === "admin" ? "Gogari Support" : ME.buyer.name, text: msg.trim(), at: Date.now() }] } : t)));
    setMsg(""); toast("Message sent");
  };
  return (
    <>
      <PageHeader title={role === "buyer" ? "Help & support" : "Support"} eyebrow={role === "buyer" ? "Account" : "Money & care"} sub={role === "buyer" ? "Questions about an order, a refund or your account? We reply within a few hours." : "Tickets from buyers and shops. High priority first."} actions={role === "buyer" ? <Button icon={Plus} onClick={() => setNw(true)}>New request</Button> : undefined} />
      <Card pad={false}>
        <DataTable rows={list} rowKey={(t) => t.id} onRow={(t) => setOpen(t.id)} pageSize={8} search={(t) => `${t.id} ${t.subject} ${t.from.name}`} placeholder="Search tickets…"
          tabs={[{ value: "all", label: "All", match: () => true }, { value: "open", label: "Open", match: (t) => t.status === "open" }, { value: "pending", label: "Waiting", match: (t) => t.status === "pending" }, { value: "resolved", label: "Resolved", match: (t) => t.status === "resolved" }]}
          cols={[
            { key: "s", header: "Request", cell: (t) => <div><p className="font-semibold">{t.subject}</p><p className="text-[12px] text-gg-muted">{t.id}{t.orderId && ` · ${t.orderId}`}</p></div> },
            ...(role === "admin" ? [{ key: "f", header: "From", hideBelow: "md" as const, cell: (t: Ticket) => <div className="flex items-center gap-2"><Avatar name={t.from.name} size={28} /><div><p className="text-[13px] font-medium">{t.from.name}</p><p className="text-[12px] capitalize text-gg-muted">{t.from.role}</p></div></div> }] : []),
            { key: "p", header: "Priority", hideBelow: "md", cell: (t) => <Badge tone={t.priority === "high" ? "red" : t.priority === "normal" ? "gold" : "neutral"}>{t.priority[0].toUpperCase() + t.priority.slice(1)}</Badge> },
            { key: "st", header: "Status", cell: (t) => <Badge>{t.status === "pending" ? "Waiting" : t.status[0].toUpperCase() + t.status.slice(1)}</Badge> },
            { key: "u", header: "Updated", hideBelow: "lg", sort: (t) => t.updatedAt, cell: (t) => <span className="text-gg-muted">{relTime(t.updatedAt)}</span> },
          ]} empty="No tickets" />
      </Card>

      <Drawer open={!!sel} onClose={() => setOpen(null)} width={560} title={sel?.subject ?? ""} sub={sel ? `${sel.id}${sel.orderId ? ` · Order ${sel.orderId}` : ""} · ${sel.from.name}` : ""}
        footer={sel && <div className="flex w-full items-end gap-2"><textarea aria-label="Message" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Write a message…" rows={2} className="flex-1 resize-none rounded-xl border border-gg-border bg-gg-ivory/60 px-3.5 py-2.5 text-[14px] outline-none focus:border-gg-obsidian focus:bg-white" /><Button icon={Send} onClick={send} disabled={!msg.trim()}>Send</Button>{role === "admin" && sel.status !== "resolved" && <Button variant="soft" icon={CheckCheck} onClick={() => { setList((l) => l.map((t) => (t.id === sel.id ? { ...t, status: "resolved" } : t))); toast("Ticket resolved"); }}>Resolve</Button>}</div>}>
        {sel && <div className="space-y-4">{sel.messages.map((m, i) => {
          const mine = (role === "admin") === (m.from === "agent");
          return <motion.div key={i} initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: i * 0.05 }} className={cn("flex gap-3", mine && "flex-row-reverse")}><Avatar name={m.name} size={32} /><div className={cn("max-w-[78%] rounded-2xl px-4 py-3 text-[14px] leading-relaxed", mine ? "rounded-tr-md bg-gg-obsidian text-white" : "rounded-tl-md border border-gg-border bg-white")}><p>{m.text}</p><p className={cn("mt-1 text-[11.5px]", mine ? "text-white/50" : "text-gg-muted")}>{m.name} · {relTime(m.at)}</p></div></motion.div>;
        })}</div>}
      </Drawer>

      <Modal open={nw} onClose={() => setNw(false)} title="New request" sub="Tell us what happened and we’ll help."
        footer={<><Button variant="outline" onClick={() => setNw(false)}>Cancel</Button><Button disabled={!form.subject.trim() || !form.text.trim()} onClick={() => { setList([{ id: `TK-${1043 + list.length}`, subject: form.subject, from: { name: ME.buyer.name, role: "buyer" }, orderId: form.order || undefined, status: "open", priority: "normal", updatedAt: Date.now(), messages: [{ from: "user", name: ME.buyer.name, text: form.text, at: Date.now() }] }, ...list]); setNw(false); setForm({ subject: "", order: "", text: "" }); toast("Request sent. We’ll reply soon."); }}>Send request</Button></>}>
        <div className="space-y-4"><Input label="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Wrong size received" /><Select label="Related order (optional)" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })}><option value="">None</option>{buyerOrders.map((o) => <option key={o.id}>{o.id}</option>)}</Select><Textarea label="Message" value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} /></div>
      </Modal>
    </>
  );
}

/* ───────── Notifications ───────── */
const noteIcon = { order: Package, stock: Boxes, review: Star, payout: Wallet, system: Bell, promo: Megaphone, support: LifeBuoy, shop: Store } as const;
export function NotificationsView({ role }: { role: RoleKey }) {
  const [list, setList] = useState<Note[]>(seedNotes[role]);
  const [tab, setTab] = useState("all");
  const unread = list.filter((n) => n.unread).length;
  const shown = tab === "all" ? list : list.filter((n) => n.unread);
  return (
    <>
      <PageHeader title="Notifications" eyebrow="Account" sub="Orders, stock, payouts and messages in one feed." actions={<Button variant="outline" icon={CheckCheck} disabled={!unread} onClick={() => setList(list.map((n) => ({ ...n, unread: false })))}>Mark all read</Button>} />
      <Segmented className="mb-4" value={tab} onChange={setTab} options={[{ value: "all", label: "All", count: list.length }, { value: "unread", label: "Unread", count: unread }]} />
      <Card pad={false}>
        {shown.length === 0 ? <Empty icon={Sparkles} title="You’re all caught up" text="New notifications will appear here." /> : (
          <ul className="divide-y divide-gg-border/70"><AnimatePresence initial={false}>{shown.map((n, i) => { const I = noteIcon[n.type]; return (
            <motion.li key={n.id} layout initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, height: 0 }} transition={{ delay: i * 0.04 }}>
              <button onClick={() => setList(list.map((x) => (x.id === n.id ? { ...x, unread: false } : x)))} className={cn("flex w-full items-start gap-4 px-5 py-4 text-left transition-colors hover:bg-gg-ivory", n.unread && "bg-gg-gold-tint/30")}>
                <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-2xl", n.unread ? "bg-gg-obsidian text-white" : "bg-gg-stone/60")}><I className="h-5 w-5" strokeWidth={1.7} /></span>
                <span className="min-w-0 flex-1"><span className="flex items-center gap-2 text-[14.5px] font-semibold">{n.title}{n.unread && <span className="h-2 w-2 rounded-full bg-gg-gold" />}</span><span className="mt-0.5 block text-[13.5px] text-gg-muted">{n.body}</span></span>
                <span className="shrink-0 text-[12.5px] text-gg-muted">{relTime(n.at)}</span></button></motion.li>); })}</AnimatePresence></ul>)}
      </Card>
    </>
  );
}

/* ───────── Account settings ───────── */
export function SettingsView({ role, embedded }: { role: RoleKey; embedded?: boolean }) {
  const toast = useToast();
  const [tab, setTab] = useState("profile");
  const me = role === "buyer" ? { name: ME.buyer.name, email: ME.buyer.email, phone: ME.buyer.phone } : role === "seller" ? { name: ME.seller.name, email: ME.seller.email, phone: ME.seller.phone } : { name: ME.admin.name, email: ME.admin.email, phone: ME.admin.phone };
  const prefs: Record<RoleKey, [string, string, boolean][]> = {
    buyer: [["Order updates", "Confirmed, shipped and delivered.", true], ["Price drops", "When a wishlist item goes on sale.", true], ["Deals & new arrivals", "Weekly picks. No spam.", false], ["SMS for delivery", "A text when the courier is close.", true]],
    seller: [["New orders", "Email and push for each order.", true], ["Low stock alerts", "When a product has 8 or fewer left.", true], ["Reviews", "When a customer reviews your product.", true], ["Payout updates", "When a payout is sent.", true], ["Campaign invites", "Gogari home-page campaigns.", false]],
    admin: [["Seller applications", "When a new shop applies.", true], ["High priority tickets", "Instantly.", true], ["Flagged reviews", "When customers report a review.", true], ["Daily summary", "Sales and orders at 9 am.", false]],
  };
  const [on, setOn] = useState<boolean[]>(prefs[role].map((p) => p[2]));
  const [tfa, setTfa] = useState(false); const [del, setDel] = useState(false);
  return (
    <>
      {!embedded && <PageHeader title="Settings" eyebrow="Account" sub="Your personal details, alerts and security." />}
      <Segmented className="mb-5" value={tab} onChange={setTab} options={[{ value: "profile", label: "Profile" }, { value: "alerts", label: "Notifications" }, { value: "security", label: "Security" }]} />
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="max-w-3xl">
          {tab === "profile" && <Card><div className="mb-6 flex items-center gap-4"><Avatar name={me.name} size={64} /><div><p className="text-[17px] font-semibold">{me.name}</p><Button size="sm" variant="soft" className="mt-1.5" onClick={() => toast("Photo upload coming with the server", "info")}>Change photo</Button></div></div>
            <div className="grid gap-4 sm:grid-cols-2"><Input label="Full name" defaultValue={me.name} /><Input label="Email" type="email" defaultValue={me.email} /><Input label="Phone" defaultValue={me.phone} />{role === "buyer" && <Select label="Home city" defaultValue={ME.buyer.city}>{CITIES.map((c) => <option key={c}>{c}</option>)}</Select>}</div>
            <div className="mt-6 flex justify-end"><Button onClick={() => toast("Profile saved")}>Save changes</Button></div></Card>}
          {tab === "alerts" && <Card pad={false}><ul className="divide-y divide-gg-border/70">{prefs[role].map(([t, s], i) => <li key={t} className="flex items-center gap-4 px-5 py-4"><div className="flex-1"><p className="text-[14.5px] font-semibold">{t}</p><p className="text-[13px] text-gg-muted">{s}</p></div><Toggle on={on[i]} onChange={(v) => setOn(on.map((x, j) => (j === i ? v : x)))} label={t} /></li>)}</ul></Card>}
          {tab === "security" && <div className="space-y-5">
            <Card><CardHeader title="Change password" /><div className="grid gap-4 sm:grid-cols-2"><Input label="Current password" type="password" /><span className="hidden sm:block" /><Input label="New password" type="password" hint="At least 8 characters." /><Input label="Confirm new password" type="password" /></div><div className="mt-5 flex justify-end"><Button icon={KeyRound} onClick={() => toast("Password updated")}>Update password</Button></div></Card>
            <Card><div className="flex items-center gap-4"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-gg-stone/60"><ShieldCheck className="h-5 w-5" /></span><div className="flex-1"><p className="text-[14.5px] font-semibold">Two-step sign in</p><p className="text-[13px] text-gg-muted">Ask for a code from your phone when signing in.</p></div><Toggle on={tfa} onChange={(v) => { setTfa(v); toast(v ? "Two-step sign in on" : "Two-step sign in off", "info"); }} label="Two-step sign in" /></div></Card>
            <Card><CardHeader title="Where you’re signed in" /><ul className="space-y-3">{[["Chrome on Windows", "Lahore · This device", true], ["Gogari app on Android", "Lahore · 2 days ago", false]].map(([a, b, c]) => <li key={String(a)} className="flex items-center gap-3"><Smartphone className="h-5 w-5 text-gg-muted" /><div className="flex-1"><p className="text-[14px] font-semibold">{a}</p><p className="text-[12.5px] text-gg-muted">{b}</p></div>{c ? <Badge tone="green">Current</Badge> : <Button size="sm" variant="soft" icon={LogOut} onClick={() => toast("Signed out of that device", "info")}>Sign out</Button>}</li>)}</ul></Card>
            {role === "buyer" && <Card className="border-gg-red/25"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[14.5px] font-semibold text-gg-red">Delete my account</p><p className="text-[13px] text-gg-muted">Removes your orders history, addresses and wishlist.</p></div><Button variant="dangerSoft" onClick={() => setDel(true)}>Delete account</Button></div></Card>}
          </div>}
        </motion.div>
      </AnimatePresence>
      <Confirm open={del} onClose={() => setDel(false)} danger title="Delete your account?" text="This cannot be undone. Open orders will still be delivered." confirm="Delete account" onConfirm={() => toast("Account deletion requested", "info")} />
    </>
  );
}
