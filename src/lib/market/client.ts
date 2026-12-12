"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { isCryptoSymbol, isIntraday, type CandleResponse, type Quote, type Timeframe } from "./types";

/* ───────────────────────── fetching ───────────────────────── */

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal, cache: "no-store" });
  if (res.status === 401) {
    // Session expired: a full load sends the visitor through the password gate.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/login?next=${encodeURIComponent(window.location.pathname)}`);
    throw new Error("Signed out");
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((json as { error?: string }).error ?? `Request failed (${res.status})`);
  return json as T;
}

const POLL: Record<Timeframe, number> = {
  "1m": 15_000,
  "5m": 20_000,
  "15m": 30_000,
  "1h": 60_000,
  "4h": 120_000,
  "1d": 120_000,
  "1w": 600_000,
  "1M": 600_000,
};

/** Candles for a symbol and timeframe, refreshed on an interval. */
export function useCandles(symbol: string, tf: Timeframe, { poll = true }: { poll?: boolean } = {}) {
  const key = `${symbol}|${tf}`;
  const [state, setState] = useState<{ key: string; data?: CandleResponse; error?: string } | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    let timer = 0;
    const load = async (first: boolean) => {
      try {
        const data = await getJson<CandleResponse>(`/api/market/candles?symbol=${encodeURIComponent(symbol)}&tf=${tf}`, ctrl.signal);
        setState({ key, data });
      } catch (e) {
        if (ctrl.signal.aborted) return;
        if (first) setState({ key, error: e instanceof Error ? e.message : "Could not load data" });
      }
      if (poll && !ctrl.signal.aborted) timer = window.setTimeout(() => load(false), POLL[tf]);
    };
    void load(true);
    return () => {
      ctrl.abort();
      window.clearTimeout(timer);
    };
  }, [key, symbol, tf, poll, reloadToken]);

  const current = state?.key === key ? state : null;
  return {
    data: current?.data,
    error: current?.error,
    loading: !current,
    reload: () => setReloadToken((n) => n + 1),
  };
}

/** Quotes for a list of symbols, refreshed every 20 seconds. */
export function useQuotes(symbols: string[]) {
  const list = symbols.join(",");
  const [state, setState] = useState<{ list: string; quotes: Quote[] } | null>(null);

  useEffect(() => {
    if (!list) return;
    const ctrl = new AbortController();
    let timer = 0;
    const load = async () => {
      try {
        const data = await getJson<{ quotes: Quote[] }>(`/api/market/quotes?symbols=${encodeURIComponent(list)}`, ctrl.signal);
        setState({ list, quotes: data.quotes });
      } catch {
        // keep the last good quotes
      }
      if (!ctrl.signal.aborted) timer = window.setTimeout(load, 20_000);
    };
    void load();
    return () => {
      ctrl.abort();
      window.clearTimeout(timer);
    };
  }, [list]);

  const quotes = state?.list === list ? state.quotes : (state?.quotes ?? []);
  return { quotes, loading: !state };
}

/* ───────────────────────── live crypto (Coinbase) ───────────────────────── */

export interface Tick {
  price: number;
  /** Unix seconds. */
  time: number;
  open24h?: number;
}

type Listener = (tick: Tick) => void;

class CoinbaseFeed {
  private ws: WebSocket | null = null;
  private listeners = new Map<string, Set<Listener>>();
  private last = new Map<string, Tick>();
  private retries = 0;
  private retryTimer = 0;
  private closeTimer = 0;
  private statusListeners = new Set<() => void>();
  status: "idle" | "connecting" | "open" | "error" = "idle";

  subscribe(product: string, fn: Listener) {
    let set = this.listeners.get(product);
    const isNew = !set;
    if (!set) {
      set = new Set();
      this.listeners.set(product, set);
    }
    set.add(fn);
    const cached = this.last.get(product);
    if (cached) fn(cached);
    window.clearTimeout(this.closeTimer);
    this.connect();
    if (isNew) this.send({ type: "subscribe", product_ids: [product], channels: ["ticker"] });
    return () => {
      set!.delete(fn);
      if (set!.size === 0) {
        this.listeners.delete(product);
        this.send({ type: "unsubscribe", product_ids: [product], channels: ["ticker"] });
      }
      if (this.listeners.size === 0) {
        // Close lazily so quick re-subscribes (navigation) reuse the socket.
        this.closeTimer = window.setTimeout(() => this.close(), 4000);
      }
    };
  }

  onStatus(fn: () => void) {
    this.statusListeners.add(fn);
    return () => this.statusListeners.delete(fn);
  }

  private setStatus(status: CoinbaseFeed["status"]) {
    this.status = status;
    this.statusListeners.forEach((fn) => fn());
  }

