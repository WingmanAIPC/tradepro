"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, Clock, Lock, Map as MapIcon, RotateCcw, Sparkles, Unlock, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button, LinkButton } from "@/components/ui/button";
import { IconWell, TRACK_ACCENT, TRACK_ICONS, trackAccent } from "@/components/ui/icons";
import { AnimatedNumber, ProgressRing } from "@/components/ui/primitives";
import { LESSON_BY_ID, TRACK_BY_ID, isUnlocked, missingPrereqs, newlyUnlocked, recommendedNext, type FigureId, type Lesson } from "@/lib/curriculum";
import { shuffled } from "@/lib/curriculum/quiz";
import { progressSets, useHydrated, useStore } from "@/lib/store";
import { cn, seeded } from "@/lib/utils";
import { BlockView, OptionButton } from "./blocks";
import { Figure } from "./figure";
import { RichText } from "./rich-text";

const ease = [0.16, 1, 0.3, 1] as const;
const PASS = 0.6;

type Phase = "intro" | "learn" | "quiz" | "done";
type Result = { correct: number; total: number; xp: number; firstTime: boolean; unlocked: Lesson[] };

function firstFigure(lesson: Lesson): FigureId | null {
  for (const s of lesson.sections)
    for (const b of s.blocks) {
      if (b.kind === "figure" || b.kind === "walkthrough") return b.figure;
      if (b.kind === "figures") return b.items[0].figure;
    }
  return null;
}

