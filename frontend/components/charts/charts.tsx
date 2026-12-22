"use client";

import { motion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { compact } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;
// framer-motion's SVG typings reject pathLength on some React type versions; this keeps it type-safe at the call sites.
const PL = (n: number) => ({ pathLength: n }) as never;

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/** Smooth path through points (cardinal spline -> cubic Béziers). */
function smooth(p: [number, number][]) {
  if (p.length < 2) return "";
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] ?? p2, t = 0.14;
    d += ` C${p1[0] + (p2[0] - p0[0]) * t},${p1[1] + (p2[1] - p0[1]) * t} ${p2[0] - (p3[0] - p1[0]) * t},${p2[1] - (p3[1] - p1[1]) * t} ${p2[0]},${p2[1]}`;
  }
  return d;
}

export type LineSeries = { name: string; color: string; data: number[]; dashed?: boolean };

/* ───────── Area / line chart with hover crosshair ───────── */
export function AreaChart({ labels, series, height = 280, format = (n) => compact(n) }: { labels: string[]; series: LineSeries[]; height?: number; format?: (n: number) => string }) {
  const [ref, w] = useWidth();
  const uid = useId().replace(/:/g, "");
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...series.flatMap((s) => s.data)) * 1.12;
  const padL = Math.max(40, format(max).length * 7 + 16), padR = 12, padT = 12, padB = 26;
  const iw = Math.max(10, w - padL - padR), ih = height - padT - padB;
  const x = (i: number) => padL + (labels.length === 1 ? iw / 2 : (i / (labels.length - 1)) * iw);
  const y = (v: number) => padT + ih - (v / max) * ih;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const every = Math.ceil(labels.length / Math.max(2, Math.floor(iw / 78)));
  const key = series.map((s) => s.data.length + s.data[0]).join("-");
  return (
    <div ref={ref} className="relative w-full select-none" style={{ height }}>
      {w > 0 && (
        <svg width={w} height={height} role="img" aria-label="Line chart"
          onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); const i = Math.round(((e.clientX - r.left - padL) / iw) * (labels.length - 1)); setHover(Math.max(0, Math.min(labels.length - 1, i))); }}
          onPointerLeave={() => setHover(null)}>
          <defs>{series.map((s, k) => (
            <linearGradient key={k} id={`${uid}${k}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={s.color} stopOpacity={0.28} /><stop offset="100%" stopColor={s.color} stopOpacity={0} /></linearGradient>
          ))}</defs>
          {ticks.map((t, i) => (
            <g key={i}><line x1={padL} x2={w - padR} y1={y(t)} y2={y(t)} stroke="#E3DDD2" strokeDasharray={i ? "3 5" : undefined} /><text x={padL - 10} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#8A857B">{format(t)}</text></g>
          ))}
          {labels.map((l, i) => i % every === 0 && <text key={i} x={x(i)} y={height - 6} textAnchor="middle" fontSize="11" fill="#8A857B">{l}</text>)}
          {series.map((s, k) => {
            const pts = s.data.map((v, i) => [x(i), y(v)] as [number, number]);
            const line = smooth(pts);
            return (
              <g key={`${key}-${k}`}>
                {k === 0 && <motion.path d={`${line} L${x(s.data.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill={`url(#${uid}${k})`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: 0.35 }} />}
                <motion.path d={line} fill="none" stroke={s.color} strokeWidth={k === 0 ? 2.5 : 2} strokeDasharray={s.dashed ? "5 5" : undefined} strokeLinecap="round" initial={PL(0)} animate={PL(1)} transition={{ duration: 1.3, ease }} />
              </g>
            );
          })}
          {hover !== null && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={padT} y2={padT + ih} stroke="#191919" strokeOpacity={0.25} strokeDasharray="3 3" />
              {series.map((s, k) => <circle key={k} cx={x(hover)} cy={y(s.data[hover])} r={5} fill="#fff" stroke={s.color} strokeWidth={2.5} />)}
            </g>
          )}
        </svg>
      )}
      {hover !== null && w > 0 && (
        <div className="pointer-events-none absolute top-2 z-10 min-w-[130px] rounded-xl bg-gg-obsidian px-3 py-2 text-[12px] text-white shadow-pop" style={{ left: Math.min(Math.max(x(hover) + 14, 4), w - 150) }}>
          <p className="mb-1 font-semibold text-white/60">{labels[hover]}</p>
          {series.map((s) => <p key={s.name} className="flex items-center justify-between gap-4"><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.name}</span><b className="num">{format(s.data[hover])}</b></p>)}
        </div>
      )}
    </div>
  );
}

