"use client";

import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Clock, LayoutList, Lock, Map as MapIcon, Sparkles, Unlock, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { LinkButton } from "@/components/ui/button";
import { IconWell, TRACK_ACCENT, TRACK_ICONS, trackAccent } from "@/components/ui/icons";
import { Accent, PageHeader, ProgressRing, Segmented } from "@/components/ui/primitives";
import {
  DEPENDENTS,
  LESSONS,
  LESSONS_BY_TRACK,
  LESSON_BY_ID,
  MAP_LAYOUT,
  TRACKS,
  TRACK_BY_ID,
  availableLessons,
  lessonStatus,
  recommendedNext,
  type LessonStatus,
  type TrackId,
} from "@/lib/curriculum";
import { progressSets, useHydrated, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Portal } from "@/components/ui/portal";

const ease = [0.16, 1, 0.3, 1] as const;
const ROW = 136;
const NODE_H = 76;
const MARGIN_Y = 70;

export function SkillMap() {
  const params = useSearchParams();
  const initialTrack = params.get("track");
  const [track, setTrack] = useState<TrackId | "all">(initialTrack && initialTrack in TRACK_BY_ID ? (initialTrack as TrackId) : "all");
  const [mode, setMode] = useState<"map" | "list">("map");
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const hydrated = useHydrated();
  const lessons = useStore((s) => s.lessons);
  const unlockAll = useStore((s) => s.settings.unlockAll);
  const lastLessonId = useStore((s) => s.lastLessonId);
  const { completed, started } = useMemo(() => progressSets(lessons), [lessons]);
  const status = (id: string): LessonStatus => (hydrated ? lessonStatus(id, completed, started, unlockAll) : "locked");
  const next = hydrated ? recommendedNext(completed, started, lastLessonId, unlockAll) : undefined;
  const available = hydrated ? availableLessons(completed, unlockAll) : [];

  const done = hydrated ? completed.size : 0;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Learning map"
        title={
          <>
            Choose your <Accent>direction</Accent>
          </>
        }
        actions={
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] py-1.5 pl-1.5 pr-4">
              <ProgressRing value={done / LESSONS.length} size={34} stroke={3} />
              <div className="leading-tight">
                <div className="font-mono text-[13px] text-white">
                  {done}/{LESSONS.length}
                </div>
                <div className="text-[11px] text-white/40">lessons</div>
              </div>
            </div>
            <Segmented
              id="map-mode"
              value={mode}
              onChange={setMode}
              options={[
                {
                  value: "map",
                  label: (
                    <span className="flex items-center gap-1.5">
                      <MapIcon className="h-3.5 w-3.5" /> Map
                    </span>
                  ),
                },
                {
                  value: "list",
                  label: (
                    <span className="flex items-center gap-1.5">
                      <LayoutList className="h-3.5 w-3.5" /> List
                    </span>
                  ),
                },
              ]}
            />
          </div>
        }
      />

      {/* available now */}
      {hydrated && available.length > 0 && (
        <div>
          <div className="mb-3 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">
            <Unlock className="h-3.5 w-3.5" /> Open to you now · {available.length}
          </div>
          <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
            {available.slice(0, 10).map((l, i) => {
              const Icon = TRACK_ICONS[TRACK_BY_ID[l.track].icon];
              const s = status(l.id);
              return (
                <motion.button
                  key={l.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.04, duration: 0.6, ease }}
                  onClick={() => setSelected(l.id)}
                  onMouseEnter={() => setHovered(l.id)}
                  onMouseLeave={() => setHovered(null)}
                  className={cn(
                    "group flex w-[230px] shrink-0 items-center gap-3 rounded-2xl border p-3 text-left transition-colors",
                    next?.id === l.id ? "border-white/40 bg-white/[0.07]" : "border-white/[0.08] bg-white/[0.02] hover:border-white/25",
                  )}
                >
                  <IconWell accent={TRACK_ACCENT[TRACK_BY_ID[l.track].icon]} className="h-9 w-9">
                    <Icon className="h-4 w-4" strokeWidth={2.2} />
                  </IconWell>
                  <span className="min-w-0">
                    <span className="block truncate text-[13.5px] text-white">{l.title}</span>
                    <span className="block text-[11.5px] text-white/40">
                      {next?.id === l.id ? "Recommended" : s === "in-progress" ? "In progress" : TRACK_BY_ID[l.track].title}
                    </span>
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* track filter */}
      <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:px-0">
        <TrackChip active={track === "all"} onClick={() => setTrack("all")} label="All tracks" />
        {TRACKS.map((t) => {
          const list = LESSONS_BY_TRACK[t.id];
          const n = hydrated ? list.filter((l) => completed.has(l.id)).length : 0;
          const Icon = TRACK_ICONS[t.icon];
          return (
            <TrackChip
              key={t.id}
              active={track === t.id}
              onClick={() => setTrack(track === t.id ? "all" : t.id)}
              label={t.title}
              icon={<Icon className={cn("h-3.5 w-3.5", track === t.id ? trackAccent(t.icon).onLight : trackAccent(t.icon).text)} strokeWidth={2.2} />}
              count={`${n}/${list.length}`}
            />
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {mode === "map" ? (
          <motion.div key="map" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <MapCanvas status={status} track={track} nextId={next?.id} lessons={lessons} hovered={hovered} setHovered={setHovered} onSelect={setSelected} />
          </motion.div>
        ) : (
          <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <ListView status={status} track={track} onSelect={setSelected} nextId={next?.id} />
          </motion.div>
        )}
      </AnimatePresence>

      <Legend />

      <Portal>
        <DetailSheet id={selected} status={selected ? status(selected) : "locked"} onClose={() => setSelected(null)} onSelect={setSelected} />
      </Portal>
    </div>
  );
}

function TrackChip({ active, onClick, label, icon, count }: { active: boolean; onClick: () => void; label: string; icon?: React.ReactNode; count?: string }) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={cn(
        "relative flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors duration-300",
        active ? "border-white bg-white text-black" : "border-white/10 text-white/55 hover:border-white/25 hover:text-white",
      )}
    >
      {icon}
      {label}
      {count && <span className={cn("font-mono text-[10.5px]", active ? "text-black/50" : "text-white/30")}>{count}</span>}
    </motion.button>
  );
}

/* ───────────────────────── map canvas ───────────────────────── */

function MapCanvas({
  status,
  track,
  nextId,
  lessons,
  hovered,
  setHovered,
  onSelect,
}: {
  status: (id: string) => LessonStatus;
  track: TrackId | "all";
  nextId?: string;
  lessons: Record<string, { step: number }>;
  hovered: string | null;
  setHovered: (id: string | null) => void;
  onSelect: (id: string) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [cw, setCw] = useState(1000);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setCw(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const marginX = 24;
  const unit = Math.max(128, Math.min(178, (cw - marginX * 2 - 150) / MAP_LAYOUT.width));
  const nodeW = Math.min(158, unit - 14);
  const W = MAP_LAYOUT.width * unit + nodeW + marginX * 2;
  const H = (MAP_LAYOUT.layers - 1) * ROW + MARGIN_Y * 2 + NODE_H;
  // Shrink to fit narrower screens (down to 70%), then fall back to scrolling.
  const scale = cw >= W ? 1 : Math.max(0.7, cw / W);
  const cx = (x: number) => marginX + nodeW / 2 + x * unit;
  const cy = (layer: number) => MARGIN_Y + NODE_H / 2 + layer * ROW;

  const related = useMemo(() => {
    if (!hovered) return null;
    const set = new Set<string>([hovered, ...LESSON_BY_ID[hovered].prereqs, ...(DEPENDENTS[hovered] ?? [])]);
    return set;
  }, [hovered]);

  const edgePath = (pts: [number, number][]) => {
    const p = pts.map(([x, l], i) => [cx(x), cy(l) + (i === 0 ? NODE_H / 2 : i === pts.length - 1 ? -NODE_H / 2 : 0)] as const);
    let d = `M${p[0][0]},${p[0][1]}`;
    for (let i = 1; i < p.length; i++) {
      const [x1, y1] = p[i - 1];
      const [x2, y2] = p[i];
      const my = (y1 + y2) / 2;
      d += ` C${x1},${my} ${x2},${my} ${x2},${y2}`;
    }
    return d;
  };

  return (
    <div ref={wrapRef} className="relative -mx-4 sm:-mx-6 lg:mx-0">
      <div className="no-scrollbar overflow-x-auto">
        <div className="relative mx-auto" style={{ width: W * scale, height: H * scale }}>
          <div
            className="absolute left-0 top-0 origin-top-left"
            style={{
              width: W,
              height: H,
              transform: scale < 1 ? `scale(${scale})` : undefined,
            }}
          >
            {/* layer guides */}
            {Array.from({ length: MAP_LAYOUT.layers }, (_, l) => (
              <div key={l} className="absolute inset-x-0 border-t border-dashed border-white/[0.035]" style={{ top: cy(l) }} />
            ))}
            <svg width={W} height={H} className="absolute inset-0 overflow-visible" aria-hidden>
              <defs>
                <linearGradient id="edge-live" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#fff" stopOpacity="0.35" />
                </linearGradient>
              </defs>
              {MAP_LAYOUT.edges.map((e, i) => {
                const from = status(e.from);
                const to = status(e.to);
                const solid = from === "completed" && to === "completed";
                const live = from === "completed" && to !== "completed" && to !== "locked";
                const dimByTrack = track !== "all" && LESSON_BY_ID[e.from].track !== track && LESSON_BY_ID[e.to].track !== track;
                const lit = related && related.has(e.from) && related.has(e.to) && (e.from === hovered || e.to === hovered);
                const d = edgePath(e.points);
                return (
                  <g
                    key={`${e.from}-${e.to}`}
                    style={{
                      opacity: dimByTrack ? 0.15 : related && !lit ? 0.35 : 1,
                      transition: "opacity .4s",
                    }}
                  >
                    <motion.path
                      d={d}
                      fill="none"
                      stroke={lit ? "#fff" : solid ? "rgba(255,255,255,0.55)" : live ? "url(#edge-live)" : "rgba(255,255,255,0.13)"}
                      strokeWidth={lit ? 2 : solid || live ? 1.6 : 1.1}
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{
                        duration: 1.2,
                        delay: 0.3 + i * 0.012,
                        ease,
                      }}
                    />
                    {live && <path d={d} fill="none" stroke="#fff" strokeWidth={1.6} strokeDasharray="3 14" className="animate-dash" opacity={0.9} />}
                  </g>
                );
              })}
            </svg>

            {MAP_LAYOUT.nodes.map((n) => {
              const lesson = LESSON_BY_ID[n.id];
              const s = status(n.id);
              const Icon = TRACK_ICONS[TRACK_BY_ID[lesson.track].icon];
              const dim = (track !== "all" && lesson.track !== track) || (related && !related.has(n.id));
              const progress = s === "in-progress" ? Math.min(1, (lessons[n.id]?.step ?? 0) / lesson.sections.length) : 0;
              return (
                <motion.button
                  key={n.id}
                  initial={{ opacity: 0, scale: 0.85, y: 10 }}
                  animate={{ opacity: dim ? 0.28 : 1, scale: 1, y: 0 }}
                  transition={{
                    duration: 0.6,
                    delay: 0.05 + n.layer * 0.05,
                    ease,
                  }}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onSelect(n.id)}
                  onMouseEnter={() => setHovered(n.id)}
                  onMouseLeave={() => setHovered(null)}
                  className={cn(
                    "absolute flex flex-col justify-between rounded-[18px] border px-3 py-2.5 text-left transition-[border-color,background,box-shadow] duration-300",
                    s === "completed" && "border-white bg-white text-black shadow-[0_10px_40px_-12px_rgba(255,255,255,0.5)]",
                    s === "in-progress" && "border-white/60 bg-[#111]/90 text-white backdrop-blur-xl",
                    s === "available" &&
                      "border-white/30 bg-[#0e0e0e]/90 text-white backdrop-blur-xl hover:border-white/60 hover:shadow-[0_0_40px_-10px_rgba(255,255,255,0.35)]",
                    s === "locked" && "border-white/[0.08] bg-[#0a0a0a]/90 text-white/40 backdrop-blur-xl hover:border-white/20",
                  )}
                  style={{
                    left: cx(n.x) - nodeW / 2,
                    top: cy(n.layer) - NODE_H / 2,
                    width: nodeW,
                    height: NODE_H,
                  }}
                >
                  {nextId === n.id && (
                    <span className="absolute -top-2.5 left-3 rounded-full bg-white px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-black shadow-[0_4px_20px_-4px_rgba(255,255,255,0.6)]">
                      Next up
                    </span>
                  )}
                  {s === "available" && <span className="pointer-events-none absolute -inset-px animate-pulse-ring rounded-[18px] border border-white/25" />}
                  <div className="flex items-center justify-between">
                    <Icon
                      className={cn(
                        "h-3.5 w-3.5",
                        s === "completed" ? trackAccent(TRACK_BY_ID[lesson.track].icon).onLight : s === "locked" ? "text-white/30" : trackAccent(TRACK_BY_ID[lesson.track].icon).text,
                      )}
                      strokeWidth={2.2}
                    />
                    {s === "completed" ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : s === "locked" ? (
                      <Lock className="h-3 w-3 text-white/25" />
                    ) : s === "in-progress" ? (
                      <ProgressRing value={progress} size={16} stroke={2} trackOpacity={0.15} />
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                    )}
                  </div>
                  <div className="line-clamp-2 text-[12.5px] font-medium leading-[1.2] tracking-[-0.01em]">{lesson.title}</div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
      {scale === 0.7 && cw < W * 0.7 && (
        <div className="pointer-events-none absolute right-0 top-0 h-full w-16 bg-gradient-to-l from-[#020202] to-transparent lg:hidden" />
      )}
    </div>
  );
}

/* ───────────────────────── list view ───────────────────────── */

function ListView({
  status,
  track,
  onSelect,
  nextId,
}: {
  status: (id: string) => LessonStatus;
  track: TrackId | "all";
  onSelect: (id: string) => void;
  nextId?: string;
}) {
  const tracks = TRACKS.filter((t) => track === "all" || t.id === track);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {tracks.map((t, ti) => {
        const Icon = TRACK_ICONS[t.icon];
        const list = LESSONS_BY_TRACK[t.id];
        const doneCount = list.filter((l) => status(l.id) === "completed").length;
        return (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: ti * 0.05, duration: 0.6, ease }}
            className="glass edge-highlight rounded-[24px] p-5"
          >
            <div className="flex items-start gap-3">
              <IconWell accent={TRACK_ACCENT[t.icon]}>
                <Icon className="h-4.5 w-4.5" strokeWidth={2.2} />
              </IconWell>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <div className="text-[15px] font-medium">{t.title}</div>
                  <div className="font-mono text-[12px] text-white/40">
                    {doneCount}/{list.length}
                  </div>
                </div>
                <div className="text-[12.5px] text-white/45">{t.tagline}</div>
              </div>
            </div>
            <div className="mt-4 space-y-1">
              {list.map((l) => {
                const s = status(l.id);
                return (
                  <button
                    key={l.id}
                    onClick={() => onSelect(l.id)}
                    className="group flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-white/[0.04]"
                  >
                    <StatusDot status={s} />
                    <span className={cn("flex-1 text-[13.5px]", s === "locked" ? "text-white/35" : "text-white/85")}>{l.title}</span>
                    {nextId === l.id && (
                      <span className="rounded-full bg-white px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-black">Next</span>
                    )}
                    <span className="font-mono text-[11px] text-white/30">{l.minutes}m</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

function StatusDot({ status }: { status: LessonStatus }) {
  if (status === "completed")
    return (
      <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-black">
        <Check className="h-3 w-3" />
      </span>
    );
  if (status === "locked")
    return (
      <span className="grid h-5 w-5 place-items-center rounded-full border border-white/10">
        <Lock className="h-2.5 w-2.5 text-white/30" />
      </span>
    );
  return (
    <span className={cn("grid h-5 w-5 place-items-center rounded-full border", status === "in-progress" ? "border-white/60" : "border-white/30")}>
      <span className={cn("h-1.5 w-1.5 rounded-full", status === "in-progress" ? "bg-white" : "bg-white/60")} />
    </span>
  );
}

function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-white/45">
      <span className="flex items-center gap-2">
        <StatusDot status="completed" /> Completed
      </span>
      <span className="flex items-center gap-2">
        <StatusDot status="in-progress" /> In progress
      </span>
      <span className="flex items-center gap-2">
        <StatusDot status="available" /> Ready to start
      </span>
      <span className="flex items-center gap-2">
        <StatusDot status="locked" /> Locked until its prerequisites are done
      </span>
    </div>
  );
}

/* ───────────────────────── detail sheet ───────────────────────── */

function DetailSheet({ id, status, onClose, onSelect }: { id: string | null; status: LessonStatus; onClose: () => void; onSelect: (id: string) => void }) {
  const lessons = useStore((s) => s.lessons);
  const setSettings = useStore((s) => s.setSettings);
  const { completed } = useMemo(() => progressSets(lessons), [lessons]);

  useEffect(() => {
    if (!id) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [id, onClose]);

  const lesson = id ? LESSON_BY_ID[id] : null;
  const t = lesson ? TRACK_BY_ID[lesson.track] : null;
  const Icon = t ? TRACK_ICONS[t.icon] : null;
  const leadsTo = id ? (DEPENDENTS[id] ?? []).map((d) => LESSON_BY_ID[d]) : [];
  const p = id ? lessons[id] : undefined;

  return (
    <AnimatePresence>
      {lesson && t && Icon && (
        <>
          <motion.div
            className="fixed inset-0 z-[70] bg-black/55 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            key="sheet"
            role="dialog"
            aria-label={lesson.title}
            initial={{ opacity: 0, x: 40, filter: "blur(10px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{
              opacity: 0,
              x: 30,
              filter: "blur(8px)",
              transition: { duration: 0.2 },
            }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
            className="glass-strong fixed inset-x-3 bottom-3 z-[75] max-h-[82dvh] overflow-y-auto rounded-[28px] p-6 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.95)] md:inset-x-auto md:bottom-4 md:right-4 md:top-4 md:max-h-none md:w-[420px]"
          >
            <div className="flex items-start justify-between">
              <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px]", trackAccent(t.icon).chip)}>
                <Icon className="h-3.5 w-3.5" strokeWidth={2.2} /> {t.title}
              </span>
              <button onClick={onClose} className="rounded-full p-1.5 text-white/40 hover:text-white" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <motion.div key={lesson.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}>
              <h2 className="mt-5 text-[28px] font-medium leading-tight tracking-[-0.03em]">{lesson.title}</h2>
              <p className="mt-1.5 font-serif text-[18px] italic text-white/60">{lesson.subtitle}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-[12px] text-white/55">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] px-2.5 py-1">
                  <Clock className="h-3.5 w-3.5" /> {lesson.minutes} min
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] px-2.5 py-1">
                  <Sparkles className="h-3.5 w-3.5" /> {lesson.xp} XP
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] px-2.5 py-1">
                  <StatusDot status={status} />
                  {status === "completed" ? "Completed" : status === "in-progress" ? "In progress" : status === "available" ? "Ready" : "Locked"}
                </span>
              </div>

              <div className="mt-6 text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">You&apos;ll learn</div>
              <ul className="mt-2.5 space-y-2">
                {lesson.objectives.map((o, i) => (
                  <li key={i} className="flex gap-2.5 text-[14px] text-white/75">
                    <span className="mt-[9px] h-px w-3 shrink-0 bg-white/40" />
                    {o}
                  </li>
                ))}
              </ul>

              {lesson.prereqs.length > 0 && (
                <>
                  <div className="mt-6 text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">Requires</div>
                  <div className="mt-2.5 space-y-1.5">
                    {lesson.prereqs.map((pid) => (
                      <button
                        key={pid}
                        onClick={() => onSelect(pid)}
                        className="flex w-full items-center gap-2.5 rounded-xl border border-white/[0.07] px-3 py-2 text-left text-[13.5px] transition-colors hover:border-white/20"
                      >
                        {completed.has(pid) ? <Check className="h-3.5 w-3.5 text-white" /> : <Lock className="h-3.5 w-3.5 text-white/30" />}
                        <span className={completed.has(pid) ? "text-white/80" : "text-white/55"}>{LESSON_BY_ID[pid].title}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {leadsTo.length > 0 && (
                <>
                  <div className="mt-6 text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">Unlocks the path to</div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {leadsTo.map((l) => (
                      <button
                        key={l.id}
                        onClick={() => onSelect(l.id)}
                        className="rounded-full border border-white/10 px-2.5 py-1 text-[12px] text-white/60 transition-colors hover:border-white/30 hover:text-white"
                      >
                        {l.title}
                      </button>
                    ))}
                  </div>
                </>
              )}

              <div className="mt-8 space-y-3">
                {status === "locked" ? (
                  <>
                    <div className="rounded-2xl border border-white/[0.08] bg-black/30 p-4 text-[13px] leading-relaxed text-white/55">
                      Finish the lessons above to unlock this one, or switch on free-roam to explore everything.
                    </div>
                    <div className="flex gap-2">
                      <LinkButton href={`/learn/${lesson.id}`} variant="secondary" className="flex-1">
                        Preview
                      </LinkButton>
                      <button
                        onClick={() => setSettings({ unlockAll: true })}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/15 text-[14px] text-white/80 hover:border-white/40"
                      >
                        <Unlock className="h-4 w-4" /> Free-roam
                      </button>
                    </div>
                  </>
                ) : (
                  <LinkButton href={`/learn/${lesson.id}`} size="lg" className="w-full" iconRight={<ArrowRight className="h-4 w-4" />}>
                    {status === "completed"
                      ? "Review lesson"
                      : status === "in-progress"
                        ? `Continue · section ${Math.min(p?.step ?? 1, lesson.sections.length)}`
                        : "Start lesson"}
                  </LinkButton>
                )}
              </div>
            </motion.div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
