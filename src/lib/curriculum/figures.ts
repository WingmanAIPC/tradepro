import type { FigureId } from "./types";
import { pathBars, type Bar, type OHLC } from "@/lib/market/synthetic";
import { seeded } from "@/lib/utils";

/* ───────────────────────── figure model ───────────────────────── */

/** A price reference: a number, or a bar's high / low / open / close. */
export type Ref = number | "h" | "l" | "o" | "c";
export type Pt = [number, Ref];
export type Tone = "default" | "up" | "down" | "muted" | "accent";

type Base = { step?: number; tone?: Tone };

export type Annotation = Base &
  (
    | { type: "zone"; from: number; to: number; i0?: number; i1?: number; label?: string }
    | { type: "hline"; price: number | Pt; i0?: number; i1?: number; label?: string; dashed?: boolean }
    | { type: "line"; a: Pt; b: Pt; extend?: number; label?: string; dashed?: boolean }
    | { type: "path"; points: Pt[]; dashed?: boolean }
    | { type: "curve"; points: [number, number][]; label?: string; dashed?: boolean }
    | { type: "marker"; i: number; at: "h" | "l"; label?: string; price?: number }
    | { type: "text"; i: number; price: number; text: string; anchor?: "start" | "middle" | "end" }
    | { type: "box"; i0: number; i1: number; label?: string }
    | { type: "position"; i0: number; i1: number; entry: number; stop: number; target: number }
    | { type: "live" }
  );

export interface ChartDef {
  bars: Bar[];
  annotations?: Annotation[];
  /** RSI sub-pane values (0–100), one per bar, plus optional divergence lines. */
  rsi?: { values: number[]; lines?: { a: [number, number]; b: [number, number]; label?: string; tone?: Tone }[] };
  /** Visible bar count for each walkthrough step (index 0 = step 1). */
  reveal?: number[];
  /** Empty slots after the last bar (room for "what happens next?"). */
  extra?: number;
}

export type FigureDef =
  | { kind: "chart"; chart: ChartDef }
  | { kind: "panels"; panels: { title: string; chart: ChartDef; step?: number }[] }
  | { kind: "custom"; name: "anatomy" | "merge" | "sessions" };

/* ───────────────────────── helpers ───────────────────────── */

type Patch = Partial<OHLC>;

function bars(
  points: [number, number][],
  opts: {
    seed?: number;
    noise?: number;
    wick?: number;
    /** Auto-tag swing highs/lows at each waypoint (default true). */
    swings?: boolean;
    touches?: { i: number; price: number; side: "high" | "low" }[];
    overrides?: Record<number, Patch>;
  } = {},
): Bar[] {
  const { swings = true, touches = [], ...rest } = opts;
  const prices = points.map((p) => p[1]);
  const range = Math.max(...prices) - Math.min(...prices);
  const auto: { i: number; price: number; side: "high" | "low" }[] = [];
  if (swings) {
    points.forEach(([i, p], k) => {
      const prev = points[k - 1]?.[1];
      const next = points[k + 1]?.[1];
      const isHigh = (prev === undefined || p > prev) && (next === undefined || p > next);
      const isLow = (prev === undefined || p < prev) && (next === undefined || p < next);
      if (isHigh) auto.push({ i, price: p + range * 0.028, side: "high" });
      if (isLow) auto.push({ i, price: p - range * 0.028, side: "low" });
    });
  }
  const manual = new Set(touches.map((t) => `${t.i}:${t.side}`));
  const all = [...auto.filter((t) => !manual.has(`${t.i}:${t.side}`)), ...touches];
  return pathBars({ points, noise: 0.012, wick: 0.014, ...rest, touches: all });
}

/** Interpolated indicator values with a touch of texture. */
function series(points: [number, number][], n: number, seed = 3, jitter = 1.2): number[] {
  const rand = seeded(seed);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    let v = points[points.length - 1][1];
    for (let k = 0; k < points.length - 1; k++) {
      const [x0, y0] = points[k];
      const [x1, y1] = points[k + 1];
      if (i >= x0 && i <= x1) {
        const t = (i - x0) / (x1 - x0 || 1);
        const e = t * t * (3 - 2 * t);
        v = y0 + (y1 - y0) * e;
        break;
      }
    }
    const atPoint = points.some((p) => p[0] === i);
    out.push(v + (atPoint ? 0 : (rand() - 0.5) * jitter * 2));
  }
  return out;
}

const chart = (c: ChartDef): FigureDef => ({ kind: "chart", chart: c });

/* ───────────────────────── the figures ───────────────────────── */

