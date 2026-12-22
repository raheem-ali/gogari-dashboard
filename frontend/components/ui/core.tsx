"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Star, Check, type LucideIcon } from "lucide-react";
import { forwardRef, useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn, hashStr, initials } from "@/lib/utils";
import { thumb } from "@/lib/data";

/* ───────── Card ───────── */
export function Card({ className, children, hover, pad = true }: { className?: string; children: ReactNode; hover?: boolean; pad?: boolean }) {
  // Let callers override background / border colour / shadow without Tailwind class-order conflicts.
  const c = className ?? "";
  return (
    <section className={cn("rounded-2xl border", !/(^|\s)border-gg/.test(c) && "border-gg-border", !/(^|\s)bg-/.test(c) && "bg-white", !/(^|\s)shadow-/.test(c) && "shadow-card", pad && "p-5", hover && "transition-all duration-300 hover:-translate-y-0.5 hover:border-gg-gold/60 hover:shadow-lift", c)}>
      {children}
    </section>
  );
}
export function CardHeader({ title, sub, action, className }: { title: ReactNode; sub?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <header className={cn("mb-4 flex items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold tracking-tight text-gg-obsidian">{title}</h2>
        {sub && <p className="mt-0.5 text-[13px] text-gg-muted">{sub}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}

/* ───────── Badge ───────── */
const tones = {
  neutral: "bg-gg-surface text-gg-muted ring-gg-border",
  green: "bg-gg-green-tint text-gg-green ring-gg-green/15",
  amber: "bg-gg-amber-tint text-gg-amber ring-gg-amber/15",
  red: "bg-gg-red-tint text-gg-red ring-gg-red/15",
  gold: "bg-gg-gold-tint text-gg-gold-deep ring-gg-gold/30",
  dark: "bg-gg-obsidian text-white ring-gg-obsidian",
} as const;
export type Tone = keyof typeof tones;

export function toneOf(s: string): Tone {
  const v = s.toLowerCase();
  if (["delivered", "active", "paid", "approved", "published", "resolved", "verified", "live", "in stock", "on"].includes(v)) return "green";
  if (["placed", "new", "pending", "processing", "open", "draft", "low stock", "invited", "review"].includes(v)) return "amber";
  if (["cancelled", "returned", "rejected", "blocked", "suspended", "hold", "flagged", "out of stock", "failed", "high"].includes(v)) return "red";
  if (["shipped", "packed", "confirmed", "featured", "deal"].includes(v)) return "gold";
  return "neutral";
}
export function Badge({ children, tone, dot = true }: { children: ReactNode; tone?: Tone; dot?: boolean }) {
  const t = tone ?? (typeof children === "string" ? toneOf(children) : "neutral");
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-semibold ring-1 ring-inset", tones[t])}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  );
}

/* ───────── Button ───────── */
const variants = {
  primary: "bg-gg-obsidian text-white hover:bg-gg-olive shadow-sm",
  gold: "bg-gg-gold text-gg-obsidian hover:bg-[#c2aa80] shadow-sm",
  outline: "border border-gg-border bg-white text-gg-obsidian hover:border-gg-obsidian",
  soft: "bg-gg-stone/60 text-gg-obsidian hover:bg-gg-stone",
  ghost: "text-gg-obsidian hover:bg-gg-stone/50",
  danger: "bg-gg-red text-white hover:bg-[#8f1d13]",
  dangerSoft: "bg-gg-red-tint text-gg-red hover:bg-[#f8d9d5]",
} as const;
const sizes = { sm: "h-8 px-3 text-[12.5px] gap-1.5 rounded-lg", md: "h-10 px-4 text-[13.5px] gap-2 rounded-xl", lg: "h-12 px-6 text-[14.5px] gap-2 rounded-xl" } as const;

type BtnProps = { variant?: keyof typeof variants; size?: keyof typeof sizes; icon?: LucideIcon; href?: string; loading?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>;
export function Button({ variant = "primary", size = "md", icon: Icon, href, loading, className, children, ...rest }: BtnProps) {
  const cls = cn("inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap font-semibold transition-all duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45", variants[variant], sizes[size], className);
  const inner = (<>{loading ? <Spinner /> : Icon && <Icon className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} strokeWidth={2} />}{children}</>);
  if (href) {
    return /^https?:/.test(href) ? <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a> : <Link href={href} className={cls}>{inner}</Link>;
  }
  return <button type="button" {...rest} className={cls}>{inner}</button>;
}
export function Spinner({ className }: { className?: string }) {
  return <span className={cn("h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent", className)} aria-hidden />;
}
export function IconButton({ icon: Icon, label, className, ...rest }: { icon: LucideIcon; label: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" aria-label={label} title={label} {...rest} className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl text-gg-muted transition-all hover:bg-gg-stone/60 hover:text-gg-obsidian active:scale-90", className)}>
      <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
    </button>
  );
}

/* ───────── Avatar / Thumb / Stars ───────── */
const avatarBg = ["bg-gg-obsidian text-white", "bg-gg-olive text-white", "bg-gg-gold text-gg-obsidian", "bg-gg-stone text-gg-obsidian", "bg-[#5A3D22] text-white"];
export function Avatar({ name, size = 36, className }: { name: string; size?: number; className?: string }) {
  return (
    <span className={cn("grid shrink-0 place-items-center rounded-full font-semibold", avatarBg[Math.abs(hashStr(name)) % avatarBg.length], className)} style={{ width: size, height: size, fontSize: size * 0.36 }} aria-hidden>
      {initials(name)}
    </span>
  );
}
export function Thumb({ src, size = 44, className, round }: { src: string; size?: number; className?: string; round?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={thumb(src)} alt="" loading="lazy" width={size} height={size * 1.2} className={cn("shrink-0 bg-gg-surface object-cover object-top", round ? "rounded-full" : "rounded-lg", className)} style={{ width: size, height: size * 1.2 }} />;
}
export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="relative inline-flex align-middle" aria-label={`${value} out of 5`}>
      {[0, 1].map((k) => (
        <span key={k} className={k ? "absolute inset-y-0 left-0 flex overflow-hidden text-gg-gold" : "flex text-[#DDD8CE]"} style={k ? { width: `${(value / 5) * 100}%` } : undefined}>
          {[1, 2, 3, 4, 5].map((i) => <Star key={i} style={{ width: size, height: size }} className="shrink-0" fill="currentColor" strokeWidth={0} />)}
        </span>
      ))}
    </span>
  );
}
export function StarPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((i) => (
        <motion.button key={i} type="button" role="radio" aria-checked={value === i} aria-label={`${i} stars`} whileTap={{ scale: 0.8 }} whileHover={{ scale: 1.15 }} onClick={() => onChange(i)}>
          <Star className={cn("h-7 w-7 transition-colors", i <= value ? "text-gg-gold" : "text-[#DDD8CE]")} fill="currentColor" strokeWidth={0} />
        </motion.button>
      ))}
    </div>
  );
}

