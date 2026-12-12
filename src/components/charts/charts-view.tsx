"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ChevronDown, Eraser, GraduationCap, History, PenLine, RefreshCw, Sparkles, Star, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge, Segmented } from "@/components/ui/primitives";
import { useNow } from "@/lib/hooks";
import { hasLiveFeed, marketState, useCandles, useFeedStatus, useLiveTick, useLiveTicks, useQuotes } from "@/lib/market/client";
import { atr, ema, keyLevels, marketStructure, rsi, sessionPivots } from "@/lib/market/indicators";
import { SYMBOL_NAME, TF_SECONDS, TIMEFRAMES, displaySymbol, isIntraday, isTimeframe, type Candle, type Timeframe } from "@/lib/market/types";
import { useStore, type ChartPrefs } from "@/lib/store";
import { cn, formatPercent, formatPrice, priceDecimals } from "@/lib/utils";
import { Sparkline } from "./sparkline";
import { SymbolPicker } from "./symbol-picker";
import { TradingChart, type ChartLine } from "./trading-chart";

const EMPTY: number[] = [];

const TOGGLES: { key: keyof ChartPrefs; label: string; hint: string }[] = [
  { key: "ema14", label: "EMA 14", hint: "Fast moving average" },
  { key: "ema50", label: "EMA 50", hint: "Medium-term trend / dynamic S&R" },
  { key: "ema200", label: "EMA 200", hint: "Long-term trend" },
  { key: "volume", label: "Volume", hint: "Shares or contracts traded" },
  { key: "rsi", label: "RSI", hint: "Momentum, 0–100" },
  { key: "pivots", label: "Pivots", hint: "Classic floor pivots" },
  { key: "levels", label: "Key levels", hint: "Auto-detected support & resistance" },
];

function setUrl(symbol: string, tf: Timeframe) {
  window.history.replaceState(null, "", `/charts?symbol=${encodeURIComponent(symbol)}&tf=${tf}`);
}

