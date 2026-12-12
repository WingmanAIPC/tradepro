import { pathBars, shapes, type Bar } from "@/lib/market/synthetic";
import { seeded, shuffle } from "@/lib/utils";

/* ───────────────────────── patterns ───────────────────────── */

export type PatternId =
  | "hammer"
  | "shooting-star"
  | "bull-engulf"
  | "bear-engulf"
  | "doji"
  | "bull-momentum"
  | "bear-momentum"
  | "shrinking"
  | "double-top"
  | "double-bottom"
  | "head-shoulders"
  | "inverse-hs"
  | "rising-wedge"
  | "falling-wedge"
  | "triangle";

export const PATTERNS: Record<PatternId, { name: string; group: "candle" | "chart"; bias: "Bullish" | "Bearish" | "Neutral"; tip: string; lesson: string }> = {
  hammer: {
    name: "Hammer (pin bar)",
    group: "candle",
    bias: "Bullish",
    tip: "Long lower wick, small body near the top: sellers pushed down and buyers slammed it back.",
    lesson: "candle-signals",
  },
  "shooting-star": {
    name: "Shooting star",
    group: "candle",
    bias: "Bearish",
    tip: "Long upper wick, small body near the bottom: buyers failed and sellers took over.",
    lesson: "candle-signals",
  },
  "bull-engulf": {
    name: "Bullish engulfing",
    group: "candle",
    bias: "Bullish",
    tip: "A green body that completely swallows the previous red body.",
    lesson: "candle-signals",
  },
  "bear-engulf": {
    name: "Bearish engulfing",
    group: "candle",
    bias: "Bearish",
    tip: "A red body that completely swallows the previous green body.",
    lesson: "candle-signals",
  },
  doji: {
    name: "Doji",
    group: "candle",
    bias: "Neutral",
    tip: "Open and close almost equal, wicks both ways: indecision.",
    lesson: "candle-signals",
  },
  "bull-momentum": {
    name: "Bullish momentum candle",
    group: "candle",
    bias: "Bullish",
    tip: "A big full-bodied candle with tiny wicks breaking out of a quiet range.",
    lesson: "candle-signals",
  },
  "bear-momentum": {
    name: "Bearish momentum candle",
    group: "candle",
    bias: "Bearish",
    tip: "A big full-bodied red candle with tiny wicks: sellers in control.",
    lesson: "candle-signals",
  },
  shrinking: {
    name: "Shrinking candles",
    group: "candle",
    bias: "Neutral",
    tip: "Each candle in the push is smaller than the last: momentum is fading.",
    lesson: "candle-signals",
  },
  "double-top": {
    name: "Double top",
    group: "chart",
    bias: "Bearish",
    tip: "Two failed pushes at the same high, then a break of the low between them.",
    lesson: "chart-patterns",
  },
  "double-bottom": {
    name: "Double bottom",
    group: "chart",
    bias: "Bullish",
    tip: "Two holds at the same low, then a break of the high between them.",
    lesson: "chart-patterns",
  },
  "head-shoulders": {
    name: "Head & shoulders",
    group: "chart",
    bias: "Bearish",
    tip: "Shoulder, higher head, lower shoulder, then a break of the neckline.",
    lesson: "chart-patterns",
  },
  "inverse-hs": {
    name: "Inverse head & shoulders",
    group: "chart",
    bias: "Bullish",
    tip: "The upside-down version: a lower low (head) between two higher lows.",
    lesson: "chart-patterns",
  },
  "rising-wedge": {
    name: "Rising wedge",
    group: "chart",
    bias: "Bearish",
    tip: "Higher highs and higher lows squeezing together: buyers are tiring.",
    lesson: "chart-patterns",
  },
  "falling-wedge": {
    name: "Falling wedge",
    group: "chart",
    bias: "Bullish",
    tip: "Lower highs and lower lows squeezing together: sellers are tiring.",
    lesson: "chart-patterns",
  },
  triangle: {
    name: "Triangle",
    group: "chart",
    bias: "Neutral",
    tip: "Price coils tighter and tighter, then expands out of the squeeze.",
    lesson: "chart-patterns",
  },
};

export const PATTERN_IDS = Object.keys(PATTERNS) as PatternId[];

type Pts = [number, number][];

function jitter(points: Pts, rand: () => number, amount: number): Pts {
  return points.map(([i, p], k) => [i, k === 0 ? p : p + (rand() - 0.5) * 2 * amount]);
}

