import type { ReactNode } from "react";
import {
  Brain,
  Compass,
  Crosshair,
  Crown,
  Flame,
  Footprints,
  History,
  Layers,
  NotebookPen,
  ScanSearch,
  Shield,
  Sparkles,
  Target,
  Waves,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { IconName } from "@/lib/curriculum/types";
import { cn } from "@/lib/utils";

export const TRACK_ICONS: Record<IconName, LucideIcon> = {
  compass: Compass,
  waves: Waves,
  layers: Layers,
  flame: Flame,
  shield: Shield,
  brain: Brain,
  target: Target,
  zap: Zap,
  crown: Crown,
};

export const ACHIEVEMENT_ICONS: Record<string, LucideIcon> = {
  footprints: Footprints,
  compass: Compass,
  layers: Layers,
  shield: Shield,
  brain: Brain,
  target: Target,
  zap: Zap,
  sparkles: Sparkles,
  scan: ScanSearch,
  crosshair: Crosshair,
  history: History,
  notebook: NotebookPen,
  flame: Flame,
  crown: Crown,
};

export const ACCENTS = {
  sky: {
    text: "text-sky-300",
    onLight: "text-sky-700",
    dot: "bg-sky-300",
    well: "border-sky-300/50 bg-sky-400/20 text-sky-200 shadow-[0_0_22px_-8px_rgba(125,211,252,0.9)]",
    chip: "border-sky-300/40 bg-sky-400/14 text-sky-100",
  },
  cyan: {
    text: "text-cyan-300",
    onLight: "text-cyan-700",
    dot: "bg-cyan-300",
    well: "border-cyan-300/50 bg-cyan-400/20 text-cyan-200 shadow-[0_0_22px_-8px_rgba(103,232,249,0.9)]",
    chip: "border-cyan-300/40 bg-cyan-400/14 text-cyan-100",
  },
  emerald: {
    text: "text-emerald-300",
    onLight: "text-emerald-700",
    dot: "bg-emerald-300",
    well: "border-emerald-300/50 bg-emerald-400/20 text-emerald-200 shadow-[0_0_22px_-8px_rgba(110,231,183,0.9)]",
    chip: "border-emerald-300/40 bg-emerald-400/14 text-emerald-100",
  },
  lime: {
    text: "text-lime-300",
    onLight: "text-lime-800",
    dot: "bg-lime-300",
    well: "border-lime-300/50 bg-lime-400/20 text-lime-200 shadow-[0_0_22px_-8px_rgba(190,242,100,0.85)]",
    chip: "border-lime-300/40 bg-lime-400/14 text-lime-100",
  },
  amber: {
    text: "text-amber-300",
    onLight: "text-amber-700",
    dot: "bg-amber-300",
    well: "border-amber-300/50 bg-amber-400/20 text-amber-200 shadow-[0_0_22px_-8px_rgba(252,211,77,0.9)]",
    chip: "border-amber-300/40 bg-amber-400/14 text-amber-100",
  },
  orange: {
    text: "text-orange-300",
    onLight: "text-orange-700",
    dot: "bg-orange-300",
    well: "border-orange-300/50 bg-orange-400/20 text-orange-200 shadow-[0_0_22px_-8px_rgba(253,186,116,0.9)]",
    chip: "border-orange-300/40 bg-orange-400/14 text-orange-100",
  },
  rose: {
    text: "text-rose-300",
    onLight: "text-rose-700",
    dot: "bg-rose-300",
    well: "border-rose-300/50 bg-rose-400/20 text-rose-200 shadow-[0_0_22px_-8px_rgba(253,164,175,0.9)]",
    chip: "border-rose-300/40 bg-rose-400/14 text-rose-100",
  },
  fuchsia: {
    text: "text-fuchsia-300",
    onLight: "text-fuchsia-700",
    dot: "bg-fuchsia-300",
    well: "border-fuchsia-300/50 bg-fuchsia-400/20 text-fuchsia-200 shadow-[0_0_22px_-8px_rgba(240,171,252,0.9)]",
    chip: "border-fuchsia-300/40 bg-fuchsia-400/14 text-fuchsia-100",
  },
  violet: {
    text: "text-violet-300",
    onLight: "text-violet-700",
    dot: "bg-violet-300",
    well: "border-violet-300/50 bg-violet-400/20 text-violet-200 shadow-[0_0_22px_-8px_rgba(196,181,253,0.9)]",
    chip: "border-violet-300/40 bg-violet-400/14 text-violet-100",
  },
} as const;

export type AccentName = keyof typeof ACCENTS;

const ACCENT_CYCLE: AccentName[] = ["sky", "cyan", "emerald", "lime", "amber", "orange", "rose", "fuchsia", "violet"];

export function accentForTitle(title: string): AccentName {
  let h = 0;
  for (let i = 0; i < title.length; i++) h = (h + title.charCodeAt(i) * (i + 3)) % ACCENT_CYCLE.length;
  return ACCENT_CYCLE[h];
}

export const TRACK_ACCENT: Record<IconName, AccentName> = {
  compass: "sky",
  waves: "cyan",
  layers: "violet",
  flame: "orange",
  shield: "emerald",
  brain: "fuchsia",
  target: "rose",
  zap: "amber",
  crown: "lime",
};

export const ACHIEVEMENT_ACCENT: Record<string, AccentName> = {
  footprints: "sky",
  compass: "sky",
  layers: "violet",
  shield: "emerald",
  brain: "fuchsia",
  target: "rose",
  zap: "amber",
  sparkles: "amber",
  scan: "violet",
  crosshair: "rose",
  history: "cyan",
  notebook: "fuchsia",
  flame: "orange",
  crown: "lime",
};

export function trackAccent(icon: IconName) {
  return ACCENTS[TRACK_ACCENT[icon]];
}

export function IconWell({
  accent,
  children,
  className,
}: {
  accent: AccentName;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl border", ACCENTS[accent].well, className)}>{children}</span>
  );
}