export function ChartsView() {
  const params = useSearchParams();
  const symbol = (params.get("symbol") ?? "SPY").toUpperCase();
  const tfParam = params.get("tf");
  const tf: Timeframe = isTimeframe(tfParam) ? tfParam : "1h";
  const intraday = isIntraday(tf);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [drawMode, setDrawMode] = useState(false);
  const [hover, setHover] = useState<Candle | null>(null);

  const prefs = useStore((s) => s.chartPrefs);
  const setPrefs = useStore((s) => s.setChartPrefs);
  const watchlist = useStore((s) => s.watchlist);
  const toggleWatch = useStore((s) => s.toggleWatch);
  const userLevels = useStore((s) => s.chartLevels[symbol]) ?? EMPTY;
  const setChartLevels = useStore((s) => s.setChartLevels);
  const now = useNow(30_000);

  const { data, error, loading, reload } = useCandles(symbol, tf);
  const tick = useLiveTick(data?.meta.source === "synthetic" ? null : symbol);
  const feedStatus = useFeedStatus();
  const candles = data?.candles ?? EMPTY_CANDLES;
  const last = candles[candles.length - 1];
  const price = tick?.price ?? data?.meta.price ?? last?.close;
  const decimals = data?.meta.priceHint && data.meta.priceHint > 2 ? data.meta.priceHint : priceDecimals(price ?? 100);
  const isCrypto = data?.meta.type === "CRYPTOCURRENCY";
  const base = isCrypto ? (tick?.open24h ?? data?.meta.previousClose) : data?.meta.previousClose;
  const change = price != null && base ? price - base : null;
  const changePct = change != null && base ? (change / base) * 100 : null;

  const state = marketState(data, now);
  const live = hasLiveFeed(symbol) && feedStatus === "open" && data?.meta.source !== "synthetic";

  /* ───── analysis (the "coach") ───── */
  const analysis = useMemo(() => {
    if (candles.length < 30) return null;
    const closes = candles.map((c) => c.close);
    const at = (arr: (number | null)[]) => arr[arr.length - 1];
    const e14 = at(ema(closes, 14));
    const e50 = at(ema(closes, 50));
    const e200 = at(ema(closes, 200));
    const r = at(rsi(closes));
    const levels = keyLevels(candles, 8);
    const structure = marketStructure(candles);
    return { e14, e50, e200, r, levels, structure, atr: atr(candles) };
  }, [candles]);

  const pivots = useMemo(() => {
    if (!data || now == null || candles.length < 3) return null;
    return sessionPivots(candles, intraday, data.meta.exchangeTz, now);
  }, [data, candles, intraday, now]);

  /* ───── lines on the chart ───── */
  const lines = useMemo<ChartLine[]>(() => {
    const out: ChartLine[] = [];
    if (prefs.pivots && pivots) {
      const p = pivots.pivots;
      out.push({ id: "pv-p", price: p.p, title: "P", color: "rgba(255,255,255,0.7)", style: "dashed" });
      out.push({ id: "pv-r1", price: p.r1, title: "R1", color: "rgba(255,255,255,0.45)", style: "dotted" });
      out.push({ id: "pv-s1", price: p.s1, title: "S1", color: "rgba(255,255,255,0.45)", style: "dotted" });
      out.push({ id: "pv-r2", price: p.r2, title: "R2", color: "rgba(255,255,255,0.3)", style: "dotted" });
      out.push({ id: "pv-s2", price: p.s2, title: "S2", color: "rgba(255,255,255,0.3)", style: "dotted" });
    }
    if (prefs.levels && analysis) {
      for (const l of analysis.levels) {
        out.push({
          id: `kl-${l.price.toFixed(6)}`,
          price: l.price,
          title: `${l.kind === "support" ? "S" : "R"} ×${l.touches}`,
          color: l.kind === "support" ? "rgba(126,224,169,0.45)" : "rgba(241,147,147,0.45)",
          style: "solid",
          axisLabel: false,
        });
      }
    }
    userLevels.forEach((p, i) => out.push({ id: `ul-${i}-${p}`, price: p, title: "Mine", color: "#ffffff", style: "solid", width: 2 }));
    return out;
  }, [prefs.pivots, prefs.levels, pivots, analysis, userLevels]);

  const choose = (next: { symbol?: string; tf?: Timeframe }) => {
    setHover(null);
    setUrl(next.symbol ?? symbol, next.tf ?? tf);
  };

  const onChartClick = (p: number) => {
    if (!drawMode) return;
    const tol = (analysis?.atr ?? p * 0.004) * 0.35;
    const hit = userLevels.find((l) => Math.abs(l - p) <= tol);
    const rounded = Number(p.toFixed(decimals));
    setChartLevels(symbol, hit != null ? userLevels.filter((l) => l !== hit) : [...userLevels, rounded]);
  };

  const shown = hover ?? last;
  const starred = watchlist.includes(symbol);

  return (
    <div className="space-y-5">
      {/* ───── header ───── */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex items-end gap-4">
          <div>
            <button onClick={() => setPickerOpen(true)} className="group flex items-center gap-2 text-left">
              <motion.span
                key={symbol}
                initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="text-[34px] font-medium leading-none tracking-[-0.035em] md:text-[42px]"
              >
                {displaySymbol(symbol)}
              </motion.span>
              <span className="mt-1 grid h-7 w-7 place-items-center rounded-full border border-white/10 text-white/50 transition-colors group-hover:border-white/30 group-hover:text-white">
                <ChevronDown className="h-4 w-4" />
              </span>
            </button>
            <div className="mt-2 flex items-center gap-2 text-[13px] text-white/45">
              <span className="truncate">{data?.meta.name ?? SYMBOL_NAME[symbol] ?? symbol}</span>
              {data ? <StatusPill live={live} state={state} /> : <span className="skeleton h-5 w-20 rounded-full" />}
            </div>
          </div>
        </div>
        <div className="flex items-end gap-4">
          <div className="text-right">
            <div className="font-mono text-[30px] leading-none tracking-[-0.02em] tabular-nums md:text-[36px]">
              {price != null ? formatPrice(price, decimals) : "—"}
            </div>
            <div className={cn("mt-2 font-mono text-[13px] tabular-nums", change == null ? "text-white/40" : change >= 0 ? "text-up" : "text-down")}>
              {change != null && changePct != null
                ? `${change >= 0 ? "+" : ""}${formatPrice(change, decimals)} (${formatPercent(changePct)}) ${isCrypto ? "24h" : "today"}`
                : "—"}
            </div>
          </div>
          <button
            onClick={() => toggleWatch(symbol)}
            className={cn(
              "grid h-10 w-10 place-items-center rounded-full border transition-colors",
              starred ? "border-amber-300/50 bg-amber-400/15 text-amber-200 shadow-[0_0_18px_-6px_rgba(252,211,77,0.8)]" : "border-white/15 text-white/70 hover:border-white/40 hover:text-white",
            )}
            aria-label={starred ? "Remove from watchlist" : "Add to watchlist"}
          >
            <Star className="h-4 w-4" fill={starred ? "currentColor" : "none"} />
          </button>
        </div>
      </div>

      {/* ───── toolbar ───── */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="no-scrollbar -mx-1 overflow-x-auto px-1">
          <Segmented id="tf" size="sm" value={tf} onChange={(v) => choose({ tf: v })} options={TIMEFRAMES.map((t) => ({ value: t.value, label: t.label }))} />
        </div>
        <div className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1">
          {TOGGLES.map((t) => {
            const on = prefs[t.key];
            return (
              <motion.button
                key={t.key}
                whileTap={{ scale: 0.94 }}
                title={t.hint}
                onClick={() => setPrefs({ [t.key]: !on })}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors duration-300",
                  on ? "border-white/80 bg-white text-black" : "border-white/10 text-white/50 hover:border-white/25 hover:text-white",
                )}
              >
                {t.label}
              </motion.button>
            );
          })}
          <span className="mx-1 h-5 w-px shrink-0 bg-white/10" />
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={() => setDrawMode((d) => !d)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors",
              drawMode ? "border-white bg-white text-black" : "border-white/10 text-white/60 hover:text-white",
            )}
          >
            <PenLine className="h-3.5 w-3.5" /> {drawMode ? "Drawing: click chart" : "Draw level"}
          </motion.button>
          {userLevels.length > 0 && (
            <button
              onClick={() => setChartLevels(symbol, [])}
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-[12px] text-white/50 hover:text-white"
            >
              <Eraser className="h-3.5 w-3.5" /> Clear
            </button>
          )}
        </div>
      </div>

      {/* ───── main grid ───── */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card spotlight={false} className="relative h-[460px] p-0 md:h-[600px]">
          {/* legend */}
          <div className="pointer-events-none absolute left-4 top-3 z-10 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-white/45">
            {shown && (
              <>
                <span>
                  O <span className="text-white/80">{formatPrice(shown.open, decimals)}</span>
                </span>
                <span>
                  H <span className="text-white/80">{formatPrice(shown.high, decimals)}</span>
                </span>
                <span>
                  L <span className="text-white/80">{formatPrice(shown.low, decimals)}</span>
                </span>
                <span>
                  C <span className={shown.close >= shown.open ? "text-up" : "text-down"}>{formatPrice(shown.close, decimals)}</span>
                </span>
              </>
            )}
            {prefs.ema14 && <LegendDot label="EMA 14" className="bg-white/90" />}
            {prefs.ema50 && <LegendDot label="EMA 50" className="bg-white/50" />}
            {prefs.ema200 && <LegendDot label="EMA 200" className="bg-white/30" dashed />}
          </div>
          {drawMode && (
            <div className="pointer-events-none absolute bottom-10 left-1/2 z-10 -translate-x-1/2 rounded-full border border-white/15 bg-black/70 px-3 py-1.5 text-[11.5px] text-white/70 backdrop-blur">
              Click to place a level · click a level again to remove it
            </div>
          )}
          {data && candles.length > 0 && (
            <TradingChart
              candles={candles}
              dataKey={`${symbol}|${tf}`}
              intraday={intraday}
              tfSeconds={TF_SECONDS[tf]}
              indicators={prefs}
              lines={lines}
              tick={tick}
              onClick={onChartClick}
              onHover={setHover}
              cursor={drawMode ? "pointer" : "crosshair"}
              className="rounded-[22px]"
            />
          )}
          <AnimatePresence>
            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-20 grid place-items-center rounded-[22px] bg-black/40 backdrop-blur-[2px]"
              >
                <ChartLoader />
              </motion.div>
            )}
          </AnimatePresence>
          {error && !loading && (
            <div className="absolute inset-0 z-20 grid place-items-center">
              <div className="max-w-xs text-center">
                <div className="text-[15px] text-white">{error}</div>
                <div className="mt-1 text-[13px] text-white/45">Check the ticker or try another market.</div>
                <div className="mt-4 flex justify-center gap-2">
                  <button
                    onClick={reload}
                    className="flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-[13px] text-white/80 hover:border-white/35"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Retry
                  </button>
                  <button onClick={() => setPickerOpen(true)} className="rounded-full bg-white px-3.5 py-1.5 text-[13px] text-black">
                    Choose market
                  </button>
                </div>
              </div>
            </div>
          )}
        </Card>

        <div className="space-y-5">
          <Watchlist current={symbol} onPick={(s) => choose({ symbol: s })} onAdd={() => setPickerOpen(true)} />
          <Coach analysis={analysis} pivots={pivots} price={price} decimals={decimals} symbol={symbol} tf={tf} />
        </div>
      </div>

      {userLevels.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-[12px] text-white/45">
          Your levels:
          {[...userLevels]
            .sort((a, b) => b - a)
            .map((l) => (
              <button
                key={l}
                onClick={() =>
                  setChartLevels(
                    symbol,
                    userLevels.filter((x) => x !== l),
                  )
                }
                className="group flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 font-mono text-white/80 hover:border-white/40"
              >
                {formatPrice(l, decimals)} <X className="h-3 w-3 text-white/30 group-hover:text-white" />
              </button>
            ))}
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-3">
        {[
          { id: "candlesticks-101", title: "Reading candles", text: "Every bar shows open, high, low and close for one period." },
          { id: "higher-timeframes", title: "Top-down analysis", text: "Start on 1D or 4H to find the levels, then zoom in to time entries." },
          { id: "plotting-sr", title: "Plotting your own levels", text: "Use Draw level to mark where price turned more than once." },
        ].map((t) => (
          <Link
            key={t.id}
            href={`/learn/${t.id}`}
            className="group flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.015] p-4 transition-colors hover:border-white/15 hover:bg-white/[0.03]"
          >
            <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-white/40" />
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[13.5px] text-white">
                {t.title}
                <ArrowUpRight className="h-3.5 w-3.5 text-white/30 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
              </div>
              <div className="mt-0.5 text-[12.5px] leading-relaxed text-white/45">{t.text}</div>
            </div>
          </Link>
        ))}
      </div>

      <SymbolPicker open={pickerOpen} onClose={() => setPickerOpen(false)} onPick={(s) => choose({ symbol: s })} current={symbol} />
    </div>
  );
}

