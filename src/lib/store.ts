"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useSyncExternalStore } from "react";
import { LESSON_BY_ID, LESSONS_BY_TRACK, type TrackId } from "@/lib/curriculum";
import { todayKey, uid } from "@/lib/utils";

/* ───────────────────────── types ───────────────────────── */

export interface LessonProgress {
  /** Furthest section reached (0-based). */
  step: number;
  completedAt?: number;
  bestScore?: number;
  attempts: number;
}

export interface JournalEntry {
  id: string;
  createdAt: number;
  symbol: string;
  direction: "long" | "short";
  setup: string;
  entry: number;
  stop: number;
  target: number;
  exit?: number;
  status: "planned" | "open" | "closed";
  pros: string[];
  cons: string[];
  notes: string;
  emotion?: string;
  checklist: Record<string, boolean>;
  source?: "manual" | "replay";
}

export interface TradingPlan {
  style: "day" | "swing";
  markets: string[];
  setups: string[];
  riskPct: number;
  maxTrades: number;
  minRR: number;
  hours: string;
  rules: string[];
  updatedAt: number;
}

export interface Settings {
  candleStyle: "color" | "mono";
  unlockAll: boolean;
  reduceMotion: boolean;
}

export interface ChartPrefs {
  ema14: boolean;
  ema50: boolean;
  ema200: boolean;
  volume: boolean;
  rsi: boolean;
  pivots: boolean;
  levels: boolean;
}

export interface PracticeStats {
  patterns: { rounds: number; best: number; correct: number; total: number; bestStreak: number };
  levels: { rounds: number; best: number };
  replay: { sessions: number; trades: number; wins: number; totalR: number };
}

export interface Toast {
  id: string;
  kind: "xp" | "achievement" | "level" | "info";
  title: string;
  body?: string;
  amount?: number;
}

/* ───────────────────────── levels & achievements ───────────────────────── */

export const LEVELS = [
  { name: "Rookie", xp: 0 },
  { name: "Chart Reader", xp: 150 },
  { name: "Level Plotter", xp: 400 },
  { name: "Trend Rider", xp: 750 },
  { name: "Risk Manager", xp: 1200 },
  { name: "Price Action Pro", xp: 1800 },
  { name: "Combo Trader", xp: 2600 },
  { name: "Pivot Sniper", xp: 3600 },
  { name: "Market Master", xp: 5000 },
] as const;

export function levelFor(xp: number) {
  let idx = 0;
  LEVELS.forEach((l, i) => {
    if (xp >= l.xp) idx = i;
  });
  const current = LEVELS[idx];
  const next = LEVELS[idx + 1];
  const progress = next ? (xp - current.xp) / (next.xp - current.xp) : 1;
  return { index: idx, level: idx + 1, name: current.name, next, progress, toNext: next ? next.xp - xp : 0 };
}

export const ACHIEVEMENTS = [
  { id: "first-steps", title: "First Steps", desc: "Complete your first lesson", icon: "footprints" },
  { id: "foundation-laid", title: "Foundation Laid", desc: "Finish the Foundations track", icon: "compass" },
  { id: "level-headed", title: "Level Headed", desc: "Finish The 5 Keys track", icon: "layers" },
  { id: "risk-manager", title: "Risk Manager", desc: "Finish the Risk Management track", icon: "shield" },
  { id: "mind-over-market", title: "Mind Over Market", desc: "Finish the Mindset track", icon: "brain" },
  { id: "combo-master", title: "Combo Master", desc: "Complete both combo strategies", icon: "target" },
  { id: "pivot-pro", title: "Pivot Pro", desc: "Finish the Day Trading track", icon: "zap" },
  { id: "perfect-score", title: "Flawless", desc: "Ace a lesson quiz on the first try", icon: "sparkles" },
  { id: "pattern-spotter", title: "Pattern Spotter", desc: "Score 8/10 or better in Pattern Trainer", icon: "scan" },
  { id: "level-sniper", title: "Level Sniper", desc: "Score 80+ in Level Spotter", icon: "crosshair" },
  { id: "time-traveler", title: "Time Traveler", desc: "Close 10 trades in Replay", icon: "history" },
  { id: "journaler", title: "Journaler", desc: "Log 5 journal entries", icon: "notebook" },
  { id: "streak-3", title: "On a Roll", desc: "Learn 3 days in a row", icon: "flame" },
  { id: "streak-7", title: "Unstoppable", desc: "Learn 7 days in a row", icon: "flame" },
  { id: "certified", title: "Certified", desc: "Complete the Capstone", icon: "crown" },
] as const;
export type AchievementId = (typeof ACHIEVEMENTS)[number]["id"];