/* ───────── Progress ───────── */
export function Progress({ value, tone = "dark", className }: { value: number; tone?: "dark" | "gold" | "green" | "red" | "amber"; className?: string }) {
  const c = { dark: "bg-gg-obsidian", gold: "bg-gg-gold", green: "bg-gg-green", red: "bg-gg-red", amber: "bg-[#C98A10]" }[tone];
  return (
    <div className={cn("h-1.5 overflow-hidden rounded-full bg-gg-stone/70", className)} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <motion.div className={cn("h-full rounded-full", c)} initial={{ width: 0 }} animate={{ width: `${Math.max(0, Math.min(100, value))}%` }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} />
    </div>
  );
}

/* ───────── Toggle ───────── */
export function Toggle({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)}
      className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 disabled:opacity-40", on ? "bg-gg-obsidian" : "bg-[#D5CEC0]")}>
      <motion.span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow" animate={{ x: on ? 20 : 0 }} transition={{ type: "spring", stiffness: 500, damping: 32 }} />
    </button>
  );
}

/* ───────── Segmented / Tabs (sliding pill) ───────── */
export function Segmented<T extends string>({ options, value, onChange, className, size = "md" }: { options: { value: T; label: ReactNode; count?: number }[]; value: T; onChange: (v: T) => void; className?: string; size?: "sm" | "md" }) {
  const id = useId();
  return (
    <div role="tablist" className={cn("no-scrollbar inline-flex max-w-full gap-0.5 overflow-x-auto rounded-xl bg-gg-stone/50 p-1", className)}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button key={o.value} role="tab" aria-selected={on} type="button" onClick={() => onChange(o.value)}
            className={cn("relative shrink-0 whitespace-nowrap rounded-lg font-semibold transition-colors", size === "sm" ? "px-3 py-1.5 text-[12.5px]" : "px-3.5 py-2 text-[13px]", on ? "text-gg-obsidian" : "text-gg-muted hover:text-gg-obsidian")}>
            {on && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-lg bg-white shadow-sm" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="relative flex items-center gap-1.5">
              {o.label}
              {o.count !== undefined && <span className={cn("rounded-full px-1.5 py-px text-[11px] num", on ? "bg-gg-obsidian text-white" : "bg-white/70 text-gg-muted")}>{o.count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ───────── Chips (multi-select pills) ───────── */
export function Chip({ on, onClick, children, className }: { on?: boolean; onClick?: () => void; children: ReactNode; className?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      className={cn("inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition-all active:scale-95", on ? "border-gg-obsidian bg-gg-obsidian text-white" : "border-gg-border bg-white text-gg-obsidian hover:border-gg-obsidian", className)}>
      {on && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
      {children}
    </button>
  );
}

/* ───────── Form fields ───────── */
export const fieldCls = "w-full rounded-xl border border-gg-border bg-white px-3.5 text-[14px] text-gg-obsidian placeholder:text-[#9A958B] outline-none transition-all focus:border-gg-obsidian focus:ring-4 focus:ring-gg-gold/20 disabled:bg-gg-surface disabled:text-gg-muted";
type FieldWrap = { label?: string; hint?: string; error?: string; className?: string };
function Wrap({ label, hint, error, className, children }: FieldWrap & { children: ReactNode }) {
  return (
    <label className={cn("block", className)}>
      {label && <span className="mb-1.5 block text-[12.5px] font-semibold text-gg-obsidian">{label}</span>}
      {children}
      {error ? <span className="mt-1 block text-[12px] text-gg-red">{error}</span> : hint ? <span className="mt-1 block text-[12px] text-gg-muted">{hint}</span> : null}
    </label>
  );
}
export const Input = forwardRef<HTMLInputElement, FieldWrap & Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & { prefix?: string }>(function Input({ label, hint, error, className, prefix, ...rest }, ref) {
  return (
    <Wrap label={label} hint={hint} error={error} className={className}>
      <span className="relative block">
        {prefix && <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[13px] font-medium text-gg-muted">{prefix}</span>}
        <input ref={ref} {...rest} className={cn(fieldCls, "h-11", prefix && "pl-14", error && "border-gg-red")} />
      </span>
    </Wrap>
  );
});
export function Select({ label, hint, error, className, children, ...rest }: FieldWrap & Omit<SelectHTMLAttributes<HTMLSelectElement>, "className">) {
  return (
    <Wrap label={label} hint={hint} error={error} className={className}>
      <select {...rest} className={cn(fieldCls, "select-chevron h-11 cursor-pointer appearance-none pr-9", error && "border-gg-red")}>{children}</select>
    </Wrap>
  );
}
export function Textarea({ label, hint, error, className, ...rest }: FieldWrap & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className">) {
  return (
    <Wrap label={label} hint={hint} error={error} className={className}>
      <textarea {...rest} className={cn(fieldCls, "min-h-[96px] py-3 leading-relaxed", error && "border-gg-red")} />
    </Wrap>
  );
}

/* ───────── Empty state ───────── */
export function Empty({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gg-stone/60 text-gg-obsidian"><Icon className="h-6 w-6" strokeWidth={1.6} /></span>
      <p className="mt-4 text-[15px] font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-xs text-[13px] text-gg-muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("relative overflow-hidden rounded-lg bg-gg-stone/60 before:absolute before:inset-0 before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/60 before:to-transparent", className)} />;
}

export const Kbd = ({ children }: { children: ReactNode }) => <kbd className="rounded-md border border-gg-border bg-white px-1.5 py-0.5 text-[11px] font-semibold text-gg-muted">{children}</kbd>;

/** Label : value row used in drawers */
export function Row({ k, v, className }: { k: ReactNode; v: ReactNode; className?: string }) {
  return <div className={cn("flex items-start justify-between gap-6 py-2 text-[13.5px]", className)}><span className="text-gg-muted">{k}</span><span className="text-right font-medium">{v}</span></div>;
}