function mirror(points: Pts, around = 100): Pts {
  return points.map(([i, p]) => [i, around * 2 - p]);
}

/** Build a pattern with some randomness. `focus` is the bar range that forms it. */
export function makePattern(id: PatternId, seed: number): { bars: Bar[]; focus: [number, number] } {
  const rand = seeded(seed);
  const R = 12;
  const trendDown: Pts = [
    [0, 112],
    [6, 108 + rand() * 2],
    [10, 106],
    [16, 101],
  ];
  const trendUp: Pts = mirror(trendDown);
  const base = { seed, noise: 0.012, wick: 0.012 };

  const candle = (points: Pts, overrides: Parameters<typeof pathBars>[0]["overrides"], focus: [number, number]) => ({
    bars: pathBars({ ...base, points: [...jitter(points, rand, 0.8), [17, points[points.length - 1][1]]], overrides }),
    focus,
  });

  switch (id) {
    case "hammer":
      return candle(trendDown, { 17: shapes.hammer(R * (0.38 + rand() * 0.12), rand() > 0.3) }, [17, 17]);
    case "shooting-star":
      return candle(trendUp, { 17: shapes.shootingStar(R * (0.38 + rand() * 0.12), rand() > 0.3) }, [17, 17]);
    case "bull-engulf":
      return candle(trendDown, { 16: shapes.small(R * 0.32, false), 17: shapes.engulf(R * (0.3 + rand() * 0.1), true) }, [16, 17]);
    case "bear-engulf":
      return candle(trendUp, { 16: shapes.small(R * 0.32, true), 17: shapes.engulf(R * (0.3 + rand() * 0.1), false) }, [16, 17]);
    case "doji":
      return candle(rand() > 0.5 ? trendUp : trendDown, { 17: shapes.doji(R * (0.28 + rand() * 0.1)) }, [17, 17]);
    case "bull-momentum": {
      const range: Pts = [
        [0, 100],
        [4, 102],
        [8, 99],
        [12, 101.5],
        [16, 100],
      ];
      return candle(range, { 17: shapes.marubozu(R * (0.45 + rand() * 0.15), true) }, [17, 17]);
    }
    case "bear-momentum": {
      const range: Pts = [
        [0, 100],
        [4, 98],
        [8, 101],
        [12, 98.5],
        [16, 100],
      ];
      return candle(range, { 17: shapes.marubozu(R * (0.45 + rand() * 0.15), false) }, [17, 17]);
    }
    case "shrinking": {
      const up = rand() > 0.5;
      const pts: Pts = up
        ? [
            [0, 96],
            [8, 99],
            [12, 98],
          ]
        : [
            [0, 104],
            [8, 101],
            [12, 102],
          ];
      const s = R * 0.42;
      return {
        bars: pathBars({
          ...base,
          points: [...jitter(pts, rand, 0.6), [17, up ? 110 : 90]],
          overrides: {
            13: shapes.marubozu(s, up),
            14: shapes.marubozu(s * 0.7, up),
            15: shapes.small(s * 1.6, up),
            16: shapes.small(s * 1.05, up),
            17: shapes.small(s * 0.6, up),
          },
        }),
        focus: [13, 17],
      };
    }
    case "double-top":
    case "double-bottom": {
      const pts: Pts = [
        [0, 88],
        [12, 100],
        [19, 93 - rand() * 1.5],
        [27, 100],
        [35, 91],
        [42, 86],
        [46, 87],
      ];
      const p = id === "double-top" ? pts : mirror(pts);
      const peak = id === "double-top" ? 100.6 : 99.4;
      const side = id === "double-top" ? "high" : "low";
      return {
        bars: pathBars({
          ...base,
          points: jitter(p, rand, 0.7).map(([i, v], k) => (k === 1 || k === 3 ? [i, p[k][1]] : [i, v])) as Pts,
          touches: [
            { i: 12, price: peak, side },
            { i: 27, price: peak + (rand() - 0.5) * 0.4, side },
          ],
        }),
        focus: [9, 37],
      };
    }
    case "head-shoulders":
    case "inverse-hs": {
      const pts: Pts = [
        [0, 86],
        [9, 96],
        [15, 91],
        [23, 104],
        [30, 91.2],
        [37, 96.5],
        [43, 90],
        [49, 84],
        [52, 85],
      ];
      return { bars: pathBars({ ...base, points: jitter(id === "head-shoulders" ? pts : mirror(pts), rand, 0.6) }), focus: [7, 45] };
    }
    case "rising-wedge":
    case "falling-wedge": {
      const pts: Pts = [
        [0, 88],
        [6, 96],
        [10, 93],
        [16, 100],
        [20, 97.6],
        [25, 102.4],
        [28, 100.6],
        [32, 103.6],
        [35, 102.6],
        [40, 95],
        [46, 90],
      ];
      return { bars: pathBars({ ...base, noise: 0.009, points: jitter(id === "rising-wedge" ? pts : mirror(pts), rand, 0.35) }), focus: [3, 37] };
    }
    case "triangle": {
      const up = rand() > 0.5;
      const pts: Pts = [
        [0, 92],
        [6, 106],
        [12, 94],
        [18, 104],
        [23, 96],
        [28, 102.5],
        [32, 97.5],
        [35, 100.8],
        [37, 99],
      ];
      const out: Pts = [...pts, up ? [44, 110] : [44, 88], up ? [47, 109] : [47, 89]];
      return { bars: pathBars({ ...base, noise: 0.009, points: jitter(out, rand, 0.35) }), focus: [4, 38] };
    }
  }
}

