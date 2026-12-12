"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  BookOpen,
  Calculator,
  CandlestickChart,
  Flame,
  Gamepad2,
  LayoutGrid,
  Lock,
  Map as MapIcon,
  MoreHorizontal,
  Search,
  Settings,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Brand, BrandMark } from "@/components/ui/brand";
import { ACCENTS, type AccentName } from "@/components/ui/icons";
import { Kbd } from "@/components/ui/primitives";
import { levelFor, streakFrom, useHydrated, useStore } from "@/lib/store";
import { useToday } from "@/lib/hooks";
import { lockApp } from "@/lib/session";
import { cn } from "@/lib/utils";
import { CommandPalette } from "./command-palette";

export const NAV: { href: string; label: string; icon: LucideIcon; accent: AccentName; match?: (p: string) => boolean }[] = [
  { href: "/", label: "Dashboard", icon: LayoutGrid, accent: "sky", match: (p) => p === "/" },
  { href: "/map", label: "Learning Map", icon: MapIcon, accent: "violet", match: (p) => p.startsWith("/map") || p.startsWith("/learn") },
  { href: "/charts", label: "Live Charts", icon: CandlestickChart, accent: "emerald" },
  { href: "/practice", label: "Practice", icon: Gamepad2, accent: "amber" },
  { href: "/tools", label: "Tools", icon: Calculator, accent: "cyan" },
  { href: "/glossary", label: "Glossary", icon: BookOpen, accent: "rose" },
  { href: "/settings", label: "Settings", icon: Settings, accent: "fuchsia" },
];

const MOBILE = ["/", "/map", "/charts", "/practice"];

