"use client";

import { AnimatePresence, motion } from "motion/react";
import { CandlestickChart as Candlestick, Crosshair, Layers, LineChart, ScanSearch, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { ChartSvg } from "@/components/lesson/figure";
import { LevelChart } from "@/components/practice/level-chart";
import type { ChartDef } from "@/lib/curriculum/figures";
import { ema } from "@/lib/market/indicators";
import { randomWalk, pathBars, type Bar } from "@/lib/market/synthetic";
import { levelScore, makeLevelRound } from "@/lib/practice/generators";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Chips, Slider, Stat, WidgetFrame } from "./ui";

const ease = [0.16, 1, 0.3, 1] as const;

/* ───────────────────────── candle builder ───────────────────────── */

type OHLC = { o: number; h: number; l: number; c: number };

const PRESETS: { id: string; label: string; v: OHLC }[] = [
  { id: "bull", label: "Bullish", v: { o: 40, h: 82, l: 32, c: 74 } },
  { id: "bear", label: "Bearish", v: { o: 72, h: 80, l: 26, c: 34 } },
  { id: "hammer", label: "Hammer", v: { o: 70, h: 78, l: 18, c: 76 } },
  { id: "star", label: "Shooting star", v: { o: 32, h: 84, l: 26, c: 28 } },
  { id: "doji", label: "Doji", v: { o: 52, h: 78, l: 26, c: 53 } },
  { id: "maru", label: "Marubozu", v: { o: 24, h: 81, l: 22, c: 80 } },
];

function readCandle({ o, h, l, c }: OHLC) {
  const range = h - l || 1;
  const body = Math.abs(c - o);
  const upper = h - Math.max(o, c);
  const lower = Math.min(o, c) - l;
  const bull = c >= o;
  if (body <= range * 0.1) return { name: "Doji", text: "Open and close are almost equal. Neither side won: indecision." };
  if (lower >= body * 2 && upper <= body * 0.7)
    return { name: "Hammer / pin bar", text: "A long lower wick: sellers pushed down hard, buyers rejected it. Bullish at support." };
  if (upper >= body * 2 && lower <= body * 0.7)
    return { name: "Shooting star", text: "A long upper wick: buyers pushed up, sellers rejected it. Bearish at resistance." };
  if (body >= range * 0.85)
    return {
      name: bull ? "Bullish marubozu" : "Bearish marubozu",
      text: `Almost no wicks: ${bull ? "buyers" : "sellers"} controlled the whole period. Strong momentum.`,
    };
  return bull
    ? { name: "Bullish candle", text: "Closed above the open: buyers won this period." }
    : { name: "Bearish candle", text: "Closed below the open: sellers won this period." };
}

