"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CornerDownLeft, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { roles, type RoleKey } from "./nav";
import { Kbd } from "@/components/ui/core";

/** Cmd/Ctrl + K: jump to any page of the current role, or switch role. */
export default function CommandPalette({ open, onClose, role }: { open: boolean; onClose: () => void; role: RoleKey }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const all = useMemo(() => [
    ...roles[role].groups.flatMap((g) => g.items.map((it) => ({ label: it.label, group: g.title, href: it.href, icon: it.icon }))),
    ...(Object.keys(roles) as RoleKey[]).filter((r) => r !== role).map((r) => ({ label: `Switch to ${roles[r].label} dashboard`, group: "Preview as", href: roles[r].base, icon: roles[r].groups[0].items[0].icon })),
  ], [role]);
  const list = all.filter((x) => `${x.label} ${x.group}`.toLowerCase().includes(q.toLowerCase()));

  useEffect(() => { if (open) { setQ(""); setI(0); setTimeout(() => input.current?.focus(), 30); } }, [open]);
  useEffect(() => setI(0), [q]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowDown") { e.preventDefault(); setI((x) => Math.min(x + 1, list.length - 1)); }
      if (e.key === "ArrowUp") { e.preventDefault(); setI((x) => Math.max(x - 1, 0)); }
      if (e.key === "Enter" && list[i]) { router.push(list[i].href); onClose(); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, list, i, router, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[95] flex items-start justify-center px-4 pt-[14vh]">
          <motion.div className="absolute inset-0 bg-gg-obsidian/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div role="dialog" aria-label="Command palette" initial={{ opacity: 0, y: -16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.98 }} transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-pop">
            <div className="flex items-center gap-3 border-b border-gg-border px-4">
              <Search className="h-5 w-5 text-gg-muted" />
              <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Jump to a page…" className="h-14 flex-1 bg-transparent text-[15px] outline-none placeholder:text-gg-muted" />
              <Kbd>esc</Kbd>
            </div>
            <ul className="thin-scroll max-h-[50vh] overflow-y-auto p-2">
              {list.length === 0 && <li className="px-4 py-10 text-center text-[13.5px] text-gg-muted">No match for “{q}”.</li>}
              {list.map((x, n) => (
                <li key={x.href + x.label}>
                  <button onMouseEnter={() => setI(n)} onClick={() => { router.push(x.href); onClose(); }} className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] transition-colors", n === i ? "bg-gg-obsidian text-white" : "hover:bg-gg-ivory")}>
                    <x.icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.7} />
                    <span className="flex-1 font-medium">{x.label}</span>
                    <span className={cn("text-[12px]", n === i ? "text-white/60" : "text-gg-muted")}>{x.group}</span>
                    {n === i && <CornerDownLeft className="h-3.5 w-3.5 text-white/60" />}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
