export type Timeframe = "1m" | "5m" | "15m" | "1h" | "4h" | "1d" | "1w" | "1M";

export const TIMEFRAMES: { value: Timeframe; label: string; seconds: number }[] = [
  { value: "1m", label: "1m", seconds: 60 },
  { value: "5m", label: "5m", seconds: 300 },
  { value: "15m", label: "15m", seconds: 900 },
  { value: "1h", label: "1H", seconds: 3600 },
  { value: "4h", label: "4H", seconds: 14400 },
  { value: "1d", label: "1D", seconds: 86400 },
  { value: "1w", label: "1W", seconds: 604800 },
  { value: "1M", label: "1M", seconds: 2592000 },
];

export const TF_SECONDS = Object.fromEntries(TIMEFRAMES.map((t) => [t.value, t.seconds])) as Record<Timeframe, number>;

export const isTimeframe = (v: unknown): v is Timeframe => TIMEFRAMES.some((t) => t.value === v);

export const isIntraday = (tf: Timeframe) => ["1m", "5m", "15m", "1h", "4h"].includes(tf);

export interface Candle {
  /** Unix seconds (bar open time). */
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type DataSource = "yahoo" | "coinbase" | "synthetic";

export interface SeriesMeta {
  symbol: string;
  name: string;
  currency: string;
  type: string;
  price: number;
  previousClose: number | null;
  priceHint: number;
  marketTime: number;
  exchangeTz: string;
  /** Regular session bounds (unix seconds) when known. */
  session?: { start: number; end: number };
  source: DataSource;
}

export interface CandleResponse {
  meta: SeriesMeta;
  candles: Candle[];
  tf: Timeframe;
}

export interface Quote {
  symbol: string;
  name: string;
  price: number;
  previousClose: number | null;
  change: number;
  changePct: number;
  spark: number[];
  type: string;
  priceHint: number;
  session?: { start: number; end: number };
  source: DataSource;
}

export const SYMBOL_RE = /^[A-Za-z0-9.^=\-]{1,20}$/;

export const isCryptoSymbol = (s: string) => /^[A-Z0-9]{2,10}-USD$/.test(s) && !s.includes("=");

export type MarketCategory = "Indices" | "Stocks" | "Crypto" | "Forex" | "Futures";

export const SYMBOLS: { symbol: string; name: string; category: MarketCategory }[] = [
  { symbol: "SPY", name: "S&P 500 ETF", category: "Indices" },
  { symbol: "QQQ", name: "Nasdaq 100 ETF", category: "Indices" },
  { symbol: "IWM", name: "Russell 2000 ETF", category: "Indices" },
  { symbol: "DIA", name: "Dow Jones ETF", category: "Indices" },
  { symbol: "^GSPC", name: "S&P 500 Index", category: "Indices" },
  { symbol: "^IXIC", name: "Nasdaq Composite", category: "Indices" },
  { symbol: "AAPL", name: "Apple", category: "Stocks" },
  { symbol: "MSFT", name: "Microsoft", category: "Stocks" },
  { symbol: "NVDA", name: "Nvidia", category: "Stocks" },
  { symbol: "AMZN", name: "Amazon", category: "Stocks" },
  { symbol: "GOOGL", name: "Alphabet", category: "Stocks" },
  { symbol: "META", name: "Meta", category: "Stocks" },
  { symbol: "TSLA", name: "Tesla", category: "Stocks" },
  { symbol: "AMD", name: "AMD", category: "Stocks" },
  { symbol: "NFLX", name: "Netflix", category: "Stocks" },
  { symbol: "JPM", name: "JPMorgan", category: "Stocks" },
  { symbol: "BTC-USD", name: "Bitcoin", category: "Crypto" },
  { symbol: "ETH-USD", name: "Ethereum", category: "Crypto" },
  { symbol: "SOL-USD", name: "Solana", category: "Crypto" },
  { symbol: "XRP-USD", name: "XRP", category: "Crypto" },
  { symbol: "DOGE-USD", name: "Dogecoin", category: "Crypto" },
  { symbol: "EURUSD=X", name: "EUR/USD", category: "Forex" },
  { symbol: "GBPUSD=X", name: "GBP/USD", category: "Forex" },
  { symbol: "USDJPY=X", name: "USD/JPY", category: "Forex" },
  { symbol: "AUDUSD=X", name: "AUD/USD", category: "Forex" },
  { symbol: "USDCAD=X", name: "USD/CAD", category: "Forex" },
  { symbol: "USDCHF=X", name: "USD/CHF", category: "Forex" },
  { symbol: "NZDUSD=X", name: "NZD/USD", category: "Forex" },
  { symbol: "EURJPY=X", name: "EUR/JPY", category: "Forex" },
  { symbol: "GBPJPY=X", name: "GBP/JPY", category: "Forex" },
  { symbol: "ES=F", name: "S&P 500 Futures", category: "Futures" },
  { symbol: "NQ=F", name: "Nasdaq Futures", category: "Futures" },
  { symbol: "GC=F", name: "Gold Futures", category: "Futures" },
  { symbol: "CL=F", name: "Crude Oil Futures", category: "Futures" },
];

export const SYMBOL_NAME = Object.fromEntries(SYMBOLS.map((s) => [s.symbol, s.name])) as Record<string, string>;

/** Display-friendly ticker: EURUSD=X → EUR/USD, BTC-USD → BTC. */
export function displaySymbol(s: string) {
  if (/^[A-Z]{6}=X$/.test(s)) return `${s.slice(0, 3)}/${s.slice(3, 6)}`;
  if (s.endsWith("-USD")) return s.replace("-USD", "");
  if (s.endsWith("=F")) return s.replace("=F", "");
  return s;
}
