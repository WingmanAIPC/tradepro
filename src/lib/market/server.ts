import { cacheLife } from "next/cache";
import { randomWalk } from "./synthetic";
import { hashString } from "@/lib/utils";
import { SYMBOL_NAME, TF_SECONDS, isCryptoSymbol, isIntraday, type Candle, type CandleResponse, type Quote, type SeriesMeta, type Timeframe } from "./types";

// An honest client name. Yahoo rate-limits requests that imitate a browser
// without a browser's cookies, while plain API clients are served normally.
const UA = "tradepro-learning-app";

/* ───────────────────────── Yahoo Finance ───────────────────────── */

const YAHOO_TF: Record<Timeframe, { interval: string; range: string; group?: number }> = {
  "1m": { interval: "1m", range: "1d" },
  "5m": { interval: "5m", range: "5d" },
  "15m": { interval: "15m", range: "1mo" },
  "1h": { interval: "60m", range: "3mo" },
  "4h": { interval: "60m", range: "1y", group: 4 },
  "1d": { interval: "1d", range: "2y" },
  "1w": { interval: "1wk", range: "10y" },
  "1M": { interval: "1mo", range: "max" },
};

type YahooMeta = {
  symbol: string;
  currency?: string;
  instrumentType?: string;
  regularMarketPrice?: number;
  previousClose?: number | null;
  chartPreviousClose?: number;
  regularMarketTime?: number;
  gmtoffset?: number;
  exchangeTimezoneName?: string;
  longName?: string;
  shortName?: string;
  priceHint?: number;
  currentTradingPeriod?: { regular?: { start: number; end: number } };
};

export class SymbolNotFoundError extends Error {
  constructor(symbol: string) {
    super(`No data for ${symbol}`);
    this.name = "SymbolNotFoundError";
  }
}