function build(): Record<FigureId, FigureDef> {
  return {
    "long-vs-short": {
      kind: "panels",
      panels: [
        {
          title: "Long",
          chart: {
            bars: bars(
              [
                [0, 100],
                [3, 99],
                [8, 103.5],
                [12, 102.2],
                [17, 108],
                [20, 110],
              ],
              { seed: 5 },
            ),
            annotations: [
              { type: "line", a: [3, "l"], b: [20, "h"], dashed: true, tone: "up", label: "profit" },
              { type: "marker", i: 3, at: "l", label: "Buy" },
              { type: "marker", i: 20, at: "h", label: "Sell" },
            ],
          },
        },
        {
          title: "Short",
          chart: {
            bars: bars(
              [
                [0, 110],
                [3, 111],
                [8, 106.5],
                [12, 107.8],
                [17, 102],
                [20, 100],
              ],
              { seed: 6 },
            ),
            annotations: [
              { type: "line", a: [3, "h"], b: [20, "l"], dashed: true, tone: "up", label: "profit" },
              { type: "marker", i: 3, at: "h", label: "Sell" },
              { type: "marker", i: 20, at: "l", label: "Buy back" },
            ],
          },
        },
      ],
    },

    "candle-anatomy": { kind: "custom", name: "anatomy" },
    "candles-merge": { kind: "custom", name: "merge" },
    "market-sessions": { kind: "custom", name: "sessions" },

    uptrend: chart({
      bars: bars(
        [
          [0, 100],
          [6, 108],
          [10, 104],
          [16, 114],
          [20, 110],
          [26, 121],
          [30, 117],
          [36, 128],
        ],
        { seed: 11 },
      ),
      annotations: [
        {
          type: "path",
          dashed: true,
          tone: "muted",
          points: [
            [0, "l"],
            [6, "h"],
            [10, "l"],
            [16, "h"],
            [20, "l"],
            [26, "h"],
            [30, "l"],
            [36, "h"],
          ],
        },
        { type: "marker", i: 10, at: "l", label: "HL" },
        { type: "marker", i: 16, at: "h", label: "HH" },
        { type: "marker", i: 20, at: "l", label: "HL" },
        { type: "marker", i: 26, at: "h", label: "HH" },
        { type: "marker", i: 30, at: "l", label: "HL" },
        { type: "marker", i: 36, at: "h", label: "HH" },
      ],
    }),

    downtrend: chart({
      bars: bars(
        [
          [0, 128],
          [6, 120],
          [10, 124],
          [16, 114],
          [20, 118],
          [26, 107],
          [30, 111],
          [36, 100],
        ],
        { seed: 12 },
      ),
      annotations: [
        {
          type: "path",
          dashed: true,
          tone: "muted",
          points: [
            [0, "h"],
            [6, "l"],
            [10, "h"],
            [16, "l"],
            [20, "h"],
            [26, "l"],
            [30, "h"],
            [36, "l"],
          ],
        },
        { type: "marker", i: 10, at: "h", label: "LH" },
        { type: "marker", i: 16, at: "l", label: "LL" },
        { type: "marker", i: 20, at: "h", label: "LH" },
        { type: "marker", i: 26, at: "l", label: "LL" },
        { type: "marker", i: 30, at: "h", label: "LH" },
        { type: "marker", i: 36, at: "l", label: "LL" },
      ],
    }),

    range: chart({
      bars: bars(
        [
          [0, 104],
          [5, 112],
          [10, 103],
          [15, 112],
          [20, 103],
          [25, 112],
          [30, 104],
          [34, 108],
        ],
        { seed: 13 },
      ),
      annotations: [
        { type: "zone", from: 111.7, to: 112.8, label: "Resistance" },
        { type: "zone", from: 102.2, to: 103.3, label: "Support" },
      ],
    }),

    "trend-change": chart({
      bars: bars(
        [
          [0, 100],
          [5, 108],
          [9, 104],
          [14, 113],
          [18, 108.5],
          [22, 111.5],
          [26, 104],
          [29, 107],
          [34, 99],
        ],
        { seed: 14, overrides: { 24: { open: 109.9, high: 110.1, low: 107.0, close: 107.2 } } },
      ),
      reveal: [15, 23, 27, 35],
      annotations: [
        {
          type: "path",
          step: 1,
          dashed: true,
          tone: "muted",
          points: [
            [0, "l"],
            [5, "h"],
            [9, "l"],
            [14, "h"],
          ],
        },
        { type: "marker", step: 1, i: 9, at: "l", label: "HL" },
        { type: "marker", step: 1, i: 14, at: "h", label: "HH" },
        {
          type: "path",
          step: 2,
          dashed: true,
          tone: "muted",
          points: [
            [14, "h"],
            [18, "l"],
            [22, "h"],
          ],
        },
        { type: "marker", step: 2, i: 18, at: "l", label: "HL" },
        { type: "marker", step: 2, i: 22, at: "h", label: "Lower high", tone: "down" },
        { type: "hline", step: 2, price: [18, "l"], i0: 18, i1: 34, dashed: true, label: "last HL" },
        { type: "marker", step: 3, i: 24, at: "l", label: "Break", tone: "down" },
        {
          type: "path",
          step: 4,
          dashed: true,
          tone: "down",
          points: [
            [22, "h"],
            [26, "l"],
            [29, "h"],
            [34, "l"],
          ],
        },
        { type: "marker", step: 4, i: 26, at: "l", label: "LL" },
        { type: "marker", step: 4, i: 29, at: "h", label: "LH" },
        { type: "marker", step: 4, i: 34, at: "l", label: "LL" },
      ],
    }),

    chop: chart({
      bars: bars(
        [
          [0, 105],
          [2, 108],
          [4, 103],
          [6, 107.5],
          [8, 104],
          [10, 108],
          [12, 103.5],
          [14, 106.5],
          [16, 104],
          [18, 108],
          [20, 103],
          [22, 107],
          [24, 105],
        ],
        { seed: 15, noise: 0.05, wick: 0.07, swings: false },
      ),
      annotations: [{ type: "text", i: 12, price: 111, text: "no clean swings · no structure", anchor: "middle" }],
    }),

    trendline: chart({
      bars: bars(
        [
          [0, 100.6],
          [5, 107],
          [8, 104.6],
          [13, 112],
          [16, 108.6],
          [21, 117],
          [24, 112.6],
          [28, 120],
        ],
        {
          seed: 16,
          swings: false,
          touches: [
            { i: 0, price: 100, side: "low" },
            { i: 8, price: 104, side: "low" },
            { i: 16, price: 108, side: "low" },
            { i: 24, price: 112, side: "low" },
            { i: 5, price: 107.6, side: "high" },
            { i: 13, price: 112.6, side: "high" },
            { i: 21, price: 117.6, side: "high" },
          ],
        },
      ),
      annotations: [
        { type: "line", a: [0, 100], b: [24, 112], extend: 4, label: "trend line", tone: "accent" },
        { type: "marker", i: 8, at: "l" },
        { type: "marker", i: 16, at: "l" },
        { type: "marker", i: 24, at: "l", label: "3rd touch" },
      ],
    }),

    "ema-dynamic": chart({
      bars: bars(
        [
          [0, 100],
          [4, 104],
          [7, 102.5],
          [12, 108],
          [15, 106],
          [20, 112],
          [23, 110],
          [28, 116],
          [31, 114.5],
          [35, 119],
        ],
        {
          seed: 17,
          swings: false,
          touches: [
            { i: 7, price: 102.3, side: "low" },
            { i: 15, price: 105.7, side: "low" },
            { i: 23, price: 109.7, side: "low" },
            { i: 31, price: 114.3, side: "low" },
            { i: 4, price: 104.6, side: "high" },
            { i: 12, price: 108.6, side: "high" },
            { i: 20, price: 112.6, side: "high" },
            { i: 28, price: 116.6, side: "high" },
          ],
        },
      ),
      annotations: [
        {
          type: "curve",
          points: [
            [0, 98.6],
            [7, 102.2],
            [15, 105.6],
            [23, 109.6],
            [31, 114.2],
            [35, 116.4],
          ],
          label: "50 EMA",
          tone: "accent",
        },
        { type: "marker", i: 7, at: "l" },
        { type: "marker", i: 15, at: "l" },
        { type: "marker", i: 23, at: "l", label: "bounce" },
        { type: "marker", i: 31, at: "l" },
      ],
    }),

    "ema-cross": chart({
      bars: bars(
        [
          [0, 112],
          [8, 104],
          [14, 101],
          [18, 103],
          [22, 101.5],
          [28, 107],
          [32, 105.5],
          [38, 112],
        ],
        { seed: 18 },
      ),
      annotations: [
        {
          type: "curve",
          points: [
            [0, 114.5],
            [8, 110.5],
            [14, 107],
            [18, 105.4],
            [22, 104.4],
            [28, 104.4],
            [32, 105],
            [38, 106.8],
          ],
          label: "50 EMA",
          tone: "muted",
        },
        {
          type: "curve",
          points: [
            [0, 112.6],
            [8, 105.6],
            [14, 102.2],
            [18, 102.4],
            [22, 102.6],
            [28, 105.6],
            [32, 106.2],
            [38, 110],
          ],
          label: "14 EMA",
          tone: "accent",
        },
        { type: "text", i: 25.6, price: 107.2, text: "cross ↑", anchor: "middle" },
        { type: "marker", i: 32, at: "l", label: "pullback entry", tone: "up" },
      ],
    }),

    "sr-basic": chart({
      bars: bars(
        [
          [0, 108],
          [4, 101],
          [8, 107.5],
          [12, 112],
          [16, 106],
          [20, 101.2],
          [24, 107],
          [28, 112.2],
          [32, 105],
        ],
        {
          seed: 19,
          swings: false,
          touches: [
            { i: 12, price: 112.6, side: "high" },
            { i: 28, price: 112.5, side: "high" },
            { i: 4, price: 100.8, side: "low" },
            { i: 20, price: 100.9, side: "low" },
          ],
        },
      ),
      annotations: [
        { type: "zone", from: 111.9, to: 113.1, label: "Resistance", tone: "down" },
        { type: "zone", from: 100.3, to: 101.5, label: "Support", tone: "up" },
        { type: "marker", i: 4, at: "l" },
        { type: "marker", i: 20, at: "l" },
        { type: "marker", i: 12, at: "h" },
        { type: "marker", i: 28, at: "h" },
      ],
    }),

    "sr-flip": chart({
      bars: bars(
        [
          [0, 100],
          [5, 108],
          [9, 103],
          [14, 108.2],
          [18, 104],
          [23, 113],
          [27, 108.6],
          [32, 116],
        ],
        {
          seed: 20,
          swings: false,
          touches: [
            { i: 5, price: 108.6, side: "high" },
            { i: 14, price: 108.7, side: "high" },
            { i: 27, price: 108.3, side: "low" },
            { i: 9, price: 102.7, side: "low" },
            { i: 18, price: 103.7, side: "low" },
          ],
        },
      ),
      annotations: [
        { type: "zone", from: 107.9, to: 109.1, i0: 0, i1: 19, label: "Resistance", tone: "down" },
        { type: "zone", from: 107.9, to: 109.1, i0: 19, i1: 32, label: "…now support", tone: "up" },
        { type: "marker", i: 5, at: "h", label: "rejected" },
        { type: "marker", i: 14, at: "h", label: "rejected" },
        { type: "marker", i: 27, at: "l", label: "retest holds", tone: "up" },
      ],
    }),

    "sr-zone": chart({
      bars: bars(
        [
          [0, 102],
          [5, 110.5],
          [9, 104],
          [14, 110.2],
          [18, 105],
          [23, 110.3],
          [27, 104.5],
          [31, 110.5],
          [34, 107],
        ],
        {
          seed: 21,
          swings: false,
          touches: [
            { i: 5, price: 111.4, side: "high" },
            { i: 14, price: 110.6, side: "high" },
            { i: 23, price: 111.6, side: "high" },
            { i: 31, price: 110.9, side: "high" },
          ],
        },
      ),
      annotations: [
        { type: "zone", from: 110.4, to: 111.75, label: "zone catches every reaction", tone: "accent" },
        { type: "hline", price: 111.05, dashed: true, tone: "muted", label: "one line" },
        { type: "marker", i: 5, at: "h" },
        { type: "marker", i: 14, at: "h" },
        { type: "marker", i: 23, at: "h" },
        { type: "marker", i: 31, at: "h" },
      ],
    }),

    "wick-rejection": chart({
      bars: bars(
        [
          [0, 112],
          [6, 106],
          [9, 104.2],
          [12, 104.3],
          [15, 104.6],
          [18, 106.5],
          [22, 109.5],
        ],
        {
          seed: 22,
          swings: false,
          overrides: {
            9: { open: 104.6, high: 104.9, low: 101.1, close: 104.2 },
            12: { open: 103.9, high: 104.5, low: 100.9, close: 104.3 },
            15: { open: 103.8, high: 104.8, low: 101.2, close: 104.6 },
          },
        },
      ),
      annotations: [
        { type: "zone", from: 100.7, to: 102.0, label: "Support", tone: "up" },
        { type: "marker", i: 9, at: "l" },
        { type: "marker", i: 12, at: "l", label: "long wicks" },
        { type: "marker", i: 15, at: "l" },
      ],
    }),

    "engulfing-bull": chart({
      bars: bars(
        [
          [0, 110],
          [6, 103.8],
          [7, 103],
          [8, 104.4],
          [13, 108],
        ],
        {
          seed: 23,
          swings: false,
          overrides: {
            7: { open: 103.4, high: 103.7, low: 102.6, close: 102.8 },
            8: { open: 102.6, high: 104.6, low: 102.3, close: 104.4 },
          },
        },
      ),
      annotations: [{ type: "box", i0: 7, i1: 8, label: "bullish engulfing", tone: "up" }],
    }),

    "engulfing-bear": chart({
      bars: bars(
        [
          [0, 100],
          [6, 106.2],
          [7, 107],
          [8, 105.6],
          [13, 102],
        ],
        {
          seed: 24,
          swings: false,
          overrides: {
            7: { open: 106.6, high: 107.4, low: 106.3, close: 107.2 },
            8: { open: 107.4, high: 107.7, low: 105.4, close: 105.6 },
          },
        },
      ),
      annotations: [{ type: "box", i0: 7, i1: 8, label: "bearish engulfing", tone: "down" }],
    }),

    "momentum-candle": chart({
      bars: bars(
        [
          [0, 104],
          [10, 104.6],
          [11, 109.5],
          [16, 111.5],
        ],
        {
          seed: 25,
          swings: false,
          overrides: { 11: { open: 104.6, high: 109.7, low: 104.4, close: 109.5 } },
        },
      ),
      annotations: [
        { type: "hline", price: 105.4, i0: 0, i1: 11, dashed: true, tone: "muted", label: "range high" },
        { type: "marker", i: 11, at: "h", label: "momentum", tone: "up" },
      ],
    }),

    "shrinking-candles": chart({
      bars: bars(
        [
          [0, 100],
          [7, 106],
          [8, 108.2],
          [9, 109.8],
          [10, 110.8],
          [11, 111.3],
          [12, 111.5],
          [13, 111.2],
          [14, 109.4],
          [18, 105],
        ],
        {
          seed: 26,
          swings: false,
          overrides: {
            8: { open: 106, high: 108.4, low: 105.8, close: 108.2 },
            9: { open: 108.2, high: 110.1, low: 108.0, close: 109.8 },
            10: { open: 109.8, high: 111.5, low: 109.6, close: 110.8 },
            11: { open: 110.8, high: 112.3, low: 110.6, close: 111.3 },
            12: { open: 111.3, high: 112.5, low: 111.0, close: 111.5 },
            13: { open: 111.5, high: 112.4, low: 110.9, close: 111.2 },
            14: { open: 111.2, high: 111.4, low: 109.2, close: 109.4 },
          },
        },
      ),
      annotations: [
        { type: "zone", from: 111.9, to: 112.9, label: "Resistance", tone: "down" },
        { type: "text", i: 9.5, price: 113.9, text: "bodies shrink · wicks poke up", anchor: "middle" },
      ],
    }),

    doji: chart({
      bars: bars(
        [
          [0, 100],
          [9, 108],
          [10, 108.25],
          [15, 104],
        ],
        {
          seed: 27,
          swings: false,
          overrides: { 10: { open: 108.2, high: 109.7, low: 106.8, close: 108.25 } },
        },
      ),
      annotations: [{ type: "marker", i: 10, at: "h", label: "doji" }],
    }),

    "double-top": chart({
      bars: bars(
        [
          [0, 100],
          [8, 110],
          [13, 104.5],
          [19, 110.1],
          [24, 103],
          [28, 100],
        ],
        {
          seed: 28,
          swings: false,
          touches: [
            { i: 8, price: 110.5, side: "high" },
            { i: 19, price: 110.4, side: "high" },
            { i: 13, price: 104.3, side: "low" },
          ],
          overrides: { 23: { open: 105.6, high: 105.8, low: 103.4, close: 103.6 } },
        },
      ),
      annotations: [
        { type: "zone", from: 109.9, to: 110.9, label: "Resistance", tone: "down" },
        { type: "hline", price: [13, "l"], i0: 13, i1: 28, dashed: true, label: "neckline" },
        { type: "marker", i: 8, at: "h", label: "top 1" },
        { type: "marker", i: 19, at: "h", label: "top 2" },
        { type: "marker", i: 23, at: "l", label: "break", tone: "down" },
      ],
    }),

    "double-bottom": chart({
      bars: bars(
        [
          [0, 110],
          [8, 100],
          [13, 105.5],
          [19, 99.9],
          [24, 107],
          [28, 110],
        ],
        {
          seed: 29,
          swings: false,
          touches: [
            { i: 8, price: 99.5, side: "low" },
            { i: 19, price: 99.6, side: "low" },
            { i: 13, price: 105.7, side: "high" },
          ],
          overrides: { 23: { open: 104.4, high: 106.6, low: 104.2, close: 106.4 } },
        },
      ),
      annotations: [
        { type: "zone", from: 99.1, to: 100.1, label: "Support", tone: "up" },
        { type: "hline", price: [13, "h"], i0: 13, i1: 28, dashed: true, label: "neckline" },
        { type: "marker", i: 8, at: "l", label: "bottom 1" },
        { type: "marker", i: 19, at: "l", label: "bottom 2" },
        { type: "marker", i: 23, at: "h", label: "break", tone: "up" },
      ],
    }),

    "head-shoulders": chart({
      bars: bars(
        [
          [0, 100],
          [6, 107],
          [10, 103.5],
          [16, 112],
          [20, 103.7],
          [25, 108],
          [29, 102],
          [33, 99],
        ],
        {
          seed: 30,
          swings: false,
          touches: [
            { i: 6, price: 107.5, side: "high" },
            { i: 16, price: 112.5, side: "high" },
            { i: 25, price: 108.4, side: "high" },
            { i: 10, price: 103.4, side: "low" },
            { i: 20, price: 103.5, side: "low" },
          ],
          overrides: { 28: { open: 104.9, high: 105.1, low: 102.6, close: 102.8 } },
        },
      ),
      reveal: [11, 21, 27, 34],
      annotations: [
        { type: "marker", step: 1, i: 6, at: "h", label: "left shoulder" },
        { type: "marker", step: 2, i: 16, at: "h", label: "head" },
        { type: "marker", step: 3, i: 25, at: "h", label: "right shoulder", tone: "down" },
        { type: "line", step: 3, a: [10, "l"], b: [20, "l"], extend: 13, label: "neckline", dashed: true },
        { type: "marker", step: 4, i: 28, at: "l", label: "break", tone: "down" },
        { type: "hline", step: 4, price: 108.9, i0: 26, i1: 33, dashed: true, tone: "down", label: "stop" },
      ],
    }),

    "inverse-hs": chart({
      bars: bars(
        [
          [0, 112],
          [6, 105],
          [10, 108.5],
          [16, 100],
          [20, 108.3],
          [25, 104],
          [29, 110],
          [33, 113],
        ],
        {
          seed: 31,
          swings: false,
          touches: [
            { i: 6, price: 104.6, side: "low" },
            { i: 16, price: 99.5, side: "low" },
            { i: 25, price: 103.6, side: "low" },
            { i: 10, price: 108.6, side: "high" },
            { i: 20, price: 108.5, side: "high" },
          ],
          overrides: { 28: { open: 107.2, high: 109.6, low: 107.0, close: 109.4 } },
        },
      ),
      annotations: [
        { type: "marker", i: 6, at: "l", label: "shoulder" },
        { type: "marker", i: 16, at: "l", label: "head" },
        { type: "marker", i: 25, at: "l", label: "shoulder" },
        { type: "line", a: [10, "h"], b: [20, "h"], extend: 13, label: "neckline", dashed: true },
        { type: "marker", i: 28, at: "h", label: "break", tone: "up" },
      ],
    }),

    "rising-wedge": chart({
      bars: bars(
        [
          [0, 103],
          [3, 105.6],
          [6, 102.4],
          [10, 107.35],
          [13, 106.25],
          [17, 109.1],
          [19, 109.5],
          [20, 109.8],
          [21, 108.2],
          [26, 104],
        ],
        {
          seed: 32,
          swings: false,
          touches: [
            { i: 3, price: 106, side: "high" },
            { i: 10, price: 107.75, side: "high" },
            { i: 17, price: 109.5, side: "high" },
            { i: 6, price: 102, side: "low" },
            { i: 13, price: 105.85, side: "low" },
            { i: 19, price: 109.15, side: "low" },
          ],
          overrides: { 21: { open: 109.9, high: 110.1, low: 108.0, close: 108.2 } },
        },
      ),
      annotations: [
        { type: "line", a: [3, 106], b: [17, 109.5], extend: 4, tone: "accent" },
        { type: "line", a: [6, 102], b: [19, 109.15], extend: 1, tone: "accent" },
        { type: "text", i: 8, price: 110.6, text: "rising wedge", anchor: "middle" },
        { type: "marker", i: 21, at: "l", label: "break", tone: "down" },
      ],
    }),

    "falling-wedge": chart({
      bars: bars(
        [
          [0, 109],
          [3, 106.4],
          [6, 109.6],
          [10, 104.65],
          [13, 105.75],
          [17, 102.9],
          [19, 102.5],
          [20, 102.2],
          [21, 103.8],
          [26, 108],
        ],
        {
          seed: 33,
          swings: false,
          touches: [
            { i: 3, price: 106, side: "low" },
            { i: 10, price: 104.25, side: "low" },
            { i: 17, price: 102.5, side: "low" },
            { i: 6, price: 110, side: "high" },
            { i: 13, price: 106.15, side: "high" },
            { i: 19, price: 102.85, side: "high" },
          ],
          overrides: { 21: { open: 102.1, high: 104.0, low: 101.9, close: 103.8 } },
        },
      ),
      annotations: [
        { type: "line", a: [3, 106], b: [17, 102.5], extend: 4, tone: "accent" },
        { type: "line", a: [6, 110], b: [19, 102.85], extend: 1, tone: "accent" },
        {
          type: "curve",
          points: [
            [0, 111.2],
            [8, 108.8],
            [14, 106.4],
            [19, 104.6],
            [23, 103.7],
            [26, 103.6],
          ],
          label: "50 EMA",
          tone: "muted",
        },
        { type: "marker", i: 21, at: "h", label: "break", tone: "up" },
      ],
    }),

    triangle: chart({
      bars: bars(
        [
          [0, 104],
          [3, 111.6],
          [7, 100.4],
          [11, 110.2],
          [15, 102.2],
          [19, 108.7],
          [23, 104],
          [26, 107.4],
          [28, 105.8],
          [30, 110.5],
          [33, 113],
        ],
        {
          seed: 34,
          swings: false,
          touches: [
            { i: 3, price: 112, side: "high" },
            { i: 11, price: 110.54, side: "high" },
            { i: 19, price: 109.08, side: "high" },
            { i: 26, price: 107.8, side: "high" },
            { i: 7, price: 100, side: "low" },
            { i: 15, price: 101.8, side: "low" },
            { i: 23, price: 103.6, side: "low" },
          ],
          overrides: { 29: { open: 106.0, high: 109.8, low: 105.8, close: 109.6 } },
        },
      ),
      annotations: [
        { type: "line", a: [3, 112], b: [26, 107.8], extend: 3, tone: "accent" },
        { type: "line", a: [7, 100], b: [23, 103.6], extend: 6, tone: "accent" },
        { type: "marker", i: 29, at: "h", label: "breakout", tone: "up" },
      ],
    }),

    "breakout-retest": chart({
      bars: bars(
        [
          [0, 101],
          [4, 106.8],
          [7, 103],
          [11, 106.9],
          [14, 104],
          [18, 106.8],
          [20, 106],
          [21, 110.2],
          [22, 110.8],
          [25, 111.8],
          [29, 108.6],
          [30, 108.4],
          [33, 111],
          [37, 115],
        ],
        {
          seed: 35,
          swings: false,
          touches: [
            { i: 4, price: 107.4, side: "high" },
            { i: 11, price: 107.5, side: "high" },
            { i: 18, price: 107.4, side: "high" },
            { i: 7, price: 102.6, side: "low" },
            { i: 14, price: 103.6, side: "low" },
          ],
          overrides: {
            21: { open: 106.2, high: 110.4, low: 106.0, close: 110.2 },
            30: { open: 108.2, high: 108.6, low: 107.3, close: 108.5 },
          },
        },
      ),
      reveal: [21, 23, 31, 38],
      annotations: [
        { type: "zone", step: 1, from: 106.9, to: 107.9, i0: 0, i1: 21, label: "Resistance", tone: "down" },
        { type: "marker", step: 2, i: 21, at: "h", label: "breakout", tone: "up" },
        { type: "zone", step: 3, from: 106.9, to: 107.9, i0: 21, i1: 37, label: "now support", tone: "up" },
        { type: "marker", step: 3, i: 30, at: "l", label: "retest" },
        { type: "position", step: 4, i0: 30, i1: 37, entry: 108.5, stop: 106.5, target: 115 },
      ],
    }),

    "false-breakout": chart({
      bars: bars(
        [
          [0, 104],
          [5, 109.4],
          [9, 105],
          [14, 109.5],
          [18, 106],
          [21, 109],
          [22, 109],
          [23, 106.8],
          [26, 104],
          [29, 102.5],
        ],
        {
          seed: 36,
          swings: false,
          touches: [
            { i: 5, price: 109.9, side: "high" },
            { i: 14, price: 110.0, side: "high" },
            { i: 9, price: 104.6, side: "low" },
            { i: 18, price: 105.6, side: "low" },
          ],
          overrides: {
            22: { open: 109.1, high: 112.2, low: 108.8, close: 109.0 },
            23: { open: 109.0, high: 109.2, low: 106.6, close: 106.8 },
          },
        },
      ),
      annotations: [
        { type: "zone", from: 109.4, to: 110.4, label: "Resistance", tone: "down" },
        { type: "marker", i: 22, at: "h", label: "fakeout", tone: "down" },
        { type: "text", i: 27, price: 107.6, text: "chasers trapped", anchor: "middle" },
      ],
    }),

    "divergence-bear": chart({
      bars: bars(
        [
          [0, 100],
          [7, 108],
          [11, 104],
          [17, 110],
          [21, 105],
          [25, 101],
        ],
        { seed: 37 },
      ),
      annotations: [{ type: "line", a: [7, "h"], b: [17, "h"], label: "higher high", tone: "up" }],
      rsi: {
        values: series(
          [
            [0, 52],
            [7, 76],
            [11, 55],
            [17, 66],
            [21, 45],
            [25, 38],
          ],
          26,
          37,
        ),
        lines: [{ a: [7, 76], b: [17, 66], label: "lower high", tone: "down" }],
      },
    }),

    "divergence-bull": chart({
      bars: bars(
        [
          [0, 110],
          [7, 102],
          [11, 106],
          [17, 100],
          [21, 105],
          [25, 109],
        ],
        { seed: 38 },
      ),
      annotations: [{ type: "line", a: [7, "l"], b: [17, "l"], label: "lower low", tone: "down" }],
      rsi: {
        values: series(
          [
            [0, 48],
            [7, 24],
            [11, 45],
            [17, 34],
            [21, 55],
            [25, 62],
          ],
          26,
          38,
        ),
        lines: [{ a: [7, 24], b: [17, 34], label: "higher low", tone: "up" }],
      },
    }),

    "fib-retracement": chart({
      bars: bars(
        [
          [0, 100.4],
          [12, 119.6],
          [16, 113.5],
          [19, 108],
          [23, 114],
          [28, 122],
        ],
        {
          seed: 39,
          swings: false,
          touches: [
            { i: 0, price: 100, side: "low" },
            { i: 12, price: 120, side: "high" },
            { i: 19, price: 107.6, side: "low" },
          ],
        },
      ),
      annotations: [
        {
          type: "path",
          dashed: true,
          tone: "muted",
          points: [
            [0, "l"],
            [12, "h"],
          ],
        },
        { type: "zone", from: 107.64, to: 110, i0: 12, i1: 28, tone: "accent" },
        { type: "hline", price: 120, i0: 12, i1: 28, tone: "muted", label: "0" },
        { type: "hline", price: 112.36, i0: 12, i1: 28, tone: "muted", dashed: true, label: "0.382" },
        { type: "hline", price: 110, i0: 12, i1: 28, dashed: true, label: "0.5" },
        { type: "hline", price: 107.64, i0: 12, i1: 28, dashed: true, label: "0.618" },
        { type: "hline", price: 100, i0: 0, i1: 28, tone: "muted", label: "1" },
        { type: "marker", i: 19, at: "l", label: "bounce", tone: "up" },
      ],
    }),

    "stop-target": chart({
      bars: bars(
        [
          [0, 104],
          [6, 101.5],
          [10, 103.4],
          [13, 102.6],
          [14, 103],
          [20, 108.5],
          [24, 109.4],
        ],
        { seed: 40, swings: false },
      ),
      annotations: [{ type: "position", i0: 14, i1: 24, entry: 103, stop: 101, target: 109 }],
    }),

    "stop-placement": chart({
      bars: bars(
        [
          [0, 112],
          [8, 104],
          [11, 104.1],
          [14, 105.4],
          [20, 110],
          [24, 111.2],
        ],
        {
          seed: 41,
          swings: false,
          overrides: { 11: { open: 103.8, high: 104.3, low: 101.6, close: 104.1 } },
        },
      ),
      annotations: [
        { type: "zone", from: 102.0, to: 103.2, label: "Support", tone: "up" },
        { type: "zone", from: 112.4, to: 113.4, label: "Next resistance", tone: "down" },
        { type: "hline", price: 112.0, i0: 12, i1: 24, tone: "up", label: "target" },
        { type: "hline", price: 104.4, i0: 12, i1: 24, label: "entry" },
        { type: "hline", price: 102.7, i0: 12, i1: 24, dashed: true, tone: "muted", label: "too tight" },
        { type: "hline", price: 101.1, i0: 12, i1: 24, tone: "down", label: "stop" },
        { type: "marker", i: 11, at: "l", label: "wick" },
      ],
    }),

    "confluence-stack": chart({
      bars: bars(
        [
          [0, 100],
          [10, 117],
          [14, 111.5],
          [17, 108],
          [18, 107.0],
          [19, 108.7],
          [23, 113],
          [28, 118],
        ],
        {
          seed: 42,
          swings: false,
          touches: [
            { i: 0, price: 99.6, side: "low" },
            { i: 10, price: 117.2, side: "high" },
          ],
          overrides: {
            18: { open: 107.8, high: 108.0, low: 106.6, close: 107.0 },
            19: { open: 106.9, high: 108.9, low: 106.4, close: 108.7 },
          },
        },
      ),
      annotations: [
        { type: "zone", from: 105.9, to: 107.6, label: "weekly support", tone: "up" },
        {
          type: "curve",
          points: [
            [0, 97.5],
            [10, 104.4],
            [19, 106.9],
            [28, 110.8],
          ],
          label: "50 EMA",
          tone: "accent",
        },
        { type: "line", a: [0, 99.6], b: [19, 106.4], extend: 6, label: "trend line", dashed: true },
        { type: "hline", price: 106.6, i0: 10, i1: 28, dashed: true, tone: "muted", label: "0.618 fib" },
        { type: "box", i0: 18, i1: 19, label: "engulfing", tone: "up" },
      ],
    }),

    "tf-confluence": {
      kind: "panels",
      panels: [
        {
          title: "1W",
          step: 1,
          chart: {
            bars: bars(
              [
                [0, 100],
                [5, 108],
                [8, 104],
                [12, 108.2],
                [15, 103.5],
                [19, 112],
                [22, 108.1],
                [26, 114],
                [30, 108.3],
                [32, 109],
              ],
              {
                seed: 43,
                swings: false,
                touches: [
                  { i: 5, price: 108.5, side: "high" },
                  { i: 12, price: 108.6, side: "high" },
                  { i: 22, price: 107.5, side: "low" },
                  { i: 30, price: 107.6, side: "low" },
                ],
              },
            ),
            annotations: [{ type: "zone", step: 1, from: 107.3, to: 108.7, label: "weekly zone", tone: "up" }],
          },
        },
        {
          title: "1D",
          step: 2,
          chart: {
            bars: bars(
              [
                [0, 114],
                [8, 109.2],
                [10, 108.9],
                [11, 108.5],
                [12, 108.3],
                [13, 107.9],
                [14, 109.8],
                [18, 111.6],
              ],
              {
                seed: 44,
                swings: false,
                overrides: {
                  11: { open: 108.8, high: 109.0, low: 107.2, close: 108.5 },
                  12: { open: 108.5, high: 108.9, low: 107.3, close: 108.3 },
                  13: { open: 108.3, high: 108.6, low: 107.7, close: 107.9 },
                  14: { open: 107.8, high: 110.0, low: 107.6, close: 109.8 },
                },
              },
            ),
            annotations: [
              { type: "zone", step: 2, from: 107.3, to: 108.7, tone: "up" },
              { type: "marker", step: 2, i: 11, at: "l" },
              { type: "marker", step: 2, i: 12, at: "l", label: "wicks" },
              { type: "box", step: 2, i0: 13, i1: 14, label: "engulfing", tone: "up" },
            ],
          },
        },
        {
          title: "1H",
          step: 3,
          chart: {
            bars: bars(
              [
                [0, 111],
                [4, 109.6],
                [6, 110.1],
                [10, 108.6],
                [12, 109.2],
                [15, 108.2],
                [16, 108.4],
                [17, 109.9],
                [21, 111.5],
                [24, 112.4],
              ],
              {
                seed: 45,
                swings: false,
                touches: [
                  { i: 6, price: 110.4, side: "high" },
                  { i: 12, price: 109.5, side: "high" },
                  { i: 15, price: 107.9, side: "low" },
                ],
                overrides: { 17: { open: 108.4, high: 110.0, low: 108.3, close: 109.9 } },
              },
            ),
            annotations: [
              { type: "line", step: 3, a: [0, 111.3], b: [12, 109.5], extend: 6, dashed: true, label: "trend line" },
              {
                type: "curve",
                step: 3,
                points: [
                  [0, 111.8],
                  [6, 110.8],
                  [12, 109.6],
                  [16, 109.1],
                  [20, 109.6],
                  [24, 110.6],
                ],
                label: "50 EMA",
                tone: "accent",
              },
              { type: "marker", step: 3, i: 17, at: "h", label: "trigger", tone: "up" },
              { type: "hline", step: 4, price: 109.9, i0: 17, i1: 24, label: "entry" },
              { type: "hline", step: 4, price: 107.5, i0: 17, i1: 24, tone: "down", label: "stop" },
              { type: "text", step: 4, i: 20.5, price: 113.4, text: "target 1:3 ↑", anchor: "middle" },
            ],
          },
        },
      ],
    },

    "tf-conflict": {
      kind: "panels",
      panels: [
        {
          title: "Weekly · bearish",
          chart: {
            bars: bars(
              [
                [0, 120],
                [6, 112],
                [9, 115],
                [15, 106],
                [18, 109.4],
                [20, 108.2],
                [21, 109],
                [22, 105.8],
              ],
              {
                seed: 46,
                overrides: {
                  21: { open: 108.0, high: 109.2, low: 107.8, close: 109.0 },
                  22: { open: 109.3, high: 109.5, low: 105.6, close: 105.8 },
                },
              },
            ),
            annotations: [
              {
                type: "path",
                dashed: true,
                tone: "muted",
                points: [
                  [0, "h"],
                  [6, "l"],
                  [9, "h"],
                  [15, "l"],
                  [18, "h"],
                ],
              },
              { type: "box", i0: 21, i1: 22, label: "bearish engulfing", tone: "down" },
            ],
          },
        },
        {
          title: "Daily · bullish",
          chart: {
            bars: bars(
              [
                [0, 100],
                [6, 104],
                [9, 102.4],
                [15, 106.5],
                [18, 105],
                [24, 109],
              ],
              { seed: 47 },
            ),
            annotations: [
              {
                type: "path",
                dashed: true,
                tone: "muted",
                points: [
                  [0, "l"],
                  [6, "h"],
                  [9, "l"],
                  [15, "h"],
                  [18, "l"],
                  [24, "h"],
                ],
              },
              { type: "marker", i: 18, at: "l", label: "HL" },
              { type: "marker", i: 24, at: "h", label: "HH", tone: "up" },
            ],
          },
        },
      ],
    },

    "trend-combo": chart({
      bars: bars(
        [
          [0, 100],
          [5, 106],
          [8, 103.5],
          [13, 109],
          [16, 107],
          [19, 109],
          [20, 112.4],
          [22, 113.4],
          [26, 110.6],
          [28, 109.7],
          [29, 111.4],
          [30, 111.6],
          [35, 116.5],
          [38, 118],
        ],
        {
          seed: 48,
          swings: false,
          touches: [
            { i: 5, price: 106.5, side: "high" },
            { i: 13, price: 109.5, side: "high" },
            { i: 19, price: 109.4, side: "high" },
            { i: 8, price: 103.1, side: "low" },
            { i: 16, price: 106.6, side: "low" },
            { i: 22, price: 113.8, side: "high" },
            { i: 25, price: 112.0, side: "high" },
            { i: 28, price: 109.4, side: "low" },
          ],
          overrides: {
            20: { open: 109.1, high: 112.6, low: 108.9, close: 112.4 },
            29: { open: 109.6, high: 111.6, low: 109.3, close: 111.4 },
          },
        },
      ),
      reveal: [20, 23, 29, 30, 39],
      annotations: [
        {
          type: "path",
          step: 1,
          dashed: true,
          tone: "muted",
          points: [
            [0, "l"],
            [5, "h"],
            [8, "l"],
            [13, "h"],
            [16, "l"],
          ],
        },
        {
          type: "curve",
          step: 1,
          points: [
            [0, 97.5],
            [8, 101.6],
            [16, 105.2],
            [22, 107.9],
            [28, 109.5],
            [32, 110.8],
            [38, 113.6],
          ],
          label: "50 EMA",
          tone: "accent",
        },
        { type: "zone", step: 1, from: 108.9, to: 109.9, i0: 11, i1: 20, label: "Resistance", tone: "down" },
        { type: "marker", step: 2, i: 20, at: "h", label: "breakout", tone: "up" },
        { type: "zone", step: 3, from: 108.9, to: 109.9, i0: 20, i1: 38, label: "now support", tone: "up" },
        { type: "line", step: 3, a: [22, "h"], b: [25, "h"], extend: 4.5, dashed: true },
        { type: "marker", step: 4, i: 29, at: "h", label: "trigger", tone: "up" },
        { type: "position", step: 5, i0: 29, i1: 38, entry: 111.4, stop: 108.5, target: 120 },
      ],
    }),

    "reversal-combo": chart({
      bars: bars(
        [
          [0, 100],
          [3, 101.9],
          [6, 105],
          [9, 104.4],
          [13, 108.6],
          [15, 106.9],
          [18, 110.8],
          [19, 111.9],
          [20, 111.4],
          [22, 109.9],
          [25, 112.3],
          [26, 111.6],
          [27, 111.2],
          [28, 108.6],
          [29, 108.3],
          [31, 108.9],
          [35, 105.5],
          [38, 104.6],
        ],
        {
          seed: 49,
          swings: false,
          touches: [
            { i: 3, price: 101.5, side: "low" },
            { i: 9, price: 104, side: "low" },
            { i: 15, price: 106.5, side: "low" },
            { i: 22, price: 109.42, side: "low" },
          ],
          overrides: {
            19: { open: 111.0, high: 113.6, low: 110.8, close: 111.9 },
            20: { open: 111.9, high: 113.5, low: 111.2, close: 111.4 },
            25: { open: 111.6, high: 113.5, low: 111.3, close: 112.3 },
            26: { open: 112.3, high: 113.3, low: 111.5, close: 111.6 },
            28: { open: 111.3, high: 111.5, low: 108.4, close: 108.6 },
            31: { open: 108.7, high: 109.4, low: 108.5, close: 108.9 },
          },
        },
      ),
      reveal: [22, 28, 30, 39],
      annotations: [
        { type: "zone", step: 1, from: 112.7, to: 113.8, i0: 12, i1: 38, label: "monthly resistance", tone: "down" },
        { type: "marker", step: 1, i: 19, at: "h" },
        { type: "marker", step: 1, i: 20, at: "h", label: "rejected" },
        { type: "hline", step: 2, price: 109.42, i0: 22, i1: 38, dashed: true, label: "neckline" },
        { type: "marker", step: 2, i: 25, at: "h", label: "top 2", tone: "down" },
        { type: "line", step: 3, a: [3, 101.5], b: [15, 106.5], extend: 14, label: "trend line" },
        {
          type: "curve",
          step: 3,
          points: [
            [0, 98],
            [10, 102.8],
            [20, 107.6],
            [26, 109.6],
            [30, 109.9],
            [38, 108.6],
          ],
          label: "50 EMA",
          tone: "accent",
        },
        { type: "marker", step: 3, i: 28, at: "l", label: "momentum break", tone: "down" },
        { type: "zone", step: 4, from: 103.9, to: 104.6, i0: 26, i1: 38, label: "minor support", tone: "up" },
        { type: "position", step: 4, i0: 31, i1: 38, entry: 108.9, stop: 110.0, target: 104.4 },
      ],
    }),

    "pivot-levels": chart({
      bars: bars(
        [
          [0, 108.2],
          [5, 107.3],
          [10, 110.5],
          [15, 113.7],
          [18, 111.6],
          [22, 107.4],
          [26, 110],
          [30, 113.8],
          [34, 112],
        ],
        {
          seed: 50,
          swings: false,
          touches: [
            { i: 5, price: 107.05, side: "low" },
            { i: 22, price: 107.1, side: "low" },
            { i: 15, price: 113.9, side: "high" },
            { i: 30, price: 113.95, side: "high" },
          ],
        },
      ),
      annotations: [
        { type: "hline", price: 119, tone: "muted", dashed: true, label: "R2 119" },
        { type: "hline", price: 114, tone: "down", dashed: true, label: "R1 114" },
        { type: "hline", price: 107, tone: "accent", label: "P 107" },
        { type: "hline", price: 102, tone: "up", dashed: true, label: "S1 102" },
        { type: "hline", price: 95, tone: "muted", dashed: true, label: "S2 95" },
        { type: "marker", i: 5, at: "l" },
        { type: "marker", i: 22, at: "l", label: "holds P" },
        { type: "marker", i: 15, at: "h" },
        { type: "marker", i: 30, at: "h", label: "rejects R1" },
      ],
    }),

    "pivot-entry": chart({
      bars: bars(
        [
          [0, 102.8],
          [3, 101.9],
          [7, 104.2],
          [10, 103.3],
          [14, 105.8],
          [17, 105],
          [20, 106.8],
          [21, 106.9],
          [22, 106.4],
          [23, 106.1],
          [24, 104.9],
          [25, 105.3],
          [29, 101.6],
          [33, 98.4],
          [35, 97.9],
        ],
        {
          seed: 51,
          swings: false,
          touches: [
            { i: 3, price: 101.7, side: "low" },
            { i: 10, price: 103.15, side: "low" },
            { i: 17, price: 104.6, side: "low" },
          ],
          overrides: {
            21: { open: 106.6, high: 108.1, low: 106.3, close: 106.9 },
            22: { open: 106.9, high: 108.0, low: 106.2, close: 106.4 },
            24: { open: 106.2, high: 106.4, low: 104.7, close: 104.9 },
          },
        },
      ),
      reveal: [21, 24, 26, 36],
      annotations: [
        { type: "hline", step: 1, price: 107.6, tone: "down", dashed: true, label: "R1" },
        { type: "hline", step: 1, price: 102.2, tone: "accent", label: "P" },
        { type: "hline", step: 1, price: 97.6, tone: "up", dashed: true, label: "S1" },
        {
          type: "curve",
          step: 2,
          points: [
            [0, 110.2],
            [8, 109.2],
            [16, 108.3],
            [22, 107.7],
            [28, 106.9],
            [35, 105.9],
          ],
          label: "50 EMA",
          tone: "muted",
        },
        { type: "marker", step: 2, i: 21, at: "h", label: "R1 + EMA reject", tone: "down" },
        { type: "line", step: 3, a: [3, 101.7], b: [17, 104.6], extend: 8, dashed: true },
        { type: "box", step: 3, i0: 22, i1: 25, label: "5m trigger" },
        { type: "position", step: 4, i0: 24, i1: 35, entry: 104.9, stop: 108.4, target: 97.8 },
      ],
    }),

    "live-session": chart({
      bars: bars(
        [
          [0, 100],
          [6, 105.5],
          [9, 104],
          [14, 108.5],
          [15, 108.6],
          [16, 109.6],
          [17, 110.1],
          [18, 110.4],
          [19, 110.5],
          [20, 110.3],
        ],
        {
          seed: 52,
          swings: false,
          overrides: {
            16: { open: 108.6, high: 109.9, low: 108.4, close: 109.6 },
            17: { open: 109.6, high: 110.7, low: 109.4, close: 110.1 },
            18: { open: 110.1, high: 111.1, low: 109.9, close: 110.4 },
            19: { open: 110.4, high: 111.3, low: 110.1, close: 110.5 },
            20: { open: 110.5, high: 111.2, low: 110.0, close: 110.3 },
          },
        },
      ),
      extra: 7,
      annotations: [
        { type: "zone", from: 110.8, to: 111.8, i0: 8, i1: 27, label: "key level", tone: "down" },
        { type: "text", i: 24, price: 108.6, text: "what now?", anchor: "middle" },
        { type: "live" },
      ],
    }),

    "scaling-in": chart({
      bars: bars(
        [
          [0, 101],
          [3, 100.7],
          [4, 102.4],
          [10, 108],
          [14, 106.4],
          [16, 106.8],
          [22, 113],
          [24, 114],
        ],
        {
          seed: 53,
          swings: false,
          touches: [
            { i: 3, price: 100.3, side: "low" },
            { i: 14, price: 105.9, side: "low" },
          ],
        },
      ),
      annotations: [
        { type: "hline", price: 100.0, i0: 4, i1: 13, dashed: true, tone: "muted", label: "T1 stop" },
        { type: "hline", price: 102.4, i0: 4, i1: 24, label: "T1 entry" },
        { type: "hline", price: 104.0, i0: 14, i1: 24, dashed: true, tone: "up", label: "T1 stop, moved" },
        { type: "hline", price: 105.6, i0: 16, i1: 24, dashed: true, tone: "down", label: "T2 stop" },
        { type: "hline", price: 106.8, i0: 16, i1: 24, label: "T2 entry" },
        { type: "marker", i: 4, at: "l", label: "T1" },
        { type: "marker", i: 16, at: "l", label: "T2" },
      ],
    }),
  };
}

let cache: Record<FigureId, FigureDef> | null = null;
export function getFigure(id: FigureId): FigureDef {
  cache ??= build();
  return cache[id];
}

/** How many walkthrough steps a figure supports (0 = static). */
export function figureSteps(id: FigureId): number {
  const def = getFigure(id);
  if (def.kind === "chart") return def.chart.reveal?.length ?? 0;
  if (def.kind === "panels") return Math.max(0, ...def.panels.map((p) => p.step ?? 0));
  return 0;
}