const EMPTY_CANDLES: Candle[] = [];

function LegendDot({ label, className, dashed }: { label: string; className: string; dashed?: boolean }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("h-[2px] w-3 rounded-full", className, dashed && "opacity-70")} />
      {label}
    </span>
  );
}

function StatusPill({ live, state }: { live: boolean; state: ReturnType<typeof marketState> }) {
  const label = live
    ? "Live"
    : state === "open"
      ? "Market open"
      : state === "24/7"
        ? "Trades 24/7"
        : state === "simulated"
          ? "Simulated data"
          : "Market closed";
  const active = live || state === "open" || state === "24/7";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px]",
        state === "simulated" ? "border-warn/30 text-warn" : active ? "border-white/20 text-white/80" : "border-white/10 text-white/40",
      )}
      title={state === "simulated" ? "The data provider could not be reached, so this is generated practice data." : undefined}
    >
      <span className="relative flex h-1.5 w-1.5">
        {live && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-60" />}
        <span className={cn("relative inline-flex h-1.5 w-1.5 rounded-full", active ? "bg-white" : "bg-white/30")} />
      </span>
      {label}
    </span>
  );
}

function ChartLoader() {
  return (
    <div className="flex items-end gap-1.5">
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.span
          key={i}
          className="w-2 rounded-sm bg-white/80"
          animate={{ height: [10, 28, 14, 22, 10] }}
          transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.12, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

/* ───────────────────────── watchlist ───────────────────────── */

function Watchlist({ current, onPick, onAdd }: { current: string; onPick: (s: string) => void; onAdd: () => void }) {
  const watchlist = useStore((s) => s.watchlist);
  const { quotes, loading } = useQuotes(watchlist);
  const ticks = useLiveTicks(watchlist);
  return (
    <Card className="p-4">
      <div className="mb-2 flex items-center justify-between px-1">
        <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">Watchlist</div>
        <button onClick={onAdd} className="text-[12px] text-white/45 hover:text-white">
          + Add
        </button>
      </div>
      <div className="space-y-0.5">
        {loading &&
          watchlist.map((s) => (
            <div key={s} className="flex items-center justify-between px-2 py-2.5">
              <div className="skeleton h-4 w-16 rounded" />
              <div className="skeleton h-4 w-20 rounded" />
            </div>
          ))}
        {!loading && watchlist.length === 0 && <div className="px-2 py-6 text-center text-[13px] text-white/40">Star a market to add it.</div>}
        {quotes.map((q) => {
          // Never mix a live tick with a simulated quote.
          const t = q.source === "synthetic" ? undefined : ticks[q.symbol];
          const price = t?.price ?? q.price;
          const base = (t?.open24h || undefined) ?? q.previousClose ?? q.price - q.change;
          const pct = base ? ((price - base) / base) * 100 : q.changePct;
          return (
            <button
              key={q.symbol}
              onClick={() => onPick(q.symbol)}
              className={cn(
                "relative flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors",
                current === q.symbol ? "bg-white/[0.07]" : "hover:bg-white/[0.04]",
              )}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[13.5px] text-white">
                  {displaySymbol(q.symbol)}
                  {q.source === "synthetic" && <Badge tone="warn">sim</Badge>}
                </div>
                <div className="truncate text-[11px] text-white/35">{SYMBOL_NAME[q.symbol] ?? q.name}</div>
              </div>
              <Sparkline values={q.spark} width={64} height={24} up={pct >= 0} />
              <div className="w-[84px] text-right">
                <div className="font-mono text-[12.5px] tabular-nums text-white/90">{formatPrice(price, q.priceHint > 2 ? q.priceHint : undefined)}</div>
                <div className={cn("font-mono text-[11px] tabular-nums", pct >= 0 ? "text-up" : "text-down")}>{formatPercent(pct)}</div>
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

/* ───────────────────────── coach ───────────────────────── */

type Analysis = {
  e14: number | null;
  e50: number | null;
  e200: number | null;
  r: number | null;
  levels: ReturnType<typeof keyLevels>;
  structure: ReturnType<typeof marketStructure>;
  atr: number;
} | null;

function Coach({
  analysis,
  pivots,
  price,
  decimals,
  symbol,
  tf,
}: {
  analysis: Analysis;
  pivots: ReturnType<typeof sessionPivots>;
  price: number | undefined;
  decimals: number;
  symbol: string;
  tf: Timeframe;
}) {
  if (!analysis || price == null) {
    return (
      <Card className="space-y-3 p-5">
        <div className="skeleton h-4 w-24 rounded" />
        <div className="skeleton h-14 w-full rounded-xl" />
        <div className="skeleton h-14 w-full rounded-xl" />
      </Card>
    );
  }
  const { e50, e200, e14, r, levels, structure } = analysis;
  const slow = e200 ?? e50;
  const fast = e200 != null ? e50 : e14;
  const fastName = e200 != null ? "50" : "14";
  const slowName = e200 != null ? "200" : "50";

  let trend: { tone: "up" | "down" | "muted"; title: string; text: string };
  if (fast != null && slow != null && price > fast && fast > slow)
    trend = { tone: "up", title: "Trend leans up", text: `Price is above the ${fastName} EMA and the ${fastName} is above the ${slowName}.` };
  else if (fast != null && slow != null && price < fast && fast < slow)
    trend = { tone: "down", title: "Trend leans down", text: `Price is below the ${fastName} EMA and the ${fastName} is below the ${slowName}.` };
  else trend = { tone: "muted", title: "No clean trend", text: "The moving averages are tangled. The lessons call this chop: wait for clarity." };

  const support = levels.filter((l) => l.price < price).sort((a, b) => b.price - a.price)[0];
  const resistance = levels.filter((l) => l.price > price).sort((a, b) => a.price - b.price)[0];
  const near = [support, resistance].find((l) => l && Math.abs(l.price - price) <= analysis.atr * 0.5);

  const momentum =
    r == null
      ? null
      : r >= 70
        ? { title: `RSI ${r.toFixed(0)}: stretched up`, text: "Momentum is strong, but chasing here means a wide stop. Watch for divergence." }
        : r <= 30
          ? { title: `RSI ${r.toFixed(0)}: stretched down`, text: "Sellers have pushed hard. Stretched readings can stay stretched in strong trends." }
          : r >= 50
            ? { title: `RSI ${r.toFixed(0)}: buyers have the edge`, text: "Momentum is positive without being overextended." }
            : { title: `RSI ${r.toFixed(0)}: sellers have the edge`, text: "Momentum is negative without being overextended." };

  const pv = pivots?.pivots;
  const factors = [
    trend.tone === "up" ? 1 : trend.tone === "down" ? -1 : 0,
    structure.structure === "uptrend" ? 1 : structure.structure === "downtrend" ? -1 : 0,
    r == null ? 0 : r > 52 ? 1 : r < 48 ? -1 : 0,
    pv ? (price > pv.p ? 1 : -1) : 0,
  ];
  const bulls = factors.filter((f) => f > 0).length;
  const bears = factors.filter((f) => f < 0).length;

  const pct = (p: number) => `${(((p - price) / price) * 100).toFixed(2)}%`;

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">
          <Sparkles className="h-3.5 w-3.5" /> Chart coach
        </div>
        <span className="text-[10.5px] text-white/30">{TIMEFRAMES.find((t) => t.value === tf)?.label} read</span>
      </div>

      <div className="mt-4 space-y-2.5">
        <CoachRow tone={trend.tone} title={trend.title} text={trend.text} href="/learn/dynamic-sr" />
        <CoachRow
          tone={structure.structure === "uptrend" ? "up" : structure.structure === "downtrend" ? "down" : "muted"}
          title={`Structure: ${structure.structure === "range" ? "range / mixed" : structure.structure}`}
          text={structure.detail}
          href="/learn/market-structure"
        />
        {momentum && <CoachRow tone="muted" title={momentum.title} text={momentum.text} href="/learn/divergence" />}
        <CoachRow
          tone={near ? "accent" : "muted"}
          title={near ? `At ${near.kind}: watch for a reaction` : "Between levels"}
          text={[
            resistance
              ? `Resistance ${formatPrice(resistance.price, decimals)} (${resistance.touches} touches, +${pct(resistance.price).replace("-", "")})`
              : "No clear resistance above",
            support ? `Support ${formatPrice(support.price, decimals)} (${support.touches} touches, ${pct(support.price)})` : "No clear support below",
          ].join(" · ")}
          href="/learn/sr-foundation"
        />
        {pv && (
          <CoachRow
            tone="muted"
            title={price > pv.p ? "Above the pivot" : "Below the pivot"}
            text={`P ${formatPrice(pv.p, decimals)} · R1 ${formatPrice(pv.r1, decimals)} · S1 ${formatPrice(pv.s1, decimals)} (from ${pivots?.basis})`}
            href="/learn/pivot-points"
          />
        )}
      </div>

      <div className="mt-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
        <div className="flex items-center justify-between text-[12px] text-white/55">
          <span>Factors agreeing</span>
          <span className="font-mono text-white/80">
            {bulls} bull · {bears} bear
          </span>
        </div>
        <div className="mt-2.5 flex gap-1">
          {factors.map((f, i) => (
            <motion.span
              key={i}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.1 + i * 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className={cn("h-1.5 flex-1 origin-left rounded-full", f > 0 ? "bg-up/80" : f < 0 ? "bg-down/80" : "bg-white/15")}
            />
          ))}
        </div>
        <p className="mt-2.5 text-[11px] leading-relaxed text-white/35">
          Trend, structure, momentum and pivot. A learning aid that shows how the lesson framework reads this chart, not a trade signal or financial advice.
        </p>
      </div>

      <Link
        href={`/practice/replay?symbol=${encodeURIComponent(symbol)}&tf=${tf}`}
        className="mt-4 flex items-center justify-between rounded-2xl border border-white/[0.07] px-3.5 py-3 text-[13px] text-white/75 transition-colors hover:border-white/20 hover:text-white"
      >
        <span className="flex items-center gap-2">
          <History className="h-4 w-4" /> Practice this market in Replay
        </span>
        <ArrowUpRight className="h-4 w-4" />
      </Link>
    </Card>
  );
}

function CoachRow({ tone, title, text, href }: { tone: "up" | "down" | "muted" | "accent"; title: string; text: string; href: string }) {
  return (
    <Link href={href} className="group block rounded-xl border border-transparent px-1 py-1 transition-colors hover:border-white/[0.06] hover:bg-white/[0.02]">
      <div className="flex items-center gap-2 text-[13.5px] text-white">
        <span
          className={cn(
            "h-1.5 w-1.5 shrink-0 rounded-full",
            tone === "up" ? "bg-up" : tone === "down" ? "bg-down" : tone === "accent" ? "bg-white" : "bg-white/30",
          )}
        />
        {title}
        <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-white/0 transition-colors group-hover:text-white/40" />
      </div>
      <div className="mt-0.5 pl-3.5 text-[12px] leading-relaxed text-white/45">{text}</div>
    </Link>
  );
}
