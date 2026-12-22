"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Inbox, Search } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Segmented, Empty } from "./core";

export type Col<T> = { key: string; header: string; cell?: (r: T) => ReactNode; sort?: (r: T) => string | number; align?: "right" | "center"; className?: string; hideBelow?: "md" | "lg" };
export type TableFilter<T> = { label: string; options: string[]; match: (r: T, v: string) => boolean };
export type TableTab<T> = { value: string; label: string; match: (r: T) => boolean };

const hide = { md: "hidden md:table-cell", lg: "hidden lg:table-cell" };

export function DataTable<T>({ rows, cols, rowKey, search, placeholder = "Search…", filters = [], tabs, pageSize = 8, onRow, selectable, bulk, toolbar, empty = "Nothing here yet", dense }: {
  rows: T[]; cols: Col<T>[]; rowKey: (r: T) => string; search?: (r: T) => string; placeholder?: string; filters?: TableFilter<T>[]; tabs?: TableTab<T>[];
  pageSize?: number; onRow?: (r: T) => void; selectable?: boolean; bulk?: (sel: T[], clear: () => void) => ReactNode; toolbar?: ReactNode; empty?: string; dense?: boolean;
}) {
  const [q, setQ] = useState("");
  const [fv, setFv] = useState<Record<string, string>>({});
  const [tab, setTab] = useState(tabs?.[0]?.value ?? "");
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState<Set<string>>(new Set());

  const data = useMemo(() => {
    let r = rows;
    const t = tabs?.find((x) => x.value === tab);
    if (t) r = r.filter(t.match);
    const s = q.trim().toLowerCase();
    if (s && search) r = r.filter((x) => search(x).toLowerCase().includes(s));
    filters.forEach((f) => { const v = fv[f.label]; if (v) r = r.filter((x) => f.match(x, v)); });
    if (sort) {
      const c = cols.find((x) => x.key === sort.key);
      if (c?.sort) r = [...r].sort((a, b) => { const A = c.sort!(a), B = c.sort!(b); return (A > B ? 1 : A < B ? -1 : 0) * sort.dir; });
    }
    return r;
  }, [rows, q, fv, tab, sort, cols, filters, search, tabs]);

  const pages = Math.max(1, Math.ceil(data.length / pageSize));
  const cur = Math.min(page, pages);
  const shown = data.slice((cur - 1) * pageSize, cur * pageSize);
  const reset = () => setPage(1);
  const chosen = rows.filter((r) => sel.has(rowKey(r)));
  const allOn = shown.length > 0 && shown.every((r) => sel.has(rowKey(r)));
  const toggleAll = () => setSel((s) => { const n = new Set(s); shown.forEach((r) => (allOn ? n.delete(rowKey(r)) : n.add(rowKey(r)))); return n; });
  const pad = dense ? "px-4 py-2.5" : "px-5 py-3.5";

  return (
    <div>
      {tabs && (
        <div className="px-5 pt-4">
          <Segmented value={tab} onChange={(v) => { setTab(v); reset(); setSel(new Set()); }} options={tabs.map((t) => ({ value: t.value, label: t.label, count: rows.filter(t.match).length }))} />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2.5 px-5 py-4">
        {search && (
          <label className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <span className="sr-only">Search</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gg-muted" />
            <input value={q} onChange={(e) => { setQ(e.target.value); reset(); }} placeholder={placeholder} className="h-10 w-full rounded-xl border border-gg-border bg-gg-ivory/60 pl-10 pr-3 text-[13.5px] outline-none transition-all focus:border-gg-obsidian focus:bg-white focus:ring-4 focus:ring-gg-gold/20" />
          </label>
        )}
        {filters.map((f) => (
          <select key={f.label} aria-label={f.label} value={fv[f.label] ?? ""} onChange={(e) => { setFv({ ...fv, [f.label]: e.target.value }); reset(); }} className="h-10 cursor-pointer rounded-xl border border-gg-border bg-white px-3 text-[13px] font-medium outline-none transition-all focus:border-gg-obsidian">
            <option value="">{f.label}: all</option>{f.options.map((o) => <option key={o}>{o}</option>)}
          </select>
        ))}
        {toolbar && <div className="ml-auto flex items-center gap-2">{toolbar}</div>}
      </div>

      <AnimatePresence>
        {selectable && chosen.length > 0 && bulk && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="mx-5 mb-3 flex flex-wrap items-center gap-3 rounded-xl bg-gg-obsidian px-4 py-2.5 text-[13px] text-white">
              <b>{chosen.length} selected</b><span className="h-4 w-px bg-white/20" />{bulk(chosen, () => setSel(new Set()))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="thin-scroll overflow-x-auto">
        <table className="w-full text-left text-[13.5px]">
          <thead>
            <tr className="border-y border-gg-border bg-gg-ivory/70 text-[12px] font-semibold text-gg-muted">
              {selectable && <th className="w-10 pl-5"><input type="checkbox" aria-label="Select all" checked={allOn} onChange={toggleAll} className="h-4 w-4 cursor-pointer accent-[#191919]" /></th>}
              {cols.map((c) => (
                <th key={c.key} scope="col" className={cn("whitespace-nowrap py-3 font-semibold", dense ? "px-4" : "px-5", c.align === "right" && "text-right", c.align === "center" && "text-center", c.hideBelow && hide[c.hideBelow], c.className)}>
                  {c.sort ? (
                    <button className="inline-flex items-center gap-1 transition-colors hover:text-gg-obsidian" onClick={() => setSort(sort?.key === c.key ? { key: c.key, dir: sort.dir === 1 ? -1 : 1 } : { key: c.key, dir: 1 })}>
                      {c.header}{sort?.key === c.key ? (sort.dir === 1 ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />) : <ChevronDown className="h-3.5 w-3.5 opacity-30" />}
                    </button>
                  ) : c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r, i) => {
              const id = rowKey(r);
              return (
                <motion.tr key={`${cur}-${tab}-${id}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: i * 0.025, ease: [0.16, 1, 0.3, 1] }}
                  onClick={onRow ? () => onRow(r) : undefined}
                  className={cn("border-b border-gg-border/70 last:border-0 transition-colors", onRow && "cursor-pointer hover:bg-gg-ivory", sel.has(id) && "bg-gg-gold-tint/50")}>
                  {selectable && <td className="w-10 pl-5" onClick={(e) => e.stopPropagation()}><input type="checkbox" aria-label="Select row" checked={sel.has(id)} onChange={() => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; })} className="h-4 w-4 cursor-pointer accent-[#191919]" /></td>}
                  {cols.map((c) => (
                    <td key={c.key} className={cn(pad, "align-middle", c.align === "right" && "text-right", c.align === "center" && "text-center", c.hideBelow && hide[c.hideBelow], c.className)}>
                      {c.cell ? c.cell(r) : String((r as Record<string, unknown>)[c.key] ?? "")}
                    </td>
                  ))}
                </motion.tr>
              );
            })}
          </tbody>
        </table>
        {shown.length === 0 && <Empty icon={Inbox} title={empty} text="Try a different search or filter." />}
      </div>

      {data.length > pageSize && (
        <div className="flex items-center justify-between gap-3 border-t border-gg-border px-5 py-3 text-[13px] text-gg-muted">
          <span>Showing <b className="text-gg-obsidian num">{(cur - 1) * pageSize + 1}–{Math.min(cur * pageSize, data.length)}</b> of <b className="text-gg-obsidian num">{data.length}</b></span>
          <div className="flex items-center gap-1">
            <button aria-label="Previous page" disabled={cur === 1} onClick={() => setPage(cur - 1)} className="grid h-8 w-8 place-items-center rounded-lg border border-gg-border bg-white transition-all hover:border-gg-obsidian disabled:opacity-35"><ChevronLeft className="h-4 w-4" /></button>
            <span className="px-2 num">{cur} / {pages}</span>
            <button aria-label="Next page" disabled={cur === pages} onClick={() => setPage(cur + 1)} className="grid h-8 w-8 place-items-center rounded-lg border border-gg-border bg-white transition-all hover:border-gg-obsidian disabled:opacity-35"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}
    </div>
  );
}
