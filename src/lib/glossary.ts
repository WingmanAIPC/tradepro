export type GlossaryCategory = "Basics" | "Candles" | "Analysis" | "Risk" | "Mindset";

export interface GlossaryTerm {
  term: string;
  def: string;
  category: GlossaryCategory;
  /** Lesson where the idea is taught. */
  lesson?: string;
  aka?: string;
}

export const GLOSSARY: GlossaryTerm[] = [
  /* basics */
  { term: "Ask", category: "Basics", lesson: "how-markets-quote", def: "The lowest price a seller will currently accept. Market buy orders fill at the ask." },
  { term: "Bid", category: "Basics", lesson: "how-markets-quote", def: "The highest price a buyer will currently pay. Market sell orders fill at the bid." },
  {
    term: "Spread",
    category: "Basics",
    lesson: "how-markets-quote",
    def: "The gap between the bid and the ask. It is a cost you pay on every round trip, so tight spreads matter for short-term trading.",
  },
  {
    term: "Pip",
    category: "Basics",
    lesson: "how-markets-quote",
    def: "The standard unit of movement for a currency pair: usually the fourth decimal place (0.0001), or the second (0.01) for yen pairs.",
  },
  {
    term: "Lot",
    category: "Basics",
    lesson: "how-markets-quote",
    def: "A standard trade size in forex. A standard lot is 100,000 units of the base currency, a mini lot 10,000 and a micro lot 1,000.",
  },
  { term: "Long", category: "Basics", lesson: "welcome", def: "A position that profits when price goes up. You buy first and sell later." },
  {
    term: "Short",
    category: "Basics",
    lesson: "welcome",
    def: "A position that profits when price goes down. You sell first and buy back later, ideally cheaper.",
  },
  { term: "Day trading", category: "Basics", lesson: "welcome", def: "Opening and closing trades within the same session, so nothing is held overnight." },
  {
    term: "Swing trading",
    category: "Basics",
    lesson: "welcome",
    def: "Holding trades for days or weeks to catch a larger move, usually planned on the 4-hour and daily charts.",
  },
  {
    term: "Volume",
    category: "Basics",
    lesson: "reading-live-price",
    def: "How much was traded during a period. Rising volume behind a move suggests real participation.",
  },
  {
    term: "Liquidity",
    category: "Basics",
    lesson: "how-markets-quote",
    def: "How easily you can buy or sell without pushing the price. Liquid markets have tight spreads and plenty of volume.",
  },
  {
    term: "Volatility",
    category: "Basics",
    lesson: "traders-toolkit",
    def: "How much and how quickly price moves. More volatility means bigger opportunities and bigger risk.",
  },
  {
    term: "Market order",
    category: "Basics",
    lesson: "traders-toolkit",
    def: "An instruction to buy or sell right now at the best available price. Fast, but the fill price is not guaranteed.",
  },
  {
    term: "Limit order",
    category: "Basics",
    lesson: "traders-toolkit",
    def: "An instruction to buy or sell only at your price or better. Useful for letting price come to your level.",
  },
  {
    term: "Slippage",
    category: "Basics",
    lesson: "traders-toolkit",
    def: "Getting filled at a worse price than you expected, which happens most in fast markets and around news.",
  },
  {
    term: "Gap",
    category: "Basics",
    lesson: "reading-live-price",
    def: "A jump between one bar's close and the next bar's open with no trading in between, common at the stock market open.",
  },
  {
    term: "Paper trading",
    aka: "Demo trading",
    category: "Basics",
    lesson: "demo-to-live",
    def: "Practicing with simulated money so you can test a plan without risking capital.",
  },

  /* candles */
  {
    term: "Candlestick",
    category: "Candles",
    lesson: "candlesticks-101",
    def: "A bar that shows the open, high, low and close for one period. Its color tells you whether price closed up or down.",
  },
  { term: "OHLC", category: "Candles", lesson: "candlesticks-101", def: "Open, high, low, close: the four prices every candle records." },
  {
    term: "Body",
    category: "Candles",
    lesson: "candlesticks-101",
    def: "The thick part of a candle, between the open and the close. A big body means one side was firmly in control.",
  },
  {
    term: "Wick",
    aka: "Shadow",
    category: "Candles",
    lesson: "candlesticks-101",
    def: "The thin lines above and below the body that mark the high and the low. Long wicks show prices that were rejected.",
  },
  {
    term: "Doji",
    category: "Candles",
    lesson: "candle-signals",
    def: "A candle whose open and close are nearly equal. Buyers and sellers fought to a draw, which signals indecision.",
  },
  {
    term: "Hammer",
    aka: "Pin bar",
    category: "Candles",
    lesson: "candle-signals",
    def: "A small body near the top with a long lower wick. Sellers pushed down hard and buyers drove price back up, often at support.",
  },
  {
    term: "Shooting star",
    category: "Candles",
    lesson: "candle-signals",
    def: "A small body near the bottom with a long upper wick. Buyers tried higher prices and sellers rejected them, often at resistance.",
  },
  {
    term: "Engulfing candle",
    category: "Candles",
    lesson: "candle-signals",
    def: "A candle whose body completely covers the previous body in the opposite direction, showing a sudden shift in control.",
  },
  {
    term: "Momentum candle",
    aka: "Marubozu",
    category: "Candles",
    lesson: "candle-signals",
    def: "A large body with little or no wick. Strong one-sided pressure that often continues.",
  },

  /* analysis */
  {
    term: "Technical analysis",
    category: "Analysis",
    lesson: "technical-analysis",
    def: "Reading price, volume and patterns on a chart to judge where price is likely to go next.",
  },
  {
    term: "Fundamental analysis",
    category: "Analysis",
    lesson: "technical-analysis",
    def: "Valuing an asset from earnings, economic data and news rather than from the chart.",
  },
  {
    term: "Timeframe",
    category: "Analysis",
    lesson: "higher-timeframes",
    def: "How much time each candle represents, from one minute to one month. Higher timeframes carry more weight.",
  },
  {
    term: "Top-down analysis",
    category: "Analysis",
    lesson: "higher-timeframes",
    def: "Starting on a high timeframe for the big picture, then zooming in to time the entry.",
  },
  {
    term: "Support",
    category: "Analysis",
    lesson: "sr-foundation",
    def: "A price area where buying has repeatedly stopped declines. The more touches, the more traders are watching it.",
  },
  { term: "Resistance", category: "Analysis", lesson: "sr-foundation", def: "A price area where selling has repeatedly capped rallies." },
  {
    term: "Role reversal",
    aka: "Flip",
    category: "Analysis",
    lesson: "breakouts",
    def: "When broken resistance turns into support, or broken support turns into resistance.",
  },
  {
    term: "Confluence",
    category: "Analysis",
    lesson: "timeframe-confluence",
    def: "Several independent reasons pointing to the same trade, such as a level, a trend and a candle signal together.",
  },
  {
    term: "Trend",
    category: "Analysis",
    lesson: "market-structure",
    def: "A sustained direction. An uptrend makes higher highs and higher lows, and a downtrend makes lower highs and lower lows.",
  },
  { term: "Range", category: "Analysis", lesson: "market-structure", def: "Sideways price action bouncing between a clear floor and ceiling." },
  {
    term: "Market structure",
    category: "Analysis",
    lesson: "market-structure",
    def: "The sequence of swing highs and swing lows that tells you whether the market is trending or ranging.",
  },
  {
    term: "Swing high / low",
    category: "Analysis",
    lesson: "market-structure",
    def: "A local peak or trough where price turned around. Swings are the building blocks of levels and trendlines.",
  },
  {
    term: "Trendline",
    category: "Analysis",
    lesson: "trendlines",
    def: "A diagonal line connecting swing lows in an uptrend or swing highs in a downtrend. Acts as moving support or resistance.",
  },
  { term: "Channel", category: "Analysis", lesson: "trendlines", def: "Two parallel trendlines that contain price as it trends." },
  {
    term: "Moving average",
    category: "Analysis",
    lesson: "dynamic-sr",
    def: "The average closing price over a set number of bars, drawn as a smooth line that follows price.",
  },
  {
    term: "EMA",
    aka: "Exponential moving average",
    category: "Analysis",
    lesson: "dynamic-sr",
    def: "A moving average that weights recent prices more, so it reacts faster. The 50 and 200 are watched widely.",
  },
  {
    term: "Dynamic support / resistance",
    category: "Analysis",
    lesson: "dynamic-sr",
    def: "A level that moves with price, like an EMA or a trendline, instead of staying horizontal.",
  },
  {
    term: "Pivot points",
    category: "Analysis",
    lesson: "pivot-points",
    def: "Levels calculated from the previous period's high, low and close. Intraday traders use them as likely reaction zones.",
  },
  {
    term: "RSI",
    aka: "Relative Strength Index",
    category: "Analysis",
    lesson: "divergence",
    def: "A 0 to 100 momentum gauge. Above 70 means price has run up fast, below 30 means it has dropped fast.",
  },
  {
    term: "Divergence",
    category: "Analysis",
    lesson: "divergence",
    def: "Price makes a new high or low but momentum (such as RSI) doesn't confirm it, a warning that the move is tiring.",
  },
  {
    term: "Breakout",
    category: "Analysis",
    lesson: "breakouts",
    def: "Price pushing decisively through a key level, ideally with a strong candle and rising volume.",
  },
  {
    term: "Fakeout",
    aka: "False breakout",
    category: "Analysis",
    lesson: "breakouts",
    def: "A break of a level that quickly fails and reverses, trapping traders who chased it.",
  },
  {
    term: "Retest",
    category: "Analysis",
    lesson: "breakouts",
    def: "Price returning to a level it just broke, testing it from the other side before continuing.",
  },
  {
    term: "Double top / bottom",
    category: "Analysis",
    lesson: "chart-patterns",
    def: "Two failed attempts at the same high (or low). A break of the middle swing often signals a reversal.",
  },
  {
    term: "Head and shoulders",
    category: "Analysis",
    lesson: "chart-patterns",
    def: "Three peaks with the middle one highest. A break of the neckline is a classic reversal signal. The inverse version is bullish.",
  },
  {
    term: "Wedge",
    category: "Analysis",
    lesson: "chart-patterns",
    def: "Two converging trendlines sloping the same way. Wedges usually break against their slope.",
  },
  { term: "Triangle", category: "Analysis", lesson: "chart-patterns", def: "Converging trendlines that squeeze price into a point before it breaks out." },
  {
    term: "ATR",
    aka: "Average True Range",
    category: "Analysis",
    def: "The average size of recent bars, including gaps. A quick read of volatility, handy for placing stops.",
  },

  /* risk */
  {
    term: "Stop-loss",
    category: "Risk",
    lesson: "risk-per-trade",
    def: "An order that closes a losing trade at a price you choose in advance, so a loss stays small and planned.",
  },
  { term: "Take-profit", category: "Risk", lesson: "risk-reward", def: "An order that closes a winning trade at your target price." },
  {
    term: "Risk per trade",
    category: "Risk",
    lesson: "risk-per-trade",
    def: "The share of your account you lose if the stop is hit. Many traders keep it at 1% or less.",
  },
  {
    term: "R-multiple",
    aka: "R",
    category: "Risk",
    lesson: "risk-reward",
    def: "Results measured in units of the amount you risked. Risk $100 and make $250, and you made +2.5R.",
  },
  {
    term: "Risk-reward ratio",
    category: "Risk",
    lesson: "risk-reward",
    def: "Potential profit divided by potential loss. At 1:2, the target is twice as far from entry as the stop.",
  },
  {
    term: "Win rate",
    category: "Risk",
    lesson: "risk-reward",
    def: "The share of trades that end in profit. A low win rate can still make money with a big enough reward.",
  },
  {
    term: "Break-even win rate",
    category: "Risk",
    lesson: "risk-reward",
    def: "The win rate needed to stop losing money at a given risk-reward. At 1:2 it's about 33%.",
  },
  {
    term: "Expectancy",
    category: "Risk",
    lesson: "risk-reward",
    def: "What you expect to make or lose per trade, on average, across many trades. It must be positive for a strategy to work.",
  },
  {
    term: "Position sizing",
    category: "Risk",
    lesson: "position-sizing",
    def: "Choosing how much to buy or sell so that hitting your stop costs exactly your planned risk.",
  },
  {
    term: "Drawdown",
    category: "Risk",
    lesson: "risk-per-trade",
    def: "The fall from an account's peak to its lowest point afterward. Deep drawdowns need much bigger gains to recover.",
  },
  {
    term: "Leverage",
    category: "Risk",
    lesson: "leverage-margin",
    def: "Borrowed exposure that lets you control a large position with a small deposit. It magnifies losses as much as gains.",
  },
  { term: "Margin", category: "Risk", lesson: "leverage-margin", def: "The deposit your broker holds to keep a leveraged position open." },
  {
    term: "Margin call",
    category: "Risk",
    lesson: "leverage-margin",
    def: "A broker's demand for more money when losses eat into the required margin. Ignore it and positions get closed for you.",
  },

  /* mindset */
  {
    term: "FOMO",
    aka: "Fear of missing out",
    category: "Mindset",
    lesson: "psychology",
    def: "Chasing a move after it has already happened because you can't stand to miss it. Usually means a late, poor entry.",
  },
  {
    term: "Revenge trading",
    category: "Mindset",
    lesson: "psychology",
    def: "Jumping into impulsive trades to win back a loss. Often turns one loss into several.",
  },
  {
    term: "Overtrading",
    category: "Mindset",
    lesson: "psychology",
    def: "Taking too many trades, often low quality, out of boredom or emotion instead of following your setups.",
  },
  {
    term: "Trading plan",
    category: "Mindset",
    lesson: "practice-plan",
    def: "Your written rules for what you trade, when you trade, which setups you take and how much you risk.",
  },
  {
    term: "Trading journal",
    category: "Mindset",
    lesson: "journaling",
    def: "A record of every trade with your reasoning, emotions and result. Reviewing it shows patterns in your own behavior.",
  },
  {
    term: "Pre-trade checklist",
    category: "Mindset",
    lesson: "pre-trade-checklist",
    def: "A short routine you run before every entry to make sure the trade fits your plan.",
  },
];
