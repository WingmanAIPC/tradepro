"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { LevelRound } from "@/lib/practice/generators";
import { cn, formatPrice, priceDecimals } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;

/** Tap or drag on the chart to place a horizontal level. */
export function LevelChart({
  round,
  guess,
  onGuess,
  revealed,
  className,
}: {
  round: LevelRound;
  guess: number | null;
  onGuess: (price: number) => void;
  revealed: boolean;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const dragging = useRef(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { bars } = round;
  const W = width;
  const H = Math.round(Math.min(380, Math.max(240, W * 0.52)));
  const padL = 8;
  const padR = W < 420 ? 52 : 66;
  const padT = 16;
  const padB = 16;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const slot = plotW / bars.length;

  const [lo, hi] = useMemo(() => {
    const l = Math.min(...bars.map((b) => b.low));
    const h = Math.max(...bars.map((b) => b.high));
    const pad = (h - l) * 0.12;
    return [l - pad, h + pad];
  }, [bars]);
  const decimals = priceDecimals(round.level);

  const x = (i: number) => padL + (i + 0.5) * slot;
  const y = (p: number) => padT + ((hi - p) / (hi - lo)) * plotH;
  const priceAt = (py: number) => hi - ((py - padT) / plotH) * (hi - lo);
  const bodyW = Math.max(2, Math.min(12, slot * 0.6));

  const fromEvent = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const py = ((e.clientY - rect.top) / rect.height) * H;
    return priceAt(Math.max(padT, Math.min(H - padB, py)));
  };

  const ticks = [0.1, 0.3, 0.5, 0.7, 0.9].map((t) => hi - (hi - lo) * t);
  const band = (hi - lo) * 0.018;

  return (
    <div ref={wrapRef} className={cn("w-full", className)}>
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        className={cn("block max-w-full touch-none select-none", revealed ? "cursor-default" : "cursor-crosshair")}
        onPointerDown={(e) => {
          if (revealed) return;
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          onGuess(fromEvent(e));
        }}
        onPointerMove={(e) => {
          if (!dragging.current || revealed) return;
          onGuess(fromEvent(e));
        }}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        role="img"
        aria-label="Practice chart: tap to place a support or resistance level"
      >
        {ticks.map((p, k) => (
          <g key={k}>
            <line x1={padL} x2={W - padR} y1={y(p)} y2={y(p)} stroke="rgba(255,255,255,0.045)" strokeDasharray="2 6" />
            <text x={W - padR + 8} y={y(p) + 3.5} className="fig-label" style={{ fill: "rgba(255,255,255,0.35)" }}>
              {formatPrice(p, decimals)}
            </text>
          </g>
        ))}

        {/* actual level, revealed after checking */}
        <AnimatePresence>
          {revealed && (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
              <motion.rect
                x={padL}
                width={plotW}
                y={y(round.level + band)}
                height={y(round.level - band) - y(round.level + band)}
                fill={round.kind === "support" ? "rgba(126,224,169,0.14)" : "rgba(241,147,147,0.14)"}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                style={{ transformOrigin: `${padL}px 0px` }}
                transition={{ duration: 0.8, ease }}
              />
              <line
                x1={padL}
                x2={W - padR}
                y1={y(round.level)}
                y2={y(round.level)}
                stroke={round.kind === "support" ? "var(--up)" : "var(--down)"}
                strokeWidth={1.5}
              />
              {round.touches.map((t, k) => (
                <motion.circle
                  key={t}
                  cx={x(t)}
                  cy={y(round.kind === "resistance" ? bars[t].high : bars[t].low)}
                  r={9}
                  fill="none"
                  stroke="white"
                  strokeWidth={1.2}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 0.85 }}
                  transition={{ delay: 0.3 + k * 0.12, duration: 0.5, ease }}
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                />
              ))}
              <text x={padL + 6} y={y(round.level) + (round.kind === "resistance" ? -8 : 16)} className="fig-label fig-label-strong">
                Actual {round.kind} · {round.touches.length} touches
              </text>
            </motion.g>
          )}
        </AnimatePresence>

        {/* candles */}
        {bars.map((b, i) => {
          const up = b.close >= b.open;
          const top = y(Math.max(b.open, b.close));
          const bottom = y(Math.min(b.open, b.close));
          return (
            <motion.g
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.012, duration: 0.5, ease }}
              className={up ? "candle-up" : "candle-down"}
            >
              <line x1={x(i)} x2={x(i)} y1={y(b.high)} y2={y(b.low)} strokeWidth={1} />
              <rect x={x(i) - bodyW / 2} y={top} width={bodyW} height={Math.max(1, bottom - top)} rx={1} strokeWidth={1} />
            </motion.g>
          );
        })}

        {/* the player's level */}
        {guess != null && (
          <g>
            <motion.line
              x1={padL}
              x2={W - padR}
              animate={{ y1: y(guess), y2: y(guess) }}
              transition={{ type: "spring", stiffness: 600, damping: 40 }}
              stroke="white"
              strokeWidth={2}
              strokeDasharray={revealed ? "6 5" : undefined}
            />
            <motion.g animate={{ y: y(guess) }} transition={{ type: "spring", stiffness: 600, damping: 40 }}>
              <rect x={W - padR + 2} y={-10} width={padR - 4} height={20} rx={6} fill="white" />
              <text x={W - padR + 8} y={4} style={{ fill: "#000", fontSize: 11, fontFamily: "var(--font-mono)" }}>
                {formatPrice(guess, decimals)}
              </text>
            </motion.g>
          </g>
        )}
      </svg>
    </div>
  );
}
