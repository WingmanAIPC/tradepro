import type { Lesson, TrackId } from "./types";
import { TRACKS } from "./tracks";
import { foundations } from "./lessons/foundations";
import { structure } from "./lessons/structure";
import { levels } from "./lessons/levels";
import { priceAction } from "./lessons/price-action";
import { risk } from "./lessons/risk";
import { mindset } from "./lessons/mindset";
import { strategies } from "./lessons/strategies";
import { intraday } from "./lessons/intraday";
import { mastery } from "./lessons/mastery";

export * from "./types";
export { TRACKS, TRACK_BY_ID } from "./tracks";

export const LESSONS: Lesson[] = [...foundations, ...structure, ...levels, ...priceAction, ...risk, ...mindset, ...strategies, ...intraday, ...mastery];

export const LESSON_BY_ID: Record<string, Lesson> = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
const ORDER: Record<string, number> = Object.fromEntries(LESSONS.map((l, i) => [l.id, i]));

export const TOTAL_XP = LESSONS.reduce((s, l) => s + l.xp, 0);
export const TOTAL_MINUTES = LESSONS.reduce((s, l) => s + l.minutes, 0);

export const LESSONS_BY_TRACK = Object.fromEntries(TRACKS.map((t) => [t.id, LESSONS.filter((l) => l.track === t.id)])) as Record<TrackId, Lesson[]>;

/** Lessons that list `id` as a prerequisite. */
export const DEPENDENTS: Record<string, string[]> = Object.fromEntries(LESSONS.map((l) => [l.id, [] as string[]]));
for (const l of LESSONS) {
  for (const p of l.prereqs) {
    if (!LESSON_BY_ID[p]) throw new Error(`Lesson "${l.id}" has unknown prerequisite "${p}"`);
    DEPENDENTS[p].push(l.id);
  }
}

/** Longest path from a root: the row a lesson sits on in the map. */
export const DEPTH: Record<string, number> = {};
{
  const visiting = new Set<string>();
  const depthOf = (id: string): number => {
    if (DEPTH[id] !== undefined) return DEPTH[id];
    if (visiting.has(id)) throw new Error(`Prerequisite cycle at "${id}"`);
    visiting.add(id);
    const d = Math.max(-1, ...LESSON_BY_ID[id].prereqs.map(depthOf)) + 1;
    visiting.delete(id);
    DEPTH[id] = d;
    return d;
  };
  LESSONS.forEach((l) => depthOf(l.id));
}
export const MAX_DEPTH = Math.max(...Object.values(DEPTH));

export type LessonStatus = "completed" | "in-progress" | "available" | "locked";

export function isUnlocked(id: string, completed: ReadonlySet<string>, unlockAll = false): boolean {
  if (unlockAll) return true;
  return LESSON_BY_ID[id]?.prereqs.every((p) => completed.has(p)) ?? false;
}

export function lessonStatus(id: string, completed: ReadonlySet<string>, started: ReadonlySet<string>, unlockAll = false): LessonStatus {
  if (completed.has(id)) return "completed";
  if (!isUnlocked(id, completed, unlockAll)) return "locked";
  return started.has(id) ? "in-progress" : "available";
}

/** Prerequisites still missing for a lesson. */
export function missingPrereqs(id: string, completed: ReadonlySet<string>): Lesson[] {
  return (LESSON_BY_ID[id]?.prereqs ?? []).filter((p) => !completed.has(p)).map((p) => LESSON_BY_ID[p]);
}

/** Lessons that become available because `id` was just completed. */
export function newlyUnlocked(id: string, completedBefore: ReadonlySet<string>): Lesson[] {
  const after = new Set(completedBefore);
  after.add(id);
  return (DEPENDENTS[id] ?? []).filter((d) => !completedBefore.has(d) && !isUnlocked(d, completedBefore) && isUnlocked(d, after)).map((d) => LESSON_BY_ID[d]);
}

/** Every lesson you could start right now. */
export function availableLessons(completed: ReadonlySet<string>, unlockAll = false): Lesson[] {
  return LESSONS.filter((l) => !completed.has(l.id) && isUnlocked(l.id, completed, unlockAll));
}

/**
 * The best next lesson: something already started, then the same track as the
 * last thing you finished, then the shallowest available lesson.
 */
export function recommendedNext(completed: ReadonlySet<string>, started: ReadonlySet<string>, lastCompletedId?: string, unlockAll = false): Lesson | undefined {
  const avail = availableLessons(completed, unlockAll);
  if (!avail.length) return undefined;
  const lastTrack = lastCompletedId ? LESSON_BY_ID[lastCompletedId]?.track : undefined;
  const score = (l: Lesson) => (started.has(l.id) ? 0 : 1000) + (l.track === lastTrack ? 0 : 100) + DEPTH[l.id] * 10 + ORDER[l.id] / 100;
  return [...avail].sort((a, b) => score(a) - score(b))[0];
}

/* ------------------------------------------------------------------------- */
/*  Skill-tree layout: a small layered-graph (Sugiyama-style) layout with     */
/*  dummy nodes so long edges route around lessons instead of through them.   */
/* ------------------------------------------------------------------------- */

export interface MapNode {
  id: string;
  x: number;
  layer: number;
}
export interface MapEdge {
  from: string;
  to: string;
  /** Points from parent to child, in layout units (x) and layers (y). */
  points: [number, number][];
}
export interface MapLayout {
  nodes: MapNode[];
  edges: MapEdge[];
  width: number;
  layers: number;
}

const LANE: Record<TrackId, number> = {
  mindset: 0,
  risk: 1,
  mastery: 1.5,
  foundations: 3,
  structure: 4,
  strategies: 4.5,
  levels: 5,
  intraday: 5.5,
  "price-action": 6,
};

