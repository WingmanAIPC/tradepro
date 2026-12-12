import type { Candle } from "./types";

/** Exponential moving average, seeded with a simple average. */
export function ema(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = new Array(values.length).fill(null);
  if (values.length < period) return out;
  const k = 2 / (period + 1);
  let prev = values.slice(0, period).reduce((s, v) => s + v, 0) / period;
  out[period - 1] = prev;
  for (let i = period; i < values.length; i++) {
    prev = values[i] * k + prev * (1 - k);
    out[i] = prev;
  }
  return out;
}

/** Wilder's RSI. */
export function rsi(closes: number[], period = 14): (number | null)[] {
  const out: (number | null)[] = new Array(closes.length).fill(null);
  if (closes.length <= period) return out;
  let gain = 0;
  let loss = 0;
  for (let i = 1; i <= period; i++) {
    const d = closes[i] - closes[i - 1];
    if (d >= 0) gain += d;
    else loss -= d;
  }
  gain /= period;
  loss /= period;
  out[period] = loss === 0 ? 100 : 100 - 100 / (1 + gain / loss);
  for (let i = period + 1; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1];
    gain = (gain * (period - 1) + Math.max(d, 0)) / period;
    loss = (loss * (period - 1) + Math.max(-d, 0)) / period;
    out[i] = loss === 0 ? 100 : 100 - 100 / (1 + gain / loss);
  }
  return out;
}

/** Average true range (Wilder), last value. */
export function atr(candles: Candle[], period = 14): number {
  if (candles.length < 2) return candles[0] ? candles[0].high - candles[0].low : 0;
  const tr: number[] = [];
  for (let i = 1; i < candles.length; i++) {
    const c = candles[i];
    const p = candles[i - 1].close;
    tr.push(Math.max(c.high - c.low, Math.abs(c.high - p), Math.abs(c.low - p)));
  }
  const n = Math.min(period, tr.length);
  let value = tr.slice(0, n).reduce((s, v) => s + v, 0) / n;
  for (let i = n; i < tr.length; i++) value = (value * (period - 1) + tr[i]) / period;
  return value;
}

export interface Pivots {
  p: number;
  r1: number;
  r2: number;
  r3: number;
  s1: number;
  s2: number;
  s3: number;
}

/** Classic floor-trader pivots from one period's high, low and close. */
export function classicPivots(high: number, low: number, close: number): Pivots {
  const p = (high + low + close) / 3;
  return {
    p,
    r1: 2 * p - low,
    s1: 2 * p - high,
    r2: p + (high - low),
    s2: p - (high - low),
    r3: high + 2 * (p - low),
    s3: low - 2 * (high - p),
  };
}

const dayKey = (time: number, tz: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(time * 1000));

/**
 * Pivots for the session in view. Intraday charts use the previous complete
 * day; higher timeframes use the previous bar.
 */
export function sessionPivots(candles: Candle[], intraday: boolean, tz: string, now: number): { pivots: Pivots; basis: string } | null {
  if (candles.length < 3) return null;
  if (!intraday) {
    const prev = candles[candles.length - 2];
    return { pivots: classicPivots(prev.high, prev.low, prev.close), basis: "previous bar" };
  }
  const days: { key: string; high: number; low: number; close: number }[] = [];
  for (const c of candles) {
    const key = dayKey(c.time, tz);
    const last = days[days.length - 1];
    if (!last || last.key !== key) days.push({ key, high: c.high, low: c.low, close: c.close });
    else {
      last.high = Math.max(last.high, c.high);
      last.low = Math.min(last.low, c.low);
      last.close = c.close;
    }
  }
  const today = dayKey(now / 1000, tz);
  const ref = days[days.length - 1].key === today ? days[days.length - 2] : days[days.length - 1];
  if (!ref) return null;
  return { pivots: classicPivots(ref.high, ref.low, ref.close), basis: ref.key === today ? "today" : "previous session" };
}

export interface SwingPoint {
  i: number;
  price: number;
  kind: "high" | "low";
}

/** Fractal swing highs/lows: a bar higher (lower) than `span` bars either side. */
export function swingPoints(candles: Candle[], span = 3): SwingPoint[] {
  const out: SwingPoint[] = [];
  for (let i = span; i < candles.length - span; i++) {
    let isHigh = true;
    let isLow = true;
    for (let k = 1; k <= span; k++) {
      if (candles[i - k].high >= candles[i].high || candles[i + k].high > candles[i].high) isHigh = false;
      if (candles[i - k].low <= candles[i].low || candles[i + k].low < candles[i].low) isLow = false;
    }
    if (isHigh) out.push({ i, price: candles[i].high, kind: "high" });
    if (isLow) out.push({ i, price: candles[i].low, kind: "low" });
  }
  return out;
}

export interface KeyLevel {
  price: number;
  touches: number;
  kind: "support" | "resistance";
  lastTouch: number;
}

/**
 * Cluster swing points into horizontal levels, the way the lessons teach:
 * the more times price reacted at a price, the more important it is.
 */
export function keyLevels(candles: Candle[], max = 6): KeyLevel[] {
  if (candles.length < 20) return [];
  const window = candles.slice(-300);
  const offset = candles.length - window.length;
  const swings = swingPoints(window, 3);
  const tol = Math.max(atr(window) * 0.55, window[window.length - 1].close * 0.0015);
  const clusters: { prices: number[]; last: number }[] = [];
  for (const s of swings) {
    const hit = clusters.find((c) => Math.abs(c.prices.reduce((a, b) => a + b, 0) / c.prices.length - s.price) <= tol);
    if (hit) {
      hit.prices.push(s.price);
      hit.last = Math.max(hit.last, s.i + offset);
    } else clusters.push({ prices: [s.price], last: s.i + offset });
  }
  const close = candles[candles.length - 1].close;
  return clusters
    .filter((c) => c.prices.length >= 2)
    .map((c) => {
      const price = c.prices.reduce((a, b) => a + b, 0) / c.prices.length;
      return {
        price,
        touches: c.prices.length,
        kind: (price <= close ? "support" : "resistance") as KeyLevel["kind"],
        lastTouch: c.last,
      };
    })
    .sort((a, b) => b.touches - a.touches || Math.abs(a.price - close) - Math.abs(b.price - close))
    .slice(0, max)
    .sort((a, b) => b.price - a.price);
}

export type Structure = "uptrend" | "downtrend" | "range";

/** Higher highs + higher lows = uptrend; lower highs + lower lows = downtrend. */
export function marketStructure(candles: Candle[]): { structure: Structure; detail: string } {
  const swings = swingPoints(candles.slice(-160), 3);
  const highs = swings.filter((s) => s.kind === "high").slice(-2);
  const lows = swings.filter((s) => s.kind === "low").slice(-2);
  if (highs.length < 2 || lows.length < 2) return { structure: "range", detail: "Not enough swings yet to call a trend." };
  const hh = highs[1].price > highs[0].price;
  const hl = lows[1].price > lows[0].price;
  if (hh && hl) return { structure: "uptrend", detail: "Higher highs and higher lows." };
  if (!hh && !hl) return { structure: "downtrend", detail: "Lower highs and lower lows." };
  return {
    structure: "range",
    detail: hh ? "Higher high but a lower low: structure is mixed." : "Lower high but a higher low: price is coiling.",
  };
}
