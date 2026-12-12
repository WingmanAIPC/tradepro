"use client";

import { motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";

const ease = [0.16, 1, 0.3, 1] as const;

export function CustomFigure({ name }: { name: "anatomy" | "merge" | "sessions" }) {
  if (name === "anatomy") return <CandleAnatomy />;
  if (name === "merge") return <CandlesMerge />;
  return <MarketSessions />;
}

/* ───────────────────────── candle anatomy ───────────────────────── */

function Leader({
  x1,
  y1,
  x2,
  label,
  delay,
  align = "start",
  on,
}: {
  x1: number;
  y1: number;
  x2: number;
  label: string;
  delay: number;
  align?: "start" | "end";
  on: boolean;
}) {
  return (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }} transition={{ delay, duration: 0.5, ease }}>
      <line x1={x1} y1={y1} x2={x2} y2={y1} stroke="rgba(255,255,255,0.28)" strokeDasharray="2 3" />
      <circle cx={x1} cy={y1} r={2} fill="#fff" />
      <text x={align === "start" ? x2 + 6 : x2 - 6} y={y1} dominantBaseline="middle" textAnchor={align} className="fig-label fig-label-strong">
        {label}
      </text>
    </motion.g>
  );
}

function CandleAnatomy() {
  const ref = useRef<SVGSVGElement>(null);
  const on = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  // Bullish candle on the left, bearish on the right.
  const H = 300;
  return (
    <svg ref={ref} viewBox="0 0 640 300" className="block h-auto w-full" role="img" aria-label="Anatomy of a bullish and bearish candle">
      {[
        { cx: 200, up: true, title: "Bullish" },
        { cx: 470, up: false, title: "Bearish" },
      ].map(({ cx, up, title }, k) => {
        const high = 40;
        const low = 262;
        const top = 92;
        const bottom = 196;
        const d = k * 0.35;
        return (
          <g key={title}>
            <text x={cx} y={22} textAnchor="middle" className="fig-title">
              {title}
            </text>
            <motion.g
              className={up ? "candle-up" : "candle-down"}
              initial={{ opacity: 0, scaleY: 0.4 }}
              animate={on ? { opacity: 1, scaleY: 1 } : {}}
              transition={{ duration: 0.8, delay: d, ease }}
              style={{ transformOrigin: `${cx}px ${(top + bottom) / 2}px` }}
            >
              <line x1={cx} x2={cx} y1={high} y2={low} strokeWidth={2} />
              <rect x={cx - 26} y={top} width={52} height={bottom - top} rx={5} strokeWidth={1.5} />
            </motion.g>
            {/* price labels on the outside, part labels on the inside */}
            <Leader on={on} x1={cx} y1={high} x2={cx + 60} label="High" delay={0.6 + d} />
            <Leader on={on} x1={cx + 26} y1={top} x2={cx + 60} label={up ? "Close" : "Open"} delay={0.7 + d} />
            <Leader on={on} x1={cx + 26} y1={bottom} x2={cx + 60} label={up ? "Open" : "Close"} delay={0.8 + d} />
            <Leader on={on} x1={cx} y1={low} x2={cx + 60} label="Low" delay={0.9 + d} />
            {k === 0 && (
              <>
                <Leader on={on} x1={cx - 2} y1={(high + top) / 2} x2={cx - 70} label="Upper wick" align="end" delay={1.1} />
                <Leader on={on} x1={cx - 26} y1={(top + bottom) / 2} x2={cx - 70} label="Body" align="end" delay={1.2} />
                <Leader on={on} x1={cx - 2} y1={(bottom + low) / 2} x2={cx - 70} label="Lower wick" align="end" delay={1.3} />
              </>
            )}
          </g>
        );
      })}
      <motion.text
        x={335}
        y={H - 8}
        textAnchor="middle"
        className="fig-label"
        initial={{ opacity: 0 }}
        animate={{ opacity: on ? 0.8 : 0 }}
        transition={{ delay: 1.6 }}
      >
        close above open = bullish · close below open = bearish
      </motion.text>
    </svg>
  );
}

/* ───────────────────────── four 1H candles → one 4H ───────────────────────── */

const H1 = [
  { o: 100, h: 103, l: 99, c: 102.5 },
  { o: 102.5, h: 104, l: 101.5, c: 101.8 },
  { o: 101.8, h: 102.2, l: 99.5, c: 100.4 },
  { o: 100.4, h: 104.6, l: 100.1, c: 104.2 },
];

