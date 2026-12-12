"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ChevronDown, Eye, EyeOff, History, Pause, Play, RotateCcw, Shuffle, SkipForward, TrendingDown, TrendingUp, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Sparkline } from "@/components/charts/sparkline";
import { SymbolPicker } from "@/components/charts/symbol-picker";
import { TradingChart, type ChartLine, type ChartMarker } from "@/components/charts/trading-chart";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Accent, Segmented } from "@/components/ui/primitives";
import { useCandles } from "@/lib/market/client";
import { atr } from "@/lib/market/indicators";
import { SYMBOL_NAME, SYMBOL_RE, TF_SECONDS, displaySymbol, isIntraday, isTimeframe, type Candle, type Timeframe } from "@/lib/market/types";
import { useStore } from "@/lib/store";
import { cn, formatPrice, priceDecimals, seeded } from "@/lib/utils";
import { Portal } from "@/components/ui/portal";

const ease = [0.16, 1, 0.3, 1] as const;
const TFS: Timeframe[] = ["5m", "15m", "1h", "4h", "1d"];
const MYSTERY = ["SPY", "QQQ", "AAPL", "MSFT", "NVDA", "TSLA", "AMZN", "META", "BTC-USD", "ETH-USD", "SOL-USD", "EURUSD=X", "GBPUSD=X", "GC=F"];
const SPEEDS = [
  { value: 1, label: "1×" },
  { value: 2, label: "2×" },
  { value: 4, label: "4×" },
] as const;
const UP = "#7ee0a9";
const DOWN = "#f19393";

type Side = "long" | "short";
interface Trade {
  id: number;
  side: Side;
  entry: number;
  stop: number;
  target: number;
  risk: number;
  entryTime: number;
  exit?: number;
  exitTime?: number;
  r?: number;
  reason?: "target" | "stop" | "manual" | "end";
}
interface Session {
  key: string;
  seed: number;
  advanced: number;
  trades: Trade[];
  open: Trade | null;
  ended: boolean;
  recorded: boolean;
  mystery: boolean;
}

function startIndex(seed: number, n: number) {
  const min = Math.min(100, Math.floor(n * 0.4));
  const max = n - Math.max(25, Math.floor(n * 0.15));
  return min + Math.floor(seeded(seed)() * Math.max(1, max - min));
}

function settle(t: Trade, bar: Candle): Trade | null {
  const long = t.side === "long";
  const hitStop = long ? bar.low <= t.stop : bar.high >= t.stop;
  const hitTarget = long ? bar.high >= t.target : bar.low <= t.target;
  // If both are touched inside one bar we can't know the order: assume the stop.
  if (hitStop) {
    const fill = long ? Math.min(t.stop, bar.open) : Math.max(t.stop, bar.open);
    return { ...t, exit: fill, exitTime: bar.time, r: (long ? fill - t.entry : t.entry - fill) / t.risk, reason: "stop" };
  }
  if (hitTarget) {
    const fill = long ? Math.max(t.target, bar.open) : Math.min(t.target, bar.open);
    return { ...t, exit: fill, exitTime: bar.time, r: (long ? fill - t.entry : t.entry - fill) / t.risk, reason: "target" };
  }
  return null;
}

function closeAt(t: Trade, bar: Candle, reason: Trade["reason"]): Trade {
  const r = (t.side === "long" ? bar.close - t.entry : t.entry - bar.close) / t.risk;
  return { ...t, exit: bar.close, exitTime: bar.time, r, reason };
}

/** Reveal the next bar and settle any open trade against it. */
function advance(s: Session, candles: Candle[]): Session {
  if (s.ended) return s;
  const start = startIndex(s.seed, candles.length);
  const cursor = start + s.advanced;
  if (cursor >= candles.length) return { ...s, ended: true };
  const bar = candles[cursor];
  let { open, trades } = s;
  if (open) {
    const done = settle(open, bar);
    if (done) {
      trades = [...trades, done];
      open = null;
    }
  }
  const ended = cursor + 1 >= candles.length;
  if (ended && open) {
    trades = [...trades, closeAt(open, bar, "end")];
    open = null;
  }
  return { ...s, advanced: s.advanced + 1, open, trades, ended };
}

