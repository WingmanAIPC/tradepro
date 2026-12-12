export type TrackId = "foundations" | "structure" | "levels" | "price-action" | "risk" | "mindset" | "strategies" | "intraday" | "mastery";

export type IconName = "compass" | "waves" | "layers" | "flame" | "shield" | "brain" | "target" | "zap" | "crown";

export interface Track {
  id: TrackId;
  title: string;
  tagline: string;
  description: string;
  icon: IconName;
}

export type FigureId =
  | "long-vs-short"
  | "candle-anatomy"
  | "candles-merge"
  | "market-sessions"
  | "uptrend"
  | "downtrend"
  | "range"
  | "trend-change"
  | "sr-basic"
  | "sr-flip"
  | "sr-zone"
  | "wick-rejection"
  | "engulfing-bull"
  | "engulfing-bear"
  | "momentum-candle"
  | "shrinking-candles"
  | "doji"
  | "double-top"
  | "double-bottom"
  | "head-shoulders"
  | "inverse-hs"
  | "rising-wedge"
  | "falling-wedge"
  | "triangle"
  | "breakout-retest"
  | "false-breakout"
  | "divergence-bear"
  | "divergence-bull"
  | "ema-dynamic"
  | "trendline"
  | "fib-retracement"
  | "confluence-stack"
  | "stop-target"
  | "stop-placement"
  | "tf-confluence"
  | "tf-conflict"
  | "chop"
  | "trend-combo"
  | "reversal-combo"
  | "pivot-levels"
  | "pivot-entry"
  | "ema-cross"
  | "scaling-in"
  | "live-session";

export type WidgetId =
  | "candle-builder"
  | "pip-calculator"
  | "timeframe-zoom"
  | "sr-spotter"
  | "drawdown-sim"
  | "rr-visualizer"
  | "expectancy"
  | "position-size"
  | "leverage-sim"
  | "pivot-calculator"
  | "confluence-meter"
  | "pre-trade"
  | "ema-explorer"
  | "plan-builder";

export interface Question {
  prompt: string;
  options: string[];
  answer: number;
  explain: string;
  figure?: FigureId;
}

export interface ScenarioChoice {
  label: string;
  verdict: "good" | "ok" | "bad";
  feedback: string;
}

export type Block =
  | { kind: "p"; text: string }
  | { kind: "list"; items: string[]; ordered?: boolean }
  | { kind: "callout"; tone: "key" | "tip" | "warn" | "quote"; title?: string; text: string }
  | { kind: "figure"; figure: FigureId; caption?: string }
  | { kind: "figures"; items: { figure: FigureId; caption: string }[] }
  | { kind: "widget"; widget: WidgetId }
  | { kind: "check"; question: Question }
  | { kind: "compare"; left: { title: string; items: string[] }; right: { title: string; items: string[] } }
  | { kind: "steps"; items: { title: string; text: string }[] }
  | { kind: "stats"; items: { label: string; value: string; hint?: string }[] }
  | { kind: "formula"; lines: string[]; note?: string }
  | { kind: "terms"; items: { term: string; def: string }[] }
  | { kind: "scenario"; prompt: string; choices: ScenarioChoice[] }
  | { kind: "walkthrough"; figure: FigureId; steps: { title: string; text: string }[] }
  | { kind: "practice"; label: string; href: string; text: string };

export interface Section {
  title: string;
  blocks: Block[];
}

export interface Lesson {
  id: string;
  track: TrackId;
  title: string;
  subtitle: string;
  minutes: number;
  xp: number;
  prereqs: string[];
  /** Where the idea comes from in the source masterclass (for cross-reference). */
  ref: string;
  objectives: string[];
  sections: Section[];
  quiz: Question[];
}
