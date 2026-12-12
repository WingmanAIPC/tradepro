"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Award, Crosshair, Flame, History, Lock, Map as MapIcon, Quote, ScanSearch } from "lucide-react";
import { useState } from "react";
import { Sparkline } from "@/components/charts/sparkline";
import { AmbientChart } from "@/components/ui/ambient-chart";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ACHIEVEMENT_ACCENT, ACHIEVEMENT_ICONS, ACCENTS, IconWell, TRACK_ACCENT, TRACK_ICONS, trackAccent, type AccentName } from "@/components/ui/icons";
import { Accent, AnimatedNumber, ProgressRing } from "@/components/ui/primitives";
import { useNow, useToday } from "@/lib/hooks";
import { LESSONS, LESSONS_BY_TRACK, TOTAL_MINUTES, TRACKS, TRACK_BY_ID, availableLessons, recommendedNext } from "@/lib/curriculum";
import { useLiveTicks, useQuotes } from "@/lib/market/client";
import { SYMBOL_NAME, displaySymbol } from "@/lib/market/types";
import { ACHIEVEMENTS, levelFor, progressSets, streakFrom, useHydrated, useStore } from "@/lib/store";
import { cn, formatPercent, formatPrice, greeting, hashString } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;

const WISDOM = [
  { text: "Protect the account first. Profit is whatever is left after you survive.", tag: "Risk" },
  { text: "The best trades are obvious. If you have to squint, it isn't one.", tag: "Patience" },
  { text: "Let price come to your level. Chasing turns good plans into bad trades.", tag: "Discipline" },
  { text: "A good trade can lose and a bad trade can win. Judge the process.", tag: "Mindset" },
  { text: "Start on the higher timeframe. The big picture decides where the small one goes.", tag: "Analysis" },
  { text: "Risk is the only thing you truly control. Decide it before you click.", tag: "Risk" },
  { text: "No setup is a position too. Sitting on your hands is a skill.", tag: "Patience" },
  { text: "More confluence, higher probability. One reason is never enough.", tag: "Strategy" },
];

const item = {
  hidden: { opacity: 0, y: 16, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease } },
};

