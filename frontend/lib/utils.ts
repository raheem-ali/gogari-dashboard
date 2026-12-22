export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/**
 * "Today" for the demo. Fixed so server and browser render identical text.
 * With the Laravel API, replace with Date.now() and real timestamps.
 */
export const NOW = Date.UTC(2026, 11, 18, 9, 30);
export const DAY = 86_400_000;

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

export const money = (n: number) => `PKR ${Math.round(n).toLocaleString("en-US")}`;
export const compact = (n: number) => {
  const a = Math.abs(n);
  if (a >= 1e6) return `${(n / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, "")}M`;
  if (a >= 1e3) return `${(n / 1e3).toFixed(a >= 1e4 ? 0 : 1).replace(/\.0$/, "")}K`;
  return String(Math.round(n));
};
export const moneyCompact = (n: number) => `PKR ${compact(n)}`;
export const initials = (s: string) => s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");

const dm = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const ds = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const dt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" });
export const fmtDate = (t: number) => dm.format(t);
export const fmtShort = (t: number) => ds.format(t);
export const fmtTime = (t: number) => dt.format(t);

export function relTime(t: number) {
  const s = Math.max(0, Math.round((NOW - t) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d ago`;
  return fmtShort(t);
}

export const hashStr = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
export const pctChange = (a: number, b: number) => (b ? Math.round(((a - b) / b) * 100) : 0);