const isActive = (item: (typeof NAV)[number], path: string) => (item.match ? item.match(path) : path === item.href || path.startsWith(`${item.href}/`));

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="relative min-h-dvh">
      {/* ───────── desktop sidebar ───────── */}
      <aside
        style={{ viewTransitionName: "app-sidebar" }}
        className="fixed inset-y-0 left-0 z-40 hidden w-[252px] flex-col border-r border-white/[0.08] bg-black/75 px-4 pb-5 pt-6 backdrop-blur-2xl lg:flex"
      >
        <Link href="/" className="mb-7 px-2">
          <Brand />
        </Link>

        <button
          onClick={() => setPaletteOpen(true)}
          className="group mb-6 flex h-10 items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 text-[13px] text-white/40 transition-colors hover:border-white/15 hover:text-white/70"
        >
          <Search className="h-4 w-4" />
          <span className="flex-1 text-left">Search lessons…</span>
          <Kbd>⌘K</Kbd>
        </button>

        <nav className="flex flex-col gap-0.5">
          {NAV.map((item) => {
            const active = isActive(item, path);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex h-10 items-center gap-3 rounded-xl px-3 text-[13.5px] transition-colors duration-300",
                  active ? "text-black" : "text-white/55 hover:text-white",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-xl bg-white shadow-[0_10px_36px_-8px_rgba(255,255,255,0.72)]"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}
                {!active && <span className="absolute inset-0 rounded-xl bg-white/0 transition-colors duration-300 group-hover:bg-white/[0.04]" />}
                <Icon className={cn("relative h-[17px] w-[17px]", active ? "text-black" : ACCENTS[item.accent].text)} strokeWidth={2.2} />
                <span className="relative font-medium tracking-[-0.01em]">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-3">
          <LevelCard />
          <div className="flex items-center justify-between px-1">
            <span className="text-[10.5px] leading-tight text-white/25">
              Educational use only
              <br />
              Not financial advice
            </span>
            <button
              onClick={lockApp}
              className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] text-white/40 transition-colors hover:bg-white/[0.05] hover:text-white"
              title="Lock TradePro"
            >
              <Lock className="h-3.5 w-3.5" /> Lock
            </button>
          </div>
        </div>
      </aside>

      {/* ───────── mobile top bar ───────── */}
      <header
        style={{ viewTransitionName: "app-topbar" }}
        className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/[0.06] bg-black/50 px-4 backdrop-blur-2xl lg:hidden"
      >
        <Link href="/" className="flex items-center gap-2">
          <BrandMark size={26} />
          <span className="text-[15px] font-medium tracking-[-0.02em]">
            Trade<span className="font-serif italic">Pro</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <MiniXp />
          <button
            onClick={() => setPaletteOpen(true)}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-white/60"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* ───────── page content ───────── */}
      <main className="relative z-10 min-h-dvh pb-28 lg:pb-16 lg:pl-[252px]">
        <div className="mx-auto w-full max-w-[1240px] px-4 pt-6 sm:px-6 md:pt-10 lg:px-10">{children}</div>
      </main>

      {/* ───────── mobile bottom nav ───────── */}
      <nav
        style={{ viewTransitionName: "app-mobile-nav" }}
        className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex h-16 items-center justify-around rounded-[22px] border border-white/10 bg-[#0c0c0c]/85 px-2 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9)] backdrop-blur-2xl lg:hidden"
      >
        {NAV.filter((n) => MOBILE.includes(n.href)).map((item) => {
          const active = isActive(item, path);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="relative flex h-12 w-16 flex-col items-center justify-center gap-1">
              {active && (
                <motion.span
                  layoutId="mobile-pill"
                  className="absolute inset-0 rounded-2xl bg-white shadow-[0_8px_24px_-8px_rgba(255,255,255,0.7)]"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <Icon className={cn("relative h-[18px] w-[18px]", active ? "text-black" : ACCENTS[item.accent].text)} strokeWidth={2.2} />
              <span className={cn("relative text-[10px] font-medium", active ? "text-black" : "text-white/75")}>{item.label.split(" ").pop()}</span>
            </Link>
          );
        })}
        <button onClick={() => setMoreOpen(true)} className="relative flex h-12 w-16 flex-col items-center justify-center gap-1 text-white/55">
          <MoreHorizontal className="h-[18px] w-[18px]" />
          <span className="text-[10px] font-medium text-white/45">More</span>
        </button>
      </nav>

      <MoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} path={path} />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}

function LevelCard() {
  const hydrated = useHydrated();
  const xp = useStore((s) => s.xp);
  const activity = useStore((s) => s.activity);
  const today = useToday();
  const lvl = levelFor(xp);
  const streak = today ? streakFrom(activity, today) : 0;
  return (
    <Link
      href="/settings#achievements"
      className="block rounded-2xl border border-white/[0.07] bg-gradient-to-b from-white/[0.06] to-white/[0.015] p-3.5 transition-colors hover:border-white/15"
    >
      <div className="flex items-center justify-between">
        <div className="text-[11px] uppercase tracking-[0.16em] text-white/40">Level {hydrated ? lvl.level : "–"}</div>
        <div className="flex items-center gap-1 text-[12px] text-white/70">
          <Flame className={cn("h-3.5 w-3.5", streak > 0 ? "text-amber-300" : "text-white/30")} />
          <span className="font-mono">{hydrated ? streak : 0}</span>
        </div>
      </div>
      <div className="mt-1 text-[14px] font-medium tracking-[-0.01em]">{hydrated ? lvl.name : "…"}</div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
        <motion.div
          className="h-full rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.7)]"
          initial={{ width: 0 }}
          animate={{ width: `${hydrated ? Math.max(3, lvl.progress * 100) : 0}%` }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
      <div className="mt-2 flex justify-between font-mono text-[10.5px] text-white/35">
        <span>{hydrated ? xp.toLocaleString() : 0} XP</span>
        <span>{lvl.next ? `${lvl.toNext} to go` : "max"}</span>
      </div>
    </Link>
  );
}

function MiniXp() {
  const hydrated = useHydrated();
  const xp = useStore((s) => s.xp);
  const lvl = levelFor(xp);
  return (
    <Link href="/settings#achievements" className="flex h-9 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] pl-1.5 pr-3 text-[12px]">
      <span className="grid h-6 w-6 place-items-center rounded-full bg-white font-mono text-[11px] font-semibold text-black">{hydrated ? lvl.level : "–"}</span>
      <span className="font-mono text-white/70">{hydrated ? xp.toLocaleString() : 0} XP</span>
    </Link>
  );
}

function MoreSheet({ open, onClose, path }: { open: boolean; onClose: () => void; path: string }) {
  const items = NAV.filter((n) => !MOBILE.includes(n.href));
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed inset-x-3 bottom-3 z-[70] rounded-[26px] border border-white/10 bg-[#0d0d0d]/95 p-3 backdrop-blur-2xl lg:hidden"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
          >
            <div className="mb-2 flex items-center justify-between px-2 pt-1">
              <span className="text-[11px] uppercase tracking-[0.18em] text-white/40">More</span>
              <button onClick={onClose} className="rounded-full p-1.5 text-white/50" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item, path);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl border px-3.5 py-3.5 text-[14px]",
                      active ? "border-white bg-white text-black" : "border-white/[0.07] bg-white/[0.02] text-white/75",
                    )}
                  >
                    <Icon className={cn("h-4 w-4", active ? "text-black" : ACCENTS[item.accent].text)} strokeWidth={2.2} />
                    {item.label}
                  </Link>
                );
              })}
              <button
                onClick={lockApp}
                className="col-span-2 flex items-center justify-center gap-2 rounded-2xl border border-white/[0.07] py-3 text-[13px] text-white/50"
              >
                <Lock className="h-4 w-4" /> Lock TradePro
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
