"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Search, Star, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { SYMBOLS, SYMBOL_RE, displaySymbol, type MarketCategory } from "@/lib/market/types";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Portal } from "@/components/ui/portal";

const CATS: ("Watchlist" | MarketCategory)[] = ["Watchlist", "Indices", "Stocks", "Crypto", "Forex", "Futures"];

export function SymbolPicker({ open, onClose, onPick, current }: { open: boolean; onClose: () => void; onPick: (symbol: string) => void; current?: string }) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<(typeof CATS)[number]>("Stocks");
  const inputRef = useRef<HTMLInputElement>(null);
  const watchlist = useStore((s) => s.watchlist);
  const toggleWatch = useStore((s) => s.toggleWatch);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      setQuery("");
      inputRef.current?.focus();
    }, 20);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const q = query.trim().toUpperCase();
  const results = useMemo(() => {
    if (q) {
      return SYMBOLS.filter((s) => s.symbol.includes(q) || s.name.toUpperCase().includes(q) || displaySymbol(s.symbol).includes(q));
    }
    if (cat === "Watchlist") {
      return watchlist.map((sym) => SYMBOLS.find((s) => s.symbol === sym) ?? { symbol: sym, name: sym, category: "Stocks" as const });
    }
    return SYMBOLS.filter((s) => s.category === cat);
  }, [q, cat, watchlist]);

  const custom = q && SYMBOL_RE.test(q) && !SYMBOLS.some((s) => s.symbol === q) ? q : null;

  const pick = (s: string) => {
    onPick(s);
    onClose();
  };

  return (
    <Portal>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[10vh]">
            <motion.div
              className="absolute inset-0 bg-black/70 backdrop-blur-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.div
              role="dialog"
              aria-label="Choose a market"
              initial={{ opacity: 0, y: -12, scale: 0.97, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, scale: 0.98, filter: "blur(6px)", transition: { duration: 0.18 } }}
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className="glass-strong relative w-full max-w-[560px] overflow-hidden rounded-[24px] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.95)]"
            >
              <div className="flex items-center gap-3 border-b border-white/[0.07] px-5">
                <Search className="h-4 w-4 text-white/40" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      if (results[0]) pick(results[0].symbol);
                      else if (custom) pick(custom);
                    }
                  }}
                  placeholder="Search a ticker: AAPL, BTC, EUR/USD…"
                  className="h-14 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-white/30"
                />
                <button onClick={onClose} className="rounded-full p-1.5 text-white/40 hover:text-white" aria-label="Close">
                  <X className="h-4 w-4" />
                </button>
              </div>
              {!q && (
                <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-white/[0.05] px-3 py-2">
                  {CATS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setCat(c)}
                      className={cn(
                        "relative shrink-0 rounded-full px-3 py-1.5 text-[12.5px] font-medium transition-colors",
                        cat === c ? "text-black" : "text-white/50 hover:text-white",
                      )}
                    >
                      {cat === c && (
                        <motion.span
                          layoutId="picker-cat"
                          className="absolute inset-0 rounded-full bg-white"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        />
                      )}
                      <span className="relative">{c}</span>
                    </button>
                  ))}
                </div>
              )}
              <div className="max-h-[50vh] overflow-y-auto p-2">
                {custom && (
                  <button
                    onClick={() => pick(custom)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[14px] text-white/80 hover:bg-white/[0.05]"
                  >
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/[0.06]">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                    Open <span className="font-mono text-white">{custom}</span>
                    <span className="ml-auto text-[11px] text-white/30">any Yahoo Finance ticker</span>
                  </button>
                )}
                {results.length === 0 && !custom && (
                  <div className="px-4 py-10 text-center text-sm text-white/40">
                    {cat === "Watchlist" && !q ? "Star a market to pin it here." : "No matches."}
                  </div>
                )}
                {results.map((s, i) => {
                  const starred = watchlist.includes(s.symbol);
                  return (
                    <motion.div
                      key={s.symbol}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i * 0.015, 0.2), duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className={cn(
                        "group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/[0.05]",
                        current === s.symbol && "bg-white/[0.06]",
                      )}
                    >
                      <button onClick={() => pick(s.symbol)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                        <span className="grid h-8 min-w-12 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.03] px-1.5 font-mono text-[11px] text-white/80">
                          {displaySymbol(s.symbol).slice(0, 7)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[14px] text-white">{s.name}</span>
                          <span className="block font-mono text-[11px] text-white/35">
                            {s.symbol} · {s.category}
                          </span>
                        </span>
                      </button>
                      <button
                        onClick={() => toggleWatch(s.symbol)}
                        className={cn("rounded-full p-2 transition-colors", starred ? "text-white" : "text-white/20 hover:text-white/60")}
                        aria-label={starred ? "Remove from watchlist" : "Add to watchlist"}
                      >
                        <Star className="h-4 w-4" fill={starred ? "currentColor" : "none"} />
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Portal>
  );
}
