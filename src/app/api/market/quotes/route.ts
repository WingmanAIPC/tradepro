import type { NextRequest } from "next/server";
import { getQuote, syntheticQuote } from "@/lib/market/server";
import { SYMBOL_RE } from "@/lib/market/types";

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("symbols") ?? "";
  const symbols = [
    ...new Set(
      raw
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter((s) => SYMBOL_RE.test(s)),
    ),
  ].slice(0, 24);
  if (!symbols.length) return Response.json({ error: "No symbols" }, { status: 400 });

  const quotes = await Promise.all(
    symbols.map(async (symbol) => {
      try {
        const quote = await getQuote(symbol);
        return "notFound" in quote ? null : quote;
      } catch (error) {
        console.error(`[quotes] ${symbol}: falling back to simulated data`, error);
        return syntheticQuote(symbol);
      }
    }),
  );
  return Response.json({ quotes: quotes.filter(Boolean) }, { headers: { "Cache-Control": "private, max-age=10" } });
}
