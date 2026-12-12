"use client";

import { motion, useInView } from "motion/react";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { FigureId } from "@/lib/curriculum/types";
import { getFigure, type Annotation, type ChartDef, type Pt, type Tone } from "@/lib/curriculum/figures";
import { cn } from "@/lib/utils";
import { CustomFigure } from "./custom-figures";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const TONE: Record<Tone, string> = {
  default: "rgba(255,255,255,0.82)",
  muted: "rgba(255,255,255,0.32)",
  up: "var(--up)",
  down: "var(--down)",
  accent: "#ffffff",
};
const TONE_FILL: Record<Tone, string> = {
  default: "rgba(255,255,255,0.06)",
  muted: "rgba(255,255,255,0.035)",
  up: "rgba(126,224,169,0.085)",
  down: "rgba(241,147,147,0.085)",
  accent: "rgba(255,255,255,0.08)",
};

function useWidth<T extends HTMLElement>(fallback: number) {
  const ref = useRef<T>(null);
  const [w, setW] = useState(fallback);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // ResizeObserver reports the initial size right after observe().
    const ro = new ResizeObserver(([entry]) => setW(Math.max(220, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/* ───────────────────────── public component ───────────────────────── */

export function Figure({
  id,
  step,
  className,
  compact = false,
}: {
  id: FigureId;
  /** Walkthrough step (1-based). Undefined shows the finished figure. */
  step?: number;
  className?: string;
  compact?: boolean;
}) {
  const def = getFigure(id);
  if (!def) return null;

  if (def.kind === "custom") {
    return (
      <div className={cn("w-full", className)}>
        <CustomFigure name={def.name} />
      </div>
    );
  }

  if (def.kind === "panels") {
    return (
      <div className={cn("grid w-full gap-3", className)} style={{ gridTemplateColumns: `repeat(${def.panels.length}, minmax(0, 1fr))` }}>
        {def.panels.map((p, k) => {
          const active = step === undefined || (p.step ?? 0) <= step;
          return (
            <motion.div
              key={k}
              animate={{ opacity: active ? 1 : 0.18, filter: active ? "blur(0px)" : "blur(1.5px)" }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="min-w-0 rounded-2xl border border-white/[0.06] bg-white/[0.015] px-1 pt-1"
            >
              <ChartSvg chart={p.chart} step={active ? step : 0} title={p.title} compact={compact || def.panels.length > 2} />
            </motion.div>
          );
        })}
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      <ChartSvg chart={def.chart} step={step} compact={compact} />
    </div>
  );
}

/* ───────────────────────── chart renderer ───────────────────────── */

export function ChartSvg({ chart, step, title, compact }: { chart: ChartDef; step?: number; title?: string; compact?: boolean }) {
  const [wrapRef, width] = useWidth<HTMLDivElement>(620);
  const svgRef = useRef<SVGSVGElement>(null);
  const inView = useInView(svgRef, { once: true, margin: "0px 0px -12% 0px" });
  const clipId = useId().replace(/:/g, "");

  const { bars } = chart;
  const total = bars.length;
  const slots = total + (chart.extra ?? 0);
  const visibleTarget = step === undefined || !chart.reveal ? total : (chart.reveal[Math.max(0, Math.min(step, chart.reveal.length) - 1)] ?? 0);
  const visible = inView ? visibleTarget : 0;

  // Candles revealed by the previous walkthrough step are already on screen;
  // only the newly revealed ones stagger in.
  const base = inView && step !== undefined && chart.reveal && step > 1 ? (chart.reveal[Math.min(step, chart.reveal.length) - 2] ?? 0) : 0;

  const hasRsi = !!chart.rsi;
  const narrow = width < 420;
  const W = width;
  const mainH = Math.round(Math.min(330, Math.max(compact ? 170 : 210, W * (compact ? 0.62 : 0.46))));
  const rsiH = hasRsi ? Math.round(mainH * 0.34) : 0;
  const gap = hasRsi ? 18 : 0;
  const H = mainH + gap + rsiH;
  const padL = 8;
  const padR = narrow ? 46 : 64;
  const padT = title ? 30 : 20;
  const padB = 16;
  const plotW = W - padL - padR;
  const plotH = mainH - padT - padB;
  const slotW = plotW / slots;

  const priceOf = (p: Pt | number): number => {
    if (typeof p === "number") return p;
    const [i, ref] = p;
    if (typeof ref === "number") return ref;
    const b = bars[Math.round(i)];
    if (!b) return 0;
    return ref === "h" ? b.high : ref === "l" ? b.low : ref === "o" ? b.open : b.close;
  };

  const [lo, hi] = useMemo(() => {
    let lo = Infinity;
    let hi = -Infinity;
    for (const b of bars) {
      lo = Math.min(lo, b.low);
      hi = Math.max(hi, b.high);
    }
    const take = (v: number) => {
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    };
    for (const a of chart.annotations ?? []) {
      if (a.type === "zone") {
        take(a.from);
        take(a.to);
      } else if (a.type === "hline") take(priceOf(a.price));
      else if (a.type === "position") {
        take(a.stop);
        take(a.target);
      } else if (a.type === "text") take(a.price);
      else if (a.type === "curve") a.points.forEach((p) => take(p[1]));
    }
    const pad = (hi - lo) * 0.1;
    return [lo - pad, hi + pad];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chart]);

  const x = (i: number) => padL + (i + 0.5) * slotW;
  const y = (p: number) => padT + ((hi - p) / (hi - lo)) * plotH;
  const ry = (v: number) => mainH + gap + 6 + ((100 - v) / 100) * (rsiH - 10);

  const bodyW = Math.max(2, Math.min(14, slotW * 0.62));
  const revealW = visible >= total ? W : Math.max(0, x(visible - 1) + slotW / 2);

  const shown = (a: { step?: number }) => inView && (step === undefined || (a.step ?? 0) <= step);
  const firstPass = base === 0;
  const annDelay = firstPass ? Math.min(1.2, 0.25 + visible * 0.022) : 0.12 + Math.max(0, visible - base) * 0.05;

  return (
    <div ref={wrapRef} className="w-full">
      <svg
        ref={svgRef}
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        className="block max-w-full select-none"
        role="img"
        aria-label={title ? `${title} chart illustration` : "Chart illustration"}
      >
        <defs>
          <clipPath id={`rv-${clipId}`}>
            <motion.rect
              x={0}
              y={0}
              height={H}
              initial={{ width: 0 }}
              animate={{ width: revealW }}
              transition={{ duration: firstPass ? 0.9 : 0.6, ease: [0.16, 1, 0.3, 1] }}
            />
          </clipPath>
        </defs>

        {/* grid */}
        {[0.25, 0.5, 0.75].map((t) => (
          <line key={t} x1={padL} x2={W - padR} y1={padT + plotH * t} y2={padT + plotH * t} stroke="rgba(255,255,255,0.045)" strokeDasharray="2 6" />
        ))}

        {title && (
          <text x={padL + 6} y={18} className="fig-title">
            {title}
          </text>
        )}

        {/* zones sit under candles */}
        {(chart.annotations ?? []).map((a, k) =>
          a.type === "zone" || a.type === "position" ? (
            <AnnotationView key={`z${k}`} a={a} on={shown(a)} delay={annDelay} ctx={{ x, y, slotW, W, padR, padL, priceOf, bars, narrow }} />
          ) : null,
        )}

        {/* candles */}
        <g>
          {bars.map((b, i) => {
            const isVisible = i < visible;
            const up = b.close >= b.open;
            const top = y(Math.max(b.open, b.close));
            const bot = y(Math.min(b.open, b.close));
            const cx = x(i);
            const delay = isVisible ? (firstPass ? i * 0.022 : Math.max(0, i - base) * 0.06) : 0;
            return (
              <motion.g
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                transition={{ duration: isVisible ? 0.42 : 0.18, delay, ease: [0.16, 1, 0.3, 1] }}
                className={up ? "candle-up" : "candle-down"}
              >
                <line x1={cx} x2={cx} y1={y(b.high)} y2={y(b.low)} strokeWidth={1.1} strokeLinecap="round" fill="none" />
                <rect x={cx - bodyW / 2} y={top} width={bodyW} height={Math.max(1.2, bot - top)} rx={Math.min(2, bodyW / 4)} strokeWidth={1} />
              </motion.g>
            );
          })}
        </g>

        {/* line-type annotations, clipped to the revealed area */}
        <g clipPath={`url(#rv-${clipId})`}>
          {(chart.annotations ?? []).map((a, k) =>
            a.type === "curve" || a.type === "path" || a.type === "line" ? (
              <AnnotationView key={`l${k}`} a={a} on={shown(a)} delay={annDelay} ctx={{ x, y, slotW, W, padR, padL, priceOf, bars, narrow }} />
            ) : null,
          )}
        </g>

        {/* everything else on top */}
        {(chart.annotations ?? []).map((a, k) =>
          a.type !== "zone" && a.type !== "position" && a.type !== "curve" && a.type !== "path" && a.type !== "line" ? (
            <AnnotationView
              key={`o${k}`}
              a={a}
              on={a.type === "live" ? inView && visible >= total : shown(a)}
              delay={annDelay}
              ctx={{ x, y, slotW, W, padR, padL, priceOf, bars, narrow }}
            />
          ) : null,
        )}

        {/* RSI pane */}
        {chart.rsi && (
          <g>
            <rect x={padL} y={ry(70)} width={W - padL - padR} height={ry(30) - ry(70)} fill="rgba(255,255,255,0.025)" />
            {[70, 30].map((v) => (
              <g key={v}>
                <line x1={padL} x2={W - padR} y1={ry(v)} y2={ry(v)} stroke="rgba(255,255,255,0.16)" strokeDasharray="3 5" />
                <text x={W - padR + 6} y={ry(v)} dominantBaseline="middle" className="fig-label" style={{ fontSize: 10 }}>
                  {v}
                </text>
              </g>
            ))}
            <text x={padL + 4} y={mainH + gap + 2} className="fig-title" style={{ fontSize: 10 }}>
              RSI 14
            </text>
            <g clipPath={`url(#rv-${clipId})`}>
              <motion.path
                d={chart.rsi.values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${ry(v).toFixed(1)}`).join("")}
                fill="none"
                stroke="rgba(255,255,255,0.75)"
                strokeWidth={1.4}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={inView ? { pathLength: 1, opacity: 1 } : {}}
                transition={{ duration: 1.1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              />
            </g>
            {chart.rsi.lines?.map((l, k) => (
              <motion.g key={k} initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ delay: annDelay + 0.3, duration: 0.5 }}>
                <line x1={x(l.a[0])} y1={ry(l.a[1]) - 4} x2={x(l.b[0])} y2={ry(l.b[1]) - 4} stroke={TONE[l.tone ?? "default"]} strokeWidth={1.6} />
                {l.label && (
                  <text x={(x(l.a[0]) + x(l.b[0])) / 2} y={Math.min(ry(l.a[1]), ry(l.b[1])) - 10} textAnchor="middle" className="fig-label">
                    {l.label}
                  </text>
                )}
              </motion.g>
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}

/* ───────────────────────── annotations ───────────────────────── */

type Ctx = {
  x: (i: number) => number;
  y: (p: number) => number;
  slotW: number;
  W: number;
  padR: number;
  padL: number;
  priceOf: (p: Pt | number) => number;
  bars: ChartDef["bars"];
  narrow: boolean;
};

function smoothPath(pts: [number, number][]) {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

function AnnotationView({ a, on, delay, ctx }: { a: Annotation; on: boolean; delay: number; ctx: Ctx }) {
  const { x, y, slotW, W, padR, padL, priceOf, bars, narrow } = ctx;
  const tone = a.tone ?? "default";
  const color = TONE[tone];
  const fade = {
    initial: { opacity: 0 },
    animate: { opacity: on ? 1 : 0 },
    transition: { duration: on ? 0.5 : 0.2, delay: on ? delay : 0, ease: [0.16, 1, 0.3, 1] as const },
  };
  const draw = {
    initial: { pathLength: 0, opacity: 0 },
    animate: on ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 },
    transition: { duration: on ? 0.9 : 0.2, delay: on ? delay : 0, ease: [0.16, 1, 0.3, 1] as const },
  };
  const right = W - padR;
  const xr = (i: number | undefined, fallback: number, edge: "l" | "r") =>
    i === undefined ? fallback : Math.min(right, Math.max(padL, x(i) + (edge === "l" ? -slotW / 2 : slotW / 2)));

  switch (a.type) {
    case "zone": {
      const x0 = xr(a.i0, padL, "l");
      const x1 = xr(a.i1, right, "r");
      const yt = y(Math.max(a.from, a.to));
      const yb = y(Math.min(a.from, a.to));
      return (
        <motion.g {...fade}>
          <rect x={x0} y={yt} width={Math.max(0, x1 - x0)} height={Math.max(2, yb - yt)} fill={TONE_FILL[tone]} rx={3} />
          <line x1={x0} x2={x1} y1={yt} y2={yt} stroke={color} strokeOpacity={0.35} strokeDasharray="4 4" />
          <line x1={x0} x2={x1} y1={yb} y2={yb} stroke={color} strokeOpacity={0.35} strokeDasharray="4 4" />
          {a.label && (
            <text x={x0 + 6} y={yt - 6} className="fig-label" style={{ fill: tone === "default" ? undefined : color }}>
              {a.label}
            </text>
          )}
        </motion.g>
      );
    }
    case "hline": {
      const p = priceOf(a.price);
      const x0 = xr(a.i0, padL, "l");
      const x1 = xr(a.i1, right, "r");
      return (
        <motion.g {...fade}>
          <line x1={x0} x2={x1} y1={y(p)} y2={y(p)} stroke={color} strokeWidth={tone === "accent" ? 1.4 : 1.1} strokeDasharray={a.dashed ? "5 5" : undefined} />
          {a.label && (
            <text x={x1 + 6} y={y(p)} dominantBaseline="middle" className="fig-label" style={{ fill: color, fontSize: narrow ? 9.5 : undefined }}>
              {a.label}
            </text>
          )}
        </motion.g>
      );
    }
    case "line": {
      const ax = x(a.a[0]);
      const ay = y(priceOf(a.a));
      const bx0 = a.b[0];
      const by0 = priceOf(a.b);
      const slope = (by0 - priceOf(a.a)) / (bx0 - a.a[0] || 1);
      const bi = bx0 + (a.extend ?? 0);
      const bx = x(bi);
      const by = y(by0 + slope * (a.extend ?? 0));
      return (
        <g>
          <motion.path
            d={`M${ax},${ay} L${bx},${by}`}
            stroke={color}
            strokeWidth={1.5}
            strokeDasharray={a.dashed ? "6 5" : undefined}
            fill="none"
            strokeLinecap="round"
            {...draw}
          />
          {a.label && (
            <motion.text {...fade} x={bx} y={by - 8} textAnchor="end" className="fig-label" style={{ fill: tone === "default" ? undefined : color }}>
              {a.label}
            </motion.text>
          )}
        </g>
      );
    }
    case "path": {
      const d = a.points.map((p, k) => `${k ? "L" : "M"}${x(p[0]).toFixed(1)},${y(priceOf(p)).toFixed(1)}`).join(" ");
      return <motion.path d={d} stroke={color} strokeWidth={1.3} strokeDasharray={a.dashed ? "4 5" : undefined} fill="none" strokeLinejoin="round" {...draw} />;
    }
    case "curve": {
      const pts = a.points.map(([i, p]) => [x(i), y(p)] as [number, number]);
      const last = pts[pts.length - 1];
      return (
        <g>
          <motion.path
            d={smoothPath(pts)}
            stroke={color}
            strokeWidth={tone === "accent" ? 2 : 1.6}
            strokeDasharray={a.dashed ? "5 5" : undefined}
            fill="none"
            strokeLinecap="round"
            style={tone === "accent" ? { filter: "drop-shadow(0 0 6px rgba(255,255,255,0.35))" } : undefined}
            {...draw}
          />
          {a.label && (
            <motion.text {...fade} x={Math.min(last[0] + 6, W - 4)} y={last[1]} dominantBaseline="middle" className="fig-label">
              {a.label}
            </motion.text>
          )}
        </g>
      );
    }
    case "marker": {
      const b = bars[Math.round(a.i)];
      const p = a.price ?? (b ? (a.at === "h" ? b.high : b.low) : 0);
      const cx = x(a.i);
      const cy = y(p) + (a.at === "h" ? -7 : 7);
      const dir = a.at === "h" ? 1 : -1;
      return (
        <motion.g {...fade}>
          <path d={`M${cx - 3.5},${cy - dir * 3} L${cx + 3.5},${cy - dir * 3} L${cx},${cy + dir * 2} Z`} fill={color} opacity={0.9} />
          {a.label && (
            <text
              x={cx}
              y={cy - dir * 9}
              textAnchor="middle"
              dominantBaseline={a.at === "h" ? "auto" : "hanging"}
              className="fig-label fig-label-strong"
              style={{ fill: tone === "default" ? undefined : color }}
            >
              {a.label}
            </text>
          )}
        </motion.g>
      );
    }
    case "text":
      return (
        <motion.text {...fade} x={x(a.i)} y={y(a.price)} textAnchor={a.anchor ?? "start"} className="fig-label" style={{ fill: color }}>
          {a.text}
        </motion.text>
      );
    case "box": {
      let h = -Infinity;
      let l = Infinity;
      for (let i = a.i0; i <= a.i1; i++) {
        h = Math.max(h, bars[i]?.high ?? h);
        l = Math.min(l, bars[i]?.low ?? l);
      }
      const x0 = x(a.i0) - slotW * 0.75;
      const x1 = x(a.i1) + slotW * 0.75;
      const yt = y(h) - 6;
      const yb = y(l) + 6;
      return (
        <motion.g {...fade}>
          <rect x={x0} y={yt} width={x1 - x0} height={yb - yt} rx={6} fill="none" stroke={color} strokeOpacity={0.7} strokeDasharray="3 3" />
          {a.label && (
            <text x={(x0 + x1) / 2} y={yb + 14} textAnchor="middle" className="fig-label" style={{ fill: tone === "default" ? undefined : color }}>
              {a.label}
            </text>
          )}
        </motion.g>
      );
    }
    case "position": {
      const x0 = x(a.i0) - slotW / 2;
      const x1 = Math.min(right, x(a.i1) + slotW / 2);
      const long = a.target > a.entry;
      const yE = y(a.entry);
      const yT = y(a.target);
      const yS = y(a.stop);
      const rr = Math.abs(a.target - a.entry) / Math.abs(a.entry - a.stop);
      return (
        <motion.g {...fade}>
          <rect x={x0} y={Math.min(yE, yT)} width={x1 - x0} height={Math.abs(yT - yE)} fill="rgba(126,224,169,0.11)" />
          <rect x={x0} y={Math.min(yE, yS)} width={x1 - x0} height={Math.abs(yS - yE)} fill="rgba(241,147,147,0.12)" />
          <line x1={x0} x2={x1} y1={yT} y2={yT} stroke="var(--up)" strokeWidth={1.2} />
          <line x1={x0} x2={x1} y1={yS} y2={yS} stroke="var(--down)" strokeWidth={1.2} />
          <line x1={x0} x2={x1} y1={yE} y2={yE} stroke="#fff" strokeWidth={1.3} />
          <text x={x1 + 6} y={yT} dominantBaseline="middle" className="fig-label" style={{ fill: "var(--up)" }}>
            target
          </text>
          <text x={x1 + 6} y={yE} dominantBaseline="middle" className="fig-label fig-label-strong">
            entry
          </text>
          <text x={x1 + 6} y={yS} dominantBaseline="middle" className="fig-label" style={{ fill: "var(--down)" }}>
            stop
          </text>
          <text x={(x0 + x1) / 2} y={(yE + yT) / 2} textAnchor="middle" dominantBaseline="middle" className="fig-label fig-label-strong">
            {`1 : ${rr.toFixed(1)}${long ? "" : ""}`}
          </text>
        </motion.g>
      );
    }
    case "live": {
      const b = bars[bars.length - 1];
      if (!b) return null;
      const cx = x(bars.length - 1);
      const cy = y(b.close);
      return (
        <motion.g {...fade}>
          <line x1={cx} x2={right} y1={cy} y2={cy} stroke="rgba(255,255,255,0.4)" strokeDasharray="2 4" />
          <circle cx={cx + 12} cy={cy} r={4} fill="#fff" />
          <circle cx={cx + 12} cy={cy} r={4} fill="none" stroke="#fff" className="origin-center animate-pulse-ring" style={{ transformBox: "fill-box" }} />
        </motion.g>
      );
    }
  }
}
