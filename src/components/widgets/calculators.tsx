"use client";

import { AnimatePresence, motion } from "motion/react";
import { Calculator, Dices, Gauge, Layers3, Ruler, Scale, TrendingDown } from "lucide-react";
import { useMemo, useState } from "react";
import { classicPivots } from "@/lib/market/indicators";
import { cn, formatMoney, seeded } from "@/lib/utils";
import { Chips, NumberField, Slider, Stat, WidgetFrame } from "./ui";

const ease = [0.16, 1, 0.3, 1] as const;
const num = (v: number, d = 2) => (Number.isFinite(v) ? v.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: 0 }) : "—");

/* ───────────────────────── pip calculator ───────────────────────── */

const PAIRS = [
  { pair: "EUR/USD", pip: 0.0001, quoteUsd: true },
  { pair: "GBP/USD", pip: 0.0001, quoteUsd: true },
  { pair: "AUD/USD", pip: 0.0001, quoteUsd: true },
  { pair: "USD/JPY", pip: 0.01, quoteUsd: false, rate: "USD/JPY", def: 150 },
  { pair: "GBP/JPY", pip: 0.01, quoteUsd: false, rate: "USD/JPY", def: 150 },
  { pair: "USD/CAD", pip: 0.0001, quoteUsd: false, rate: "USD/CAD", def: 1.36 },
] as const;

const LOTS = [
  { value: "100000", label: "Standard (100k)" },
  { value: "10000", label: "Mini (10k)" },
  { value: "1000", label: "Micro (1k)" },
] as const;

export function PipCalculator() {
  const [pair, setPair] = useState<(typeof PAIRS)[number]["pair"]>("EUR/USD");
  const [lot, setLot] = useState<(typeof LOTS)[number]["value"]>("100000");
  const [lots, setLots] = useState(1);
  const [pips, setPips] = useState(20);
  const spec = PAIRS.find((p) => p.pair === pair)!;
  const [rate, setRate] = useState<number>(150);
  const units = Number(lot) * lots;
  const usdRate = spec.quoteUsd ? 1 : rate || ("def" in spec ? spec.def : 1);
  const pipValue = (spec.pip * units) / usdRate;
  return (
    <WidgetFrame title="Pip value calculator" subtitle="What one pip is worth for your position size" icon={<Calculator className="h-4 w-4" />}>
      <div className="space-y-4">
        <Chips
          options={PAIRS.map((p) => ({ value: p.pair, label: p.pair }))}
          value={pair}
          onChange={(p) => {
            setPair(p);
            const s = PAIRS.find((x) => x.pair === p)!;
            if ("def" in s) setRate(s.def);
          }}
        />
        <Chips options={LOTS.map((l) => ({ value: l.value, label: l.label }))} value={lot} onChange={setLot} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Slider label="Number of lots" value={lots} min={0.1} max={10} step={0.1} onChange={setLots} format={(v) => v.toFixed(1)} />
          <Slider label="Price move (pips)" value={pips} min={1} max={200} onChange={setPips} />
        </div>
        {!spec.quoteUsd && "rate" in spec && (
          <NumberField label={`Current ${spec.rate} rate (to convert to USD)`} value={rate} onChange={setRate} className="max-w-[240px]" />
        )}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Stat label="Pip size" value={spec.pip} hint={spec.pip === 0.01 ? "2nd decimal (JPY)" : "4th decimal"} />
          <Stat label="Units" value={num(units, 0)} />
          <Stat label="1 pip =" value={formatMoney(pipValue)} />
          <Stat label={`${pips} pips =`} value={formatMoney(pipValue * pips)} tone="inverse" />
        </div>
      </div>
    </WidgetFrame>
  );
}

/* ───────────────────────── position size ───────────────────────── */