export function CandleBuilder() {
  const [v, setV] = useState<OHLC>(PRESETS[0].v);
  const set = (k: keyof OHLC, value: number) =>
    setV((cur) => {
      const n = { ...cur, [k]: value };
      if (k === "o" || k === "c") {
        n.h = Math.max(n.h, n.o, n.c);
        n.l = Math.min(n.l, n.o, n.c);
      }
      if (k === "h") n.h = Math.max(value, n.o, n.c);
      if (k === "l") n.l = Math.min(value, n.o, n.c);
      return n;
    });
  const mono = useStore((s) => s.settings.candleStyle === "mono");
  const bull = v.c >= v.o;
  const read = readCandle(v);
  const H = 260;
  const y = (p: number) => H - 12 - (p / 100) * (H - 24);
  const color = mono ? (bull ? "#f4f4f4" : "rgba(255,255,255,0.65)") : bull ? "var(--up)" : "var(--down)";
  const fill = mono ? (bull ? "#f4f4f4" : "rgba(255,255,255,0.06)") : color;
  const bodyTop = y(Math.max(v.o, v.c));
  const bodyBottom = y(Math.min(v.o, v.c));
  const spring = { type: "spring" as const, stiffness: 320, damping: 30 };

  const label = (text: string, price: number, side: "left" | "right") => (
    <motion.g animate={{ y: y(price) }} transition={spring}>
      <line x1={side === "left" ? 76 : 164} x2={side === "left" ? 104 : 136} y1={0} y2={0} stroke="rgba(255,255,255,0.25)" strokeDasharray="2 3" />
      <text x={side === "left" ? 70 : 170} y={4} textAnchor={side === "left" ? "end" : "start"} className="fig-label">
        {text} {price}
      </text>
    </motion.g>
  );

  return (
    <WidgetFrame title="Build a candle" subtitle="Move open, high, low and close to see what the candle says" icon={<Candlestick className="h-4 w-4" />}>
      <div className="grid gap-6 md:grid-cols-[240px_1fr]">
        <svg viewBox={`0 0 240 ${H}`} className="mx-auto h-[260px] w-[240px] overflow-visible">
          <motion.line x1={120} x2={120} animate={{ y1: y(v.h), y2: y(v.l) }} transition={spring} stroke={color} strokeWidth={2} />
          <motion.rect
            x={104}
            width={32}
            rx={3}
            animate={{ y: bodyTop, height: Math.max(2, bodyBottom - bodyTop) }}
            transition={spring}
            fill={fill}
            stroke={color}
            strokeWidth={1.5}
          />
          {label("High", v.h, "right")}
          {label("Low", v.l, "right")}
          {label(bull ? "Close" : "Open", Math.max(v.o, v.c), "left")}
          {label(bull ? "Open" : "Close", Math.min(v.o, v.c), "left")}
        </svg>
        <div className="space-y-4">
          <Chips
            options={PRESETS.map((p) => ({ value: p.id, label: p.label }))}
            value={PRESETS.find((p) => JSON.stringify(p.v) === JSON.stringify(v))?.id ?? ""}
            onChange={(id) => setV(PRESETS.find((p) => p.id === id)!.v)}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Slider label="Open" value={v.o} min={0} max={100} onChange={(x) => set("o", x)} />
            <Slider label="Close" value={v.c} min={0} max={100} onChange={(x) => set("c", x)} />
            <Slider label="High" value={v.h} min={0} max={100} onChange={(x) => set("h", x)} />
            <Slider label="Low" value={v.l} min={0} max={100} onChange={(x) => set("l", x)} />
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={read.name}
              initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.35, ease }}
              className="rounded-2xl border border-white/[0.08] bg-black/30 p-4"
            >
              <div className="text-[15px] font-medium text-white">{read.name}</div>
              <div className="mt-1 text-[13.5px] leading-relaxed text-white/55">{read.text}</div>
              <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[11.5px] text-white/45">
                <span>Body {Math.abs(v.c - v.o)}</span>
                <span>Upper wick {v.h - Math.max(v.o, v.c)}</span>
                <span>Lower wick {Math.min(v.o, v.c) - v.l}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </WidgetFrame>
  );
}

/* ───────────────────────── timeframe zoom ───────────────────────── */

function aggregate(bars: Bar[], n: number): Bar[] {
  const out: Bar[] = [];
  for (let i = 0; i < bars.length; i += n) {
    const g = bars.slice(i, i + n);
    out.push({
      i: out.length,
      open: g[0].open,
      close: g[g.length - 1].close,
      high: Math.max(...g.map((b) => b.high)),
      low: Math.min(...g.map((b) => b.low)),
      volume: g.reduce((s, b) => s + b.volume, 0),
    });
  }
  return out;
}

const TF_VIEWS = [
  { id: "1D", group: 24, take: 40, note: "40 daily candles: the big picture. Trends and major levels are obvious here." },
  { id: "4H", group: 4, take: 48, note: "The last 8 days in 4-hour candles: each daily candle split into 6." },
  { id: "1H", group: 1, take: 48, note: "The last 2 days in 1-hour candles: great for timing, easy to get lost in." },
] as const;

export function TimeframeZoom() {
  const [tf, setTf] = useState<(typeof TF_VIEWS)[number]["id"]>("1D");
  const hourly = useMemo(() => randomWalk(960, 42, 100, 0.32, 0.012), []);
  const view = TF_VIEWS.find((t) => t.id === tf)!;
  const chart = useMemo<ChartDef>(() => {
    const all = aggregate(hourly, view.group);
    const bars = all.slice(-view.take).map((b, i) => ({ ...b, i }));
    const ann: ChartDef["annotations"] = [];
    if (tf === "1D") ann.push({ type: "box", i0: bars.length - 8, i1: bars.length - 1, label: "4H view" });
    if (tf === "4H") ann.push({ type: "box", i0: bars.length - 12, i1: bars.length - 1, label: "1H view" });
    return { bars, annotations: ann };
  }, [hourly, view, tf]);
  return (
    <WidgetFrame title="Zoom through timeframes" subtitle="Same market, same moment, three different stories" icon={<Layers className="h-4 w-4" />}>
      <Chips options={TF_VIEWS.map((t) => ({ value: t.id, label: t.id }))} value={tf} onChange={setTf} />
      <div className="mt-4 rounded-2xl border border-white/[0.06] bg-black/20 p-2">
        <ChartSvg key={tf} chart={chart} />
      </div>
      <AnimatePresence mode="wait">
        <motion.p
          key={tf}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mt-3 text-[13.5px] leading-relaxed text-white/55"
        >
          {view.note}
        </motion.p>
      </AnimatePresence>
    </WidgetFrame>
  );
}

