"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Check, Info, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { Button, IconButton } from "./core";

/* ───────── Toasts ───────── */
type ToastTone = "success" | "error" | "info";
type T = { id: number; msg: string; tone: ToastTone };
const ToastCtx = createContext<(msg: string, tone?: ToastTone) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<T[]>([]);
  const n = useRef(0);
  const push = useCallback((msg: string, tone: ToastTone = "success") => {
    const id = ++n.current;
    setList((l) => [...l.slice(-3), { id, msg, tone }]);
    setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), 3600);
  }, []);
  const Icon = { success: Check, error: AlertTriangle, info: Info };
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:items-end sm:pr-6" aria-live="polite">
        <AnimatePresence>
          {list.map((t) => {
            const I = Icon[t.tone];
            return (
              <motion.div key={t.id} layout initial={{ opacity: 0, y: 24, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 40, scale: 0.95 }} transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="pointer-events-auto flex max-w-sm items-center gap-3 rounded-2xl bg-gg-obsidian py-3 pl-3 pr-5 text-[13.5px] font-medium text-white shadow-pop">
                <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full", t.tone === "success" ? "bg-gg-green" : t.tone === "error" ? "bg-gg-red" : "bg-gg-gold text-gg-obsidian")}><I className="h-4 w-4" strokeWidth={2.4} /></span>
                {t.msg}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

/* ───────── Shared: lock scroll + escape ───────── */
function useOverlay(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", k); };
  }, [open, onClose]);
}
function Portal({ children }: { children: ReactNode }) {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m ? createPortal(children, document.body) : null;
}

/* ───────── Drawer ───────── */
export function Drawer({ open, onClose, title, sub, children, footer, width = 520 }: { open: boolean; onClose: () => void; title: ReactNode; sub?: ReactNode; children: ReactNode; footer?: ReactNode; width?: number }) {
  useOverlay(open, onClose);
  return (
    <Portal>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[80]">
            <motion.div className="absolute inset-0 bg-gg-obsidian/45 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
            <motion.aside role="dialog" aria-modal="true" aria-label={typeof title === "string" ? title : "Details"}
              className="absolute inset-y-0 right-0 flex w-full flex-col bg-gg-ivory shadow-pop sm:rounded-l-3xl" style={{ maxWidth: width }}
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 340, damping: 38 }}>
              <header className="flex items-start justify-between gap-4 border-b border-gg-border px-6 py-5">
                <div className="min-w-0"><h2 className="font-display text-[26px] font-semibold leading-tight">{title}</h2>{sub && <p className="mt-0.5 text-[13px] text-gg-muted">{sub}</p>}</div>
                <IconButton icon={X} label="Close" onClick={onClose} />
              </header>
              <div className="thin-scroll flex-1 overflow-y-auto px-6 py-5">{children}</div>
              {footer && <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-gg-border bg-white px-6 py-4">{footer}</footer>}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </Portal>
  );
}

/* ───────── Modal ───────── */
export function Modal({ open, onClose, title, sub, children, footer, size = 480 }: { open: boolean; onClose: () => void; title: ReactNode; sub?: ReactNode; children?: ReactNode; footer?: ReactNode; size?: number }) {
  useOverlay(open, onClose);
  return (
    <Portal>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[90] grid place-items-center p-4">
            <motion.div className="absolute inset-0 bg-gg-obsidian/45 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
            <motion.div role="dialog" aria-modal="true" className="relative max-h-[90vh] w-full overflow-hidden rounded-3xl bg-white shadow-pop" style={{ maxWidth: size }}
              initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.97 }} transition={{ type: "spring", stiffness: 420, damping: 34 }}>
              <div className="flex items-start justify-between gap-4 px-6 pt-6">
                <div><h2 className="font-display text-[28px] font-semibold leading-tight">{title}</h2>{sub && <p className="mt-1 text-[13.5px] text-gg-muted">{sub}</p>}</div>
                <IconButton icon={X} label="Close" onClick={onClose} className="-mr-2 -mt-1" />
              </div>
              {children && <div className="thin-scroll max-h-[62vh] overflow-y-auto px-6 py-5">{children}</div>}
              {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-gg-border bg-gg-ivory/60 px-6 py-4">{footer}</div>}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Portal>
  );
}

export function Confirm({ open, onClose, onConfirm, title, text, confirm = "Confirm", danger }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; text: string; confirm?: string; danger?: boolean }) {
  return (
    <Modal open={open} onClose={onClose} title={title} sub={text} size={440}
      footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button variant={danger ? "danger" : "primary"} onClick={() => { onConfirm(); onClose(); }}>{confirm}</Button></>} />
  );
}

/* ───────── Floating "unsaved changes" bar ───────── */
export function SaveBar({ show, onSave, onReset, label = "You have unsaved changes" }: { show: boolean; onSave: () => void; onReset: () => void; label?: string }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} transition={{ type: "spring", stiffness: 380, damping: 32 }}
          className="fixed inset-x-4 bottom-5 z-[60] mx-auto flex max-w-xl items-center gap-3 rounded-2xl bg-gg-obsidian p-2.5 pl-5 text-white shadow-pop">
          <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping2 rounded-full bg-gg-gold" /><span className="relative h-2 w-2 rounded-full bg-gg-gold" /></span>
          <p className="flex-1 text-[13.5px] font-medium">{label}</p>
          <Button variant="ghost" size="sm" onClick={onReset} className="text-white hover:bg-white/10">Discard</Button>
          <Button variant="gold" size="sm" onClick={onSave}>Save changes</Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* click-outside hook for popovers */
export function useOutside<T extends HTMLElement>(close: () => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close(); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [close]);
  return ref;
}
