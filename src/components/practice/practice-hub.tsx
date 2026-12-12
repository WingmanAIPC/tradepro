"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Calculator, Crosshair, History, NotebookPen, ScanSearch } from "lucide-react";
import { ChartSvg } from "@/components/lesson/figure";
import { Accent, PageHeader } from "@/components/ui/primitives";
import { makeLevelRound, makePattern } from "@/lib/practice/generators";
import { randomWalk } from "@/lib/market/synthetic";
import { useHydrated, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;

const PREVIEW_PATTERN = makePattern("double-bottom", 11);
const PREVIEW_LEVEL = makeLevelRound(29);
const PREVIEW_REPLAY = randomWalk(64, 7, 100, 1.2, 0.05);
const REPLAY_LAST = PREVIEW_REPLAY[PREVIEW_REPLAY.length - 1].close;

export function PracticeHub() {
  const hydrated = useHydrated();
  const p = useStore((s) => s.practice);

  const games = [
    {
      href: "/practice/replay",
      icon: History,
      title: "Replay trainer",
      text: "Get dropped into real market history with the future hidden. Take trades with a planned stop and target, then step forward bar by bar.",
      tag: "Real data",
      stats:
        hydrated && p.replay.trades
          ? [
              `${p.replay.trades} trades`,
              `${Math.round((p.replay.wins / p.replay.trades) * 100)}% wins`,
              `${p.replay.totalR >= 0 ? "+" : ""}${p.replay.totalR.toFixed(1)}R`,
            ]
          : ["Not played yet"],
      chart: { bars: PREVIEW_REPLAY, extra: 12, annotations: [{ type: "text" as const, i: 70, price: REPLAY_LAST, text: "?" }] },
      big: true,
    },
    {
      href: "/practice/patterns",
      icon: ScanSearch,
      title: "Pattern trainer",
      text: "Ten generated charts per run. Name the candlestick or chart pattern in the box.",
      tag: "10 rounds",
      stats: hydrated && p.patterns.rounds ? [`Best ${p.patterns.best}/10`, `Streak ${p.patterns.bestStreak}`] : ["Not played yet"],
      chart: { bars: PREVIEW_PATTERN.bars, annotations: [{ type: "box" as const, i0: PREVIEW_PATTERN.focus[0], i1: PREVIEW_PATTERN.focus[1], label: "?" }] },
    },
    {
      href: "/practice/levels",
      icon: Crosshair,
      title: "Level spotter",
      text: "Find the hidden support or resistance level. Closer means more points.",
      tag: "5 rounds",
      stats: hydrated && p.levels.rounds ? [`Best ${p.levels.best}`, `${p.levels.rounds} runs`] : ["Not played yet"],
      chart: { bars: PREVIEW_LEVEL.bars },
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Practice arena"
        title={
          <>
            Reps make <Accent>readers</Accent>
          </>
        }
        description="Knowledge turns into skill through repetition. Train your eyes on patterns and levels, then put it together trading real history."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        {games.map((g, i) => (
          <motion.div
            key={g.href}
            initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.8, delay: 0.08 * i, ease }}
            className={cn(g.big && "lg:col-span-2")}
          >
            <Link
              href={g.href}
              className={cn(
                "group relative grid h-full overflow-hidden rounded-[28px] border border-white/[0.08] bg-gradient-to-b from-white/[0.05] to-white/[0.01] transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-white/25",
                g.big ? "md:grid-cols-[1fr_1.15fr]" : "",
              )}
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full bg-white/[0.06] blur-3xl transition-opacity duration-700 group-hover:opacity-100"
              />
              <div className="relative flex flex-col justify-between gap-6 p-6 md:p-7">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-black shadow-[0_10px_30px_-10px_rgba(255,255,255,0.6)] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105">
                      <g.icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-white/50">{g.tag}</span>
                  </div>
                  <h2 className="mt-5 text-[26px] font-medium tracking-[-0.03em]">{g.title}</h2>
                  <p className="mt-2 max-w-md text-[14px] leading-relaxed text-white/55">{g.text}</p>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {g.stats.map((s) => (
                      <span key={s} className="rounded-full bg-white/[0.05] px-2.5 py-1 font-mono text-[11px] text-white/55">
                        {s}
                      </span>
                    ))}
                  </div>
                  <span className="flex items-center gap-1.5 text-[13.5px] font-medium text-white">
                    Play <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
              <div className={cn("relative border-white/[0.06] px-3 pb-3", g.big ? "md:border-l md:pt-3" : "border-t pt-2")}>
                <div className="pointer-events-none opacity-80 transition-opacity duration-500 group-hover:opacity-100">
                  <ChartSvg chart={g.chart} compact />
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {[
          { href: "/tools", icon: Calculator, title: "Trading tools", text: "Position size, pips, pivots, risk-reward and more" },
          { href: "/journal", icon: NotebookPen, title: "Trade journal", text: "Log trades, run the pre-trade ritual, track your R" },
        ].map((x, i) => (
          <motion.div key={x.href} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.06, duration: 0.7, ease }}>
            <Link
              href={x.href}
              className="group flex items-center gap-4 rounded-[22px] border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-white/20 hover:bg-white/[0.04]"
            >
              <span className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/[0.04]">
                <x.icon className="h-5 w-5" />
              </span>
              <span className="flex-1">
                <span className="block text-[15px] font-medium">{x.title}</span>
                <span className="block text-[12.5px] text-white/45">{x.text}</span>
              </span>
              <ArrowRight className="h-4 w-4 text-white/30 transition-transform group-hover:translate-x-1 group-hover:text-white" />
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
