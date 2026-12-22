"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Bell, ChevronDown, ExternalLink, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Search, Settings, ShieldCheck, Sparkles, X } from "lucide-react";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { cn, relTime, SITE_URL } from "@/lib/utils";
import { ME, MY_SHOP, notes as allNotes } from "@/lib/mock";
import { Avatar, Button, Kbd, Progress, Segmented } from "@/components/ui/core";
import { ToastProvider, useOutside } from "@/components/ui/overlay";
import { roles, type RoleKey } from "./nav";
import CommandPalette from "./CommandPalette";

const who = (r: RoleKey) => (r === "buyer" ? { name: ME.buyer.name, email: ME.buyer.email, sub: "Buyer" } : r === "seller" ? { name: MY_SHOP.name, email: ME.seller.email, sub: "Seller" } : { name: ME.admin.name, email: ME.admin.email, sub: ME.admin.title });

export default function Shell({ role, children }: { role: RoleKey; children: ReactNode }) {
  const cfg = roles[role], me = who(role);
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [bell, setBell] = useState(false);
  const [menu, setMenu] = useState(false);
  const [cmd, setCmd] = useState(false);
  const [list, setList] = useState(allNotes[role]);
  const bellRef = useOutside<HTMLDivElement>(useCallback(() => setBell(false), []));
  const menuRef = useOutside<HTMLDivElement>(useCallback(() => setMenu(false), []));
  const unread = list.filter((n) => n.unread).length;

  useEffect(() => { try { setCollapsed(localStorage.getItem("gg_dash_collapsed") === "1"); } catch {} }, []);
  useEffect(() => { try { localStorage.setItem("gg_dash_collapsed", collapsed ? "1" : "0"); } catch {} }, [collapsed]);
  useEffect(() => setMobile(false), [pathname]);
  useEffect(() => setList(allNotes[role]), [role]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setCmd((v) => !v); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const flat = cfg.groups.flatMap((g) => g.items);
  const active = flat.filter((i) => pathname === i.href || pathname.startsWith(i.href + "/")).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const title = flat.find((i) => i.href === active)?.label ?? "Dashboard";

  return (
    <ToastProvider>
      <div className="flex min-h-screen">
        <AnimatePresence>{mobile && <motion.div className="fixed inset-0 z-30 bg-gg-obsidian/55 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobile(false)} />}</AnimatePresence>

        {/* ───── Sidebar ───── */}
        <aside aria-label="Sidebar" className={cn("sidebar-bg fixed inset-y-0 left-0 z-40 flex w-[276px] flex-col text-white transition-[width,transform] duration-300 ease-[cubic-bezier(.16,1,.3,1)] lg:sticky lg:top-0 lg:h-screen lg:translate-x-0", collapsed ? "lg:w-[84px]" : "lg:w-[276px]", mobile ? "translate-x-0" : "-translate-x-full")}>
          <div className="flex h-[76px] items-center justify-between px-5">
            <Link href={cfg.base} aria-label="Gogari dashboard" className="flex h-9 items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/gogari/logo-mark.png" alt="" className="h-full w-auto brightness-[1.45]" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/gogari/logo-wordmark-white.png" alt="Gogari" className={cn("h-[42%] w-auto", collapsed && "lg:hidden")} />
            </Link>
            <button className="grid h-9 w-9 place-items-center rounded-xl hover:bg-white/10 lg:hidden" onClick={() => setMobile(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
          </div>

          <div className={cn("mx-4 mb-1 mt-1 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-[11.5px] font-bold uppercase tracking-[0.16em] text-gg-gold", collapsed && "lg:hidden")}>{cfg.label} workspace</div>

          <nav aria-label="Dashboard" className="dark-scroll flex-1 overflow-y-auto px-3 pb-4">
            {cfg.groups.map((g) => (
              <div key={g.title} className="mt-5 first:mt-3">
                <p className={cn("mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/35", collapsed && "lg:sr-only")}>{g.title}</p>
                <ul className="space-y-0.5">
                  {g.items.map((it) => {
                    const on = it.href === active;
                    return (
                      <li key={it.href}>
                        <Link href={it.href} title={collapsed ? it.label : undefined} aria-current={on ? "page" : undefined}
                          className={cn("group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition-colors duration-200", on ? "text-white" : "text-white/60 hover:text-white", collapsed && "lg:justify-center")}>
                          {on && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-xl bg-white/[0.09] ring-1 ring-inset ring-white/10" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                          {on && <motion.span layoutId="nav-bar" className="absolute -left-3 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-gg-gold" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                          <it.icon className={cn("relative h-5 w-5 shrink-0 transition-all duration-200 group-hover:scale-110", on && "text-gg-gold")} strokeWidth={1.7} />
                          <span className={cn("relative flex-1", collapsed && "lg:hidden")}>{it.label}</span>
                          {it.badge && <span className={cn("relative rounded-full bg-gg-gold px-2 py-0.5 text-[11px] font-bold text-gg-obsidian", collapsed && "lg:absolute lg:right-1 lg:top-0.5 lg:px-1.5 lg:text-[10px]")}>{it.badge}</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          <div className={cn("m-3 rounded-2xl border border-white/10 bg-white/[0.05] p-4", collapsed && "lg:hidden")}>
            {role === "seller" && (
              <>
                <p className="flex items-center gap-1.5 text-[13.5px] font-semibold">{MY_SHOP.name}<BadgeCheck className="h-4 w-4 text-gg-gold" /></p>
                <p className="mt-0.5 text-[12px] text-white/55">Shop health · 92 / 100</p>
                <Progress value={92} tone="gold" className="mt-3 bg-white/10" />
              </>
            )}
            {role === "admin" && (
              <div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-400" /><div><p className="text-[13.5px] font-semibold">All systems normal</p><p className="mt-0.5 text-[12px] text-white/55">Orders, payouts and email are running.</p></div></div>
            )}
            {role === "buyer" && (
              <><p className="flex items-center gap-1.5 text-[13.5px] font-semibold"><Sparkles className="h-4 w-4 text-gg-gold" /> Need a hand?</p><p className="mt-1 text-[12px] text-white/55">Our team replies within a few hours.</p><Button href="/buyer/support" variant="gold" size="sm" className="mt-3 w-full">Contact support</Button></>
            )}
          </div>
        </aside>

        {/* ───── Main ───── */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="glass sticky top-0 z-20 flex h-[76px] items-center gap-2 border-b border-gg-border/80 px-4 sm:gap-3 sm:px-6">
            <button className="grid h-10 w-10 place-items-center rounded-xl hover:bg-gg-stone/60 lg:hidden" onClick={() => setMobile(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
            <button className="hidden h-10 w-10 place-items-center rounded-xl text-gg-muted transition-colors hover:bg-gg-stone/60 hover:text-gg-obsidian lg:grid" onClick={() => setCollapsed((v) => !v)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
              {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
            </button>

            <button onClick={() => setCmd(true)} className="group hidden h-11 max-w-md flex-1 items-center gap-3 rounded-xl border border-gg-border bg-white/80 px-4 text-left text-[14px] text-gg-muted transition-all hover:border-gg-obsidian sm:flex">
              <Search className="h-4 w-4" /><span className="flex-1 truncate">Search or jump to… <span className="text-gg-obsidian/70">{title}</span></span><Kbd>⌘ K</Kbd>
            </button>

            <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
              <Segmented size="sm" className="hidden xl:inline-flex" value={role} onChange={(r) => router.push(roles[r].base)} options={(Object.keys(roles) as RoleKey[]).map((r) => ({ value: r, label: roles[r].label }))} />
              <a href={SITE_URL} target="_blank" rel="noopener noreferrer" className="hidden h-10 items-center gap-1.5 rounded-xl px-3 text-[13px] font-semibold transition-colors hover:bg-gg-stone/60 2xl:flex">View store <ExternalLink className="h-3.5 w-3.5" /></a>

              <div ref={bellRef} className="relative">
                <button onClick={() => { setBell((v) => !v); setMenu(false); }} aria-expanded={bell} aria-label="Notifications" className="relative grid h-10 w-10 place-items-center rounded-xl transition-colors hover:bg-gg-stone/60">
                  <Bell className="h-5 w-5" strokeWidth={1.8} />
                  {unread > 0 && <span className="absolute right-2 top-2 flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping2 rounded-full bg-gg-gold" /><span className="relative h-2.5 w-2.5 rounded-full border-2 border-gg-ivory bg-gg-red" /></span>}
                </button>
                <AnimatePresence>
                  {bell && (
                    <motion.div initial={{ opacity: 0, y: -8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }} transition={{ type: "spring", stiffness: 440, damping: 34 }} style={{ transformOrigin: "top right" }}
                      className="absolute right-0 top-full mt-2 w-[min(92vw,360px)] overflow-hidden rounded-2xl border border-gg-border bg-white shadow-pop">
                      <div className="flex items-center justify-between border-b border-gg-border px-4 py-3"><p className="text-[14px] font-semibold">Notifications</p>{unread > 0 ? <button onClick={() => setList((l) => l.map((n) => ({ ...n, unread: false })))} className="text-[12px] font-semibold underline">Mark {unread} read</button> : <span className="text-[12px] text-gg-muted">All read</span>}</div>
                      <ul className="thin-scroll max-h-[340px] overflow-y-auto">
                        {list.slice(0, 5).map((n) => (
                          <li key={n.id} className="flex gap-3 border-b border-gg-border/60 px-4 py-3 last:border-0 hover:bg-gg-ivory">
                            <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.unread ? "bg-gg-gold" : "bg-[#D5CEC0]")} />
                            <div className="min-w-0"><p className="text-[13.5px] font-semibold leading-snug">{n.title}</p><p className="mt-0.5 line-clamp-2 text-[12.5px] text-gg-muted">{n.body}</p><p className="mt-1 text-[11.5px] text-gg-muted/80">{relTime(n.at)}</p></div>
                          </li>
                        ))}
                      </ul>
                      <Link href={`${cfg.base}/notifications`} onClick={() => setBell(false)} className="block border-t border-gg-border bg-gg-ivory/70 py-3 text-center text-[13px] font-semibold hover:bg-gg-stone/40">View all</Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div ref={menuRef} className="relative">
                <button onClick={() => { setMenu((v) => !v); setBell(false); }} aria-expanded={menu} className="flex items-center gap-2.5 rounded-xl py-1.5 pl-1.5 pr-2 transition-colors hover:bg-gg-stone/60">
                  <Avatar name={me.name} size={36} />
                  <span className="hidden text-left leading-tight lg:block"><span className="block max-w-[140px] truncate text-[13.5px] font-semibold">{me.name}</span><span className="block text-[12px] text-gg-muted">{me.sub}</span></span>
                  <ChevronDown className={cn("hidden h-4 w-4 text-gg-muted transition-transform lg:block", menu && "rotate-180")} />
                </button>
                <AnimatePresence>
                  {menu && (
                    <motion.div initial={{ opacity: 0, y: -8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }} transition={{ type: "spring", stiffness: 440, damping: 34 }} style={{ transformOrigin: "top right" }}
                      className="absolute right-0 top-full mt-2 w-64 overflow-hidden rounded-2xl border border-gg-border bg-white shadow-pop">
                      <div className="border-b border-gg-border px-4 py-3"><p className="text-[14px] font-semibold">{me.name}</p><p className="truncate text-[12.5px] text-gg-muted">{me.email}</p></div>
                      <p className="px-4 pb-1 pt-3 text-[11px] font-bold uppercase tracking-[0.14em] text-gg-muted">Preview as</p>
                      {(Object.keys(roles) as RoleKey[]).map((r) => (
                        <Link key={r} href={roles[r].base} onClick={() => setMenu(false)} className={cn("flex items-center justify-between px-4 py-2 text-[13.5px] font-medium hover:bg-gg-ivory", r === role && "bg-gg-ivory")}>{roles[r].label} dashboard{r === role && <span className="h-1.5 w-1.5 rounded-full bg-gg-gold" />}</Link>
                      ))}
                      <div className="mt-1 border-t border-gg-border py-1">
                        <Link href={`${cfg.base}/settings`} onClick={() => setMenu(false)} className="flex items-center gap-3 px-4 py-2.5 text-[13.5px] font-medium hover:bg-gg-ivory"><Settings className="h-4 w-4" /> Account settings</Link>
                        <Link href="/" className="flex items-center gap-3 px-4 py-2.5 text-[13.5px] font-medium text-gg-red hover:bg-gg-red-tint"><LogOut className="h-4 w-4" /> Sign out</Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1520px] flex-1 p-4 pb-24 sm:p-6 lg:p-8 lg:pb-24">{children}</main>
        </div>
      </div>
      <CommandPalette open={cmd} onClose={() => setCmd(false)} role={role} />
    </ToastProvider>
  );
}