/* ───────────────────────── EMA explorer ───────────────────────── */

export function EmaExplorer() {
  const [period, setPeriod] = useState(21);
  const bars = useMemo(
    () =>
      pathBars({
        seed: 91,
        points: [
          [0, 100],
          [18, 108],
          [26, 104],
          [44, 116],
          [52, 111],
          [70, 122],
          [80, 117],
          [96, 112],
          [110, 103],
          [120, 106],
          [139, 96],
        ],
        noise: 0.014,
        wick: 0.012,
      }),
    [],
  );
  const { chart, above, crosses } = useMemo(() => {
    const values = ema(
      bars.map((b) => b.close),
      period,
    );
    const pts: [number, number][] = [];
    values.forEach((v, i) => v != null && pts.push([i, v]));
    let above = 0;
    let crosses = 0;
    let prev: boolean | null = null;
    values.forEach((v, i) => {
      if (v == null) return;
      const isAbove = bars[i].close >= v;
      if (isAbove) above++;
      if (prev != null && prev !== isAbove) crosses++;
      prev = isAbove;
    });
    const counted = values.filter((v) => v != null).length;
    const def: ChartDef = { bars, annotations: [{ type: "curve", points: pts, label: `EMA ${period}`, tone: "accent" }] };
    return { chart: def, above: Math.round((above / counted) * 100), crosses };
  }, [bars, period]);
  return (
    <WidgetFrame title="EMA explorer" subtitle="Faster averages hug price, slower ones show the bigger trend" icon={<LineChart className="h-4 w-4" />}>
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <Slider label="EMA period" value={period} min={5} max={100} onChange={setPeriod} />
        <Chips options={[9, 21, 50].map((p) => ({ value: String(p), label: `EMA ${p}` }))} value={String(period)} onChange={(p) => setPeriod(Number(p))} />
      </div>
      <div className="mt-4 rounded-2xl border border-white/[0.06] bg-black/20 p-2">
        <ChartSvg chart={chart} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <Stat label="Closes above the EMA" value={`${above}%`} />
        <Stat
          label="Times price crossed it"
          value={crosses}
          hint={crosses > 12 ? "lots of noise" : crosses < 5 ? "smooth, but slow to react" : "a useful balance"}
        />
      </div>
    </WidgetFrame>
  );
}

/* ───────────────────────── S/R spotter ───────────────────────── */

export function SrSpotter() {
  const [seed, setSeed] = useState(3);
  const round = useMemo(() => makeLevelRound(seed), [seed]);
  const [guess, setGuess] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const score = revealed && guess != null ? levelScore(guess, round) : null;
  const next = () => {
    setSeed((s) => s + 1);
    setGuess(null);
    setRevealed(false);
  };
  return (
    <WidgetFrame title="Spot the level" subtitle="Tap where price keeps turning. Drag to fine-tune." icon={<Crosshair className="h-4 w-4" />}>
      <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-2">
        <LevelChart key={seed} round={round} guess={guess} onGuess={setGuess} revealed={revealed} />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <AnimatePresence mode="wait">
          {score != null ? (
            <motion.div key="score" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
              <span className="font-mono text-[28px] tracking-[-0.03em] text-white">{score}</span>
              <span className="text-[13px] leading-tight text-white/55">
                {score >= 85
                  ? "Sniper. Right on the level."
                  : score >= 60
                    ? "Close. Look for where wicks cluster."
                    : "Look again: which price turned price around 3+ times?"}
              </span>
            </motion.div>
          ) : (
            <motion.div key="hint" className="text-[13px] text-white/45">
              {guess == null ? "Tap the chart to place your line." : "Happy with it? Check your answer."}
            </motion.div>
          )}
        </AnimatePresence>
        <div className="flex gap-2">
          {revealed ? (
            <button onClick={next} className="rounded-full bg-white px-4 py-2 text-[13px] font-medium text-black">
              New chart
            </button>
          ) : (
            <button
              onClick={() => setRevealed(true)}
              disabled={guess == null}
              className="rounded-full bg-white px-4 py-2 text-[13px] font-medium text-black disabled:opacity-30"
            >
              Check
            </button>
          )}
        </div>
      </div>
    </WidgetFrame>
  );
}