function CandlesMerge() {
  const ref = useRef<SVGSVGElement>(null);
  const on = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const y = (p: number) => 40 + ((105.2 - p) / (105.2 - 98.4)) * 200;
  const merged = { o: 100, h: 104.6, l: 99, c: 104.2 };
  const candle = (c: { o: number; h: number; l: number; c: number }, cx: number, w: number, key: string, delay: number) => {
    const up = c.c >= c.o;
    return (
      <motion.g
        key={key}
        className={up ? "candle-up" : "candle-down"}
        initial={{ opacity: 0, y: 10 }}
        animate={on ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, delay, ease }}
      >
        <line x1={cx} x2={cx} y1={y(c.h)} y2={y(c.l)} strokeWidth={1.6} />
        <rect x={cx - w / 2} y={y(Math.max(c.o, c.c))} width={w} height={Math.max(2, Math.abs(y(c.o) - y(c.c)))} rx={3} strokeWidth={1.2} />
      </motion.g>
    );
  };
  return (
    <svg ref={ref} viewBox="0 0 640 280" className="block h-auto w-full" role="img" aria-label="Four one-hour candles combine into one four-hour candle">
      <text x={150} y={22} textAnchor="middle" className="fig-title">
        4 × 1H
      </text>
      <text x={470} y={22} textAnchor="middle" className="fig-title">
        1 × 4H
      </text>
      {H1.map((c, i) => candle(c, 70 + i * 54, 26, `h${i}`, 0.1 + i * 0.12))}
      {/* guides from the extremes */}
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }} transition={{ delay: 0.8, duration: 0.6 }}>
        <line x1={232} x2={440} y1={y(merged.h)} y2={y(merged.h)} stroke="rgba(255,255,255,0.22)" strokeDasharray="3 5" />
        <line x1={70} x2={440} y1={y(merged.l)} y2={y(merged.l)} stroke="rgba(255,255,255,0.22)" strokeDasharray="3 5" />
        <path d="M300,140 L380,140" stroke="rgba(255,255,255,0.5)" strokeWidth={1.4} markerEnd="url(#arrow)" />
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="rgba(255,255,255,0.7)" />
          </marker>
        </defs>
      </motion.g>
      {candle(merged, 470, 54, "m", 1.0)}
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }} transition={{ delay: 1.4, duration: 0.6 }}>
        {[
          { p: merged.h, t: "high = highest of the four" },
          { p: merged.c, t: "close = last candle's close" },
          { p: merged.o, t: "open = first candle's open" },
          { p: merged.l, t: "low = lowest of the four" },
        ].map((r) => (
          <text key={r.t} x={510} y={y(r.p)} dominantBaseline="middle" className="fig-label">
            {r.t}
          </text>
        ))}
      </motion.g>
    </svg>
  );
}

/* ───────────────────────── market sessions ───────────────────────── */

// Hours measured from 5pm ET (the forex day's open), standard time.
const SESSIONS = [
  { name: "Sydney", from: 0, to: 9 },
  { name: "Tokyo", from: 2, to: 11 },
  { name: "London", from: 10, to: 19 },
  { name: "New York", from: 15, to: 24 },
  { name: "US stocks", from: 16.5, to: 23, strong: true },
];

function etHoursSinceFive(): number | null {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      hour: "numeric",
      minute: "numeric",
      hourCycle: "h23",
    }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
    const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
    return (h + m / 60 - 17 + 24) % 24;
  } catch {
    return null;
  }
}

function MarketSessions() {
  const ref = useRef<SVGSVGElement>(null);
  const on = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(etHoursSinceFive());
    const id = window.setInterval(tick, 60_000);
    const first = window.setTimeout(tick, 0);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(first);
    };
  }, []);

  const L = 96;
  const R = 620;
  const x = (h: number) => L + (h / 24) * (R - L);
  const ticks = [0, 4, 8, 12, 16, 20, 24];
  const label = (h: number) => {
    const t = (17 + h) % 24;
    const suffix = t >= 12 ? "pm" : "am";
    const hr = t % 12 === 0 ? 12 : t % 12;
    return `${hr}${suffix}`;
  };

  return (
    <svg ref={ref} viewBox="0 0 640 250" className="block h-auto w-full" role="img" aria-label="Trading sessions across a 24-hour day in Eastern time">
      {/* London / New York overlap */}
      <motion.rect
        x={x(15)}
        y={14}
        width={x(19) - x(15)}
        height={196}
        rx={8}
        fill="rgba(255,255,255,0.05)"
        initial={{ opacity: 0 }}
        animate={{ opacity: on ? 1 : 0 }}
        transition={{ delay: 1, duration: 0.6 }}
      />
      <motion.text
        x={(x(15) + x(19)) / 2}
        y={30}
        textAnchor="middle"
        className="fig-label"
        initial={{ opacity: 0 }}
        animate={{ opacity: on ? 1 : 0 }}
        transition={{ delay: 1.1 }}
      >
        overlap
      </motion.text>
      {SESSIONS.map((s, k) => {
        const yy = 48 + k * 32;
        return (
          <g key={s.name}>
            <text x={L - 12} y={yy + 9} textAnchor="end" dominantBaseline="middle" className="fig-label">
              {s.name}
            </text>
            <rect x={L} y={yy} width={R - L} height={18} rx={9} fill="rgba(255,255,255,0.03)" />
            <motion.rect
              x={x(s.from)}
              y={yy}
              height={18}
              rx={9}
              fill={s.strong ? "#fff" : "rgba(255,255,255,0.32)"}
              initial={{ width: 0 }}
              animate={{ width: on ? x(s.to) - x(s.from) : 0 }}
              transition={{ duration: 0.9, delay: 0.15 + k * 0.12, ease }}
            />
          </g>
        );
      })}
      {ticks.map((h) => (
        <g key={h}>
          <line x1={x(h)} x2={x(h)} y1={206} y2={212} stroke="rgba(255,255,255,0.3)" />
          <text x={x(h)} y={228} textAnchor="middle" className="fig-label" style={{ fontSize: 10 }}>
            {label(h)}
          </text>
        </g>
      ))}
      <text x={L - 12} y={228} textAnchor="end" className="fig-title" style={{ fontSize: 9.5 }}>
        ET
      </text>
      {now !== null && (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}>
          <line x1={x(now)} x2={x(now)} y1={40} y2={206} stroke="#fff" strokeWidth={1.2} strokeDasharray="3 3" />
          <circle cx={x(now)} cy={40} r={3.5} fill="#fff" />
          <text x={x(now)} y={244} textAnchor="middle" className="fig-label fig-label-strong" style={{ fontSize: 10 }}>
            now
          </text>
        </motion.g>
      )}
    </svg>
  );
}