function computeLayout(): MapLayout {
  type N = { id: string; layer: number; dummy: boolean; lane: number; order: number; x: number };
  const nodes = new Map<string, N>();
  const up = new Map<string, string[]>();
  const down = new Map<string, string[]>();
  const push = (m: Map<string, string[]>, k: string, v: string) => {
    const arr = m.get(k);
    if (arr) arr.push(v);
    else m.set(k, [v]);
  };
  const link = (a: string, b: string) => {
    push(down, a, b);
    push(up, b, a);
  };

  for (const l of LESSONS) {
    nodes.set(l.id, { id: l.id, layer: DEPTH[l.id], dummy: false, lane: LANE[l.track], order: 0, x: 0 });
  }

  const chains: { from: string; to: string; via: string[] }[] = [];
  for (const l of LESSONS) {
    for (const p of l.prereqs) {
      const span = DEPTH[l.id] - DEPTH[p];
      const via: string[] = [];
      let prev = p;
      for (let k = 1; k < span; k++) {
        const id = `~${p}>${l.id}#${k}`;
        const lane = LANE[LESSON_BY_ID[p].track] + (LANE[l.track] - LANE[LESSON_BY_ID[p].track]) * (k / span);
        nodes.set(id, { id, layer: DEPTH[p] + k, dummy: true, lane, order: 0, x: 0 });
        link(prev, id);
        via.push(id);
        prev = id;
      }
      link(prev, l.id);
      chains.push({ from: p, to: l.id, via });
    }
  }

  const layers: N[][] = Array.from({ length: MAX_DEPTH + 1 }, () => []);
  for (const n of nodes.values()) layers[n.layer].push(n);
  for (const layer of layers) {
    layer.sort((a, b) => a.lane - b.lane || (ORDER[a.id] ?? 999) - (ORDER[b.id] ?? 999));
    layer.forEach((n, i) => (n.order = i));
  }

  const bary = (n: N, dir: "up" | "down") => {
    const nb = (dir === "up" ? up : down).get(n.id);
    if (!nb?.length) return n.order;
    return nb.reduce((s, id) => s + nodes.get(id)!.order, 0) / nb.length;
  };

  // Crossing reduction: alternate downward and upward barycenter sweeps.
  for (let iter = 0; iter < 24; iter++) {
    const downward = iter % 2 === 0;
    const range = downward ? Array.from({ length: MAX_DEPTH }, (_, i) => i + 1) : Array.from({ length: MAX_DEPTH }, (_, i) => MAX_DEPTH - 1 - i);
    for (const li of range) {
      const layer = layers[li];
      const keyed = layer.map((n) => ({ n, k: bary(n, downward ? "up" : "down") * 0.85 + n.lane * 0.15 }));
      keyed.sort((a, b) => a.k - b.k || a.n.order - b.n.order);
      keyed.forEach(({ n }, i) => (n.order = i));
      layer.sort((a, b) => a.order - b.order);
    }
  }

  const sep = (a: N, b: N) => (a.dummy && b.dummy ? 0.22 : a.dummy || b.dummy ? 0.62 : 1);

  // Initial coordinates: packed and centred.
  for (const layer of layers) {
    let x = 0;
    layer.forEach((n, i) => {
      if (i > 0) x += sep(layer[i - 1], n);
      n.x = x;
    });
    const mid = x / 2;
    layer.forEach((n) => (n.x -= mid));
  }

  // Isotonic regression (pool adjacent violators) keeps order and spacing while
  // pulling each node toward the average position of its neighbours.
  const place = (layer: N[], desired: number[]) => {
    const S: number[] = [0];
    for (let i = 1; i < layer.length; i++) S[i] = S[i - 1] + sep(layer[i - 1], layer[i]);
    const blocks: { sum: number; n: number }[] = [];
    desired.forEach((d, i) => {
      blocks.push({ sum: d - S[i], n: 1 });
      while (blocks.length > 1) {
        const a = blocks[blocks.length - 2];
        const b = blocks[blocks.length - 1];
        if (a.sum / a.n <= b.sum / b.n) break;
        a.sum += b.sum;
        a.n += b.n;
        blocks.pop();
      }
    });
    let i = 0;
    for (const b of blocks) {
      const v = b.sum / b.n;
      for (let k = 0; k < b.n; k++, i++) layer[i].x = v + S[i];
    }
  };

  for (let iter = 0; iter < 60; iter++) {
    const downward = iter % 2 === 0;
    const order = downward ? layers : [...layers].reverse();
    for (const layer of order) {
      const desired = layer.map((n) => {
        const nb = [...(up.get(n.id) ?? []), ...(down.get(n.id) ?? [])];
        if (!nb.length) return n.x;
        // Dummy chains want to be straight, so they weigh their neighbours more.
        const avg = nb.reduce((s, id) => s + nodes.get(id)!.x, 0) / nb.length;
        return n.dummy ? avg : n.x * 0.35 + avg * 0.65;
      });
      place(layer, desired);
    }
  }

  let minX = Infinity;
  let maxX = -Infinity;
  for (const n of nodes.values()) {
    if (n.dummy) continue;
    minX = Math.min(minX, n.x);
    maxX = Math.max(maxX, n.x);
  }

  const nx = (id: string) => nodes.get(id)!.x - minX;
  return {
    nodes: LESSONS.map((l) => ({ id: l.id, x: nx(l.id), layer: DEPTH[l.id] })),
    edges: chains.map((c) => ({
      from: c.from,
      to: c.to,
      points: [c.from, ...c.via, c.to].map((id) => [nx(id), nodes.get(id)!.layer] as [number, number]),
    })),
    width: maxX - minX,
    layers: MAX_DEPTH + 1,
  };
}

export const MAP_LAYOUT: MapLayout = computeLayout();