/* ───────── Bar chart (grouped) ───────── */
export function BarChart({ labels, series, height = 240, format = (n) => compact(n) }: { labels: string[]; series: Omit<LineSeries, "dashed">[]; height?: number; format?: (n: number) => string }) {
  const [ref, w] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...series.flatMap((s) => s.data)) * 1.12;
  const padL = Math.max(40, format(max).length * 7 + 16), padR = 8, padT = 10, padB = 26;
  const iw = Math.max(10, w - padL - padR), ih = height - padT - padB, band = iw / labels.length;
  const bw = Math.min(26, (band * 0.62) / series.length);
  const y = (v: number) => padT + ih - (v / max) * ih;
  return (
    <div ref={ref} className="relative w-full select-none" style={{ height }}>
      {w > 0 && (
        <svg width={w} height={height} role="img" aria-label="Bar chart" onPointerLeave={() => setHover(null)}>
          {[0, 0.5, 1].map((t, i) => <g key={i}><line x1={padL} x2={w - padR} y1={y(t * max)} y2={y(t * max)} stroke="#E3DDD2" strokeDasharray={i ? "3 5" : undefined} /><text x={padL - 10} y={y(t * max) + 4} textAnchor="end" fontSize="11" fill="#8A857B">{format(t * max)}</text></g>)}
          {labels.map((l, i) => {
            const cx = padL + band * i + band / 2;
            return (
              <g key={l} onPointerEnter={() => setHover(i)}>
                <rect x={cx - band / 2} y={padT} width={band} height={ih} fill={hover === i ? "#E5DFD4" : "transparent"} fillOpacity={0.45} rx={8} />
                {series.map((s, k) => {
                  const bx = cx - (bw * series.length) / 2 + k * bw + k * 2, bh = Math.max(2, (s.data[i] / max) * ih);
                  return <motion.rect key={s.name} x={bx} y={y(s.data[i])} width={bw - 2} height={bh} rx={5} fill={s.color} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.8, delay: i * 0.035, ease }} style={{ transformOrigin: "50% 100%", transformBox: "fill-box" }} />;
                })}
                <text x={cx} y={height - 6} textAnchor="middle" fontSize="11" fill="#8A857B">{l}</text>
              </g>
            );
          })}
        </svg>
      )}
      {hover !== null && w > 0 && (
        <div className="pointer-events-none absolute top-1 z-10 rounded-xl bg-gg-obsidian px-3 py-2 text-[12px] text-white shadow-pop" style={{ left: Math.min(Math.max(padL + band * hover + band / 2 - 60, 0), w - 140) }}>
          <p className="mb-1 font-semibold text-white/60">{labels[hover]}</p>
          {series.map((s) => <p key={s.name} className="flex items-center justify-between gap-4"><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.name}</span><b className="num">{format(s.data[hover])}</b></p>)}
        </div>
      )}
    </div>
  );
}

/* ───────── Donut with legend ───────── */
export function Donut({ items, size = 168, center, format = (n) => compact(n) }: { items: { label: string; value: number; color: string }[]; size?: number; center?: { top: string; bottom: string }; format?: (n: number) => string }) {
  const total = items.reduce((a, b) => a + b.value, 0) || 1;
  const r = size / 2 - 14, C = 2 * Math.PI * r;
  const [on, setOn] = useState<number | null>(null);
  let acc = 0;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F0ECE3" strokeWidth={16} />
          {items.map((it, i) => {
            const len = (it.value / total) * C, off = acc; acc += len;
            return (
              <motion.circle key={it.label} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={it.color} strokeWidth={on === i ? 20 : 16} strokeLinecap="butt" strokeDashoffset={-off}
                initial={{ strokeDasharray: `0 ${C}` }} animate={{ strokeDasharray: `${Math.max(0, len - 2)} ${C - Math.max(0, len - 2)}` }} transition={{ duration: 1, delay: 0.1 + i * 0.1, ease }}
                onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(null)} style={{ transition: "stroke-width .2s", cursor: "pointer" }} />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            {(() => { const t = on !== null ? `${Math.round((items[on].value / total) * 100)}%` : center?.top ?? format(total); return <p className="font-display font-semibold leading-none" style={{ fontSize: t.length > 6 ? 21 : t.length > 4 ? 25 : 30 }}>{t}</p>; })()}
            <p className="mt-1 max-w-[90px] truncate text-[11.5px] text-gg-muted">{on !== null ? items[on].label : center?.bottom ?? "Total"}</p>
          </div>
        </div>
      </div>
      <ul className="min-w-[150px] flex-1 space-y-2">
        {items.map((it, i) => (
          <li key={it.label} onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(null)} className="flex items-center gap-2.5 text-[13px]">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: it.color }} />
            <span className="flex-1 truncate text-gg-muted">{it.label}</span>
            <b className="num">{Math.round((it.value / total) * 100)}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───────── Sparkline ───────── */
export function Sparkline({ data, color = "#191919", w = 92, h = 34 }: { data: number[]; color?: string; w?: number; h?: number }) {
  const max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - 4 - ((v - min) / (max - min || 1)) * (h - 8)] as [number, number]);
  const line = smooth(pts);
  const id = useId().replace(/:/g, "");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden className="shrink-0">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".2" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={`${line} L${w},${h} L0,${h} Z`} fill={`url(#${id})`} />
      <motion.path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" initial={PL(0)} animate={PL(1)} transition={{ duration: 1.2, ease }} />
    </svg>
  );
}

/* ───────── Horizontal ranked bars ───────── */
export function HBars({ items, format = (n) => compact(n), color = "#191919" }: { items: { label: string; value: number; sub?: string }[]; format?: (n: number) => string; color?: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="space-y-3.5">
      {items.map((it, i) => (
        <li key={it.label}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[13px]"><span className="truncate font-medium">{it.label}{it.sub && <span className="ml-2 text-[12px] font-normal text-gg-muted">{it.sub}</span>}</span><b className="num">{format(it.value)}</b></div>
          <div className="h-2 overflow-hidden rounded-full bg-gg-stone/60"><motion.div className="h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${(it.value / max) * 100}%` }} transition={{ duration: 0.9, delay: 0.1 + i * 0.07, ease }} /></div>
        </li>
      ))}
    </ul>
  );
}
