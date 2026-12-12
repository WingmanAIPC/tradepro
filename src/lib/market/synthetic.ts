import { seeded } from "@/lib/utils";

export type OHLC = { open: number; high: number; low: number; close: number };
export type Bar = OHLC & { i: number; volume: number };

type Override = Partial<OHLC> | ((bar: OHLC, prevClose: number) => Partial<OHLC>);

export interface PathSpec {
  /** Waypoints as [barIndex, price]. Closes follow these with noise. */
  points: [number, number][];
  seed?: number;
  /** Noise as a fraction of the overall price range. */
  noise?: number;
  /** Wick size as a fraction of the overall price range. */
  wick?: number;
  /** Per-bar overrides, e.g. force a long wick or an engulfing candle. */
  overrides?: Record<number, Override>;
  /** Force bar highs/lows to tag exact prices (great for clean S/R touches). */
  touches?: { i: number; price: number; side: "high" | "low" }[];
}

function gaussian(rand: () => number) {
  let u = 0;
  let v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Build OHLC bars that follow a waypoint path. Deterministic for a given seed. */
export function pathBars(spec: PathSpec): Bar[] {
  const { points, seed = 7, noise = 0.014, wick = 0.012, overrides = {}, touches = [] } = spec;
  const rand = seeded(seed);
  const n = points[points.length - 1][0] + 1;
  const prices = points.map((p) => p[1]);
  const range = Math.max(...prices) - Math.min(...prices) || 1;

  const target = (i: number) => {
    for (let k = 0; k < points.length - 1; k++) {
      const [x0, y0] = points[k];
      const [x1, y1] = points[k + 1];
      if (i >= x0 && i <= x1) {
        const t = x1 === x0 ? 0 : (i - x0) / (x1 - x0);
        return y0 + (y1 - y0) * t;
      }
    }
    return prices[prices.length - 1];
  };

  const waypointSet = new Set(points.map((p) => p[0]));
  const bars: Bar[] = [];
  let prevClose = target(0) - range * 0.01;

  for (let i = 0; i < n; i++) {
    const jitter = waypointSet.has(i) ? 0.25 : 1;
    const close = target(i) + gaussian(rand) * range * noise * jitter;
    const open = prevClose + gaussian(rand) * range * noise * 0.18;
    const top = Math.max(open, close);
    const bottom = Math.min(open, close);
    let bar: OHLC = {
      open,
      close,
      high: top + Math.abs(gaussian(rand)) * range * wick,
      low: bottom - Math.abs(gaussian(rand)) * range * wick,
    };

    const o = overrides[i];
    if (o) {
      const patch = typeof o === "function" ? o(bar, prevClose) : o;
      bar = { ...bar, ...patch };
      bar.high = Math.max(bar.high, bar.open, bar.close);
      bar.low = Math.min(bar.low, bar.open, bar.close);
    }

    bars.push({ ...bar, i, volume: 40 + Math.abs(gaussian(rand)) * 60 + Math.abs(bar.close - bar.open) * 6 });
    prevClose = bar.close;
  }

  for (const t of touches) {
    const b = bars[t.i];
    if (!b) continue;
    if (t.side === "high") {
      b.high = t.price;
      if (b.open > t.price) b.open = t.price - range * 0.004;
      if (b.close > t.price) b.close = t.price - range * 0.006;
    } else {
      b.low = t.price;
      if (b.open < t.price) b.open = t.price + range * 0.004;
      if (b.close < t.price) b.close = t.price + range * 0.006;
    }
    b.high = Math.max(b.high, b.open, b.close);
    b.low = Math.min(b.low, b.open, b.close);
  }

  return bars;
}

/** A quick random walk, handy for ambient/background charts. */
export function randomWalk(n: number, seed = 1, start = 100, vol = 1.2, drift = 0.04): Bar[] {
  const rand = seeded(seed);
  const bars: Bar[] = [];
  let prev = start;
  let momentum = 0;
  for (let i = 0; i < n; i++) {
    momentum = momentum * 0.82 + gaussian(rand) * vol * 0.6;
    const close = prev + drift + momentum + gaussian(rand) * vol * 0.4;
    const open = prev + gaussian(rand) * vol * 0.15;
    const high = Math.max(open, close) + Math.abs(gaussian(rand)) * vol * 0.7;
    const low = Math.min(open, close) - Math.abs(gaussian(rand)) * vol * 0.7;
    bars.push({ i, open, high, low, close, volume: 50 + Math.abs(gaussian(rand)) * 50 });
    prev = close;
  }
  return bars;
}

/* ───────── candle builders relative to the previous close ───────── */

export const shapes = {
  /** Long lower wick, small body near the top. */
  hammer:
    (size: number, bullish = true): Override =>
    (_bar, prev) => {
      const open = prev - size * 0.05;
      const close = bullish ? open + size * 0.18 : open - size * 0.08;
      return { open, close, high: Math.max(open, close) + size * 0.05, low: Math.min(open, close) - size };
    },
  /** Long upper wick, small body near the bottom. */
  shootingStar:
    (size: number, bearish = true): Override =>
    (_bar, prev) => {
      const open = prev + size * 0.05;
      const close = bearish ? open - size * 0.18 : open + size * 0.08;
      return { open, close, low: Math.min(open, close) - size * 0.05, high: Math.max(open, close) + size };
    },
  /** Body that swallows the previous candle's body. */
  engulf:
    (size: number, bullish: boolean): Override =>
    (_bar, prev) => {
      const open = bullish ? prev - size * 0.08 : prev + size * 0.08;
      const close = bullish ? open + size : open - size;
      return {
        open,
        close,
        high: Math.max(open, close) + size * 0.06,
        low: Math.min(open, close) - size * 0.06,
      };
    },
  /** Full-bodied momentum candle with tiny wicks. */
  marubozu:
    (size: number, bullish: boolean): Override =>
    (_bar, prev) => {
      const open = prev;
      const close = bullish ? open + size : open - size;
      return {
        open,
        close,
        high: Math.max(open, close) + size * 0.03,
        low: Math.min(open, close) - size * 0.03,
      };
    },
  /** Open ≈ close, wicks both sides: indecision. */
  doji:
    (size: number): Override =>
    (_bar, prev) => ({
      open: prev,
      close: prev + size * 0.02,
      high: prev + size * 0.6,
      low: prev - size * 0.6,
    }),
  /** Small body with modest wicks. */
  small:
    (size: number, bullish: boolean): Override =>
    (_bar, prev) => {
      const open = prev;
      const close = bullish ? open + size * 0.25 : open - size * 0.25;
      return {
        open,
        close,
        high: Math.max(open, close) + size * 0.15,
        low: Math.min(open, close) - size * 0.15,
      };
    },
};

/* ───────── indicators on bar arrays ───────── */

export function emaSeries(values: number[], period: number): (number | null)[] {
  const k = 2 / (period + 1);
  const out: (number | null)[] = [];
  let prev: number | null = null;
  for (let i = 0; i < values.length; i++) {
    if (i < period - 1) {
      out.push(null);
      continue;
    }
    if (prev === null) {
      const seed = values.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0) / period;
      prev = seed;
    } else {
      prev = values[i] * k + prev * (1 - k);
    }
    out.push(prev);
  }
  return out;
}
