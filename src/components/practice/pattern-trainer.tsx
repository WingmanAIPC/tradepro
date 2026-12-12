"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Flame, RotateCcw, ScanSearch, Trophy } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ChartSvg } from "@/components/lesson/figure";
import { OptionButton } from "@/components/lesson/blocks";
import { Button, LinkButton } from "@/components/ui/button";
import { ACCENTS, type AccentName } from "@/components/ui/icons";
import { Accent, AnimatedNumber, ProgressRing } from "@/components/ui/primitives";
import { LESSON_BY_ID } from "@/lib/curriculum";
import { PATTERNS, makePatternRound, type PatternRound } from "@/lib/practice/generators";
import { useHydrated, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;
const ROUNDS = 10;

type Game = { rounds: PatternRound[]; index: number; picked: number | null; correct: number; streak: number; bestStreak: number };

function newGame(): Game {
  const seed = Math.floor(Math.random() * 1e9);
  const rounds: PatternRound[] = [];
  for (let i = 0; i < ROUNDS; i++) rounds.push(makePatternRound(seed + i * 7919, rounds[i - 1]?.id));
  return { rounds, index: 0, picked: null, correct: 0, streak: 0, bestStreak: 0 };
}

export function PatternTrainer() {
  const [game, setGame] = useState<Game | null>(null);
  const [finished, setFinished] = useState(false);
  const recordPatterns = useStore((s) => s.recordPatterns);
  const hydrated = useHydrated();
  const stats = useStore((s) => s.practice.patterns);

  const round = game?.rounds[game.index];
  const answered = game?.picked != null;

  const pick = useCallback((i: number) => {
    setGame((g) => {
      if (!g || g.picked != null) return g;
      const r = g.rounds[g.index];
      const right = r.options[i] === r.id;
      const streak = right ? g.streak + 1 : 0;
      return { ...g, picked: i, correct: g.correct + (right ? 1 : 0), streak, bestStreak: Math.max(g.bestStreak, streak) };
    });
  }, []);

  const advance = useCallback(() => {
    if (!game || game.picked == null) return;
    if (game.index < ROUNDS - 1) {
      setGame({ ...game, index: game.index + 1, picked: null });
    } else {
      recordPatterns(game.correct, ROUNDS, game.bestStreak);
      setFinished(true);
    }
  }, [game, recordPatterns]);

  useEffect(() => {
    if (!game || finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (["1", "2", "3", "4"].includes(e.key)) pick(Number(e.key) - 1);
      if ((e.key === "Enter" || e.key === "ArrowRight") && answered) advance();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [game, finished, answered, pick, advance]);

  const start = () => {
    setGame(newGame());
    setFinished(false);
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
              icon={<ScanSearch className="h-6 w-6" strokeWidth={2.2} />}
              accent="violet"
              eyebrow="Pattern trainer"
              title={
                <>
                  Name that <Accent>pattern</Accent>
                </>
              }
              text="Ten fresh charts, generated just for you. Each one highlights a candle or chart pattern. Pick its name before the clock in your head runs out. Keys 1–4 answer, Enter moves on."
              stats={
                hydrated && stats.rounds
                  ? [
                      { label: "Best score", value: `${stats.best}/10` },
                      { label: "Accuracy", value: `${Math.round((stats.correct / Math.max(1, stats.total)) * 100)}%` },
                      { label: "Best streak", value: String(stats.bestStreak) },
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
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease }}
          >
            <Results
              score={game.correct}
              total={ROUNDS}
              lines={[
                `Best streak this run: ${game.bestStreak}`,
                game.correct >= 9
                  ? "Sharp eyes. You're reading candles like a pro."
                  : game.correct >= 6
                    ? "Solid. Review the ones you missed below."
                    : "Keep going. Patterns click with repetition.",
              ]}
              onAgain={start}
              review={game.rounds.map((r) => ({ id: r.id }))}
            />
          </motion.div>
        ) : (
          round && (
            <motion.div key="play" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-1.5">
                  {game.rounds.map((_, i) => (
                    <span
                      key={i}
                      className={cn(
                        "h-1.5 w-5 rounded-full transition-colors duration-500 sm:w-7",
                        i < game.index ? "bg-white" : i === game.index ? "bg-white/60" : "bg-white/12",
                      )}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-4 font-mono text-[13px]">
                  <span className="flex items-center gap-1.5 text-white/70">
                    <Flame className={cn("h-4 w-4 transition-colors", game.streak >= 2 ? "text-white" : "text-white/25")} />
                    <motion.span key={game.streak} initial={{ scale: 1.5 }} animate={{ scale: 1 }}>
                      {game.streak}
                    </motion.span>
                  </span>
                  <span className="text-white/45">
                    {game.correct}/{ROUNDS}
                  </span>
                </div>
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
                <motion.div
                  key={game.index}
                  initial={{ opacity: 0, x: 30, filter: "blur(8px)" }}
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.55, ease }}
                  className="glass edge-highlight rounded-[26px] p-4"
                >
                  <div className="mb-1 flex items-center justify-between px-1 text-[11px] uppercase tracking-[0.16em] text-white/35">
                    <span>
                      Chart {game.index + 1} of {ROUNDS}
                    </span>
                    <span>{PATTERNS[round.id].group === "candle" ? "Candle pattern" : "Chart pattern"}</span>
                  </div>
                  <ChartSvg
                    chart={{
                      bars: round.bars,
                      annotations: [{ type: "box", i0: round.focus[0], i1: round.focus[1], label: answered ? PATTERNS[round.id].name : "?" }],
                    }}
                  />
                </motion.div>

                <div>
                  <div className="text-[22px] font-medium leading-snug tracking-[-0.02em]">What&apos;s in the box?</div>
                  <div className="mt-4 grid gap-2.5">
                    {round.options.map((opt, i) => (
                      <OptionButton
                        key={`${game.index}-${opt}`}
                        index={i}
                        label={PATTERNS[opt].name}
                        disabled={answered}
                        state={!answered ? "idle" : opt === round.id ? "correct" : i === game.picked ? "wrong" : "dim"}
                        onClick={() => pick(i)}
                      />
                    ))}
                  </div>
                  <AnimatePresence>
                    {answered && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease }}
                        className="mt-4 rounded-[20px] border border-white/[0.08] bg-black/30 p-4"
                      >
                        <div className="flex items-center gap-2 text-[13px]">
                          <span className={cn("font-medium", round.options[game.picked!] === round.id ? "text-white" : "text-down")}>
                            {round.options[game.picked!] === round.id ? "Correct" : "Not quite"}
                          </span>
                          <span className="text-white/30">·</span>
                          <span
                            className={cn(
                              PATTERNS[round.id].bias === "Bullish" ? "text-up" : PATTERNS[round.id].bias === "Bearish" ? "text-down" : "text-white/60",
                            )}
                          >
                            {PATTERNS[round.id].bias}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/60">{PATTERNS[round.id].tip}</p>
                        <Button className="mt-4 w-full" iconRight={<ArrowRight className="h-4 w-4" />} onClick={advance}>
                          {game.index < ROUNDS - 1 ? "Next chart" : "See results"}
                        </Button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )
        )}
      </AnimatePresence>
    </div>
  );
}

/* ───────────────────────── shared screens ───────────────────────── */

export function Intro({
  icon,
  accent = "violet",
  eyebrow,
  title,
  text,
  stats,
  onStart,
  startLabel = "Start",
  children,
}: {
  icon: React.ReactNode;
  accent?: AccentName;
  eyebrow: string;
  title: React.ReactNode;
  text: string;
  stats?: { label: string; value: string }[];
  onStart: () => void;
  startLabel?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="relative overflow-hidden rounded-[32px] border border-white/[0.08] bg-gradient-to-b from-white/[0.06] via-white/[0.02] to-transparent px-6 py-14 text-center md:py-20">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-white/[0.07] blur-3xl" />
      <motion.div
        initial={{ scale: 0.6, opacity: 0, rotate: -10 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className={cn("relative mx-auto grid h-16 w-16 place-items-center rounded-2xl border", ACCENTS[accent].well)}
      >
        {icon}
      </motion.div>
      <div className="relative mt-7 text-[11px] font-medium uppercase tracking-[0.2em] text-white/45">{eyebrow}</div>
      <h1 className="relative mt-3 text-[40px] font-medium leading-[1.02] tracking-[-0.04em] md:text-[56px]">{title}</h1>
      <p className="relative mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-white/55">{text}</p>
      {children}
      <div className="relative mt-8 flex justify-center">
        <Button size="lg" iconRight={<ArrowRight className="h-4 w-4" />} onClick={onStart}>
          {startLabel}
        </Button>
      </div>
      {stats && (
        <div className="relative mx-auto mt-10 flex max-w-md justify-center gap-2">
          {stats.map((s) => (
            <div key={s.label} className="flex-1 rounded-2xl border border-white/[0.07] bg-black/25 px-3 py-3">
              <div className="font-mono text-[18px] text-white">{s.value}</div>
              <div className="mt-0.5 text-[11px] text-white/40">{s.label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Results({
  score,
  total,
  lines,
  onAgain,
  review,
}: {
  score: number;
  total: number;
  lines: string[];
  onAgain: () => void;
  review: { id: keyof typeof PATTERNS }[];
}) {
  const seen = [...new Set(review.map((r) => r.id))];
  return (
    <div className="mx-auto max-w-2xl text-center">
      <div className="relative mx-auto w-fit">
        <ProgressRing value={score / total} size={150} stroke={6}>
          <div className="text-center">
            <div className="font-mono text-[42px] leading-none tracking-[-0.04em]">
              <AnimatedNumber value={score} />
            </div>
            <div className="mt-1 text-[12px] text-white/40">of {total}</div>
          </div>
        </ProgressRing>
        {score === total && (
          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", delay: 0.6 }}
            className="absolute -right-2 -top-2 grid h-11 w-11 place-items-center rounded-full border border-amber-300/50 bg-amber-400/20 text-amber-200 shadow-[0_0_22px_-8px_rgba(252,211,77,0.9)]"
          >
            <Trophy className="h-5 w-5" />
          </motion.div>
        )}
      </div>
      <h2 className="mt-7 text-[32px] font-medium tracking-[-0.03em]">Run complete</h2>
      {lines.map((l) => (
        <p key={l} className="mt-1.5 text-[14.5px] text-white/55">
          {l}
        </p>
      ))}
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button size="lg" icon={<RotateCcw className="h-4 w-4" />} onClick={onAgain}>
          Play again
        </Button>
        <LinkButton href="/practice" size="lg" variant="secondary">
          Practice arena
        </LinkButton>
      </div>
      <div className="mt-10 text-left">
        <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">Patterns in this run</div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {seen.map((id) => (
            <Link
              key={id}
              href={`/learn/${PATTERNS[id].lesson}`}
              className="group flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 transition-colors hover:border-white/20"
            >
              <span>
                <span className="block text-[14px] text-white">{PATTERNS[id].name}</span>
                <span className="block text-[11.5px] text-white/40">Lesson: {LESSON_BY_ID[PATTERNS[id].lesson]?.title}</span>
              </span>
              <ArrowRight className="h-4 w-4 text-white/30 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