export function Dashboard() {
  const hydrated = useHydrated();
  const now = useNow(60_000);
  const today = useToday();
  const name = useStore((s) => s.name);
  const lessons = useStore((s) => s.lessons);
  const xp = useStore((s) => s.xp);
  const activity = useStore((s) => s.activity);
  const unlockAll = useStore((s) => s.settings.unlockAll);
  const lastLessonId = useStore((s) => s.lastLessonId);
  const { completed, started } = progressSets(lessons);
  const next = hydrated ? recommendedNext(completed, started, lastLessonId, unlockAll) : undefined;
  const lvl = levelFor(xp);
  const streak = today ? streakFrom(activity, today) : 0;
  const minutes = LESSONS.filter((l) => completed.has(l.id)).reduce((s, l) => s + l.minutes, 0);
  const allDone = hydrated && completed.size === LESSONS.length;

  return (
    <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.07 } } }} className="space-y-6">
      {/* ───── greeting ───── */}
      <motion.div variants={item} className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/40">
            {now ? new Date(now).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) : "Dashboard"}
          </div>
          <h1 className="mt-3 text-[38px] font-medium leading-[1.02] tracking-[-0.04em] md:text-[54px]">
            {now ? greeting(new Date(now)) : "Welcome back"}
            {hydrated && name ? (
              <>
                , <Accent>{name}</Accent>
              </>
            ) : (
              <Accent>.</Accent>
            )}
          </h1>
          {(!hydrated || completed.size > 0) && (
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/70">
              {!hydrated
                ? "Loading your progress…"
                : allDone
                  ? "You've completed the whole program. Keep sharpening in the practice arena and on the live charts."
                  : `${completed.size} of ${LESSONS.length} lessons done. Keep the streak alive.`}
            </p>
          )}
        </div>
        {hydrated && !name && <NamePrompt />}
      </motion.div>

      {/* ───── hero row ───── */}
      <div className="grid gap-5 xl:grid-cols-12">
        <motion.div variants={item} className="xl:col-span-8">
          <Card className="relative h-full min-h-[300px] overflow-hidden p-0">
            <AmbientChart className="absolute inset-0 h-full w-full opacity-[0.22]" bars={70} seed={hydrated ? 5 + completed.size : 5} />
            <div className="absolute inset-0 bg-gradient-to-r from-[#020202] via-[#020202]/88 to-transparent" />
            <div className="relative flex h-full flex-col justify-between gap-8 p-6 md:p-8">
              {!hydrated ? (
                <div className="space-y-3">
                  <div className="skeleton h-3 w-24 rounded" />
                  <div className="skeleton h-10 w-72 rounded-xl" />
                  <div className="skeleton h-4 w-96 max-w-full rounded" />
                </div>
              ) : next ? (
                <ContinueBlock id={next.id} step={lessons[next.id]?.step ?? 0} />
              ) : (
                <div>
                  <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/45">Program complete</div>
                  <div className="mt-3 text-[34px] font-medium leading-tight tracking-[-0.035em]">
                    Certified <Accent>market reader</Accent>
                  </div>
                  <p className="mt-2 max-w-md text-[14.5px] text-white/70">Review any lesson, then keep drilling in practice and on the live charts.</p>
                </div>
              )}
              <div className="flex flex-wrap items-center gap-3">
                {hydrated && next && (
                  <LinkButton href={`/learn/${next.id}`} size="lg" iconRight={<ArrowRight className="h-4 w-4" />}>
                    {started.has(next.id) ? "Continue lesson" : "Start lesson"}
                  </LinkButton>
                )}
                <LinkButton href="/map" size="lg" variant="secondary" icon={<MapIcon className="h-4 w-4" />}>
                  Learning map
                </LinkButton>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={item} className="xl:col-span-4">
          <Card className="grid h-full gap-x-8 p-6 md:grid-cols-2 xl:grid-cols-1">
            <div>
              <div className="flex items-center gap-5">
                <ProgressRing value={hydrated ? lvl.progress : 0} size={92} stroke={5}>
                  <div className="text-center leading-none">
                    <div className="text-[10px] uppercase tracking-[0.14em] text-white/40">Lvl</div>
                    <div className="mt-1 font-mono text-[26px]">{hydrated ? lvl.level : "–"}</div>
                  </div>
                </ProgressRing>
                <div>
                  <div className="text-[20px] font-medium tracking-[-0.02em]">{hydrated ? lvl.name : "…"}</div>
                  <div className="mt-1 font-mono text-[12.5px] text-white/60">{hydrated ? <AnimatedNumber value={xp} /> : 0} XP</div>
                  {hydrated && lvl.next && (
                    <div className="mt-0.5 text-[12px] text-white/35">
                      {lvl.toNext} XP to {lvl.next.name}
                    </div>
                  )}
                </div>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-2">
                <MiniStat
                  label="Streak"
                  value={
                    <span className="flex items-center gap-1">
                      <Flame className={cn("h-4 w-4", streak ? "text-amber-300" : "text-white/25")} />
                      {hydrated ? streak : 0}
                    </span>
                  }
                  hint={streak === 1 ? "day" : "days"}
                />
                <MiniStat label="Lessons" value={hydrated ? `${completed.size}` : "0"} hint={`of ${LESSONS.length}`} />
                <MiniStat label="Learned" value={hydrated ? `${minutes}` : "0"} hint={`of ${TOTAL_MINUTES} min`} />
              </div>
            </div>
            <WeekStrip activity={activity} today={today} />
          </Card>
        </motion.div>
      </div>

      {/* ───── choose your path ───── */}
      <motion.div variants={item}>
        <ChooseYourPath />
      </motion.div>

      {/* ───── tracks ───── */}
      <motion.div variants={item}>
        <SectionTitle title="Tracks" href="/map" link="Open map" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {TRACKS.map((t, i) => {
            const list = LESSONS_BY_TRACK[t.id];
            const n = hydrated ? list.filter((l) => completed.has(l.id)).length : 0;
            const Icon = TRACK_ICONS[t.icon];
            const pct = n / list.length;
            return (
              <Link
                key={t.id}
                href={`/map?track=${t.id}`}
                className="group relative overflow-hidden rounded-[20px] border border-white/[0.07] bg-white/[0.02] p-4 transition-colors hover:border-white/20 hover:bg-white/[0.04]"
              >
                <div className="flex items-center justify-between">
                  <Icon className={cn("h-4 w-4", trackAccent(t.icon).text)} strokeWidth={2.2} />
                  <span className="font-mono text-[11px] text-white/35">
                    {n}/{list.length}
                  </span>
                </div>
                <div className="mt-4 text-[13px] font-medium leading-tight text-white">{t.title}</div>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.07]">
                  <motion.div
                    className={cn("h-full rounded-full", trackAccent(t.icon).dot)}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct * 100}%` }}
                    transition={{ duration: 1.1, delay: 0.3 + i * 0.05, ease }}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </motion.div>

      {/* ───── market + practice ───── */}
      <div className="grid gap-5 xl:grid-cols-12">
        <motion.div variants={item} className="xl:col-span-7">
          <MarketPulse />
        </motion.div>
        <motion.div variants={item} className="xl:col-span-5">
          <PracticeCard />
        </motion.div>
      </div>

      {/* ───── achievements + wisdom ───── */}
      <div className="grid gap-5 xl:grid-cols-12">
        <motion.div variants={item} className="xl:col-span-7">
          <AchievementsCard />
        </motion.div>
        <motion.div variants={item} className="xl:col-span-5">
          <Wisdom today={today} />
        </motion.div>
      </div>

      <motion.p variants={item} className="pb-2 text-center text-[11.5px] text-white/25">
        TradePro is an educational tool. Nothing here is financial advice or a recommendation to buy or sell anything.
      </motion.p>
    </motion.div>
  );
}

/* ───────────────────────── pieces ───────────────────────── */

function SectionTitle({ title, href, link }: { title: string; href?: string; link?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/40">{title}</div>
      {href && (
        <Link href={href} className="group flex items-center gap-1 text-[12.5px] text-white/45 transition-colors hover:text-white">
          {link}
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

function MiniStat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3">
      <div className="text-[10.5px] uppercase tracking-[0.12em] text-white/35">{label}</div>
      <div className="mt-1.5 font-mono text-[19px] text-white">{value}</div>
      {hint && <div className="text-[11px] text-white/35">{hint}</div>}
    </div>
  );
}

function WeekStrip({ activity, today }: { activity: string[]; today: string | null }) {
  const set = new Set(activity);
  const days = today
    ? Array.from({ length: 7 }, (_, i) => {
        const d = new Date(`${today}T12:00:00`);
        d.setDate(d.getDate() - (6 - i));
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        return { key, label: d.toLocaleDateString(undefined, { weekday: "narrow" }), on: set.has(key), isToday: i === 6 };
      })
    : [];
  return (
    <div className="mt-5 md:mt-0 md:self-end xl:mt-5 xl:self-auto">
      <div className="mb-2 text-[10.5px] uppercase tracking-[0.12em] text-white/35">This week</div>
      <div className="grid grid-cols-7 gap-1.5">
        {(days.length ? days : Array.from({ length: 7 }, (_, i) => ({ key: String(i), label: "", on: false, isToday: false }))).map((d, i) => (
          <div key={d.key} className="flex flex-col items-center gap-1.5">
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.4 + i * 0.04, duration: 0.5, ease }}
              className={cn(
                "h-7 w-full rounded-lg border",
                d.on ? "border-white bg-white" : "border-white/[0.07] bg-white/[0.02]",
                d.isToday && !d.on && "border-dashed border-white/30",
              )}
            />
            <span className={cn("text-[10px]", d.isToday ? "text-white/70" : "text-white/30")}>{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ContinueBlock({ id, step }: { id: string; step: number }) {
  const lesson = LESSONS.find((l) => l.id === id)!;
  const t = TRACK_BY_ID[lesson.track];
  const Icon = TRACK_ICONS[t.icon];
  const pct = Math.min(1, step / lesson.sections.length);
  return (
    <div>
      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-white/45">
        {step > 0 ? "Pick up where you left off" : "Recommended next"}
      </div>
      <div className="mt-3 flex items-center gap-2 text-[13px] text-white/60">
        <Icon className={cn("h-4 w-4", trackAccent(t.icon).text)} strokeWidth={2.2} /> {t.title}
      </div>
      <h2 className="mt-2 text-[32px] font-medium leading-[1.05] tracking-[-0.035em] md:text-[40px]">{lesson.title}</h2>
      <p className="mt-2 max-w-lg font-serif text-[19px] italic text-white/55">{lesson.subtitle}</p>
      {step > 0 && (
        <div className="mt-5 flex max-w-sm items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full bg-white"
              initial={{ width: 0 }}
              animate={{ width: `${pct * 100}%` }}
              transition={{ duration: 1.1, ease }}
            />
          </div>
          <span className="font-mono text-[12px] text-white/45">
            {Math.min(step, lesson.sections.length)}/{lesson.sections.length}
          </span>
        </div>
      )}
    </div>
  );
}

function NamePrompt() {
  const setName = useStore((s) => s.setName);
  const [draft, setDraft] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (draft.trim()) setName(draft.trim());
      }}
      className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] p-1 pl-4"
    >
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder="What should we call you?"
        className="h-8 w-48 bg-transparent text-[13.5px] text-white outline-none placeholder:text-white/30"
        maxLength={32}
      />
      <button type="submit" className="rounded-full bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-black disabled:opacity-40" disabled={!draft.trim()}>
        Save
      </button>
    </form>
  );
}

function ChooseYourPath() {
  const hydrated = useHydrated();
  const lessons = useStore((s) => s.lessons);
  const unlockAll = useStore((s) => s.settings.unlockAll);
  const { completed, started } = progressSets(lessons);
  // One open lesson per track, so the learner sees genuinely different directions.
  const picks = hydrated
    ? Object.values(
        availableLessons(completed, unlockAll).reduce<Record<string, (typeof LESSONS)[number]>>((acc, l) => {
          if (!acc[l.track] || started.has(l.id)) acc[l.track] = l;
          return acc;
        }, {}),
      ).slice(0, 4)
    : [];
  return (
    <div>
      <SectionTitle title="Choose your path" href="/map" link="All lessons" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {!hydrated && Array.from({ length: 4 }, (_, i) => <div key={i} className="skeleton h-[148px] rounded-[22px]" />)}
        {picks.map((l, i) => {
          const t = TRACK_BY_ID[l.track];
          const Icon = TRACK_ICONS[t.icon];
          return (
            <motion.div key={l.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.06, duration: 0.7, ease }}>
              <Link
                href={`/learn/${l.id}`}
                className="group relative flex h-full flex-col justify-between gap-6 overflow-hidden rounded-[22px] border border-white/[0.08] bg-gradient-to-b from-white/[0.05] to-white/[0.01] p-5 transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-white/25"
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/[0.06] blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                />
                <div className="flex items-center justify-between">
                  <IconWell accent={TRACK_ACCENT[t.icon]} className="h-9 w-9">
                    <Icon className="h-4 w-4" strokeWidth={2.2} />
                  </IconWell>
                  <span className="text-[11px] text-white/40">{started.has(l.id) ? "In progress" : `${l.minutes} min`}</span>
                </div>
                <div>
                  <div className="text-[11.5px] uppercase tracking-[0.12em] text-white/40">{t.title}</div>
                  <div className="mt-1 flex items-center gap-1.5 text-[16px] font-medium leading-snug tracking-[-0.01em] text-white">
                    {l.title}
                    <ArrowRight className="h-4 w-4 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
        {hydrated && picks.length === 0 && (
          <div className="col-span-full rounded-[22px] border border-white/[0.07] p-6 text-[14px] text-white/50">
            Everything is complete. Revisit any lesson from the map.
          </div>
        )}
      </div>
    </div>
  );
}

function MarketPulse() {
  const watchlist = useStore((s) => s.watchlist);
  const { quotes, loading } = useQuotes(watchlist.slice(0, 6));
  const ticks = useLiveTicks(watchlist.slice(0, 6));
  return (
    <Card className="h-full p-5">
      <SectionTitle title="Market pulse" href="/charts" link="Live charts" />
      <div className="divide-y divide-white/[0.05]">
        {loading &&
          watchlist.slice(0, 5).map((s) => (
            <div key={s} className="flex items-center justify-between py-3">
              <div className="skeleton h-4 w-24 rounded" />
              <div className="skeleton h-6 w-24 rounded" />
            </div>
          ))}
        {quotes.map((q, i) => {
          // Never mix a live tick with a simulated quote.
          const t = q.source === "synthetic" ? undefined : ticks[q.symbol];
          const price = t?.price ?? q.price;
          const base = (t?.open24h || undefined) ?? q.previousClose ?? q.price - q.change;
          const pct = base ? ((price - base) / base) * 100 : q.changePct;
          return (
            <motion.div key={q.symbol} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}>
              <Link href={`/charts?symbol=${encodeURIComponent(q.symbol)}&tf=1h`} className="group flex items-center gap-4 py-3">
                <div className="w-24 min-w-0 sm:w-32">
                  <div className="flex items-center gap-1.5 text-[14px] text-white">
                    {displaySymbol(q.symbol)}
                    {q.source === "synthetic" && (
                      <span className="rounded-full border border-warn/30 px-1.5 text-[9.5px] uppercase tracking-wide text-warn/80">sim</span>
                    )}
                  </div>
                  <div className="truncate text-[11.5px] text-white/35">{SYMBOL_NAME[q.symbol] ?? q.name}</div>
                </div>
                <Sparkline values={q.spark} className="flex-1" width={160} height={30} up={pct >= 0} fluid />
                <div className="w-24 text-right">
                  <div className="font-mono text-[13px] tabular-nums text-white">{formatPrice(price, q.priceHint > 2 ? q.priceHint : undefined)}</div>
                  <div className={cn("font-mono text-[11.5px] tabular-nums", pct >= 0 ? "text-up" : "text-down")}>{formatPercent(pct)}</div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </Card>
  );
}

function PracticeCard() {
  const practice = useStore((s) => s.practice);
  const hydrated = useHydrated();
  const games = [
    {
      href: "/practice/replay",
      icon: History,
      accent: "cyan" as AccentName,
      title: "Replay trainer",
      text: "Trade real history bar by bar",
      stat:
        hydrated && practice.replay.trades
          ? `${practice.replay.trades} trades · ${practice.replay.totalR >= 0 ? "+" : ""}${practice.replay.totalR.toFixed(1)}R`
          : "Not played yet",
    },
    {
      href: "/practice/patterns",
      icon: ScanSearch,
      accent: "violet" as AccentName,
      title: "Pattern trainer",
      text: "Name the candle or chart pattern",
      stat: hydrated && practice.patterns.rounds ? `Best ${practice.patterns.best}/10` : "Not played yet",
    },
    {
      href: "/practice/levels",
      icon: Crosshair,
      accent: "rose" as AccentName,
      title: "Level spotter",
      text: "Find support & resistance fast",
      stat: hydrated && practice.levels.rounds ? `Best ${practice.levels.best}` : "Not played yet",
    },
  ];
  return (
    <Card className="h-full p-5">
      <SectionTitle title="Practice arena" href="/practice" link="All drills" />
      <div className="space-y-2">
        {games.map((g) => (
          <Link
            key={g.href}
            href={g.href}
            className="group flex items-center gap-3.5 rounded-2xl border border-white/[0.06] bg-white/[0.015] p-3.5 transition-colors hover:border-white/20 hover:bg-white/[0.04]"
          >
            <IconWell accent={g.accent} className="transition-transform duration-500 group-hover:rotate-[-6deg] group-hover:scale-105">
              <g.icon className="h-4.5 w-4.5" strokeWidth={2.2} />
            </IconWell>
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] text-white">{g.title}</span>
              <span className="block text-[12px] text-white/40">{g.text}</span>
            </span>
            <span className="text-right font-mono text-[11px] text-white/40">{g.stat}</span>
          </Link>
        ))}
      </div>
    </Card>
  );
}

function AchievementsCard() {
  const hydrated = useHydrated();
  const unlocked = useStore((s) => s.achievements);
  const count = hydrated ? Object.keys(unlocked).length : 0;
  return (
    <Card className="h-full p-5">
      <SectionTitle title={`Achievements · ${count}/${ACHIEVEMENTS.length}`} href="/settings#achievements" link="See all" />
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-8">
        {ACHIEVEMENTS.slice(0, 16).map((a, i) => {
          const on = hydrated && !!unlocked[a.id];
          const Icon = ACHIEVEMENT_ICONS[a.icon] ?? Award;
          return (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + i * 0.03, duration: 0.5, ease }}
              title={`${a.title}: ${a.desc}`}
              className={cn(
                "group relative grid aspect-square place-items-center rounded-2xl border transition-colors",
                on
                  ? ACCENTS[ACHIEVEMENT_ACCENT[a.icon] ?? "amber"].well
                  : "border-white/[0.06] bg-white/[0.015] text-white/25",
              )}
            >
              {on ? <Icon className="h-5 w-5" /> : <Lock className="h-3.5 w-3.5" />}
            </motion.div>
          );
        })}
      </div>
    </Card>
  );
}

function Wisdom({ today }: { today: string | null }) {
  const idx = today ? hashString(today) % WISDOM.length : 0;
  const w = WISDOM[idx];
  return (
    <Card className="relative h-full overflow-hidden p-6">
      <Quote className="h-6 w-6 text-amber-200/80" />
      <AnimatePresence mode="wait">
        <motion.blockquote
          key={idx}
          initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease }}
          className="mt-3 font-serif text-[24px] italic leading-snug text-white/90"
        >
          {w.text}
        </motion.blockquote>
      </AnimatePresence>
      <div className="mt-5 text-[11px] uppercase tracking-[0.18em] text-white/35">Daily principle · {w.tag}</div>
    </Card>
  );
}
