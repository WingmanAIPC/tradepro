"use client";

import {
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  HistogramSeries,
  LineSeries,
  LineStyle,
  TickMarkType,
  createChart,
  createSeriesMarkers,
  type CreatePriceLineOptions,
  type IChartApi,
  type IPriceLine,
  type ISeriesApi,
  type ISeriesMarkersPluginApi,
  type LineWidth,
  type MouseEventParams,
  type SeriesMarker,
  type Time,
  type UTCTimestamp,
} from "lightweight-charts";
import { useEffect, useMemo, useRef } from "react";
import { ema, rsi } from "@/lib/market/indicators";
import type { Tick } from "@/lib/market/client";
import type { Candle } from "@/lib/market/types";
import { useStore } from "@/lib/store";
import { cn, formatPrice, priceDecimals } from "@/lib/utils";

export interface ChartLine {
  id: string;
  price: number;
  title?: string;
  color?: string;
  style?: "solid" | "dashed" | "dotted";
  width?: 1 | 2 | 3;
  axisLabel?: boolean;
}

export interface ChartMarker {
  time: number;
  position: "aboveBar" | "belowBar" | "inBar";
  shape: "arrowUp" | "arrowDown" | "circle" | "square";
  color?: string;
  text?: string;
}

export interface Indicators {
  ema14?: boolean;
  ema50?: boolean;
  ema200?: boolean;
  volume?: boolean;
  rsi?: boolean;
}

interface Props {
  candles: Candle[];
  /** Changing this resets the chart (new symbol/timeframe). */
  dataKey: string;
  intraday: boolean;
  tfSeconds: number;
  indicators?: Indicators;
  lines?: ChartLine[];
  markers?: ChartMarker[];
  tick?: Tick | null;
  /** Bars shown when data first loads. */
  initialBars?: number;
  onClick?: (price: number, time: number | null) => void;
  onHover?: (bar: Candle | null) => void;
  className?: string;
  cursor?: "crosshair" | "pointer" | "default";
}

const COLORS = {
  color: {
    up: "#7ee0a9",
    down: "#f19393",
    upBody: "#7ee0a9",
    downBody: "#f19393",
    volUp: "rgba(126,224,169,0.22)",
    volDown: "rgba(241,147,147,0.22)",
  },
  mono: {
    up: "#f4f4f4",
    down: "rgba(255,255,255,0.62)",
    upBody: "#f4f4f4",
    downBody: "rgba(255,255,255,0.06)",
    volUp: "rgba(255,255,255,0.16)",
    volDown: "rgba(255,255,255,0.07)",
  },
};

const STYLE = { solid: LineStyle.Solid, dashed: LineStyle.Dashed, dotted: LineStyle.Dotted };

const ts = (t: number) => t as UTCTimestamp;

function emaPoints(candles: Candle[], period: number) {
  const values = ema(
    candles.map((c) => c.close),
    period,
  );
  return candles.flatMap((c, i) => (values[i] == null ? [] : [{ time: ts(c.time), value: values[i]! }]));
}

function rsiPoints(candles: Candle[]) {
  const values = rsi(candles.map((c) => c.close));
  return candles.flatMap((c, i) => (values[i] == null ? [] : [{ time: ts(c.time), value: values[i]! }]));
}

/** Push indicator values for the current data. `full` resets, otherwise updates the tail. */
function syncDerived(
  t: {
    data: Candle[];
    volume: ISeriesApi<"Histogram"> | null;
    emas: Record<number, ISeriesApi<"Line"> | null>;
    rsi: ISeriesApi<"Line"> | null;
    palette: (typeof COLORS)["color"];
  },
  full: boolean,
) {
  const { data, palette } = t;
  if (!data.length) return;
  const last = data[data.length - 1];
  if (t.volume) {
    if (full) t.volume.setData(data.map((c) => ({ time: ts(c.time), value: c.volume, color: c.close >= c.open ? palette.volUp : palette.volDown })));
    else t.volume.update({ time: ts(last.time), value: last.volume, color: last.close >= last.open ? palette.volUp : palette.volDown });
  }
  for (const period of [14, 50, 200]) {
    const s = t.emas[period];
    if (!s) continue;
    const pts = emaPoints(data, period);
    if (full) s.setData(pts);
    else if (pts.length) s.update(pts[pts.length - 1]);
  }
  if (t.rsi) {
    const pts = rsiPoints(data);
    if (full) t.rsi.setData(pts);
    else if (pts.length) t.rsi.update(pts[pts.length - 1]);
  }
}