export function PositionSize() {
  const [mode, setMode] = useState<"stocks" | "forex">("stocks");
  const [account, setAccount] = useState(10000);
  const [riskPct, setRiskPct] = useState(1);
  const [entry, setEntry] = useState(50);
  const [stop, setStop] = useState(48.5);
  const [stopPips, setStopPips] = useState(50);
  const [pipPerLot, setPipPerLot] = useState(10);
  const risk = (account * riskPct) / 100;
  const perShare = Math.abs(entry - stop);
  const shares = perShare > 0 ? Math.floor(risk / perShare) : 0;
  const value = shares * entry;
  const lots = stopPips > 0 && pipPerLot > 0 ? risk / (stopPips * pipPerLot) : 0;
  return (
    <WidgetFrame
      title="Position size calculator"
      subtitle="Size every trade so a stop-out costs exactly your planned risk"
      icon={<Scale className="h-4 w-4" />}
    >
      <div className="space-y-4">
        <Chips
          options={[
            { value: "stocks", label: "Stocks / crypto" },
            { value: "forex", label: "Forex" },
          ]}
          value={mode}
          onChange={setMode}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <NumberField label="Account balance" prefix="$" value={account} onChange={setAccount} />
          <Slider
            label="Risk per trade"
            value={riskPct}
            min={0.25}
            max={3}
            step={0.25}
            onChange={setRiskPct}
            format={(v) => `${v}%`}
            className="self-end pb-1"
          />
        </div>
        {mode === "stocks" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <NumberField label="Entry price" prefix="$" value={entry} onChange={setEntry} />
            <NumberField label="Stop-loss price" prefix="$" value={stop} onChange={setStop} />
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <NumberField label="Stop distance" suffix="pips" value={stopPips} onChange={setStopPips} />
            <NumberField label="Pip value per standard lot" prefix="$" value={pipPerLot} onChange={setPipPerLot} />
          </div>
        )}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Stat label="Max loss" value={formatMoney(risk)} hint={`${riskPct}% of account`} />
          {mode === "stocks" ? (
            <>
              <Stat label="Risk / share" value={formatMoney(perShare)} />
              <Stat
                label="Position value"
                value={formatMoney(value, { decimals: 0 })}
                hint={`${num((value / account) * 100, 1)}% of account`}
                tone={value > account ? "warn" : "default"}
              />
              <Stat label="Buy" value={`${num(shares, 0)} shares`} tone="inverse" />
            </>
          ) : (
            <>
              <Stat label="Mini lots" value={num(lots * 10, 2)} />
              <Stat label="Micro lots" value={num(lots * 100, 1)} />
              <Stat label="Standard lots" value={num(lots, 2)} tone="inverse" />
            </>
          )}
        </div>
        {mode === "stocks" && value > account && (
          <p className="text-[12.5px] text-warn/90">
            This position is bigger than your account, so it would need margin. Consider a wider stop with fewer shares, or skip it.
          </p>
        )}
      </div>
    </WidgetFrame>
  );
}

/* ───────────────────────── risk : reward ───────────────────────── */

