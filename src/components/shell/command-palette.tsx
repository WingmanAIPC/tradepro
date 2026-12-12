"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, BookOpen, Calculator, CandlestickChart, CornerDownLeft, Gamepad2, LayoutGrid, Lock, Map as MapIcon, Palette, Search, Settings, Unlock } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { LESSONS, TRACK_BY_ID, isUnlocked } from "@/lib/curriculum";
import { progressSets, useStore } from "@/lib/store";
import { lockApp } from "@/lib/session";
import { cn } from "@/lib/utils";
import { ACCENTS, TRACK_ACCENT, TRACK_ICONS, type AccentName } from "@/components/ui/icons";
import { Kbd } from "@/components/ui/primitives";

type Item = {
  id: string;
  group: "Pages" | "Lessons" | "Actions";
  label: string;
  hint?: string;
  keywords: string;
  run: () => void;
  icon?: React.ReactNode;
  locked?: boolean;
};

const PAGES: { href: string; label: string; k: string; icon: typeof LayoutGrid; accent: AccentName }[] = [
  { href: "/", label: "Dashboard", k: "home overview", icon: LayoutGrid, accent: "sky" },
  { href: "/map", label: "Learning Map", k: "skill tree lessons path", icon: MapIcon, accent: "violet" },
  { href: "/charts", label: "Live Charts", k: "candlestick stocks crypto forex realtime", icon: CandlestickChart, accent: "emerald" },
  { href: "/practice", label: "Practice Arena", k: "games drills", icon: Gamepad2, accent: "amber" },
  { href: "/practice/replay", label: "Replay Trainer", k: "backtest paper trading bar by bar", icon: Gamepad2, accent: "cyan" },
  { href: "/practice/patterns", label: "Pattern Trainer", k: "candles quiz game", icon: Gamepad2, accent: "violet" },
  { href: "/practice/levels", label: "Level Spotter", k: "support resistance game", icon: Gamepad2, accent: "rose" },
  { href: "/tools", label: "Calculators", k: "risk reward pivot pip expectancy leverage", icon: Calculator, accent: "cyan" },
  { href: "/glossary", label: "Glossary", k: "terms definitions", icon: BookOpen, accent: "rose" },
  { href: "/settings", label: "Settings & Progress", k: "achievements export reset candles", icon: Settings, accent: "fuchsia" },
];

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const lessons = useStore((s) => s.lessons);
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);

  const items = useMemo<Item[]>(() => {
    const { completed } = progressSets(lessons);
    const go = (href: string) => () => {
      onClose();
      router.push(href);
    };
    const all: Item[] = [
      ...PAGES.map((p) => {
        const Icon = p.icon;
        return {
          id: `p:${p.href}`,
          group: "Pages" as const,
          label: p.label,
          hint: p.href,
          keywords: `${p.label} ${p.k}`,
          run: go(p.href),
          icon: <Icon className={cn("h-4 w-4", ACCENTS[p.accent].text)} strokeWidth={2.2} />,
        };
      }),
      ...LESSONS.map((l) => {
        const Icon = TRACK_ICONS[TRACK_BY_ID[l.track].icon];
        return {
          id: `l:${l.id}`,
          group: "Lessons" as const,
          label: l.title,
          hint: completed.has(l.id) ? "Completed" : TRACK_BY_ID[l.track].title,
          keywords: `${l.title} ${l.subtitle} ${TRACK_BY_ID[l.track].title} ${l.objectives.join(" ")}`,
          run: go(`/learn/${l.id}`),
          icon: <Icon className={cn("h-4 w-4", ACCENTS[TRACK_ACCENT[TRACK_BY_ID[l.track].icon]].text)} strokeWidth={2.2} />,
          locked: !isUnlocked(l.id, completed, settings.unlockAll),
        };
      }),
      {
        id: "a:candles",
        group: "Actions",
        label: settings.candleStyle === "color" ? "Switch to monochrome candles" : "Switch to green/red candles",
        keywords: "candles color monochrome theme",
        run: () => setSettings({ candleStyle: settings.candleStyle === "color" ? "mono" : "color" }),
        icon: <Palette className={cn("h-4 w-4", ACCENTS.amber.text)} strokeWidth={2.2} />,
      },
      {
        id: "a:unlock",
        group: "Actions",
        label: settings.unlockAll ? "Turn off free-roam mode" : "Free-roam: unlock every lesson",
        keywords: "unlock all lessons free roam explore",
        run: () => setSettings({ unlockAll: !settings.unlockAll }),
        icon: <Unlock className={cn("h-4 w-4", ACCENTS.emerald.text)} strokeWidth={2.2} />,
      },
      {
        id: "a:lock",
        group: "Actions",
        label: "Lock TradePro",
        keywords: "logout sign out lock",
        run: lockApp,
        icon: <Lock className={cn("h-4 w-4", ACCENTS.rose.text)} strokeWidth={2.2} />,
      },
    ];
    const q = query.trim().toLowerCase();
    if (!q) return all.filter((i) => i.group !== "Lessons").concat(all.filter((i) => i.group === "Lessons").slice(0, 6));
    const terms = q.split(/\s+/);
    return all
      .map((i) => {
        const hay = `${i.label} ${i.keywords}`.toLowerCase();
        if (!terms.every((t) => hay.includes(t))) return null;
        const score = (i.label.toLowerCase().startsWith(q) ? 0 : i.label.toLowerCase().includes(q) ? 1 : 2) + (i.group === "Lessons" ? 0.1 : 0);
        return { i, score };
      })
      .filter((x): x is { i: Item; score: number } => !!x)
      .sort((a, b) => a.score - b.score)
      .map((x) => x.i)
      .slice(0, 14);
  }, [query, lessons, settings, setSettings, router, onClose]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      setQuery("");
      setCursor(0);
      inputRef.current?.focus();
    }, 10);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-idx="${cursor}"]`)?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => Math.min(items.length - 1, c + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => Math.max(0, c - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      items[cursor]?.run();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh]" onKeyDown={onKeyDown}>
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-label="Command palette"
            initial={{ opacity: 0, y: -12, scale: 0.97, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, scale: 0.98, filter: "blur(6px)", transition: { duration: 0.18 } }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="glass-strong relative w-full max-w-[600px] overflow-hidden rounded-[24px] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.95)]"
          >
            <div className="flex items-center gap-3 border-b border-white/[0.07] px-5">
              <Search className="h-4.5 w-4.5 text-white/40" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCursor(0);
                }}
                placeholder="Search lessons, pages and actions…"
                className="h-14 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-white/30"
              />
              <Kbd>esc</Kbd>
            </div>
            <div ref={listRef} className="max-h-[52vh] overflow-y-auto p-2">
              {items.length === 0 && <div className="px-4 py-10 text-center text-sm text-white/40">Nothing matches “{query}”.</div>}
              {items.map((item, idx) => {
                const header = idx === 0 || items[idx - 1].group !== item.group ? item.group : null;
                const active = idx === cursor;
                return (
                  <div key={item.id}>
                    {header && <div className="px-3 pb-1.5 pt-3 text-[10.5px] font-medium uppercase tracking-[0.18em] text-white/30">{header}</div>}
                    <button
                      data-idx={idx}
                      onMouseMove={() => setCursor(idx)}
                      onClick={() => item.run()}
                      className={cn(
                        "relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] transition-colors",
                        active ? "text-black" : "text-white/75",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="palette-cursor"
                          className="absolute inset-0 rounded-xl bg-white"
                          transition={{ type: "spring", stiffness: 520, damping: 40 }}
                        />
                      )}
                      <span className={cn("relative grid h-7 w-7 place-items-center rounded-lg", active ? "bg-black/10 [&_svg]:text-black" : "bg-white/[0.06]")}>
                        {item.icon ?? <ArrowRight className="h-4 w-4" />}
                      </span>
                      <span className="relative flex-1 truncate">{item.label}</span>
                      {item.locked && <Lock className={cn("relative h-3.5 w-3.5", active ? "text-black/50" : "text-white/30")} />}
                      {item.hint && <span className={cn("relative font-mono text-[11px]", active ? "text-black/50" : "text-white/30")}>{item.hint}</span>}
                      {active && <CornerDownLeft className="relative h-3.5 w-3.5 text-black/50" />}
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
