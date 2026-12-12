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