/* ───────────────────────── confluence meter ───────────────────────── */

export const CONFLUENCE_FACTORS = [
  { id: "htf", label: "Higher-timeframe level", hint: "A weekly or daily S/R zone" },
  { id: "trend", label: "Trend is on your side", hint: "Structure agrees with your direction" },
  { id: "ema", label: "Dynamic S/R lines up", hint: "The 50 or 200 EMA is at the level" },
  { id: "candle", label: "Price-action trigger", hint: "Rejection wick, engulfing or momentum" },
  { id: "rr", label: "1 : 2 reward or better", hint: "Room to the next level" },
  { id: "pivot", label: "Pivot or round number", hint: "Another reason for orders to sit there" },
  { id: "tf", label: "Timeframes agree", hint: "Lower timeframe confirms the higher one" },
] as const;

export function ConfluenceMeter() {
  const [on, setOn] = useState<Record<string, boolean>>({ htf: true, candle: true });
  const count = CONFLUENCE_FACTORS.filter((f) => on[f.id]).length;
  const rating =
    count <= 1
      ? { label: "No trade", text: "One reason isn't a setup. Keep watching." }
      : count <= 3
        ? { label: "Weak", text: "Some reasons line up. Wait for more, or size down." }
        : count <= 5
          ? { label: "Solid", text: "A real setup. Plan the entry, stop and target." }
          : { label: "A+ setup", text: "Everything lines up. These are the trades to wait for." };
  const angle = (count / CONFLUENCE_FACTORS.length) * 180;
  return (
    <WidgetFrame title="Confluence meter" subtitle="Stack reasons. More confluence, higher probability." icon={<ScanSearch className="h-4 w-4" />}>
      <div className="grid gap-6 md:grid-cols-[1fr_240px]">
        <div className="grid gap-2">
          {CONFLUENCE_FACTORS.map((f) => {
            const active = !!on[f.id];
            return (
              <motion.button
                key={f.id}
                whileTap={{ scale: 0.985 }}
                onClick={() => setOn((o) => ({ ...o, [f.id]: !o[f.id] }))}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-colors duration-300",
                  active ? "border-white/60 bg-white/[0.08]" : "border-white/[0.07] hover:border-white/20",
                )}
              >
                <span
                  className={cn(
                    "grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors",
                    active ? "border-white bg-white" : "border-white/25",
                  )}
                >
                  <motion.svg viewBox="0 0 12 12" className="h-3 w-3" initial={false} animate={{ opacity: active ? 1 : 0 }}>
                    <path d="M2.5 6.2 5 8.5 9.5 3.5" fill="none" stroke="black" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                  </motion.svg>
                </span>
                <span className="min-w-0">
                  <span className={cn("block text-[14px]", active ? "text-white" : "text-white/70")}>{f.label}</span>
                  <span className="block text-[12px] text-white/40">{f.hint}</span>
                </span>
              </motion.button>
            );
          })}
        </div>
        <div className="flex flex-col items-center justify-center">
          <svg viewBox="0 0 200 116" className="w-full max-w-[220px]">
            <path d="M 16 104 A 84 84 0 0 1 184 104" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={12} strokeLinecap="round" />
            <motion.path
              d="M 16 104 A 84 84 0 0 1 184 104"
              fill="none"
              stroke="white"
              strokeWidth={12}
              strokeLinecap="round"
              initial={false}
              animate={{ pathLength: Math.max(0.001, count / CONFLUENCE_FACTORS.length) }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            />
            <motion.line
              x1={100}
              y1={104}
              x2={100}
              y2={36}
              stroke="white"
              strokeWidth={2}
              strokeLinecap="round"
              style={{ originX: "100px", originY: "104px" }}
              animate={{ rotate: angle - 90 }}
              transition={{ type: "spring", stiffness: 140, damping: 16 }}
            />
            <circle cx={100} cy={104} r={5} fill="white" />
          </svg>
          <AnimatePresence mode="wait">
            <motion.div
              key={rating.label}
              initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -4 }}
              className="mt-2 text-center"
            >
              <div className="flex items-center justify-center gap-1.5 text-[20px] font-medium tracking-[-0.02em] text-white">
                {count >= 6 && <Sparkles className="h-4 w-4" />}
                {rating.label}
              </div>
              <div className="mt-1 font-mono text-[12px] text-white/40">
                {count} / {CONFLUENCE_FACTORS.length} factors
              </div>
              <div className="mt-2 text-[13px] leading-relaxed text-white/55">{rating.text}</div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </WidgetFrame>
  );
}