  private send(msg: object) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(msg));
  }

  private connect() {
    if (this.ws || typeof WebSocket === "undefined") return;
    this.setStatus("connecting");
    const ws = new WebSocket("wss://ws-feed.exchange.coinbase.com");
    this.ws = ws;
    ws.onopen = () => {
      this.retries = 0;
      this.setStatus("open");
      const products = [...this.listeners.keys()];
      if (products.length) this.send({ type: "subscribe", product_ids: products, channels: ["ticker"] });
    };
    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data as string);
        if (msg.type !== "ticker" || !msg.product_id) return;
        const tick: Tick = {
          price: Number(msg.price),
          time: msg.time ? Math.floor(Date.parse(msg.time) / 1000) : Math.floor(Date.now() / 1000),
          open24h: msg.open_24h ? Number(msg.open_24h) : undefined,
        };
        if (!Number.isFinite(tick.price)) return;
        this.last.set(msg.product_id, tick);
        this.listeners.get(msg.product_id)?.forEach((fn) => fn(tick));
      } catch {
        // ignore malformed frames
      }
    };
    ws.onclose = () => {
      this.ws = null;
      if (this.listeners.size === 0) {
        this.setStatus("idle");
        return;
      }
      this.setStatus("error");
      const delay = Math.min(30_000, 1000 * 2 ** this.retries++);
      this.retryTimer = window.setTimeout(() => this.connect(), delay);
    };
    ws.onerror = () => ws.close();
  }

  private close() {
    window.clearTimeout(this.retryTimer);
    const ws = this.ws;
    this.ws = null;
    ws?.close();
    this.setStatus("idle");
  }
}

let feed: CoinbaseFeed | null = null;
const getFeed = () => (feed ??= new CoinbaseFeed());

const COINBASE_PRODUCTS = new Set(["BTC-USD", "ETH-USD", "SOL-USD", "XRP-USD", "DOGE-USD", "ADA-USD", "AVAX-USD", "LTC-USD", "LINK-USD", "DOT-USD"]);
export const hasLiveFeed = (symbol: string) => isCryptoSymbol(symbol) && COINBASE_PRODUCTS.has(symbol);

/** Streams live trades for supported crypto pairs. Updates at most ~6×/s. */
export function useLiveTick(symbol: string | null) {
  const [state, setState] = useState<{ symbol: string; tick: Tick } | null>(null);
  const pending = useRef<Tick | null>(null);
  const live = !!symbol && hasLiveFeed(symbol);

  useEffect(() => {
    if (!symbol || !live) return;
    let frame = 0;
    let lastFlush = 0;
    const flush = () => {
      frame = 0;
      lastFlush = performance.now();
      if (pending.current) setState({ symbol, tick: pending.current });
    };
    const unsub = getFeed().subscribe(symbol, (tick) => {
      pending.current = tick;
      if (frame) return;
      const wait = Math.max(0, 160 - (performance.now() - lastFlush));
      frame = window.setTimeout(flush, wait);
    });
    return () => {
      unsub();
      window.clearTimeout(frame);
      pending.current = null;
    };
  }, [symbol, live]);

  return state && state.symbol === symbol ? state.tick : null;
}

/** Live prices for several crypto symbols at once (for watchlists). */
export function useLiveTicks(symbols: string[]) {
  const key = symbols.filter(hasLiveFeed).join(",");
  const [ticks, setTicks] = useState<Record<string, Tick>>({});
  useEffect(() => {
    if (!key) return;
    const latest: Record<string, Tick> = {};
    let timer = 0;
    const unsubs = key.split(",").map((s) =>
      getFeed().subscribe(s, (tick) => {
        latest[s] = tick;
        if (!timer) {
          timer = window.setTimeout(() => {
            timer = 0;
            setTicks({ ...latest });
          }, 500);
        }
      }),
    );
    return () => {
      unsubs.forEach((u) => u());
      window.clearTimeout(timer);
    };
  }, [key]);
  return ticks;
}

const subscribeFeedStatus = (fn: () => void) => getFeed().onStatus(fn);
export function useFeedStatus() {
  return useSyncExternalStore(
    subscribeFeedStatus,
    () => getFeed().status,
    () => "idle" as const,
  );
}

/* ───────────────────────── session helpers ───────────────────────── */

export type MarketState = "live" | "open" | "closed" | "simulated" | "24/7";

export function marketState(data: CandleResponse | undefined, now: number | null): MarketState {
  if (!data) return "closed";
  if (data.meta.source === "synthetic") return "simulated";
  if (data.meta.source === "coinbase" || data.meta.type === "CRYPTOCURRENCY") return "24/7";
  if (now == null) return "closed";
  const s = data.meta.session;
  const t = now / 1000;
  if (s && t >= s.start && t <= s.end) return "open";
  // Forex trades around the clock on weekdays.
  if (data.meta.type === "CURRENCY") {
    const day = new Date(now).getUTCDay();
    const hour = new Date(now).getUTCHours();
    const closed = day === 6 || (day === 5 && hour >= 22) || (day === 0 && hour < 22);
    return closed ? "closed" : "open";
  }
  if (data.meta.type === "FUTURE") return t - data.meta.marketTime < 900 ? "open" : "closed";
  return "closed";
}

export const pollLabel = (tf: Timeframe) => (isIntraday(tf) ? `${POLL[tf] / 1000}s` : `${POLL[tf] / 60000}m`);
