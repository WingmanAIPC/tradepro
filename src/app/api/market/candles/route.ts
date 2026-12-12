import type { NextRequest } from "next/server";
import { getCandles, syntheticCandles } from "@/lib/market/server";
import { SYMBOL_RE, isTimeframe } from "@/lib/market/types";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const symbol = (params.get("symbol") ?? "SPY").trim().toUpperCase();
  const tf = params.get("tf") ?? "1d";
  if (!SYMBOL_RE.test(symbol) || !isTimeframe(tf)) {
    return Response.json({ error: "Invalid symbol or timeframe" }, { status: 400 });
  }
  try {
    const data = await getCandles(symbol, tf);
    if ("notFound" in data) {
      return Response.json({ error: `No market data found for ${symbol}` }, { status: 404 });
    }
    return Response.json(data, { headers: { "Cache-Control": "private, max-age=5" } });
  } catch (error) {
    console.error(`[candles] ${symbol} ${tf}: falling back to simulated data`, error);
    // Data provider unreachable: serve a clearly labelled simulated series so the
    // chart (and the lessons that link to it) still work.
    return Response.json(syntheticCandles(symbol, tf), { headers: { "Cache-Control": "no-store" } });
  }
}