export function TradingChart({
  candles,
  dataKey,
  intraday,
  tfSeconds,
  indicators = {},
  lines = [],
  markers = [],
  tick,
  initialBars = 130,
  onClick,
  onHover,
  className,
  cursor = "crosshair",
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const volumeRef = useRef<ISeriesApi<"Histogram"> | null>(null);
  const emaRefs = useRef<Record<number, ISeriesApi<"Line"> | null>>({});
  const rsiRef = useRef<ISeriesApi<"Line"> | null>(null);
  const markersRef = useRef<ISeriesMarkersPluginApi<Time> | null>(null);
  const linesRef = useRef(new Map<string, IPriceLine>());
  const dataRef = useRef<Candle[]>([]);
  const keyRef = useRef<string>("");
  const clickRef = useRef(onClick);
  const hoverRef = useRef(onHover);
  const candleStyle = useStore((s) => s.settings.candleStyle);
  const palette = COLORS[candleStyle];

  useEffect(() => {
    clickRef.current = onClick;
    hoverRef.current = onHover;
  });

  const decimals = useMemo(() => priceDecimals(candles[candles.length - 1]?.close ?? 100), [candles]);

  /* ───── create chart once ───── */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const mono = getComputedStyle(document.body).getPropertyValue("--font-mono") || "monospace";
    const chart = createChart(el, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "rgba(255,255,255,0.42)",
        fontFamily: mono,
        fontSize: 11,
        panes: { separatorColor: "rgba(255,255,255,0.06)", separatorHoverColor: "rgba(255,255,255,0.14)", enableResize: true },
      },
      grid: {
        vertLines: { color: "rgba(255,255,255,0.03)" },
        horzLines: { color: "rgba(255,255,255,0.035)" },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: "rgba(255,255,255,0.28)", style: LineStyle.Dashed, width: 1, labelBackgroundColor: "#1c1c1c" },
        horzLine: { color: "rgba(255,255,255,0.28)", style: LineStyle.Dashed, width: 1, labelBackgroundColor: "#1c1c1c" },
      },
      rightPriceScale: { borderColor: "rgba(255,255,255,0.07)", scaleMargins: { top: 0.12, bottom: 0.1 } },
      timeScale: {
        borderColor: "rgba(255,255,255,0.07)",
        rightOffset: 6,
        barSpacing: 8,
        minBarSpacing: 1.5,
      },
      // The mouse wheel scrolls the page, not the chart, so a tall chart never
      // traps scrolling. Drag pans, axes drag-scale, pinch zooms, and the zoom
      // buttons cover the rest.
      handleScroll: { mouseWheel: false, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: false },
      handleScale: { mouseWheel: false, pinch: true, axisPressedMouseMove: true, axisDoubleClickReset: true },
    });
    const series = chart.addSeries(CandlestickSeries, { priceLineColor: "rgba(255,255,255,0.35)" });
    chartRef.current = chart;
    candleRef.current = series;
    markersRef.current = createSeriesMarkers(series, []);

    const handleClick = (param: MouseEventParams<Time>) => {
      if (!param.point || (param.paneIndex ?? 0) !== 0) return;
      const price = series.coordinateToPrice(param.point.y);
      if (price == null) return;
      clickRef.current?.(price, typeof param.time === "number" ? param.time : null);
    };
    const handleMove = (param: MouseEventParams<Time>) => {
      if (!hoverRef.current) return;
      const bar = param.time ? (param.seriesData.get(series) as Omit<Candle, "time" | "volume"> | undefined) : undefined;
      if (!bar) return hoverRef.current(null);
      const full = dataRef.current.find((c) => c.time === (param.time as number));
      hoverRef.current(full ?? { ...bar, time: param.time as number, volume: 0 });
    };
    chart.subscribeClick(handleClick);
    chart.subscribeCrosshairMove(handleMove);
    const lineMap = linesRef.current;
    const emaMap = emaRefs.current;

    return () => {
      chart.unsubscribeClick(handleClick);
      chart.unsubscribeCrosshairMove(handleMove);
      chart.remove();
      chartRef.current = null;
      candleRef.current = null;
      volumeRef.current = null;
      rsiRef.current = null;
      markersRef.current = null;
      lineMap.clear();
      for (const k of Object.keys(emaMap)) delete emaMap[Number(k)];
      keyRef.current = "";
    };
  }, []);

  /* ───── formatting ───── */
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    const dateFmt = new Intl.DateTimeFormat(
      undefined,
      intraday ? { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" } : { year: "numeric", month: "short", day: "numeric" },
    );
    const timeFmt = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
    const dayFmt = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
    const monthFmt = new Intl.DateTimeFormat(undefined, { month: "short" });
    chart.applyOptions({
      localization: {
        priceFormatter: (p: number) => formatPrice(p, decimals),
        timeFormatter: (t: Time) => (typeof t === "number" ? dateFmt.format(new Date(t * 1000)) : String(t)),
      },
      timeScale: {
        timeVisible: intraday,
        secondsVisible: false,
        tickMarkFormatter: (t: Time, type: TickMarkType) => {
          if (typeof t !== "number") return null;
          const d = new Date(t * 1000);
          if (type === TickMarkType.Year) return String(d.getFullYear());
          if (type === TickMarkType.Month) return monthFmt.format(d);
          if (type === TickMarkType.DayOfMonth) return dayFmt.format(d);
          return timeFmt.format(d);
        },
      },
    });
  }, [intraday, decimals]);

  /* ───── colors ───── */
  useEffect(() => {
    candleRef.current?.applyOptions({
      upColor: palette.upBody,
      downColor: palette.downBody,
      borderUpColor: palette.up,
      borderDownColor: palette.down,
      wickUpColor: palette.up,
      wickDownColor: palette.down,
    });
    if (volumeRef.current) {
      volumeRef.current.setData(
        dataRef.current.map((c) => ({ time: ts(c.time), value: c.volume, color: c.close >= c.open ? palette.volUp : palette.volDown })),
      );
    }
  }, [palette]);

  /* ───── indicator series (create / remove) ───── */
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    const data = dataRef.current;

    if (indicators.volume && !volumeRef.current) {
      const vol = chart.addSeries(HistogramSeries, {
        priceScaleId: "vol",
        priceFormat: { type: "volume" },
        lastValueVisible: false,
        priceLineVisible: false,
      });
      chart.priceScale("vol").applyOptions({ scaleMargins: { top: 0.84, bottom: 0 } });
      vol.setData(data.map((c) => ({ time: ts(c.time), value: c.volume, color: c.close >= c.open ? palette.volUp : palette.volDown })));
      volumeRef.current = vol;
    } else if (!indicators.volume && volumeRef.current) {
      chart.removeSeries(volumeRef.current);
      volumeRef.current = null;
    }

    const emaSpecs: [number, boolean | undefined, string, number, LineStyle][] = [
      [14, indicators.ema14, "rgba(255,255,255,0.9)", 1.5, LineStyle.Solid],
      [50, indicators.ema50, "rgba(255,255,255,0.5)", 2, LineStyle.Solid],
      [200, indicators.ema200, "rgba(255,255,255,0.32)", 2, LineStyle.Dashed],
    ];
    for (const [period, on, color, width, style] of emaSpecs) {
      const existing = emaRefs.current[period];
      if (on && !existing) {
        const s = chart.addSeries(LineSeries, {
          color,
          lineWidth: width as LineWidth,
          lineStyle: style,
          lastValueVisible: false,
          priceLineVisible: false,
          crosshairMarkerVisible: false,
        });
        s.setData(emaPoints(data, period));
        emaRefs.current[period] = s;
      } else if (!on && existing) {
        chart.removeSeries(existing);
        emaRefs.current[period] = null;
      }
    }

    if (indicators.rsi && !rsiRef.current) {
      const s = chart.addSeries(
        LineSeries,
        {
          color: "rgba(255,255,255,0.8)",
          lineWidth: 1,
          lastValueVisible: true,
          priceLineVisible: false,
          crosshairMarkerVisible: false,
          autoscaleInfoProvider: () => ({ priceRange: { minValue: 0, maxValue: 100 } }),
        },
        1,
      );
      s.createPriceLine({ price: 70, color: "rgba(255,255,255,0.22)", lineStyle: LineStyle.Dashed, lineWidth: 1, axisLabelVisible: false, title: "70" });
      s.createPriceLine({ price: 30, color: "rgba(255,255,255,0.22)", lineStyle: LineStyle.Dashed, lineWidth: 1, axisLabelVisible: false, title: "30" });
      s.setData(rsiPoints(data));
      rsiRef.current = s;
      chart.panes()[1]?.setStretchFactor(0.26);
      chart.panes()[0]?.setStretchFactor(0.74);
    } else if (!indicators.rsi && rsiRef.current) {
      chart.removeSeries(rsiRef.current);
      rsiRef.current = null;
    }
  }, [indicators.volume, indicators.ema14, indicators.ema50, indicators.ema200, indicators.rsi, palette]);

  /* ───── data ───── */
  useEffect(() => {
    const series = candleRef.current;
    const chart = chartRef.current;
    if (!series || !chart || !candles.length) return;

    const fresh = keyRef.current !== dataKey;
    const prev = dataRef.current;

    if (fresh || !prev.length) {
      dataRef.current = candles.map((c) => ({ ...c }));
      series.setData(dataRef.current.map((c) => ({ time: ts(c.time), open: c.open, high: c.high, low: c.low, close: c.close })));
      keyRef.current = dataKey;
      const n = dataRef.current.length;
      chart.timeScale().setVisibleLogicalRange({ from: Math.max(-4, n - initialBars), to: n + 5 });
    } else {
      // Poll: append/patch bars at or after our current last bar.
      const lastTime = prev[prev.length - 1].time;
      const next = [...prev];
      for (const c of candles) {
        if (c.time < lastTime) continue;
        const idx = next.length - 1;
        if (c.time === next[idx].time) next[idx] = { ...c };
        else next.push({ ...c });
        series.update({ time: ts(c.time), open: c.open, high: c.high, low: c.low, close: c.close });
      }
      dataRef.current = next;
    }
    syncDerived({ data: dataRef.current, volume: volumeRef.current, emas: emaRefs.current, rsi: rsiRef.current, palette }, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candles, dataKey]);

  /* ───── live ticks ───── */
  useEffect(() => {
    const series = candleRef.current;
    const data = dataRef.current;
    if (!tick || !series || !data.length || keyRef.current !== dataKey) return;
    const last = data[data.length - 1];
    let bar: Candle;
    if (intraday) {
      const bucket = Math.floor(tick.time / tfSeconds) * tfSeconds;
      if (bucket < last.time) return;
      if (bucket > last.time) {
        bar = { time: bucket, open: last.close, high: Math.max(last.close, tick.price), low: Math.min(last.close, tick.price), close: tick.price, volume: 0 };
        data.push(bar);
      } else {
        bar = { ...last, high: Math.max(last.high, tick.price), low: Math.min(last.low, tick.price), close: tick.price };
        data[data.length - 1] = bar;
      }
    } else {
      if (tick.time < last.time) return;
      bar = { ...last, high: Math.max(last.high, tick.price), low: Math.min(last.low, tick.price), close: tick.price };
      data[data.length - 1] = bar;
    }
    series.update({ time: ts(bar.time), open: bar.open, high: bar.high, low: bar.low, close: bar.close });
    syncDerived({ data: dataRef.current, volume: volumeRef.current, emas: emaRefs.current, rsi: rsiRef.current, palette }, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  /* ───── price lines ───── */
  useEffect(() => {
    const series = candleRef.current;
    if (!series) return;
    const map = linesRef.current;
    const wanted = new Set(lines.map((l) => l.id));
    for (const [id, line] of map) {
      if (!wanted.has(id)) {
        series.removePriceLine(line);
        map.delete(id);
      }
    }
    for (const l of lines) {
      const opts: CreatePriceLineOptions = {
        price: l.price,
        color: l.color ?? "rgba(255,255,255,0.5)",
        lineWidth: l.width ?? 1,
        lineStyle: STYLE[l.style ?? "dashed"],
        axisLabelVisible: l.axisLabel ?? true,
        axisLabelColor: "#1c1c1c",
        axisLabelTextColor: l.color ?? "rgba(255,255,255,0.8)",
        title: l.title ?? "",
      };
      const existing = map.get(l.id);
      if (existing) existing.applyOptions(opts);
      else map.set(l.id, series.createPriceLine(opts));
    }
  }, [lines, dataKey]);

  /* ───── markers ───── */
  useEffect(() => {
    markersRef.current?.setMarkers(
      markers
        .slice()
        .sort((a, b) => a.time - b.time)
        .map((m): SeriesMarker<Time> => ({
          time: ts(m.time),
          position: m.position,
          shape: m.shape,
          color: m.color ?? "#ffffff",
          text: m.text,
        })),
    );
  }, [markers]);

  /* ───── zoom controls ───── */
  const zoom = (factor: number) => {
    const ts = chartRef.current?.timeScale();
    const range = ts?.getVisibleLogicalRange();
    if (!ts || !range) return;
    const width = Math.min(Math.max((range.to - range.from) / factor, 12), dataRef.current.length + 40);
    ts.setVisibleLogicalRange({ from: range.to - width, to: range.to });
  };
  const resetView = () => {
    const chart = chartRef.current;
    if (!chart) return;
    const n = dataRef.current.length;
    chart.priceScale("right").applyOptions({ autoScale: true });
    chart.timeScale().setVisibleLogicalRange({ from: Math.max(-4, n - initialBars), to: n + 5 });
  };

  return (
    <div className={cn("relative h-full w-full", className)}>
      <div ref={containerRef} className="absolute inset-0" style={{ cursor: cursor === "default" ? undefined : cursor }} />
      {/* Sits just right of the TradingView attribution logo, which must stay visible. */}
      <div className="absolute bottom-[34px] left-[54px] z-10 flex gap-1 opacity-50 transition-opacity duration-300 hover:opacity-100">
        <ZoomButton label="Zoom in" onClick={() => zoom(1.35)}>
          <path d="M8 3.5v9M3.5 8h9" />
        </ZoomButton>
        <ZoomButton label="Zoom out" onClick={() => zoom(1 / 1.35)}>
          <path d="M3.5 8h9" />
        </ZoomButton>
        <ZoomButton label="Reset view" onClick={resetView}>
          <path d="M3 6V3h3M13 6V3h-3M3 10v3h3M13 10v3h-3" />
        </ZoomButton>
      </div>
    </div>
  );
}

function ZoomButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid h-7 w-7 place-items-center rounded-lg border border-white/10 bg-black/60 text-white/70 backdrop-blur transition-colors hover:border-white/30 hover:text-white"
    >
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  );
}
