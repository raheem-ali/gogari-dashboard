"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, ShoppingBag, Store } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/ui/core";

const ease = [0.16, 1, 0.3, 1] as const;
const roles = [
  { key: "buyer", title: "Buyer", text: "Orders, wishlist, addresses", icon: ShoppingBag, as: "Hamza Ali" },
  { key: "seller", title: "Seller", text: "Orders, products, earnings", icon: Store, as: "Darzi & Co." },
  { key: "admin", title: "Admin", text: "Shops, payouts, storefront", icon: ShieldCheck, as: "Ayesha Khan" },
] as const;

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <div className="hero-bg relative hidden overflow-hidden p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <motion.div aria-hidden className="absolute -right-24 top-1/3 h-[420px] w-[420px] rounded-full bg-gg-gold/20 blur-3xl" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }} />
        <div className="relative flex h-11 items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/gogari/logo-mark.png" alt="" className="h-full w-auto brightness-[1.45]" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/gogari/logo-wordmark-white.png" alt="Gogari" className="h-[42%] w-auto" />
        </div>
        <div className="relative max-w-lg">
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="text-[12px] font-bold uppercase tracking-[0.2em] text-gg-gold">Gogari dashboard</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.1, ease }} className="mt-3 font-display text-[64px] font-semibold leading-[0.98] tracking-tight">Menswear, run beautifully.</motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.25, ease }} className="mt-5 max-w-md text-[16px] leading-relaxed text-white/65">One place for buyers, shops and the Gogari team. Orders by city, delivery charges, payouts and the home page, all in sync.</motion.p>
        </div>
        <p className="relative text-[13px] text-white/45">© 2026 Gogari. Men&apos;s fashion marketplace, Pakistan.</p>
      </div>

      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-[440px]">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
            <h2 className="font-display text-[44px] font-semibold leading-none">Welcome back</h2>
            <p className="mt-2 text-[14.5px] text-gg-muted">Sign in to your Gogari account.</p>
            <form className="mt-7 space-y-4" onSubmit={(e) => { e.preventDefault(); router.push(email.includes("admin") ? "/admin" : email.includes("shop") || email.includes("seller") ? "/seller" : "/buyer"); }}>
              <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
              <Input label="Password" type="password" placeholder="••••••••" autoComplete="current-password" />
              <Button type="submit" size="lg" className="w-full">Sign in <ArrowRight className="h-4 w-4" /></Button>
            </form>
          </motion.div>

          <div className="my-8 flex items-center gap-4 text-[11.5px] font-bold uppercase tracking-[0.16em] text-gg-muted"><span className="h-px flex-1 bg-gg-border" />Preview as<span className="h-px flex-1 bg-gg-border" /></div>
          <motion.ul initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.09, delayChildren: 0.3 } } }} className="space-y-3">
            {roles.map((r) => (
              <motion.li key={r.key} variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } }}>
                <Link href={`/${r.key}`} className="group flex items-center gap-4 rounded-2xl border border-gg-border bg-white p-4 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-gg-gold hover:shadow-lift">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-gg-obsidian text-white transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105"><r.icon className="h-5 w-5" strokeWidth={1.7} /></span>
                  <span className="flex-1"><span className="block text-[15px] font-semibold">{r.title} dashboard</span><span className="block text-[13px] text-gg-muted">{r.text} · as {r.as}</span></span>
                  <ArrowRight className="h-5 w-5 text-gg-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-gg-obsidian" />
                </Link>
              </motion.li>
            ))}
          </motion.ul>
          <p className="mt-6 text-center text-[12px] text-gg-muted">Preview build: sign-in is not connected to the server yet.</p>
        </div>
      </div>
    </div>
  );
}