export interface PatternRound {
  id: PatternId;
  bars: Bar[];
  focus: [number, number];
  options: PatternId[];
}

/** One trainer question: a pattern plus three plausible wrong answers. */
export function makePatternRound(seed: number, previous?: PatternId): PatternRound {
  const rand = seeded(seed);
  const pool = PATTERN_IDS.filter((p) => p !== previous);
  const id = pool[Math.floor(rand() * pool.length)];
  const group = PATTERNS[id].group;
  const distractors = shuffle(
    PATTERN_IDS.filter((p) => p !== id && PATTERNS[p].group === group),
    rand,
  ).slice(0, 3);
  const { bars, focus } = makePattern(id, seed * 7 + 13);
  return { id, bars, focus, options: shuffle([id, ...distractors], rand) };
}

/* ───────────────────────── support / resistance rounds ───────────────────────── */

export interface LevelRound {
  bars: Bar[];
  level: number;
  kind: "support" | "resistance";
  touches: number[];
}

/** A chart where price keeps reacting at one hidden horizontal level. */
export function makeLevelRound(seed: number): LevelRound {
  const rand = seeded(seed);
  const kind: LevelRound["kind"] = rand() > 0.5 ? "resistance" : "support";
  const L = 100;
  const away = () => 6 + rand() * 5;
  const pts: Pts = [[0, L - 9 - rand() * 4]];
  const touches: number[] = [];
  let i = 0;
  const count = 3 + Math.floor(rand() * 2);
  for (let k = 0; k < count; k++) {
    i += 9 + Math.floor(rand() * 5);
    pts.push([i, L - 0.4]);
    touches.push(i);
    i += 5 + Math.floor(rand() * 4);
    pts.push([i, L - away()]);
  }
  // Final leg: either breaks out or rolls over again.
  i += 8;
  pts.push([i, rand() > 0.5 ? L + 5 : L - 3]);
  const base = kind === "resistance" ? pts : mirror(pts, L);
  const bars = pathBars({
    seed: seed * 3 + 1,
    points: jitter(base, rand, 0.9).map(([x, y], k) => (touches.includes(x) ? [x, base[k][1]] : [x, y])) as Pts,
    noise: 0.016,
    wick: 0.016,
    touches: touches.map((t) => ({
      i: t,
      price: L + (kind === "resistance" ? 1 : -1) * (0.25 + (rand() - 0.5) * 0.5),
      side: kind === "resistance" ? ("high" as const) : ("low" as const),
    })),
  });
  // Scale to a random price so every round looks different.
  const scale = [0.42, 0.9, 1.35, 2.2, 4.1][Math.floor(rand() * 5)];
  const scaled = bars.map((b) => ({ ...b, open: b.open * scale, high: b.high * scale, low: b.low * scale, close: b.close * scale }));
  return { bars: scaled, level: L * scale, kind, touches };
}

/** 0–100: how close a guess is to the true level, relative to the chart's range. */
export function levelScore(guess: number, round: LevelRound) {
  const hi = Math.max(...round.bars.map((b) => b.high));
  const lo = Math.min(...round.bars.map((b) => b.low));
  const err = Math.abs(guess - round.level) / (hi - lo || 1);
  return Math.round(Math.max(0, 1 - err / 0.14) * 100);
}
