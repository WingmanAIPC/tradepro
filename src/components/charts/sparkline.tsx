"use client";

import { motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function Sparkline({
  values,
  className,
  width = 96,
  height = 32,
  up,
  fluid = false,
}: {
  values: number[];
  className?: string;
  /** Drawing width. With `fluid`, only the first-paint guess before the box is measured. */
  width?: number;
  height?: number;
  /** Override direction coloring; defaults to last vs first. */
  up?: boolean;
  /** Fill the container's width and redraw when it resizes. */
  fluid?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const mono = useStore((s) => s.settings.candleStyle === "mono");
  const boxRef = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<number | null>(null);

  useEffect(() => {
    const el = boxRef.current;
    if (!fluid || !el) return;
    const ro = new ResizeObserver(([entry]) => setMeasured(Math.max(1, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [fluid]);

  const w = fluid ? (measured ?? width) : width;
  let chart;
  if (values.length < 2) {
    chart = <div className={cn("skeleton rounded", !fluid && className)} style={{ width: fluid ? "100%" : w, height }} />;
  } else {
    const lo = Math.min(...values);
    const hi = Math.max(...values);
    const span = hi - lo || 1;
    const pts = values.map((v, i) => [(i / (values.length - 1)) * w, height - 2 - ((v - lo) / span) * (height - 4)] as const);
    const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
    const rising = up ?? values[values.length - 1] >= values[0];
    const color = mono ? "#ffffff" : rising ? "var(--up)" : "var(--down)";
    chart = (
      <svg width={w} height={height} viewBox={`0 0 ${w} ${height}`} className={cn("overflow-visible", fluid ? "block max-w-full" : className)} aria-hidden>
        <defs>
          <linearGradient id={`sg-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.22" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${d} L${w},${height} L0,${height} Z`} fill={`url(#sg-${id})`} />
        <motion.path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={1.4}
          strokeLinejoin="round"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: mono ? 0.85 : 1 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        />
        <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={2} fill={color} />
      </svg>
    );
  }

  if (!fluid) return chart;
  return (
    <div ref={boxRef} className={cn("min-w-0", className)} style={{ height }}>
      {chart}
    </div>
  );
}