export function ReplayTrainer() {
  const params = useSearchParams();
  const qSymbol = params.get("symbol")?.toUpperCase();
  const qTf = params.get("tf");
  const [symbol, setSymbol] = useState(qSymbol && SYMBOL_RE.test(qSymbol) ? qSymbol : "SPY");
  const [tf, setTf] = useState<Timeframe>(isTimeframe(qTf) && TFS.includes(qTf) ? qTf : "1h");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);
  const [stopAtr, setStopAtr] = useState(1);
  const [rr, setRr] = useState(2);
  const [mysteryMode, setMysteryMode] = useState(false);
  const [summary, setSummary] = useState<Session | null>(null);

  const recordReplay = useStore((s) => s.recordReplay);
  const prefs = useStore((s) => s.chartPrefs);
  const setChartPrefs = useStore((s) => s.setChartPrefs);

  const key = `${symbol}|${tf}`;
  const { data, error, loading, reload } = useCandles(symbol, tf, { poll: false });
  const candles = data?.candles;
  const enough = !!candles && candles.length >= 60;
  const active = session && session.key === key && enough ? session : null;

  const start = active && candles ? startIndex(active.seed, candles.length) : 0;
  const cursor = active ? start + active.advanced : 0;
  const visible = useMemo(() => (active && candles ? candles.slice(0, cursor) : []), [active, candles, cursor]);
  const last = visible[visible.length - 1];
  const remaining = candles && active ? candles.length - cursor : 0;
  const risk = visible.length > 15 ? atr(visible.slice(-120), 14) * stopAtr : 0;

  const pending = !!session && session.key === key && !active && loading;
  const hidden = !!session && session.key === key && session.mystery && !session.ended;
  const isPlaying = playing && !!active && !active.ended;

  /* ───── session lifecycle ───── */
  const finalize = (s: Session | null) => {
    if (!s || s.recorded) return;
    const closed = s.trades;
    if (closed.length) {
      const wins = closed.filter((t) => (t.r ?? 0) > 0).length;
      const total = closed.reduce((a, t) => a + (t.r ?? 0), 0);
      recordReplay(closed.length, wins, total);
    }
  };

  const begin = (opts?: { mystery?: boolean }) => {
    finalize(session);
    const mystery = opts?.mystery ?? mysteryMode;
    let sym = symbol;
    if (mystery) {
      const rand = Math.random;
      sym = MYSTERY[Math.floor(rand() * MYSTERY.length)];
      setSymbol(sym);
    }
    setSummary(null);
    setPlaying(false);
    setSession({
      key: `${sym}|${tf}`,
      seed: Math.floor(Math.random() * 1e9),
      advanced: 0,
      trades: [],
      open: null,
      ended: false,
      recorded: false,
      mystery,
    });
  };

  const finish = () => {
    if (!active) return;
    let s = active;
    if (s.open && last) s = { ...s, trades: [...s.trades, closeAt(s.open, last, "manual")], open: null };
    finalize(s);
    const done = { ...s, ended: true, recorded: true };
    setSession(done);
    setSummary(done);
    setPlaying(false);
  };

  const step = () => {
    if (!candles) return;
    setSession((s) => (s && s.key === key ? advance(s, candles) : s));
  };

  const enter = (side: Side) => {
    if (!active || active.open || active.ended || !last || !risk) return;
    const entry = last.close;
    const stop = side === "long" ? entry - risk : entry + risk;
    const target = side === "long" ? entry + risk * rr : entry - risk * rr;
    setSession({ ...active, open: { id: active.trades.length + 1, side, entry, stop, target, risk, entryTime: last.time } });
  };

  const closeNow = () => {
    if (!active?.open || !last) return;
    setSession({ ...active, trades: [...active.trades, closeAt(active.open, last, "manual")], open: null });
  };

  /* ───── auto-play ───── */
  useEffect(() => {
    if (!isPlaying || !active || !candles) return;
    const id = window.setInterval(() => {
      setSession((s) => (s && s.key === key ? advance(s, candles) : s));
    }, 700 / speed);
    return () => window.clearInterval(id);
  }, [isPlaying, active, candles, key, speed]);

  /* ───── keyboard ───── */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (!active) return;
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        step();
      } else if (e.key.toLowerCase() === "b") enter("long");
      else if (e.key.toLowerCase() === "s") enter("short");
      else if (e.key.toLowerCase() === "c") closeNow();
      else if (e.key.toLowerCase() === "p") setPlaying((p) => !p);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  /* ───── chart overlays ───── */
  const lines: ChartLine[] = useMemo(() => {
    if (!active?.open) return [];
    const o = active.open;
    return [
      { id: "entry", price: o.entry, title: o.side === "long" ? "Long" : "Short", color: "rgba(255,255,255,0.85)", style: "dashed" },
      { id: "stop", price: o.stop, title: "Stop", color: DOWN, style: "solid" },
      { id: "target", price: o.target, title: `Target ${+(Math.abs(o.target - o.entry) / o.risk).toFixed(1)}R`, color: UP, style: "solid" },
    ];
  }, [active?.open]);

  const markers: ChartMarker[] = useMemo(() => {
    if (!active) return [];
    const all = [...active.trades, ...(active.open ? [active.open] : [])];
    const out: ChartMarker[] = [];
    for (const t of all) {
      out.push({
        time: t.entryTime,
        position: t.side === "long" ? "belowBar" : "aboveBar",
        shape: t.side === "long" ? "arrowUp" : "arrowDown",
        color: "#ffffff",
        text: t.side === "long" ? "L" : "S",
      });
      if (t.exitTime != null && t.r != null)
        out.push({
          time: t.exitTime,
          position: "inBar",
          shape: "circle",
          color: t.r > 0 ? UP : DOWN,
          text: `${t.r > 0 ? "+" : ""}${t.r.toFixed(1)}R`,
        });
    }
    return out.sort((a, b) => a.time - b.time);
  }, [active]);

  const closed = active?.trades ?? [];
  const wins = closed.filter((t) => (t.r ?? 0) > 0).length;
  const totalR = closed.reduce((a, t) => a + (t.r ?? 0), 0);
  const equity = closed.reduce<number[]>((acc, t) => [...acc, (acc[acc.length - 1] ?? 0) + (t.r ?? 0)], [0]);
  const openR = active?.open && last ? (active.open.side === "long" ? last.close - active.open.entry : active.open.entry - last.close) / active.open.risk : 0;
  const decimals = data && data.meta.priceHint > 2 ? data.meta.priceHint : undefined;

  return (
    <div className="space-y-5">
      <Link href="/practice" className="group inline-flex items-center gap-1.5 text-[13px] text-white/45 transition-colors hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" /> Practice arena
      </Link>

      {/* header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/40">Replay trainer</div>
          <div className="mt-2 flex items-center gap-3">
            {hidden ? (
              <h1 className="text-[34px] font-medium tracking-[-0.035em]">
                Mystery <Accent>market</Accent>
              </h1>
            ) : (
              <button onClick={() => setPickerOpen(true)} className="group flex items-center gap-2 text-left">
                <h1 className="text-[34px] font-medium tracking-[-0.035em]">{displaySymbol(symbol)}</h1>
                <ChevronDown className="mt-1 h-5 w-5 text-white/40 transition-transform group-hover:translate-y-0.5 group-hover:text-white" />
              </button>
            )}
          </div>
          <div className="mt-0.5 text-[13px] text-white/45">
            {hidden ? "Ticker hidden until you finish the session" : (SYMBOL_NAME[symbol] ?? data?.meta.name ?? symbol)}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            id="replay-tf"
            size="sm"
            value={tf}
            onChange={(v) => {
              setTf(v);
              setPlaying(false);
            }}
            options={TFS.map((t) => ({ value: t, label: t === "1h" ? "1H" : t === "4h" ? "4H" : t === "1d" ? "1D" : t }))}
          />
          <button
            onClick={() => setMysteryMode((m) => !m)}
            className={cn(
              "flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[12.5px] font-medium transition-colors",
              mysteryMode ? "border-white bg-white text-black" : "border-white/10 text-white/60 hover:border-white/25 hover:text-white",
            )}
          >
            {mysteryMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            Mystery mode
          </button>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* chart */}
        <div className="space-y-3">
          <Card spotlight={false} className="relative h-[440px] overflow-hidden p-0 md:h-[560px]">
            {active && visible.length > 0 && (
              <TradingChart
                candles={visible}
                dataKey={`${key}|${active.seed}`}
                intraday={isIntraday(tf)}
                tfSeconds={TF_SECONDS[tf]}
                indicators={{ ema14: prefs.ema14, ema50: prefs.ema50, ema200: prefs.ema200, volume: prefs.volume, rsi: prefs.rsi }}
                lines={lines}
                markers={markers}
                initialBars={110}
                className="absolute inset-0"
              />
            )}
            <AnimatePresence>
              {!active && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, filter: "blur(6px)" }}
                  transition={{ duration: 0.4 }}
                  className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.06),transparent_65%)] p-6 text-center"
                >
                  <div className="max-w-md">
                    <motion.div
                      initial={{ scale: 0.7, rotate: -8 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 260, damping: 18 }}
                      className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-cyan-300/50 bg-cyan-400/20 text-cyan-200 shadow-[0_0_22px_-8px_rgba(103,232,249,0.9)]"
                    >
                      <History className="h-6 w-6" strokeWidth={2.2} />
                    </motion.div>
                    <h2 className="mt-5 text-[26px] font-medium tracking-[-0.03em]">Trade the past, bar by bar</h2>
                    <p className="mt-2 text-[14px] leading-relaxed text-white/55">
                      We drop you at a random point in real price history with the future hidden. Read the chart, take a long or short with a planned stop and
                      target, then reveal what happened next.
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                      {pending ? (
                        <Button size="lg" loading disabled>
                          Shuffling history…
                        </Button>
                      ) : error ? (
                        <Button onClick={reload} icon={<RotateCcw className="h-4 w-4" />}>
                          Retry loading data
                        </Button>
                      ) : (
                        <Button
                          size="lg"
                          onClick={() => begin()}
                          loading={loading && !mysteryMode}
                          disabled={!mysteryMode && (!enough || loading)}
                          icon={<Play className="h-4 w-4" />}
                        >
                          {mysteryMode ? "Start mystery replay" : "Start replay"}
                        </Button>
                      )}
                    </div>
                    {candles && !enough && !loading && <p className="mt-3 text-[12.5px] text-white/40">Not enough history on this timeframe. Try another.</p>}
                    {error && <p className="mt-3 text-[12.5px] text-white/40">{error}</p>}
                    <div className="mt-6 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11.5px] text-white/35">
                      <span>→ / Space: next bar</span>
                      <span>B: long</span>
                      <span>S: short</span>
                      <span>C: close</span>
                      <span>P: play</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {active && data?.meta.source === "synthetic" && (
              <div className="absolute left-3 top-3 z-10 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-[11px] text-white/60 backdrop-blur">
                Simulated data (live feed unavailable)
              </div>
            )}
          </Card>

          {/* playback */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="icon"
                disabled={!active || active.ended}
                onClick={() => setPlaying((p) => !p)}
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>
              <Button disabled={!active || active.ended} onClick={step} icon={<SkipForward className="h-4 w-4" />}>
                Next bar
              </Button>
              <Segmented
                id="replay-speed"
                size="sm"
                value={speed}
                onChange={(v) => setSpeed(v)}
                options={SPEEDS.map((s) => ({ value: s.value, label: s.label }))}
              />
            </div>
            <div className="flex items-center gap-3 text-[12.5px] text-white/45">
              {active && (
                <span className="font-mono">
                  {remaining} hidden bar{remaining === 1 ? "" : "s"}
                </span>
              )}
              {(["ema50", "ema200", "rsi"] as const).map((k) => (
                <button
                  key={k}
                  onClick={() => setChartPrefs({ [k]: !prefs[k] })}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11.5px] transition-colors",
                    prefs[k] ? "border-white/40 text-white" : "border-white/10 text-white/40 hover:text-white",
                  )}
                >
                  {k === "rsi" ? "RSI" : `EMA ${k.slice(3)}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* side panel */}
        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">Trade ticket</div>
              {last && <div className="font-mono text-[13px] text-white">{formatPrice(last.close, decimals)}</div>}
            </div>
            <AnimatePresence mode="wait" initial={false}>
              {active?.open ? (
                <motion.div
                  key="open"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.35, ease }}
                  className="mt-4"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium",
                        active.open.side === "long" ? "bg-up/15 text-up" : "bg-down/15 text-down",
                      )}
                    >
                      {active.open.side === "long" ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                      {active.open.side === "long" ? "Long" : "Short"} open
                    </span>
                    <span className={cn("font-mono text-[22px] tracking-[-0.02em]", openR >= 0 ? "text-up" : "text-down")}>
                      {openR >= 0 ? "+" : ""}
                      {openR.toFixed(2)}R
                    </span>
                  </div>
                  <RiskBar r={openR} rr={(active.open.target - active.open.entry) / (active.open.entry - active.open.stop)} />
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <Mini label="Stop" value={formatPrice(active.open.stop, decimals)} tone="down" />
                    <Mini label="Entry" value={formatPrice(active.open.entry, decimals)} />
                    <Mini label="Target" value={formatPrice(active.open.target, decimals)} tone="up" />
                  </div>
                  <Button variant="secondary" className="mt-4 w-full" icon={<X className="h-4 w-4" />} onClick={closeNow}>
                    Close at market
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="ticket"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.35, ease }}
                  className="mt-4 space-y-4"
                >
                  <div>
                    <div className="mb-1.5 text-[12px] text-white/45">Stop distance</div>
                    <Segmented
                      id="stop-atr"
                      size="sm"
                      value={stopAtr}
                      onChange={setStopAtr}
                      options={[1, 1.5, 2].map((v) => ({ value: v, label: `${v}× ATR` }))}
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 text-[12px] text-white/45">Target</div>
                    <Segmented id="rr" size="sm" value={rr} onChange={setRr} options={[1, 2, 3].map((v) => ({ value: v, label: `${v}R` }))} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.96 }}
                      disabled={!active || active.ended || !risk}
                      onClick={() => enter("long")}
                      className="flex flex-col items-center gap-1 rounded-2xl border border-up/30 bg-up/[0.08] py-3.5 text-up transition-colors hover:bg-up/[0.14] disabled:opacity-35"
                    >
                      <TrendingUp className="h-5 w-5" />
                      <span className="text-[14px] font-medium">Long</span>
                    </motion.button>
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.96 }}
                      disabled={!active || active.ended || !risk}
                      onClick={() => enter("short")}
                      className="flex flex-col items-center gap-1 rounded-2xl border border-down/30 bg-down/[0.08] py-3.5 text-down transition-colors hover:bg-down/[0.14] disabled:opacity-35"
                    >
                      <TrendingDown className="h-5 w-5" />
                      <span className="text-[14px] font-medium">Short</span>
                    </motion.button>
                  </div>
                  {risk > 0 && last && (
                    <div className="text-[11.5px] leading-relaxed text-white/40">
                      Risk per unit {formatPrice(risk, decimals ?? priceDecimals(last.close))} · stop goes {stopAtr}× the average bar range away, target {rr}×
                      that.
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </Card>

          <AnimatePresence>
            {active?.ended && !active.recorded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-4 text-[13px] text-white/70">
                  You&apos;ve reached the end of the data. Finish the session to log your results.
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">Session</div>
              {active && (
                <button onClick={() => begin()} className="flex items-center gap-1 text-[12px] text-white/45 hover:text-white">
                  <Shuffle className="h-3.5 w-3.5" /> New start
                </button>
              )}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <Mini label="Trades" value={String(closed.length)} />
              <Mini label="Win rate" value={closed.length ? `${Math.round((wins / closed.length) * 100)}%` : "—"} />
              <Mini label="Total" value={`${totalR >= 0 ? "+" : ""}${totalR.toFixed(1)}R`} tone={totalR > 0 ? "up" : totalR < 0 ? "down" : undefined} />
            </div>
            {equity.length > 2 && (
              <div className="mt-3 rounded-xl border border-white/[0.06] bg-black/20 p-2">
                <Sparkline values={equity} width={280} height={44} className="w-full" fluid />
              </div>
            )}
            <div className="mt-3 max-h-[180px] space-y-1 overflow-y-auto">
              {[...closed].reverse().map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-lg px-2 py-1.5 text-[12.5px] hover:bg-white/[0.03]">
                  <span className="flex items-center gap-2 text-white/60">
                    <span className="font-mono text-white/30">#{t.id}</span>
                    {t.side === "long" ? "Long" : "Short"}
                    <span className="text-white/30">{t.reason === "target" ? "target" : t.reason === "stop" ? "stopped" : "closed"}</span>
                  </span>
                  <span className={cn("font-mono", (t.r ?? 0) > 0 ? "text-up" : (t.r ?? 0) < 0 ? "text-down" : "text-white/60")}>
                    {(t.r ?? 0) > 0 ? "+" : ""}
                    {(t.r ?? 0).toFixed(2)}R
                  </span>
                </div>
              ))}
            </div>
            <Button className="mt-4 w-full" variant="outline" disabled={!active || active.recorded} onClick={finish}>
              Finish session
            </Button>
          </Card>
          <p className="px-1 text-[11px] leading-relaxed text-white/30">
            Practice only. Fills are simulated at your stop or target (or the open if price gaps past it). When a bar touches both, the stop is assumed to hit
            first.
          </p>
        </div>
      </div>

      <Portal>
        <AnimatePresence>
          {summary && <SummaryModal session={summary} symbol={symbol} onClose={() => setSummary(null)} onAgain={() => begin()} />}
        </AnimatePresence>
      </Portal>

      <SymbolPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(s) => {
          setSymbol(s);
          setPlaying(false);
          setPickerOpen(false);
        }}
        current={symbol}
      />
    </div>
  );
}

function Mini({ label, value, tone }: { label: string; value: string; tone?: "up" | "down" }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-2 py-2">
      <div className={cn("font-mono text-[13px]", tone === "up" ? "text-up" : tone === "down" ? "text-down" : "text-white")}>{value}</div>
      <div className="mt-0.5 text-[10.5px] text-white/35">{label}</div>
    </div>
  );
}

/** Where price sits between the stop (-1R) and the target (+rr R). */
function RiskBar({ r, rr }: { r: number; rr: number }) {
  const span = 1 + rr;
  const pos = Math.max(0, Math.min(1, (r + 1) / span));
  const zero = 1 / span;
  return (
    <div className="relative mt-4 h-2 rounded-full bg-gradient-to-r from-down/50 via-white/10 to-up/50">
      <div className="absolute top-1/2 h-3.5 w-px -translate-y-1/2 bg-white/50" style={{ left: `${zero * 100}%` }} />
      <motion.div
        className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-black bg-white shadow-[0_0_20px_rgba(255,255,255,0.6)]"
        animate={{ left: `${pos * 100}%` }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      />
      <div className="absolute -bottom-5 left-0 text-[10px] text-down/80">-1R</div>
      <div className="absolute -bottom-5 right-0 text-[10px] text-up/80">+{rr.toFixed(rr % 1 ? 1 : 0)}R</div>
    </div>
  );
}

function SummaryModal({ session, symbol, onClose, onAgain }: { session: Session; symbol: string; onClose: () => void; onAgain: () => void }) {
  const t = session.trades;
  const wins = t.filter((x) => (x.r ?? 0) > 0).length;
  const total = t.reduce((a, x) => a + (x.r ?? 0), 0);
  const best = t.reduce((a, x) => Math.max(a, x.r ?? 0), 0);
  return (
    <>
      <motion.div
        className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        role="dialog"
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        className="glass-strong fixed left-1/2 top-1/2 z-[85] w-[min(92vw,460px)] -translate-x-1/2 -translate-y-1/2 rounded-[28px] p-7 text-center"
      >
        <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/45">Session complete</div>
        {session.mystery && (
          <motion.div
            initial={{ opacity: 0, filter: "blur(10px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="mt-3 text-[15px] text-white/70"
          >
            The mystery market was <span className="font-medium text-white">{displaySymbol(symbol)}</span>
            <span className="text-white/40"> · {SYMBOL_NAME[symbol] ?? symbol}</span>
          </motion.div>
        )}
        <div className={cn("mt-5 font-mono text-[52px] leading-none tracking-[-0.04em]", total > 0 ? "text-up" : total < 0 ? "text-down" : "text-white")}>
          {total >= 0 ? "+" : ""}
          {total.toFixed(1)}R
        </div>
        <div className="mt-2 text-[13px] text-white/45">
          {t.length} trade{t.length === 1 ? "" : "s"} · {t.length ? Math.round((wins / t.length) * 100) : 0}% wins
          {wins > 0 && ` · best +${best.toFixed(1)}R`}
        </div>
        <p className="mx-auto mt-5 max-w-xs text-[13.5px] leading-relaxed text-white/55">
          {t.length === 0
            ? "No trades this time. Waiting for a clean setup is a skill too."
            : total > 0
              ? "Profitable session. Was it the plan, or luck? Note it in your journal."
              : "A losing session is data. Check whether you followed your rules."}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={onAgain} icon={<Shuffle className="h-4 w-4" />}>
            New replay
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Review chart
          </Button>
        </div>
      </motion.div>
    </>
  );
}
