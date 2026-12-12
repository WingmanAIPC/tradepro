"use client";

import { motion } from "motion/react";
import { useMemo } from "react";
import { randomWalk } from "@/lib/market/synthetic";
import { cn } from "@/lib/utils";

/** Large, faint candlestick chart that builds itself in. Purely decorative. */
export function AmbientChart({ className, bars = 90, seed = 11 }: { className?: string; bars?: number; seed?: number }) {
  const data = useMemo(() => randomWalk(bars, seed, 100, 1.5, 0.18), [bars, seed]);
  const W = 1600;
  const H = 600;
  const hi = Math.max(...data.map((d) => d.high));
  const lo = Math.min(...data.map((d) => d.low));
  const y = (p: number) => H - 40 - ((p - lo) / (hi - lo)) * (H - 80);
  const step = W / data.length;
  const bw = step * 0.56;
  const line = data.map((d, i) => `${i === 0 ? "M" : "L"}${(i + 0.5) * step},${y(d.close)}`).join(" ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={cn("pointer-events-none", className)} aria-hidden>
      <defs>
        <linearGradient id="amb-fade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.25" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.75" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="amb-mask">
          <rect width={W} height={H} fill="url(#amb-fade)" />
        </mask>
      </defs>
      <g mask="url(#amb-mask)">
        {data.map((d, i) => {
          const x = (i + 0.5) * step;
          const up = d.close >= d.open;
          const top = y(Math.max(d.open, d.close));
          const bottom = y(Math.min(d.open, d.close));
          return (
            <motion.g
              key={i}
              initial={{ opacity: 0, scaleY: 0.2 }}
              animate={{ opacity: 1, scaleY: 1 }}
              transition={{ delay: 0.3 + i * 0.022, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: `${x}px ${(top + bottom) / 2}px` }}
            >
              <line x1={x} x2={x} y1={y(d.high)} y2={y(d.low)} stroke="#fff" strokeOpacity={0.5} strokeWidth={1.4} />
              <rect
                x={x - bw / 2}
                y={top}
                width={bw}
                height={Math.max(2, bottom - top)}
                rx={1.5}
                fill={up ? "#fff" : "transparent"}
                fillOpacity={up ? 0.75 : 0}
                stroke="#fff"
                strokeOpacity={0.6}
                strokeWidth={1.2}
              />
            </motion.g>
          );
        })}
        <motion.path
          d={line}
          fill="none"
          stroke="#fff"
          strokeOpacity={0.5}
          strokeWidth={1.5}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.6, duration: 2.6, ease: [0.16, 1, 0.3, 1] }}
        />
      </g>
    </svg>
  );
}
