"use client";

import { animate, motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Sparkline } from "@/components/charts/charts";

/* ───────── Motion helpers ───────── */
const ease = [0.16, 1, 0.3, 1] as const;
const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } } };
const item: Variants = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } } };
/** Wrap a group of cards; every <Rise> inside fades up one after another. */
export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div variants={container} initial="hidden" animate="show" className={className}>{children}</motion.div>;
}
export function Rise({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div variants={item} className={cn("h-full", className)}>{children}</motion.div>;
}

/* ───────── Count-up number ───────── */
export function CountUp({ value, format = (n: number) => Math.round(n).toLocaleString("en-US"), duration = 1.1 }: { value: number; format?: (n: number) => string; duration?: number }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? value : 0);
  useEffect(() => {
    if (reduce) { setN(value); return; }
    const c = animate(0, value, { duration, ease, onUpdate: setN });
    return () => c.stop();
  }, [value, duration, reduce]);
  return <span className="num">{format(n)}</span>;
}

/* ───────── Page header ───────── */
export function PageHeader({ title, sub, actions, eyebrow }: { title: string; sub?: ReactNode; actions?: ReactNode; eyebrow?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-[11.5px] font-bold uppercase tracking-[0.16em] text-gg-gold-deep">{eyebrow}</p>}
        <h1 className="font-display text-[34px] font-semibold leading-none tracking-tight sm:text-[40px]">{title}</h1>
        {sub && <p className="mt-2 max-w-2xl text-[14px] text-gg-muted">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </motion.div>
  );
}

/* ───────── Stat card ───────── */
export function StatCard({ label, value, format, delta, hint, icon: Icon, spark, tone = "dark" }: {
  label: string; value: number; format?: (n: number) => string; delta?: number; hint?: string; icon: LucideIcon; spark?: number[]; tone?: "dark" | "gold" | "green" | "amber" | "red";
}) {
  const chip = { dark: "bg-gg-obsidian text-white", gold: "bg-gg-gold text-gg-obsidian", green: "bg-gg-green-tint text-gg-green", amber: "bg-gg-amber-tint text-gg-amber", red: "bg-gg-red-tint text-gg-red" }[tone];
  const line = { dark: "#191919", gold: "#B39A70", green: "#1B7A3D", amber: "#C98A10", red: "#B42318" }[tone];
  return (
    <motion.div whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400, damping: 26 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-gg-border bg-white p-5 shadow-card transition-colors hover:border-gg-gold/60">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-gg-muted">{label}</p>
        <span className={cn("grid h-9 w-9 place-items-center rounded-xl transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110", chip)}><Icon className="h-[18px] w-[18px]" strokeWidth={1.8} /></span>
      </div>
      <p className="mt-3 text-[30px] font-semibold leading-none tracking-tight"><CountUp value={value} format={format} /></p>
      <div className="mt-auto flex items-end justify-between gap-3 pt-4">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px]">
          {delta !== undefined && (
            <span className={cn("inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[12px] font-bold", delta >= 0 ? "bg-gg-green-tint text-gg-green" : "bg-gg-red-tint text-gg-red")}>
              {delta >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}{Math.abs(delta)}%
            </span>
          )}
          {hint && <span className="whitespace-nowrap text-gg-muted">{hint}</span>}
        </div>
        {spark && <Sparkline data={spark} color={line} />}
      </div>
    </motion.div>
  );
}

/* ───────── Hero banner at the top of every overview ───────── */
export function Hero({ eyebrow, title, text, actions, children }: { eyebrow: string; title: string; text?: ReactNode; actions?: ReactNode; children?: ReactNode }) {
  return (
    <div className="hero-bg relative overflow-hidden rounded-3xl p-6 text-white shadow-lift sm:p-8">
      <motion.div aria-hidden className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full bg-gg-gold/25 blur-3xl" animate={{ scale: [1, 1.15, 1], opacity: [0.6, 1, 0.6] }} transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "36px 36px", maskImage: "radial-gradient(70% 90% at 90% 0%, #000, transparent)", WebkitMaskImage: "radial-gradient(70% 90% at 90% 0%, #000, transparent)" }} />
      <div className="relative flex flex-wrap items-end justify-between gap-6">
        <div className="min-w-0 max-w-xl">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.18em] text-gg-gold">{eyebrow}</p>
          <h1 className="mt-2 font-display text-[38px] font-semibold leading-[1.02] tracking-tight sm:text-[48px]">{title}</h1>
          {text && <p className="mt-3 text-[14.5px] leading-relaxed text-white/70">{text}</p>}
          {actions && <div className="mt-5 flex flex-wrap gap-2.5">{actions}</div>}
        </div>
        {children && <div className="relative flex flex-wrap gap-3">{children}</div>}
      </div>
    </div>
  );
}
/** Small glass tile used inside <Hero> */
export function HeroStat({ label, value, format }: { label: string; value: number; format?: (n: number) => string }) {
  return (
    <div className="min-w-[116px] rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3 backdrop-blur">
      <p className="text-[12px] font-medium text-white/60">{label}</p>
      <p className="mt-1 text-[24px] font-semibold leading-none"><CountUp value={value} format={format} /></p>
    </div>
  );
}
