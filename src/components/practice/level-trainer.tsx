"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Crosshair, MousePointerClick, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Button, LinkButton } from "@/components/ui/button";
import { Accent, AnimatedNumber, ProgressRing } from "@/components/ui/primitives";
import { levelScore, makeLevelRound, type LevelRound } from "@/lib/practice/generators";
import { useHydrated, useStore } from "@/lib/store";
import { cn, formatPrice } from "@/lib/utils";
import { LevelChart } from "./level-chart";
import { Intro } from "./pattern-trainer";

const ease = [0.16, 1, 0.3, 1] as const;
const ROUNDS = 5;

type Game = { rounds: LevelRound[]; index: number; guess: number | null; revealed: boolean; scores: number[] };

function newGame(): Game {
  const seed = Math.floor(Math.random() * 1e9);
  return { rounds: Array.from({ length: ROUNDS }, (_, i) => makeLevelRound(seed + i * 4241)), index: 0, guess: null, revealed: false, scores: [] };
}

function verdict(score: number) {
  if (score >= 92) return "Bullseye";
  if (score >= 75) return "Very close";
  if (score >= 50) return "In the zone";
  if (score > 0) return "A bit off";
  return "Missed it";
}

export function LevelTrainer() {
  const [game, setGame] = useState<Game | null>(null);
  const [finished, setFinished] = useState(false);
  const recordLevels = useStore((s) => s.recordLevels);
  const hydrated = useHydrated();
  const stats = useStore((s) => s.practice.levels);

  const round = game?.rounds[game.index];
  const last = game?.revealed ? game.scores[game.scores.length - 1] : null;
  const avg = game && game.scores.length ? Math.round(game.scores.reduce((a, b) => a + b, 0) / game.scores.length) : 0;

  const start = () => {
    setGame(newGame());
    setFinished(false);
  };

  const lockIn = () => {
    if (!game || game.guess == null || game.revealed) return;
    const score = levelScore(game.guess, game.rounds[game.index]);
    setGame({ ...game, revealed: true, scores: [...game.scores, score] });
  };

  const next = () => {
    if (!game) return;
    if (game.index < ROUNDS - 1) setGame({ ...game, index: game.index + 1, guess: null, revealed: false });
    else {
      recordLevels(avg);
      setFinished(true);
    }
  };

  return (
    <div className="space-y-6">
      <Link href="/practice" className="group inline-flex items-center gap-1.5 text-[13px] text-white/45 transition-colors hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" /> Practice arena
      </Link>
      <AnimatePresence mode="wait">
        {!game ? (
          <motion.div
            key="intro"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5, ease }}
          >
            <Intro
              icon={<Crosshair className="h-6 w-6" strokeWidth={2.2} />}
              accent="rose"
              eyebrow="Level spotter"
              title={
                <>
                  Find the <Accent>level</Accent>
                </>
              }
              text="Each chart hides one horizontal level that price keeps reacting to. Tap or drag to place your line, lock it in, and see how close you got. Five charts per run."
              stats={
                hydrated && stats.rounds
                  ? [
                      { label: "Best average", value: String(stats.best) },
                      { label: "Runs", value: String(stats.rounds) },
                    ]
                  : undefined
              }
              onStart={start}
            />
          </motion.div>
        ) : finished ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease }}
            className="mx-auto max-w-xl text-center"
          >
            <div className="mx-auto w-fit">
              <ProgressRing value={avg / 100} size={150} stroke={6}>
                <div className="text-center">
                  <div className="font-mono text-[42px] leading-none tracking-[-0.04em]">
                    <AnimatedNumber value={avg} />
                  </div>
                  <div className="mt-1 text-[12px] text-white/40">avg score</div>
                </div>
              </ProgressRing>
            </div>
            <h2 className="mt-7 text-[32px] font-medium tracking-[-0.03em]">{avg >= 80 ? "Level-headed" : avg >= 55 ? "Good eye" : "Keep practicing"}</h2>
            <p className="mt-2 text-[14.5px] text-white/55">
              Look for the price that was tested the most times, where wicks keep stopping. More touches make a stronger level.
            </p>
            <div className="mx-auto mt-6 flex max-w-sm justify-center gap-2">
              {game.scores.map((s, i) => (
                <div key={i} className="flex-1 rounded-xl border border-white/[0.07] bg-white/[0.02] py-2">
                  <div className="font-mono text-[15px]">{s}</div>
                  <div className="text-[10.5px] text-white/35">#{i + 1}</div>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button size="lg" icon={<RotateCcw className="h-4 w-4" />} onClick={start}>
                Play again
              </Button>
              <LinkButton href="/learn/plotting-sr" size="lg" variant="secondary">
                Review the lesson
              </LinkButton>
            </div>
          </motion.div>
        ) : (
          round && (
            <motion.div key="play" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-1.5">
                  {game.rounds.map((_, i) => (
                    <span
                      key={i}
                      className={cn(
                        "h-1.5 w-8 rounded-full transition-colors duration-500",
                        i < game.index || (i === game.index && game.revealed) ? "bg-white" : i === game.index ? "bg-white/60" : "bg-white/12",
                      )}
                    />
                  ))}
                </div>
                <div className="font-mono text-[13px] text-white/50">
                  Chart {game.index + 1}/{ROUNDS}
                  {game.scores.length > 0 && <span className="ml-3 text-white/70">avg {avg}</span>}
                </div>
              </div>

              <motion.div
                key={game.index}
                initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.55, ease }}
                className="glass edge-highlight mt-5 rounded-[26px] p-3 md:p-4"
              >
                <LevelChart
                  round={round}
                  guess={game.guess}
                  onGuess={(p) => !game.revealed && setGame({ ...game, guess: p })}
                  revealed={game.revealed}
                  className="h-[360px] md:h-[460px]"
                />
              </motion.div>

              <div className="mt-5 flex min-h-[64px] flex-wrap items-center justify-between gap-4">
                <AnimatePresence mode="wait">
                  {!game.revealed ? (
                    <motion.div
                      key="hint"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2.5 text-[14px] text-white/55"
                    >
                      <MousePointerClick className="h-4 w-4" />
                      {game.guess == null ? "Tap the chart where you see the level." : `Your line: ${formatPrice(game.guess)}. Drag to adjust.`}
                    </motion.div>
                  ) : (
                    <motion.div key="score" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-4">
                      <div className="font-mono text-[40px] leading-none tracking-[-0.04em]">
                        <AnimatedNumber value={last ?? 0} />
                      </div>
                      <div>
                        <div className="text-[16px] font-medium">{verdict(last ?? 0)}</div>
                        <div className="text-[12.5px] text-white/45">
                          {round.kind === "resistance" ? "Resistance" : "Support"} at {formatPrice(round.level)} · {round.touches.length} touches
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                {!game.revealed ? (
                  <Button size="lg" disabled={game.guess == null} onClick={lockIn}>
                    Lock it in
                  </Button>
                ) : (
                  <Button size="lg" iconRight={<ArrowRight className="h-4 w-4" />} onClick={next}>
                    {game.index < ROUNDS - 1 ? "Next chart" : "See results"}
                  </Button>
                )}
              </div>
            </motion.div>
          )
        )}
      </AnimatePresence>
    </div>
  );
}