export function LessonPlayer({ id }: { id: string }) {
  const lesson = LESSON_BY_ID[id];
  const track = TRACK_BY_ID[lesson.track];
  const TrackIcon = TRACK_ICONS[track.icon];

  const hydrated = useHydrated();
  const lessons = useStore((s) => s.lessons);
  const unlockAll = useStore((s) => s.settings.unlockAll);
  const setLessonStep = useStore((s) => s.setLessonStep);
  const completeLesson = useStore((s) => s.completeLesson);
  const setSettings = useStore((s) => s.setSettings);

  const progress = lessons[id];
  const { completed } = useMemo(() => progressSets(lessons), [lessons]);
  const unlocked = isUnlocked(id, completed, unlockAll);
  const isDone = !!progress?.completedAt;
  const total = lesson.sections.length;

  const [view, setView] = useState<{ phase: Phase; index: number; dir: 1 | -1 }>({ phase: "intro", index: 0, dir: 1 });
  const [result, setResult] = useState<Result | null>(null);

  const go = (phase: Phase, index = 0, dir: 1 | -1 = 1) => {
    setView({ phase, index, dir });
    if (phase === "learn") setLessonStep(id, index + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = () => {
    if (view.phase !== "learn") return;
    if (view.index < total - 1) go("learn", view.index + 1, 1);
    else go("quiz", 0, 1);
  };
  const prev = () => {
    if (view.phase === "quiz") go("learn", total - 1, -1);
    else if (view.phase === "learn" && view.index > 0) go("learn", view.index - 1, -1);
  };

  useEffect(() => {
    if (view.phase !== "learn") return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const finishQuiz = (correct: number, count: number) => {
    const before = new Set(completed);
    const { xp, firstTime } = completeLesson(id, count ? correct / count : 1);
    setResult({ correct, total: count, xp, firstTime, unlocked: firstTime ? newlyUnlocked(id, before) : [] });
    go("done");
  };

  if (view.phase === "intro") {
    const resumeAt = progress && !isDone ? Math.min(progress.step, total) - 1 : -1;
    const figure = firstFigure(lesson);
    const missing = missingPrereqs(id, completed);
    return (
      <div className="relative">
        <Link href="/map" className="group inline-flex items-center gap-1.5 text-[13px] text-white/45 transition-colors hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" /> Learning map
        </Link>
        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
          <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.07 } } }}>
            <motion.div variants={fade} className="flex flex-wrap items-center gap-2">
              <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px]", trackAccent(track.icon).chip)}>
                <TrackIcon className="h-3.5 w-3.5" strokeWidth={2.2} /> {track.title}
              </span>
              <span className="text-[12px] text-white/35">{lesson.ref}</span>
            </motion.div>
            <motion.h1 variants={fade} className="mt-5 text-[40px] font-medium leading-[1.02] tracking-[-0.04em] text-white md:text-[56px]">
              {lesson.title}
            </motion.h1>
            <motion.p variants={fade} className="mt-3 font-serif text-[22px] italic leading-snug text-white/65 md:text-[26px]">
              {lesson.subtitle}
            </motion.p>
            <motion.div variants={fade} className="mt-6 flex flex-wrap gap-2 text-[12.5px] text-white/55">
              <Meta icon={<Clock className="h-3.5 w-3.5" />}>{lesson.minutes} min</Meta>
              <Meta icon={<BookOpen className="h-3.5 w-3.5" />}>{total} sections</Meta>
              <Meta icon={<CheckCircle2 className="h-3.5 w-3.5" />}>{lesson.quiz.length}-question quiz</Meta>
              <Meta icon={<Sparkles className="h-3.5 w-3.5" />}>+{lesson.xp} XP</Meta>
            </motion.div>

            <motion.div variants={fade} className="mt-8">
              <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">You&apos;ll be able to</div>
              <ul className="mt-3 space-y-2">
                {lesson.objectives.map((o, i) => (
                  <li key={i} className="flex items-start gap-3 text-[15px] text-white/75">
                    <span className="mt-[5px] grid h-4 w-4 shrink-0 place-items-center rounded-full border border-white/25">
                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                    </span>
                    {o}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div variants={fade} className="mt-9">
              {!hydrated ? (
                <div className="skeleton h-12 w-48 rounded-full" />
              ) : !unlocked && !isDone ? (
                <LockedPanel missing={missing} onFreeRoam={() => setSettings({ unlockAll: true })} />
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  {resumeAt > 0 ? (
                    <>
                      <Button size="lg" iconRight={<ArrowRight className="h-4 w-4" />} onClick={() => go("learn", resumeAt)}>
                        Continue · section {resumeAt + 1}
                      </Button>
                      <Button size="lg" variant="ghost" onClick={() => go("learn", 0)}>
                        Start over
                      </Button>
                    </>
                  ) : isDone ? (
                    <>
                      <Button size="lg" iconRight={<ArrowRight className="h-4 w-4" />} onClick={() => go("learn", 0)}>
                        Review lesson
                      </Button>
                      <Button size="lg" variant="secondary" icon={<RotateCcw className="h-4 w-4" />} onClick={() => go("quiz")}>
                        Retake quiz
                      </Button>
                    </>
                  ) : (
                    <Button size="lg" iconRight={<ArrowRight className="h-4 w-4" />} onClick={() => go("learn", 0)}>
                      Start lesson
                    </Button>
                  )}
                  {isDone && (
                    <span className="inline-flex items-center gap-1.5 text-[13px] text-white/55">
                      <Check className="h-4 w-4" /> Completed
                      {progress?.bestScore != null && ` · best quiz ${Math.round(progress.bestScore * 100)}%`}
                    </span>
                  )}
                </div>
              )}
            </motion.div>

            {lesson.prereqs.length > 0 && (
              <motion.div variants={fade} className="mt-9 flex flex-wrap items-center gap-2 text-[12.5px] text-white/40">
                Builds on
                {lesson.prereqs.map((p) => (
                  <Link
                    key={p}
                    href={`/learn/${p}`}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition-colors",
                      hydrated && completed.has(p) ? "border-white/20 text-white/75 hover:border-white/40" : "border-white/10 text-white/50 hover:text-white",
                    )}
                  >
                    {hydrated && completed.has(p) && <Check className="h-3 w-3" />}
                    {LESSON_BY_ID[p].title}
                  </Link>
                ))}
              </motion.div>
            )}
          </motion.div>

          {figure && (
            <motion.div
              initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.9, delay: 0.2, ease }}
              className="glass edge-highlight relative overflow-hidden rounded-[28px] p-4"
            >
              <div className="mb-2 flex items-center justify-between px-1 text-[11px] uppercase tracking-[0.16em] text-white/35">
                <span>Preview</span>
                <span className="font-mono normal-case tracking-normal">{track.tagline}</span>
              </div>
              <Figure id={figure} />
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  if (view.phase === "done" && result) {
    return <Completion lesson={lesson} result={result} onReview={() => go("learn", 0)} onRetry={() => go("quiz")} />;
  }

  /* ───── learn + quiz share the lesson chrome ───── */
  const section = lesson.sections[view.index];
  const segs = total + 1;
  const activeSeg = view.phase === "quiz" ? total : view.index;

  return (
    <div className="relative">
      <div className="sticky top-14 z-30 -mx-4 mb-8 border-b border-white/[0.06] bg-[#020202]/75 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-10 lg:px-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => go("intro")}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/10 text-white/50 transition-colors hover:text-white"
            aria-label="Close lesson"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-3">
              <div className="truncate text-[13px] text-white/70">{lesson.title}</div>
              <div className="shrink-0 font-mono text-[11.5px] text-white/40">{view.phase === "quiz" ? "Quiz" : `${view.index + 1} / ${total}`}</div>
            </div>
            <div className="mt-2 flex gap-1">
              {Array.from({ length: segs }, (_, i) => (
                <button
                  key={i}
                  onClick={() => (i < total ? go("learn", i, i < view.index ? -1 : 1) : go("quiz"))}
                  disabled={i > Math.max(progress?.step ?? 0, activeSeg) && !isDone}
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.08] disabled:cursor-not-allowed"
                  aria-label={i < total ? `Section ${i + 1}` : "Quiz"}
                >
                  <motion.span
                    className="block h-full rounded-full bg-white"
                    initial={false}
                    animate={{ width: i < activeSeg ? "100%" : i === activeSeg ? "55%" : "0%", opacity: i === total ? 0.7 : 1 }}
                    transition={{ duration: 0.6, ease }}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-10 xl:grid-cols-[210px_minmax(0,1fr)]">
        <aside className="hidden xl:block">
          <div className="sticky top-28 space-y-0.5">
            <div className="mb-3 text-[11px] font-medium uppercase tracking-[0.16em] text-white/35">Sections</div>
            {lesson.sections.map((s, i) => {
              const reached = i <= Math.max((progress?.step ?? 1) - 1, view.index) || isDone;
              const active = view.phase === "learn" && i === view.index;
              return (
                <button
                  key={i}
                  disabled={!reached}
                  onClick={() => go("learn", i, i < view.index ? -1 : 1)}
                  className={cn(
                    "relative flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors",
                    active ? "text-white" : reached ? "text-white/50 hover:text-white" : "text-white/20",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="lesson-outline"
                      className="absolute inset-0 rounded-xl bg-white/[0.06]"
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    />
                  )}
                  <span className="relative mt-0.5 font-mono text-[10.5px] text-white/35">{String(i + 1).padStart(2, "0")}</span>
                  <span className="relative">{s.title}</span>
                </button>
              );
            })}
            <button
              onClick={() => go("quiz")}
              disabled={!isDone && (progress?.step ?? 0) < total}
              className={cn(
                "relative mt-1 flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors disabled:text-white/20",
                view.phase === "quiz" ? "text-white" : "text-white/50 hover:text-white",
              )}
            >
              {view.phase === "quiz" && <motion.span layoutId="lesson-outline" className="absolute inset-0 rounded-xl bg-white/[0.06]" />}
              <CheckCircle2 className="relative h-3.5 w-3.5" />
              <span className="relative">Quiz</span>
            </button>
          </div>
        </aside>

        <div className="mx-auto w-full max-w-[780px]">
          <AnimatePresence mode="wait" custom={view.dir}>
            {view.phase === "learn" ? (
              <motion.section key={`s${view.index}`} custom={view.dir} variants={slide} initial="enter" animate="center" exit="exit">
                <div className="font-mono text-[11.5px] text-white/35">
                  Section {view.index + 1} of {total}
                </div>
                <h2 className="mt-2 text-[30px] font-medium leading-tight tracking-[-0.03em] text-white md:text-[38px]">{section.title}</h2>
                <div className="mt-7 space-y-6">
                  {section.blocks.map((b, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.12 + i * 0.06, ease }}
                    >
                      <BlockView block={b} salt={`${id}:${view.index}:${i}`} />
                    </motion.div>
                  ))}
                </div>
                <div className="mt-12 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-6">
                  <Button variant="ghost" icon={<ArrowLeft className="h-4 w-4" />} onClick={prev} disabled={view.index === 0}>
                    Back
                  </Button>
                  <Button size="lg" iconRight={<ArrowRight className="h-4 w-4" />} onClick={next}>
                    {view.index < total - 1 ? "Continue" : "Take the quiz"}
                  </Button>
                </div>
                <div className="mt-3 hidden text-right text-[11px] text-white/25 md:block">Tip: use ← → keys</div>
              </motion.section>
            ) : (
              <motion.section key="quiz" custom={view.dir} variants={slide} initial="enter" animate="center" exit="exit">
                <Quiz lesson={lesson} onFinish={finishQuiz} onReview={() => go("learn", 0, -1)} />
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

const fade = {
  hidden: { opacity: 0, y: 14, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease } },
};

const slide = {
  enter: (dir: number) => ({ opacity: 0, x: 48 * dir, filter: "blur(8px)" }),
  center: { opacity: 1, x: 0, filter: "blur(0px)", transition: { duration: 0.55, ease } },
  exit: (dir: number) => ({ opacity: 0, x: -36 * dir, filter: "blur(8px)", transition: { duration: 0.25, ease: [0.4, 0, 1, 1] as const } }),
};

function Meta({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1.5">
      {icon}
      {children}
    </span>
  );
}

function LockedPanel({ missing, onFreeRoam }: { missing: Lesson[]; onFreeRoam: () => void }) {
  return (
    <div className="max-w-xl rounded-[22px] border border-white/[0.1] bg-gradient-to-b from-white/[0.05] to-transparent p-5">
      <div className="flex items-center gap-2.5 text-[15px] text-white">
        <span className="grid h-8 w-8 place-items-center rounded-full border border-white/15">
          <Lock className="h-4 w-4" />
        </span>
        Unlocks after {missing.length === 1 ? "this lesson" : `these ${missing.length} lessons`}
      </div>
      <div className="mt-4 grid gap-2">
        {missing.map((m) => {
          const Icon = TRACK_ICONS[TRACK_BY_ID[m.track].icon];
          return (
            <Link
              key={m.id}
              href={`/learn/${m.id}`}
              className="group flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-black/20 px-3.5 py-3 transition-colors hover:border-white/25"
            >
              <Icon className={cn("h-4 w-4", trackAccent(TRACK_BY_ID[m.track].icon).text)} strokeWidth={2.2} />
              <span className="flex-1 text-[14px] text-white/85">{m.title}</span>
              <span className="text-[12px] text-white/35">{m.minutes} min</span>
              <ArrowRight className="h-4 w-4 text-white/30 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
            </Link>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4 text-[12.5px] text-white/45">
        <span>Prefer to explore freely?</span>
        <button
          onClick={onFreeRoam}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-white/75 transition-colors hover:border-white/40 hover:text-white"
        >
          <Unlock className="h-3.5 w-3.5" /> Turn on free-roam
        </button>
      </div>
    </div>
  );
}

/* ───────────────────────── quiz ───────────────────────── */

function Quiz({ lesson, onFinish, onReview }: { lesson: Lesson; onFinish: (correct: number, total: number) => void; onReview: () => void }) {
  const [attempt, setAttempt] = useState(0);
  const questions = useMemo(() => lesson.quiz.map((q, i) => shuffled(q, `${lesson.id}:quiz:${i}:${attempt}`)), [lesson, attempt]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [failed, setFailed] = useState(false);

  if (!questions.length) {
    return (
      <div className="py-10 text-center">
        <Button size="lg" onClick={() => onFinish(1, 1)}>
          Complete lesson
        </Button>
      </div>
    );
  }

  const q = questions[index];
  const answered = picked !== null;
  const last = index === questions.length - 1;

  const advance = () => {
    if (!last) {
      setIndex(index + 1);
      setPicked(null);
      return;
    }
    if (score / questions.length >= PASS) onFinish(score, questions.length);
    else setFailed(true);
  };

  if (failed) {
    return (
      <div className="rounded-[26px] border border-white/[0.09] bg-gradient-to-b from-white/[0.04] to-transparent p-8 text-center">
        <ProgressRing value={score / questions.length} size={92} stroke={5}>
          <span className="font-mono text-[20px]">
            {score}/{questions.length}
          </span>
        </ProgressRing>
        <h3 className="mt-5 text-[26px] font-medium tracking-[-0.03em]">Almost there</h3>
        <p className="mx-auto mt-2 max-w-sm text-[14.5px] leading-relaxed text-white/55">
          You need {Math.ceil(questions.length * PASS)} correct to complete the lesson. Skim the sections again, then take another shot. Questions reshuffle
          each time.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            icon={<RotateCcw className="h-4 w-4" />}
            onClick={() => {
              setAttempt((a) => a + 1);
              setIndex(0);
              setPicked(null);
              setScore(0);
              setFailed(false);
            }}
          >
            Retry quiz
          </Button>
          <Button variant="secondary" onClick={onReview}>
            Review lesson
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">Lesson quiz</div>
        <div className="flex gap-1.5">
          {questions.map((_, i) => (
            <span
              key={i}
              className={cn("h-1.5 w-6 rounded-full transition-colors duration-500", i < index ? "bg-white" : i === index ? "bg-white/60" : "bg-white/12")}
            />
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={`${attempt}-${index}`}
          initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
          transition={{ duration: 0.45, ease }}
        >
          <div className="mt-6 font-mono text-[12px] text-white/35">
            Question {index + 1} of {questions.length}
          </div>
          <h3 className="mt-2 text-[24px] font-medium leading-snug tracking-[-0.02em] text-white md:text-[28px]">{q.prompt}</h3>
          {q.figure && (
            <div className="mt-5 rounded-[22px] border border-white/[0.07] bg-white/[0.02] p-3">
              <Figure id={q.figure} />
            </div>
          )}
          <div className="mt-6 grid gap-2.5">
            {q.options.map((opt, i) => (
              <OptionButton
                key={i}
                index={i}
                label={opt}
                disabled={answered}
                state={!answered ? "idle" : i === q.answer ? "correct" : i === picked ? "wrong" : "dim"}
                onClick={() => {
                  setPicked(i);
                  if (i === q.answer) setScore((s) => s + 1);
                }}
              />
            ))}
          </div>
          <AnimatePresence>
            {answered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease }}
                className="mt-5 flex flex-col gap-4 rounded-[20px] border border-white/[0.08] bg-black/30 p-5 sm:flex-row sm:items-center"
              >
                <div className="flex-1">
                  <div className={cn("text-[13px] font-medium", picked === q.answer ? "text-white" : "text-down")}>
                    {picked === q.answer ? "Correct" : "Not quite"}
                  </div>
                  <div className="prose-lesson mt-1 text-[14px] leading-relaxed text-white/60">
                    <RichText text={q.explain} />
                  </div>
                </div>
                <Button iconRight={<ArrowRight className="h-4 w-4" />} onClick={advance} className="shrink-0">
                  {last ? "See results" : "Next question"}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ───────────────────────── completion ───────────────────────── */

function Burst() {
  const parts = useMemo(() => {
    const rand = seeded(17);
    return Array.from({ length: 42 }, () => {
      const angle = rand() * Math.PI * 2;
      const dist = 140 + rand() * 260;
      return {
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist * 0.7 - 60,
        r: (rand() - 0.5) * 540,
        w: 3 + rand() * 7,
        h: 2 + rand() * 3,
        o: 0.35 + rand() * 0.65,
        d: rand() * 0.15,
      };
    });
  }, []);
  return (
    <div aria-hidden className="pointer-events-none absolute left-1/2 top-[120px] z-0">
      {parts.map((p, i) => (
        <motion.span
          key={i}
          className="absolute rounded-[1px] bg-white"
          style={{ width: p.w, height: p.h }}
          initial={{ x: 0, y: 0, opacity: 0, rotate: 0 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 140], opacity: [0, p.o, 0], rotate: p.r }}
          transition={{ duration: 1.9, delay: 0.25 + p.d, ease: [0.12, 0.8, 0.3, 1] }}
        />
      ))}
    </div>
  );
}

function Completion({ lesson, result, onReview, onRetry }: { lesson: Lesson; result: Result; onReview: () => void; onRetry: () => void }) {
  const lessons = useStore((s) => s.lessons);
  const unlockAll = useStore((s) => s.settings.unlockAll);
  const { completed, started } = progressSets(lessons);
  const next = recommendedNext(completed, started, lesson.id, unlockAll);
  const perfect = result.correct === result.total;

  return (
    <div className="relative mx-auto max-w-[760px] pb-10 pt-4 text-center">
      <Burst />
      <motion.div
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
        className="relative z-10 mx-auto grid h-[104px] w-[104px] place-items-center rounded-full bg-white text-black shadow-[0_0_80px_-10px_rgba(255,255,255,0.7)]"
      >
        <motion.svg viewBox="0 0 24 24" className="h-11 w-11">
          <motion.path
            d="M5 12.5 10 17.5 19 7"
            fill="none"
            stroke="black"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6, delay: 0.45, ease }}
          />
        </motion.svg>
        <span className="absolute inset-0 animate-pulse-ring rounded-full border border-white/50" />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.8, ease }}>
        <div className="mt-8 text-[11px] font-medium uppercase tracking-[0.2em] text-white/45">Lesson complete</div>
        <h1 className="mt-3 text-[36px] font-medium leading-tight tracking-[-0.035em] md:text-[46px]">{lesson.title}</h1>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.8, ease }}
        className="mx-auto mt-8 grid max-w-md grid-cols-2 gap-3"
      >
        <div className="glass rounded-[22px] p-5">
          <ProgressRing value={result.correct / Math.max(1, result.total)} size={64} stroke={4}>
            <span className="font-mono text-[14px]">
              {result.correct}/{result.total}
            </span>
          </ProgressRing>
          <div className="mt-2 text-[12px] text-white/45">{perfect ? "Perfect quiz" : "Quiz score"}</div>
        </div>
        <div className="glass rounded-[22px] p-5">
          <div className="grid h-16 place-items-center font-mono text-[30px] tracking-[-0.03em]">
            {result.xp > 0 ? <AnimatedNumber value={result.xp} prefix="+" /> : "—"}
          </div>
          <div className="mt-2 text-[12px] text-white/45">{result.xp > 0 ? (perfect ? "XP incl. perfect bonus" : "XP earned") : "XP already earned"}</div>
        </div>
      </motion.div>

      {result.unlocked.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75 }} className="mt-10 text-left">
          <div className="flex items-center justify-center gap-2 text-[12px] font-medium uppercase tracking-[0.18em] text-white/50">
            <Unlock className="h-3.5 w-3.5" /> {result.unlocked.length === 1 ? "New lesson unlocked" : `${result.unlocked.length} new lessons unlocked`}
          </div>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {result.unlocked.map((l, i) => {
              const Icon = TRACK_ICONS[TRACK_BY_ID[l.track].icon];
              return (
                <motion.div
                  key={l.id}
                  initial={{ opacity: 0, y: 14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.85 + i * 0.1, duration: 0.6, ease }}
                >
                  <Link
                    href={`/learn/${l.id}`}
                    className="group flex items-center gap-3 rounded-[20px] border border-white/[0.1] bg-white/[0.03] p-4 transition-colors hover:border-white/30 hover:bg-white/[0.06]"
                  >
                    <IconWell accent={TRACK_ACCENT[TRACK_BY_ID[l.track].icon]}>
                      <Icon className="h-4.5 w-4.5" strokeWidth={2.2} />
                    </IconWell>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14.5px] text-white">{l.title}</span>
                      <span className="block text-[12px] text-white/40">
                        {TRACK_BY_ID[l.track].title} · {l.minutes} min
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-white/30 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 0.7, ease }}
        className="mt-10 flex flex-wrap items-center justify-center gap-3"
      >
        {next && (
          <LinkButton href={`/learn/${next.id}`} size="lg" iconRight={<ArrowRight className="h-4 w-4" />}>
            Next: {next.title}
          </LinkButton>
        )}
        <LinkButton href="/map" size="lg" variant="secondary" icon={<MapIcon className="h-4 w-4" />}>
          Learning map
        </LinkButton>
      </motion.div>
      <div className="mt-5 flex justify-center gap-4 text-[12.5px] text-white/40">
        <button onClick={onReview} className="hover:text-white">
          Review lesson
        </button>
        <span>·</span>
        <button onClick={onRetry} className="hover:text-white">
          Retake quiz
        </button>
      </div>
    </div>
  );
}