async function yahooChart(symbol: string, interval: string, range: string) {
  const path = `/v8/finance/chart/${encodeURIComponent(symbol)}?interval=${interval}&range=${range}&includePrePost=false`;
  let res: Response | null = null;
  for (const host of ["query1", "query2"]) {
    try {
      res = await fetch(`https://${host}.finance.yahoo.com${path}`, {
        headers: { "User-Agent": UA, Accept: "application/json" },
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      res = null;
      continue;
    }
    if (res.ok || res.status === 404) break;
  }
  if (!res) throw new Error("yahoo: network");
  if (res.status === 404) throw new SymbolNotFoundError(symbol);
  if (!res.ok) throw new Error(`yahoo ${res.status}`);
  const json = await res.json();
  const result = json?.chart?.result?.[0];
  if (!result) throw new Error("yahoo: empty result");
  const meta = result.meta as YahooMeta;
  const ts: number[] = result.timestamp ?? [];
  const q = result.indicators?.quote?.[0] ?? {};
  const candles: Candle[] = [];
  for (let i = 0; i < ts.length; i++) {
    const o = q.open?.[i];
    const h = q.high?.[i];
    const l = q.low?.[i];
    const c = q.close?.[i];
    if ([o, h, l, c].some((v) => v == null || !Number.isFinite(v))) continue;
    candles.push({ time: ts[i], open: o, high: h, low: l, close: c, volume: q.volume?.[i] ?? 0 });
  }
  return { meta, candles };
}

function toMeta(m: YahooMeta, fallbackPrice: number, source: SeriesMeta["source"]): SeriesMeta {
  return {
    symbol: m.symbol,
    name: m.longName || m.shortName || SYMBOL_NAME[m.symbol] || m.symbol,
    currency: m.currency ?? "USD",
    type: m.instrumentType ?? "EQUITY",
    price: m.regularMarketPrice ?? fallbackPrice,
    previousClose: m.previousClose ?? m.chartPreviousClose ?? null,
    priceHint: m.priceHint ?? 2,
    marketTime: m.regularMarketTime ?? Math.floor(Date.now() / 1000),
    exchangeTz: m.exchangeTimezoneName ?? "UTC",
    session: m.currentTradingPeriod?.regular ? { start: m.currentTradingPeriod.regular.start, end: m.currentTradingPeriod.regular.end } : undefined,
    source,
  };
}

/** Merge consecutive bars into groups of `n`, restarting each local trading day. */
function groupBars(candles: Candle[], n: number, gmtoffset = 0): Candle[] {
  const out: Candle[] = [];
  let day = -1;
  let count = 0;
  for (const c of candles) {
    const d = Math.floor((c.time + gmtoffset) / 86400);
    if (d !== day || count >= n) {
      out.push({ ...c });
      day = d;
      count = 1;
    } else {
      const last = out[out.length - 1];
      last.high = Math.max(last.high, c.high);
      last.low = Math.min(last.low, c.low);
      last.close = c.close;
      last.volume += c.volume;
      count++;
    }
  }
  return out;
}

/* ───────────────────────── Coinbase (crypto) ───────────────────────── */

const COINBASE_GRAN: Partial<Record<Timeframe, { g: number; group?: number; pages: number }>> = {
  "1m": { g: 60, pages: 1 },
  "5m": { g: 300, pages: 2 },
  "15m": { g: 900, pages: 2 },
  "1h": { g: 3600, pages: 2 },
  "4h": { g: 3600, group: 4, pages: 4 },
  "1d": { g: 86400, pages: 1 },
};

type CoinbaseRow = [number, number, number, number, number, number];

async function coinbasePage(product: string, g: number, range?: { start: number; end: number }): Promise<CoinbaseRow[]> {
  const q = range ? `&start=${new Date(range.start * 1000).toISOString()}&end=${new Date(range.end * 1000).toISOString()}` : "";
  const res = await fetch(`https://api.exchange.coinbase.com/products/${product}/candles?granularity=${g}${q}`, {
    headers: { "User-Agent": UA, Accept: "application/json" },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`coinbase ${res.status}`);
  const rows = (await res.json()) as CoinbaseRow[];
  if (!Array.isArray(rows)) throw new Error("coinbase: bad payload");
  return rows;
}

/**
 * Coinbase returns at most 300 candles per request, so longer histories are
 * fetched as the latest page plus older pages in parallel.
 */
async function coinbaseCandles(product: string, tf: Timeframe): Promise<Candle[]> {
  const spec = COINBASE_GRAN[tf];
  if (!spec) throw new Error("coinbase: unsupported timeframe");
  const latest = await coinbasePage(product, spec.g);
  if (latest.length === 0) throw new Error("coinbase: empty");
  let rows = latest;
  if (spec.pages > 1) {
    const oldest = Math.min(...latest.map((r) => r[0]));
    const older = await Promise.allSettled(
      Array.from({ length: spec.pages - 1 }, (_, k) => {
        const end = oldest - spec.g - k * 300 * spec.g;
        return coinbasePage(product, spec.g, { start: end - 299 * spec.g, end });
      }),
    );
    for (const page of older) if (page.status === "fulfilled") rows = rows.concat(page.value);
  }
  const seen = new Set<number>();
  const candles = rows
    .filter((r) => (seen.has(r[0]) ? false : (seen.add(r[0]), true)))
    .map(([time, low, high, open, close, volume]) => ({ time, open, high, low, close, volume }))
    .sort((a, b) => a.time - b.time);
  if (!spec.group) return candles;
  // Align 4H buckets to 00:00/04:00/08:00 UTC.
  const out: Candle[] = [];
  for (const c of candles) {
    const bucket = Math.floor(c.time / (spec.g * spec.group)) * spec.g * spec.group;
    const last = out[out.length - 1];
    if (last && last.time === bucket) {
      last.high = Math.max(last.high, c.high);
      last.low = Math.min(last.low, c.low);
      last.close = c.close;
      last.volume += c.volume;
    } else out.push({ ...c, time: bucket });
  }
  return out;
}

/* ───────────────────────── cached loaders ───────────────────────── */

export type NotFound = { notFound: true };

/**
 * Errors thrown inside a cached function come back as plain errors, so "unknown
 * symbol" is returned as a value instead of thrown.
 */
export async function getCandles(symbol: string, tf: Timeframe): Promise<CandleResponse | NotFound> {
  "use cache";
  if (isIntraday(tf)) cacheLife({ stale: 10, revalidate: 15, expire: 120 });
  else cacheLife({ stale: 60, revalidate: 300, expire: 3600 });

  if (isCryptoSymbol(symbol) && COINBASE_GRAN[tf]) {
    try {
      const candles = await coinbaseCandles(symbol, tf);
      const last = candles[candles.length - 1];
      const dayAgo = candles.findLast((c) => c.time <= last.time - 86400);
      return {
        tf,
        candles,
        meta: {
          symbol,
          name: SYMBOL_NAME[symbol] ?? symbol.replace("-USD", ""),
          currency: "USD",
          type: "CRYPTOCURRENCY",
          price: last.close,
          previousClose: dayAgo ? dayAgo.close : null,
          priceHint: last.close < 1 ? 4 : 2,
          marketTime: last.time,
          exchangeTz: "UTC",
          source: "coinbase",
        },
      };
    } catch {
      // fall through to Yahoo
    }
  }

  const spec = YAHOO_TF[tf];
  let chart: Awaited<ReturnType<typeof yahooChart>>;
  try {
    chart = await yahooChart(symbol, spec.interval, spec.range);
  } catch (error) {
    if (error instanceof SymbolNotFoundError) return { notFound: true };
    throw error;
  }
  const { meta, candles: raw } = chart;
  if (raw.length < 2) throw new Error("not enough data");
  const candles = spec.group ? groupBars(raw, spec.group, meta.gmtoffset ?? 0) : raw;
  return { tf, candles, meta: toMeta(meta, candles[candles.length - 1].close, "yahoo") };
}

export async function getQuote(symbol: string): Promise<Quote | NotFound> {
  "use cache";
  cacheLife({ stale: 15, revalidate: 20, expire: 180 });

  let first: Awaited<ReturnType<typeof yahooChart>>;
  try {
    first = await yahooChart(symbol, "5m", "1d");
  } catch (error) {
    if (error instanceof SymbolNotFoundError) return { notFound: true };
    throw error;
  }
  let { meta, candles } = first;
  if (candles.length < 24) {
    const more = await yahooChart(symbol, "15m", "2d");
    if (more.candles.length > candles.length) candles = more.candles;
    meta = { ...more.meta, previousClose: meta.previousClose ?? more.meta.previousClose };
  }
  if (!candles.length) throw new Error("no data");
  const m = toMeta(meta, candles[candles.length - 1].close, "yahoo");
  const prev = m.previousClose ?? candles[0].open;
  const step = Math.max(1, Math.floor(candles.length / 60));
  return {
    symbol,
    name: SYMBOL_NAME[symbol] ?? m.name,
    price: m.price,
    previousClose: prev,
    change: m.price - prev,
    changePct: prev ? ((m.price - prev) / prev) * 100 : 0,
    spark: candles.filter((_, i) => i % step === 0 || i === candles.length - 1).map((c) => c.close),
    type: m.type,
    priceHint: m.priceHint,
    session: m.session,
    source: "yahoo",
  };
}

/* ───────────────────────── synthetic fallback ───────────────────────── */

export function syntheticCandles(symbol: string, tf: Timeframe): CandleResponse {
  const seed = hashString(`${symbol}:${tf}`);
  const base = 50 + (seed % 400);
  const bars = randomWalk(260, seed, base, base * 0.006, base * 0.0002);
  const step = TF_SECONDS[tf];
  const end = Math.floor(Date.now() / 1000 / step) * step;
  const candles: Candle[] = bars.map((b, i) => ({
    time: end - (bars.length - 1 - i) * step,
    open: b.open,
    high: b.high,
    low: b.low,
    close: b.close,
    volume: Math.round(b.volume * 1000),
  }));
  const last = candles[candles.length - 1];
  return {
    tf,
    candles,
    meta: {
      symbol,
      name: SYMBOL_NAME[symbol] ?? symbol,
      currency: "USD",
      type: "SIMULATED",
      price: last.close,
      previousClose: candles[candles.length - 2]?.close ?? null,
      priceHint: 2,
      marketTime: last.time,
      exchangeTz: "UTC",
      source: "synthetic",
    },
  };
}

export function syntheticQuote(symbol: string): Quote {
  const { candles, meta } = syntheticCandles(symbol, "15m");
  const spark = candles.slice(-48).map((c) => c.close);
  const prev = spark[0];
  return {
    symbol,
    name: meta.name,
    price: meta.price,
    previousClose: prev,
    change: meta.price - prev,
    changePct: ((meta.price - prev) / prev) * 100,
    spark,
    type: "SIMULATED",
    priceHint: 2,
    source: "synthetic",
  };
}