export function RRVisualizer() {
  const [dir, setDir] = useState<"long" | "short">("long");
  const [stopDist, setStopDist] = useState(2);
  const [targetDist, setTargetDist] = useState(4);
  const rr = targetDist / stopDist;
  const breakeven = 1 / (1 + rr);
  const entry = 100;
  const target = dir === "long" ? entry + targetDist : entry - targetDist;
  const stop = dir === "long" ? entry - stopDist : entry + stopDist;
  const top = Math.max(target, stop) + 1;
  const bottom = Math.min(target, stop) - 1;
  const H = 240;
  const y = (p: number) => ((top - p) / (top - bottom)) * H;
  return (
    <WidgetFrame title="Risk-to-reward visualizer" subtitle="Drag the sliders and watch the break-even win rate move" icon={<Ruler className="h-4 w-4" />}>
      <div className="grid gap-6 md:grid-cols-[1fr_220px]">
        <div className="space-y-4">
          <Chips
            options={[
              { value: "long", label: "Long" },
              { value: "short", label: "Short" },
            ]}
            value={dir}
            onChange={setDir}
          />
          <Slider label="Stop distance" value={stopDist} min={0.5} max={10} step={0.5} onChange={setStopDist} format={(v) => `$${v.toFixed(2)}`} />
          <Slider label="Target distance" value={targetDist} min={0.5} max={30} step={0.5} onChange={setTargetDist} format={(v) => `$${v.toFixed(2)}`} />
          <div className="grid grid-cols-2 gap-2.5">
            <Stat label="Risk : reward" value={`1 : ${rr.toFixed(1)}`} tone="inverse" big />
            <Stat label="Break-even win rate" value={`${(breakeven * 100).toFixed(0)}%`} hint="win at least this often to not lose money" big />
          </div>
          <p className="text-[13px] leading-relaxed text-white/50">
            At 1 : {rr.toFixed(1)} you could be wrong <span className="text-white">{((1 - breakeven) * 100).toFixed(0)}%</span> of the time and still break
            even. That&apos;s why the course aims for at least 1 : 2.
          </p>
        </div>
        <div className="relative mx-auto w-full max-w-[220px]" style={{ height: H }}>
          <motion.div
            className="absolute inset-x-6 rounded-lg border border-up/40 bg-up/15"
            animate={{ top: y(Math.max(entry, target)), height: Math.abs(y(entry) - y(target)) }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
          >
            <span className="absolute right-2 top-1.5 font-mono text-[11px] text-up">Target {target.toFixed(2)}</span>
          </motion.div>
          <motion.div
            className="absolute inset-x-6 rounded-lg border border-down/40 bg-down/15"
            animate={{ top: y(Math.max(entry, stop)), height: Math.abs(y(entry) - y(stop)) }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
          >
            <span className="absolute bottom-1.5 right-2 font-mono text-[11px] text-down">Stop {stop.toFixed(2)}</span>
          </motion.div>
          <motion.div className="absolute inset-x-0 h-px bg-white" animate={{ top: y(entry) }}>
            <span className="absolute -top-2.5 left-0 rounded bg-white px-1.5 font-mono text-[10.5px] text-black">Entry 100</span>
          </motion.div>
        </div>
      </div>
    </WidgetFrame>
  );
}

/* ───────────────────────── expectancy ───────────────────────── */

export function Expectancy() {
  const [winRate, setWinRate] = useState(45);
  const [rr, setRr] = useState(2);
  const [seed, setSeed] = useState(7);
  const wr = winRate / 100;
  const e = wr * rr - (1 - wr);
  const curve = useMemo(() => {
    const rand = seeded(seed * 1000 + winRate * 10 + Math.round(rr * 10));
    let eq = 100;
    const pts = [eq];
    for (let i = 0; i < 100; i++) {
      eq *= rand() < wr ? 1 + 0.01 * rr : 0.99;
      pts.push(eq);
    }
    return pts;
  }, [seed, winRate, rr, wr]);
  const lo = Math.min(...curve, 95);
  const hi = Math.max(...curve, 105);
  const W = 520;
  const H = 150;
  const d = curve.map((v, i) => `${i ? "L" : "M"}${(i / 100) * W},${H - ((v - lo) / (hi - lo)) * H}`).join(" ");
  const final = curve[curve.length - 1];
  return (
    <WidgetFrame
      title="Expectancy simulator"
      subtitle="Win rate alone means nothing without your average R"
      icon={<Dices className="h-4 w-4" />}
      actions={
        <button onClick={() => setSeed((s) => s + 1)} className="rounded-full border border-white/10 px-3 py-1.5 text-[12px] text-white/60 hover:text-white">
          Re-roll
        </button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Win rate" value={winRate} min={10} max={90} onChange={setWinRate} format={(v) => `${v}%`} />
        <Slider label="Average reward (R)" value={rr} min={0.5} max={5} step={0.1} onChange={setRr} format={(v) => `${v.toFixed(1)}R`} />
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2.5">
        <Stat label="Edge per trade" value={`${e >= 0 ? "+" : ""}${e.toFixed(2)}R`} tone={e >= 0 ? "up" : "down"} />
        <Stat label="100 trades (expected)" value={`${e >= 0 ? "+" : ""}${(e * 100).toFixed(0)}R`} hint="at 1% risk ≈ same in %" />
        <Stat label="This simulation" value={`${final >= 100 ? "+" : ""}${(final - 100).toFixed(1)}%`} tone={final >= 100 ? "up" : "down"} />
      </div>
      <div className="mt-4 rounded-2xl border border-white/[0.06] bg-black/30 p-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-[150px] w-full" preserveAspectRatio="none">
          <line
            x1={0}
            x2={W}
            y1={H - ((100 - lo) / (hi - lo)) * H}
            y2={H - ((100 - lo) / (hi - lo)) * H}
            stroke="rgba(255,255,255,0.15)"
            strokeDasharray="4 6"
          />
          <motion.path
            key={`${seed}-${winRate}-${rr}`}
            d={d}
            fill="none"
            stroke={final >= 100 ? "var(--up)" : "var(--down)"}
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease }}
          />
        </svg>
        <div className="mt-1 flex justify-between font-mono text-[10.5px] text-white/30">
          <span>trade 1</span>
          <span>account at 1% risk</span>
          <span>trade 100</span>
        </div>
      </div>
    </WidgetFrame>
  );
}

/* ───────────────────────── drawdown ───────────────────────── */

export function DrawdownSim() {
  const [risk, setRisk] = useState(2);
  const [streak, setStreak] = useState(10);
  const series = (r: number) => Array.from({ length: streak + 1 }, (_, i) => Math.pow(1 - r / 100, i) * 100);
  const mine = series(risk);
  const safe = series(1);
  const left = mine[mine.length - 1];
  const recover = (100 / left - 1) * 100;
  return (
    <WidgetFrame title="Losing streak simulator" subtitle="What a run of losses does at different risk levels" icon={<TrendingDown className="h-4 w-4" />}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Risk per trade" value={risk} min={0.5} max={10} step={0.5} onChange={setRisk} format={(v) => `${v}%`} />
        <Slider label="Losses in a row" value={streak} min={1} max={20} onChange={setStreak} />
      </div>
      <div className="mt-5 flex h-[150px] items-end gap-[3px]">
        {mine.map((v, i) => (
          <div key={i} className="relative flex h-full flex-1 flex-col justify-end">
            <motion.div
              className="absolute inset-x-0 bottom-0 rounded-t-[3px] bg-white/[0.07]"
              animate={{ height: `${safe[i]}%` }}
              transition={{ duration: 0.6, ease }}
            />
            <motion.div
              className={cn("relative rounded-t-[3px]", v > 80 ? "bg-white" : v > 60 ? "bg-warn" : "bg-down")}
              animate={{ height: `${v}%` }}
              transition={{ duration: 0.6, ease, delay: i * 0.015 }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[10.5px] text-white/30">
        <span>start</span>
        <span>faint bars: the same streak at 1%</span>
        <span>loss {streak}</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Stat label="Account left" value={`${left.toFixed(1)}%`} tone={left > 80 ? "default" : left > 60 ? "warn" : "down"} big />
        <Stat label="Gain needed to recover" value={`+${recover.toFixed(0)}%`} hint="losses and recoveries aren't symmetric" big />
      </div>
    </WidgetFrame>
  );
}

/* ───────────────────────── leverage ───────────────────────── */

const LEVERAGE = ["1", "5", "10", "20", "50", "100"] as const;

export function LeverageSim() {
  const [account, setAccount] = useState(5000);
  const [lev, setLev] = useState<(typeof LEVERAGE)[number]>("50");
  const [usage, setUsage] = useState(100);
  const [move, setMove] = useState(-1);
  const position = account * Number(lev) * (usage / 100);
  const pnl = position * (move / 100);
  const pct = (pnl / account) * 100;
  const wipe = (account / position) * 100;
  return (
    <WidgetFrame title="Leverage simulator" subtitle="Leverage multiplies wins and losses alike" icon={<Gauge className="h-4 w-4" />}>
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <NumberField label="Account" prefix="$" value={account} onChange={setAccount} />
          <div>
            <span className="mb-1.5 block text-[12px] text-white/50">Leverage</span>
            <Chips options={LEVERAGE.map((l) => ({ value: l, label: `${l}:1` }))} value={lev} onChange={setLev} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Slider label="How much of it you use" value={usage} min={5} max={100} step={5} onChange={setUsage} format={(v) => `${v}%`} />
          <Slider label="Price moves" value={move} min={-5} max={5} step={0.1} onChange={setMove} format={(v) => `${v > 0 ? "+" : ""}${v.toFixed(1)}%`} />
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Stat label="Position size" value={formatMoney(position, { decimals: 0 })} />
          <Stat label="P / L" value={formatMoney(pnl, { sign: true, decimals: 0 })} tone={pnl >= 0 ? "up" : "down"} />
          <Stat label="Account change" value={`${pct >= 0 ? "+" : ""}${pct.toFixed(0)}%`} tone={pct <= -50 ? "down" : pct < 0 ? "warn" : "up"} />
          <Stat label="Wiped out by" value={`${wipe.toFixed(wipe < 1 ? 2 : 1)}%`} hint="move against you" tone="inverse" />
        </div>
        <AnimatePresence>
          {pct <= -100 && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-2xl border border-down/40 bg-down/10 p-3 text-[13px] text-white"
            >
              Account blown. A {Math.abs(move).toFixed(1)}% move against a {lev}:1 position erased everything. This is why the course says to size by risk, not
              by how much leverage the broker offers.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </WidgetFrame>
  );
}

/* ───────────────────────── pivot calculator ───────────────────────── */

export function PivotCalculator() {
  const [high, setHigh] = useState(112);
  const [low, setLow] = useState(100);
  const [close, setClose] = useState(109);
  const valid = Number.isFinite(high) && Number.isFinite(low) && Number.isFinite(close) && high >= low;
  const pv = valid ? classicPivots(high, low, close) : null;
  const rows = pv
    ? [
        { k: "R3", v: pv.r3 },
        { k: "R2", v: pv.r2 },
        { k: "R1", v: pv.r1 },
        { k: "P", v: pv.p },
        { k: "S1", v: pv.s1 },
        { k: "S2", v: pv.s2 },
        { k: "S3", v: pv.s3 },
      ]
    : [];
  const span = pv ? pv.r3 - pv.s3 : 1;
  return (
    <WidgetFrame title="Pivot point calculator" subtitle="Yesterday's high, low and close give today's map" icon={<Layers3 className="h-4 w-4" />}>
      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <div className="space-y-3">
          <NumberField label="Previous high" value={high} onChange={setHigh} />
          <NumberField label="Previous low" value={low} onChange={setLow} />
          <NumberField label="Previous close" value={close} onChange={setClose} />
          <div className="rounded-xl border border-white/[0.06] bg-black/30 p-3 font-mono text-[11.5px] leading-relaxed text-white/50">
            P = (H + L + C) / 3<br />
            R1 = 2P − L · S1 = 2P − H<br />
            R2 = P + (H − L) · S2 = P − (H − L)
          </div>
        </div>
        <div className="relative min-h-[300px] rounded-2xl border border-white/[0.06] bg-black/20">
          {!pv && <div className="grid h-full place-items-center p-6 text-[13px] text-white/40">High must be above low.</div>}
          {rows.map((r, i) => {
            const top = pv ? ((pv.r3 - r.v) / span) * 84 + 8 : 0;
            const isP = r.k === "P";
            const res = r.k.startsWith("R");
            return (
              <motion.div
                key={r.k}
                className="absolute inset-x-4 flex items-center gap-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, top: `${top}%` }}
                transition={{ duration: 0.7, ease, delay: i * 0.04 }}
              >
                <span className={cn("w-8 font-mono text-[12px]", isP ? "text-white" : res ? "text-down" : "text-up")}>{r.k}</span>
                <span className={cn("h-px flex-1", isP ? "bg-white" : res ? "bg-down/50" : "bg-up/50")} />
                <span className="font-mono text-[13px] tabular-nums text-white/85">{num(r.v, 2)}</span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </WidgetFrame>
  );
}
