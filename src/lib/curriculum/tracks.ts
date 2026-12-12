import type { Track, TrackId } from "./types";

export const TRACKS: Track[] = [
  {
    id: "foundations",
    title: "Foundations",
    tagline: "Start here",
    description: "What trading is, how prices are quoted, and how to read a candle.",
    icon: "compass",
  },
  {
    id: "structure",
    title: "Market Structure",
    tagline: "Trends & swings",
    description: "Read trends, ranges and the moment a trend turns.",
    icon: "waves",
  },
  {
    id: "levels",
    title: "The 5 Keys",
    tagline: "Support & resistance",
    description: "Find the levels that matter and confirm them across time frames.",
    icon: "layers",
  },
  {
    id: "price-action",
    title: "Price Action",
    tagline: "Candles & patterns",
    description: "Wicks, engulfings, chart patterns, breakouts and divergence.",
    icon: "flame",
  },
  {
    id: "risk",
    title: "Risk Management",
    tagline: "Protect the account",
    description: "The 1% rule, risk:reward, position sizing and leverage.",
    icon: "shield",
  },
  {
    id: "mindset",
    title: "Mindset",
    tagline: "Psychology & process",
    description: "Master emotions, audit every trade and learn from a journal.",
    icon: "brain",
  },
  {
    id: "strategies",
    title: "Strategies",
    tagline: "The combos",
    description: "The Dynamic Trend Combo, Dynamic Reversal Combo and handling conflict.",
    icon: "target",
  },
  {
    id: "intraday",
    title: "Day Trading",
    tagline: "Intraday execution",
    description: "Pivot points, pivot entries, EMA crosses, scaling in and real-time thinking.",
    icon: "zap",
  },
  {
    id: "mastery",
    title: "Mastery",
    tagline: "Go live, the smart way",
    description: "Your practice plan, the move from demo to live, and the capstone.",
    icon: "crown",
  },
];

export const TRACK_BY_ID = Object.fromEntries(TRACKS.map((t) => [t.id, t])) as Record<TrackId, Track>;