export function streakFrom(activity: string[], today = todayKey()): number {
  if (!activity.length) return 0;
  const set = new Set(activity);
  const d = new Date(`${today}T12:00:00`);
  // A streak survives until the end of today even if you haven't studied yet.
  if (!set.has(today)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(todayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/* ───────────────────────── store ───────────────────────── */

interface State {
  name: string;
  lessons: Record<string, LessonProgress>;
  xp: number;
  activity: string[];
  achievements: Partial<Record<AchievementId, number>>;
  journal: JournalEntry[];
  practice: PracticeStats;
  settings: Settings;
  watchlist: string[];
  chartLevels: Record<string, number[]>;
  chartPrefs: ChartPrefs;
  plan?: TradingPlan;
  lastLessonId?: string;
  toasts: Toast[];
}

interface Actions {
  setName: (name: string) => void;
  setLessonStep: (id: string, step: number) => void;
  completeLesson: (id: string, score: number) => { xp: number; firstTime: boolean; perfect: boolean };
  addXp: (amount: number, title?: string) => void;
  recordActivity: () => void;
  addJournal: (e: Omit<JournalEntry, "id" | "createdAt">) => string;
  updateJournal: (id: string, patch: Partial<JournalEntry>) => void;
  deleteJournal: (id: string) => void;
  recordPatterns: (correct: number, total: number, bestStreak: number) => void;
  recordLevels: (score: number) => void;
  recordReplay: (trades: number, wins: number, totalR: number) => void;
  setSettings: (patch: Partial<Settings>) => void;
  toggleWatch: (symbol: string) => void;
  setChartLevels: (symbol: string, levels: number[]) => void;
  setChartPrefs: (patch: Partial<ChartPrefs>) => void;
  setPlan: (plan: TradingPlan) => void;
  pushToast: (t: Omit<Toast, "id">) => void;
  dismissToast: (id: string) => void;
  importData: (json: string) => boolean;
  exportData: () => string;
  reset: () => void;
}

const initial: State = {
  name: "",
  lessons: {},
  xp: 0,
  activity: [],
  achievements: {},
  journal: [],
  practice: {
    patterns: { rounds: 0, best: 0, correct: 0, total: 0, bestStreak: 0 },
    levels: { rounds: 0, best: 0 },
    replay: { sessions: 0, trades: 0, wins: 0, totalR: 0 },
  },
  settings: { candleStyle: "color", unlockAll: false, reduceMotion: false },
  watchlist: ["SPY", "AAPL", "NVDA", "BTC-USD", "EURUSD=X"],
  chartLevels: {},
  chartPrefs: { ema14: false, ema50: true, ema200: true, volume: true, rsi: false, pivots: false, levels: true },
  toasts: [],
};

const trackDone = (lessons: State["lessons"], track: TrackId) => LESSONS_BY_TRACK[track].every((l) => lessons[l.id]?.completedAt);

export const useStore = create<State & Actions>()(
  persist(
    (set, get) => {
      /** Award XP and fire a toast (unless the caller shows its own); also detects level-ups. */
      const gainXp = (amount: number, title: string, { silent = false } = {}) => {
        if (amount <= 0) return;
        const before = levelFor(get().xp);
        set((s) => ({ xp: s.xp + amount }));
        if (!silent) get().pushToast({ kind: "xp", title, amount });
        const after = levelFor(get().xp);
        if (after.index > before.index) {
          get().pushToast({ kind: "level", title: `Level ${after.level}: ${after.name}`, body: "New rank unlocked" });
        }
      };

      const unlock = (id: AchievementId) => {
        if (get().achievements[id]) return;
        set((s) => ({ achievements: { ...s.achievements, [id]: Date.now() } }));
        const a = ACHIEVEMENTS.find((x) => x.id === id);
        if (a) get().pushToast({ kind: "achievement", title: a.title, body: a.desc, amount: 50 });
        gainXp(50, "Achievement bonus", { silent: true });
      };

      const checkAchievements = () => {
        const s = get();
        const done = Object.values(s.lessons).filter((l) => l.completedAt).length;
        if (done >= 1) unlock("first-steps");
        if (trackDone(s.lessons, "foundations")) unlock("foundation-laid");
        if (trackDone(s.lessons, "levels")) unlock("level-headed");
        if (trackDone(s.lessons, "risk")) unlock("risk-manager");
        if (trackDone(s.lessons, "mindset")) unlock("mind-over-market");
        if (trackDone(s.lessons, "intraday")) unlock("pivot-pro");
        if (s.lessons["trend-combo"]?.completedAt && s.lessons["reversal-combo"]?.completedAt) unlock("combo-master");
        if (s.lessons["capstone"]?.completedAt) unlock("certified");
        if (s.practice.patterns.best >= 8) unlock("pattern-spotter");
        if (s.practice.levels.best >= 80) unlock("level-sniper");
        if (s.practice.replay.trades >= 10) unlock("time-traveler");
        if (s.journal.length >= 5) unlock("journaler");
        const streak = streakFrom(s.activity);
        if (streak >= 3) unlock("streak-3");
        if (streak >= 7) unlock("streak-7");
      };

      return {
        ...initial,

        setName: (name) => set({ name: name.slice(0, 32) }),

        setLessonStep: (id, step) => {
          set((s) => {
            const cur = s.lessons[id] ?? { step: 0, attempts: 0 };
            return { lessons: { ...s.lessons, [id]: { ...cur, step: Math.max(cur.step, step) } }, lastLessonId: id };
          });
          get().recordActivity();
        },

        completeLesson: (id, score) => {
          const lesson = LESSON_BY_ID[id];
          const cur = get().lessons[id] ?? { step: 0, attempts: 0 };
          const firstTime = !cur.completedAt;
          const perfect = score >= 1;
          set((s) => ({
            lessons: {
              ...s.lessons,
              [id]: {
                ...cur,
                step: Math.max(cur.step, lesson?.sections.length ?? 0),
                completedAt: cur.completedAt ?? Date.now(),
                bestScore: Math.max(cur.bestScore ?? 0, score),
                attempts: cur.attempts + 1,
              },
            },
            lastLessonId: id,
          }));
          let xp = 0;
          if (firstTime && lesson) {
            xp = lesson.xp + (perfect ? 25 : 0);
            gainXp(xp, perfect ? "Lesson complete · perfect quiz" : "Lesson complete");
            if (perfect && cur.attempts === 0) unlock("perfect-score");
          }
          get().recordActivity();
          checkAchievements();
          return { xp, firstTime, perfect };
        },

        addXp: (amount, title = "Practice") => gainXp(Math.round(amount), title),

        recordActivity: () => {
          const today = todayKey();
          const s = get();
          if (s.activity.includes(today)) return;
          set({ activity: [...s.activity, today].slice(-400) });
          if (s.activity.length > 0) gainXp(10, "Daily streak");
          checkAchievements();
        },

        addJournal: (e) => {
          const id = uid();
          set((s) => ({ journal: [{ ...e, id, createdAt: Date.now() }, ...s.journal] }));
          if (get().journal.length <= 20) gainXp(10, "Journal entry");
          get().recordActivity();
          checkAchievements();
          return id;
        },

        updateJournal: (id, patch) => set((s) => ({ journal: s.journal.map((j) => (j.id === id ? { ...j, ...patch } : j)) })),

        deleteJournal: (id) => set((s) => ({ journal: s.journal.filter((j) => j.id !== id) })),

        recordPatterns: (correct, total, bestStreak) => {
          set((s) => {
            const p = s.practice.patterns;
            return {
              practice: {
                ...s.practice,
                patterns: {
                  rounds: p.rounds + 1,
                  best: Math.max(p.best, correct),
                  correct: p.correct + correct,
                  total: p.total + total,
                  bestStreak: Math.max(p.bestStreak, bestStreak),
                },
              },
            };
          });
          gainXp(correct * 3, "Pattern Trainer");
          get().recordActivity();
          checkAchievements();
        },

        recordLevels: (score) => {
          set((s) => ({
            practice: {
              ...s.practice,
              levels: { rounds: s.practice.levels.rounds + 1, best: Math.max(s.practice.levels.best, score) },
            },
          }));
          gainXp(Math.round(score / 4), "Level Spotter");
          get().recordActivity();
          checkAchievements();
        },

        recordReplay: (trades, wins, totalR) => {
          if (trades <= 0) return;
          set((s) => {
            const r = s.practice.replay;
            return {
              practice: {
                ...s.practice,
                replay: { sessions: r.sessions + 1, trades: r.trades + trades, wins: r.wins + wins, totalR: r.totalR + totalR },
              },
            };
          });
          gainXp(Math.min(60, trades * 6), "Replay session");
          get().recordActivity();
          checkAchievements();
        },

        setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

        toggleWatch: (symbol) =>
          set((s) => ({
            watchlist: s.watchlist.includes(symbol) ? s.watchlist.filter((x) => x !== symbol) : [...s.watchlist, symbol].slice(-24),
          })),

        setChartLevels: (symbol, levels) => set((s) => ({ chartLevels: { ...s.chartLevels, [symbol]: levels.slice(-12) } })),

        setChartPrefs: (patch) => set((s) => ({ chartPrefs: { ...s.chartPrefs, ...patch } })),

        setPlan: (plan) => {
          const first = !get().plan;
          set({ plan });
          if (first) gainXp(40, "Trading plan saved");
        },

        pushToast: (t) => {
          const id = uid();
          set((s) => ({ toasts: [...s.toasts.slice(-3), { ...t, id }] }));
          if (typeof window !== "undefined") {
            window.setTimeout(() => get().dismissToast(id), t.kind === "achievement" || t.kind === "level" ? 5200 : 3200);
          }
        },

        dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

        exportData: () => {
          const { toasts: _toasts, ...rest } = get();
          const data = Object.fromEntries(Object.entries(rest).filter(([, v]) => typeof v !== "function"));
          return JSON.stringify({ app: "tradepro", version: 1, exportedAt: new Date().toISOString(), data }, null, 2);
        },

        importData: (json) => {
          try {
            const parsed = JSON.parse(json);
            const d = parsed?.data;
            if (parsed?.app !== "tradepro" || typeof d !== "object" || !d) return false;
            set({
              ...initial,
              ...d,
              practice: { ...initial.practice, ...(d.practice ?? {}) },
              settings: { ...initial.settings, ...(d.settings ?? {}) },
              toasts: [],
            });
            return true;
          } catch {
            return false;
          }
        },

        reset: () => set({ ...initial }),
      };
    },
    {
      name: "tradepro-progress",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: ({ toasts: _toasts, ...rest }) => rest,
    },
  ),
);

/* ───────────────────────── hydration helpers ───────────────────────── */

const subscribeHydration = (onChange: () => void) => {
  const a = useStore.persist.onHydrate(onChange);
  const b = useStore.persist.onFinishHydration(onChange);
  return () => {
    a();
    b();
  };
};

/** True once persisted progress has been loaded on the client (always false on the server). */
export function useHydrated() {
  return useSyncExternalStore(
    subscribeHydration,
    () => useStore.persist.hasHydrated(),
    () => false,
  );
}

/** Sets of completed and started lesson ids. */
export function progressSets(lessons: Record<string, LessonProgress>) {
  const completed = new Set<string>();
  const started = new Set<string>();
  for (const [id, p] of Object.entries(lessons)) {
    if (p.completedAt) completed.add(id);
    else if (p.step > 0) started.add(id);
  }
  return { completed, started };
}
