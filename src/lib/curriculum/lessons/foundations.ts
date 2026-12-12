import type { Lesson } from "../types";

export const foundations: Lesson[] = [
  {
    id: "welcome",
    track: "foundations",
    title: "Welcome to the Markets",
    subtitle: "What trading really is, and what it isn't",
    minutes: 6,
    xp: 60,
    prereqs: [],
    ref: "Masterclass · The Foundation",
    objectives: [
      "Explain how traders profit by going long and going short",
      "Tell day trading apart from swing trading",
      "Understand why trading is not gambling",
    ],
    sections: [
      {
        title: "Trading, in one sentence",
        blocks: [
          {
            kind: "p",
            text: "Trading is buying or selling something (a stock, a currency, a coin) because you expect its price to move, then getting out once it has. You're not buying a company to hold forever. You're taking a position on **where price goes next**.",
          },
          { kind: "figure", figure: "long-vs-short", caption: "The same skill works in both directions." },
          {
            kind: "compare",
            left: {
              title: "Going long",
              items: ["Buy first, sell later", "You profit when price rises", "Also called buying"],
            },
            right: {
              title: "Going short",
              items: ["Sell first, buy back later", "You profit when price falls", "Also called shorting"],
            },
          },
          {
            kind: "callout",
            tone: "key",
            text: "A skilled trader can profit in either direction. The job is reading which way the market is choosing, not hoping for one.",
          },
        ],
      },
      {
        title: "Where you'll trade",
        blocks: [
          {
            kind: "terms",
            items: [
              { term: "Stocks", def: "Shares of companies like AAPL or NVDA, plus ETFs like SPY that track an index." },
              { term: "Forex", def: "Currencies traded in pairs, like EUR/USD. The largest market in the world, open 24 hours on weekdays." },
              { term: "Crypto", def: "Digital assets like BTC and ETH that trade around the clock, every day." },
            ],
          },
          {
            kind: "p",
            text: "The method in this program was built on the currency market, but **price action is price action**. The same candles, levels and psychology apply to stocks, indices and crypto, and you'll practice on all of them in the Charts tab.",
          },
        ],
      },
      {
        title: "Day trading vs. swing trading",
        blocks: [
          {
            kind: "compare",
            left: {
              title: "Day trading",
              items: ["Positions open and close the same day", "Times entries on 1H, 15m and 5m charts", "More screen time, no overnight risk"],
            },
            right: {
              title: "Swing trading",
              items: ["Positions last days to weeks", "Plans trades on daily and weekly charts", "Less screen time, wider stops"],
            },
          },
          {
            kind: "p",
            text: "You'll learn to **think like a swing trader and execute like a day trader**: read the big picture on the higher time frames, then time precise entries on the intraday charts.",
          },
        ],
      },
      {
        title: "Trading is not gambling",
        blocks: [
          {
            kind: "p",
            text: "A gambler hopes. A trader **waits**, takes a calculated risk where the odds lean their way, and keeps every loss small.",
          },
          {
            kind: "list",
            items: [
              "Every trade has a planned exit if you're wrong (a stop-loss)",
              "You risk a small, fixed slice of your account, typically **1%**",
              "You only act when the chart gives you a reason. No guessing",
            ],
          },
          {
            kind: "callout",
            tone: "quote",
            text: "The goal isn't one home run. It's pulling money from the market consistently, week after week, and staying in the game long enough to get good.",
          },
          {
            kind: "check",
            question: {
              prompt: "You buy a stock at $50 because you expect it to rise. What's that called?",
              options: ["Going long", "Going short", "Hedging", "Scaling out"],
              answer: 0,
              explain: "Buying first and selling later at a higher price is going long.",
            },
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "You expect EUR/USD to fall. Which position profits if you're right?",
        options: ["Long", "Short", "Neither, you can only profit when prices rise", "Both equally"],
        answer: 1,
        explain: "A short position profits when price falls: you sell first and buy back lower.",
      },
      {
        prompt: "Which best describes a day trader?",
        options: ["Holds positions for months", "Opens and closes positions within the same session", "Only trades crypto", "Never uses stop-losses"],
        answer: 1,
        explain: "Day traders are flat by the end of the session, so they avoid overnight risk.",
      },
      {
        prompt: "What separates trading from gambling?",
        options: ["Traders always win", "A planned, small risk on every trade and acting only on evidence", "Bigger bets", "Trading more often"],
        answer: 1,
        explain: "Defined risk plus a reason to act (evidence from the chart) is what makes it a business.",
      },
    ],
  },

  {
    id: "how-markets-quote",
    track: "foundations",
    title: "Markets, Pairs & Pips",
    subtitle: "How prices are quoted and how moves are measured",
    minutes: 8,
    xp: 70,
    prereqs: ["welcome"],
    ref: "Masterclass · The Basics",
    objectives: ["Read a currency pair: base vs. quote", "Count pips on regular and yen pairs", "Know when each market is open"],
    sections: [
      {
        title: "Stocks & tickers",
        blocks: [
          {
            kind: "p",
            text: "Stocks trade under short symbols called **tickers**: AAPL for Apple, NVDA for Nvidia, SPY for an ETF that tracks the S&P 500. A stock moving from $100.00 to $101.50 gained $1.50 per share, or 1.5%.",
          },
          {
            kind: "p",
            text: "US stocks trade **9:30am to 4:00pm Eastern**, with thinner pre-market and after-hours sessions around it.",
          },
        ],
      },
      {
        title: "Currency pairs",
        blocks: [
          {
            kind: "p",
            text: "In forex you always trade one currency *against* another. In EUR/USD = 1.0850, the first currency is the **base** and the second is the **quote**.",
          },
          { kind: "formula", lines: ["EUR/USD = 1.0850", "1 EUR = 1.0850 USD"], note: "Put an imaginary 1 in front of the base currency." },
          {
            kind: "p",
            text: "Going long EUR/USD means buying euros while selling dollars, so you profit if the euro strengthens. Your platform handles both legs. You just click buy or sell, exactly like a stock.",
          },
          {
            kind: "terms",
            items: [
              { term: "USD", def: "US dollar (the greenback)" },
              { term: "EUR", def: "Euro" },
              { term: "JPY", def: "Japanese yen" },
              { term: "GBP", def: "British pound (GBP/USD is nicknamed cable)" },
              { term: "CHF", def: "Swiss franc (the swissy)" },
              { term: "CAD", def: "Canadian dollar (the loonie)" },
              { term: "AUD", def: "Australian dollar (the aussie)" },
              { term: "NZD", def: "New Zealand dollar (the kiwi)" },
            ],
          },
        ],
      },
      {
        title: "Pips: the ruler of forex",
        blocks: [
          {
            kind: "p",
            text: "Currencies move in tiny increments, so traders count **pips**. For most pairs a pip is the **4th decimal** (0.0001). For yen pairs it's the **2nd decimal** (0.01).",
          },
          {
            kind: "stats",
            items: [
              { label: "USD/CAD", value: "+10 pips", hint: "1.2886 → 1.2896" },
              { label: "USD/JPY", value: "+3 pips", hint: "105.73 → 105.76" },
              { label: "EUR/USD", value: "−25 pips", hint: "1.0850 → 1.0825" },
            ],
          },
          { kind: "widget", widget: "pip-calculator" },
          {
            kind: "callout",
            tone: "tip",
            text: "Many platforms show an extra 5th digit (3rd on yen pairs). That's a fractional pip, sometimes called a pipette.",
          },
        ],
      },
      {
        title: "When markets are open",
        blocks: [
          { kind: "figure", figure: "market-sessions", caption: "Approximate session times in US Eastern time." },
          {
            kind: "list",
            items: [
              "**Forex** runs 24 hours from Sunday 5pm to Friday 5pm ET, passing through the Sydney, Tokyo, London and New York sessions",
              "**US stocks** trade 9:30am to 4:00pm ET on weekdays",
              "**Crypto** never closes",
            ],
          },
          {
            kind: "callout",
            tone: "key",
            text: "The London and New York overlap (roughly 8am to noon ET) is usually the busiest window for currencies, with the most volume and the cleanest moves.",
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "In GBP/USD = 1.2700, which is the quote currency?",
        options: ["GBP", "USD", "Both", "Neither"],
        answer: 1,
        explain: "The second currency is the quote: 1 GBP is worth 1.2700 USD.",
      },
      {
        prompt: "EUR/USD moves from 1.0850 to 1.0880. How many pips is that?",
        options: ["3", "30", "300", "0.3"],
        answer: 1,
        explain: "0.0030 ÷ 0.0001 = 30 pips.",
      },
      {
        prompt: "USD/JPY moves from 150.20 to 150.65. How many pips?",
        options: ["45", "4.5", "450", "0.45"],
        answer: 0,
        explain: "Yen pairs count the 2nd decimal: 0.45 ÷ 0.01 = 45 pips.",
      },
      {
        prompt: "Which market trades around the clock, seven days a week?",
        options: ["US stocks", "Forex", "Crypto", "Futures"],
        answer: 2,
        explain: "Crypto never closes. Forex closes on weekends and stocks keep exchange hours.",
      },
    ],
  },

  {
    id: "candlesticks-101",
    track: "foundations",
    title: "Reading Candlesticks",
    subtitle: "Every candle tells a four-part story",
    minutes: 7,
    xp: 70,
    prereqs: ["welcome"],
    ref: "Masterclass · The Basics",
    objectives: ["Name the open, high, low and close of any candle", "Tell bullish from bearish at a glance", "Read what wicks say about buyers and sellers"],
    sections: [
      {
        title: "Anatomy of a candle",
        blocks: [
          { kind: "figure", figure: "candle-anatomy" },
          {
            kind: "p",
            text: "Each candle summarizes one period of time (a minute, an hour, a day, a week) using four prices: the **open**, the **high**, the **low** and the **close**.",
          },
          {
            kind: "p",
            text: "The thick part is the **body**: the distance from open to close. The thin lines are **wicks** (also called shadows): where price traveled but couldn't hold.",
          },
        ],
      },
      {
        title: "Build your own candle",
        blocks: [
          {
            kind: "p",
            text: "Close **above** the open and the candle is bullish (green, or white on a monochrome chart). Close **below** the open and it's bearish (red, or hollow).",
          },
          { kind: "widget", widget: "candle-builder" },
          {
            kind: "callout",
            tone: "tip",
            text: "Notice a wick can be long even when the body is tiny. That's a story of rejection: one side pushed hard, then lost.",
          },
        ],
      },
      {
        title: "What candles reveal",
        blocks: [
          {
            kind: "list",
            items: [
              "**Big body, small wicks:** one side controlled the whole period",
              "**Long upper wick:** buyers pushed up, sellers slammed it back down",
              "**Long lower wick:** sellers pushed down, buyers stepped in",
              "**Tiny body, wicks on both sides:** indecision",
            ],
          },
          {
            kind: "callout",
            tone: "key",
            text: "Wicks are the market's fingerprints. You'll use them constantly to judge whether a level is really holding.",
          },
          {
            kind: "check",
            question: {
              prompt: "A candle opens at 100, rises to 110, drops to 95 and closes at 98. What is it?",
              options: ["Bullish with a long lower wick", "Bearish with a long upper wick", "A bullish engulfing candle", "A perfect doji"],
              answer: 1,
              explain: "It closed below the open (bearish). The high is 10 above the body, the low only 3 below, so the upper wick dominates.",
            },
          },
        ],
      },
      {
        title: "Time frames",
        blocks: [
          {
            kind: "p",
            text: "The same market can be shown as monthly, weekly, daily, 4-hour, 1-hour, 15-minute or 5-minute candles. Four 1-hour candles combine into one 4-hour candle.",
          },
          { kind: "figure", figure: "candles-merge", caption: "Four 1H candles merge into a single 4H candle." },
          {
            kind: "p",
            text: "Higher time frames show the big picture. Lower time frames show detail, and a lot more noise. You'll lean on both.",
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "Which four prices does every candle record?",
        options: ["Open, high, low, close", "Bid, ask, spread, volume", "Entry, stop, target, size", "Support, resistance, pivot, trend"],
        answer: 0,
        explain: "OHLC: open, high, low and close for the period.",
      },
      {
        prompt: "A long upper wick at the top of a move usually means...",
        options: ["Buyers stayed in control", "Sellers rejected higher prices", "The market was closed", "There was no volume"],
        answer: 1,
        explain: "Price went up but couldn't hold there. Sellers pushed it back down before the close.",
      },
      {
        prompt: "How many 1-hour candles make one 4-hour candle?",
        options: ["2", "4", "6", "24"],
        answer: 1,
        explain: "Four hours, four one-hour candles.",
      },
    ],
  },

  {
    id: "traders-toolkit",
    track: "foundations",
    title: "Your Trading Toolkit",
    subtitle: "Charts, watchlists and the time frame ladder",
    minutes: 5,
    xp: 50,
    prereqs: ["candlesticks-101"],
    ref: "Masterclass · A Trader's Tools · Episode 2",
    objectives: ["Set up a focused watchlist", "Know what each time frame is for", "Start from clean, indicator-free charts"],
    sections: [
      {
        title: "All you really need",
        blocks: [
          {
            kind: "p",
            text: "Doctors have instruments; traders have charts. You don't need an expensive setup, just a decent computer, a stable connection and a good charting platform. **TradingView** is the popular free choice, and this app's **Charts** tab covers the essentials for practice.",
          },
        ],
      },
      {
        title: "Build a focused watchlist",
        blocks: [
          {
            kind: "p",
            text: "Pick a short list of markets and get to know them deeply. The masterclass worked the 28 major currency pairs. A stock day trader might follow 10 to 20 liquid names plus SPY and QQQ.",
          },
          {
            kind: "terms",
            items: [
              { term: "Indices", def: "SPY, QQQ: the market's overall mood" },
              { term: "Mega caps", def: "AAPL, MSFT, NVDA, AMZN, TSLA" },
              { term: "FX majors", def: "EUR/USD, GBP/USD, USD/JPY, AUD/USD" },
              { term: "Crypto", def: "BTC-USD, ETH-USD" },
            ],
          },
          {
            kind: "callout",
            tone: "tip",
            text: "Liquidity matters. Popular markets have tighter spreads and cleaner price action.",
          },
        ],
      },
      {
        title: "The time frame ladder",
        blocks: [
          {
            kind: "steps",
            items: [
              { title: "Monthly & weekly: the map", text: "Key levels and the dominant trend." },
              { title: "Daily: the plan", text: "Your bias and the setups forming." },
              { title: "4H & 1H: the approach", text: "Pullbacks, patterns and intraday levels." },
              { title: "15m & 5m: the trigger", text: "The precise moment to enter." },
            ],
          },
        ],
      },
      {
        title: "Start with naked charts",
        blocks: [
          {
            kind: "p",
            text: "Resist loading ten indicators. Start with clean candles, then add only what earns its place. Later you'll use a couple of moving averages, pivot points and RSI as **confirmation**, never as the reason for a trade.",
          },
          {
            kind: "practice",
            label: "Open Charts",
            href: "/charts",
            text: "Flip between time frames on a live market and notice how the picture changes.",
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "Which time frames are best for finding the most important levels?",
        options: ["5m and 15m", "Monthly and weekly", "1-minute only", "It doesn't matter"],
        answer: 1,
        explain: "The higher time frames filter out noise, so the levels that matter stand out.",
      },
      {
        prompt: "Why start with a clean, indicator-free chart?",
        options: ["Indicators are banned", "To learn to read what price itself is doing first", "Charts load faster", "Indicators only work on crypto"],
        answer: 1,
        explain: "Indicators are derived from price. Learn the source first.",
      },
      {
        prompt: "What's the main job of the 5-minute chart in this approach?",
        options: ["Finding the dominant trend", "Timing a precise entry", "Sizing your position", "Spotting monthly levels"],
        answer: 1,
        explain: "Lower time frames are for the trigger. The bias comes from above.",
      },
    ],
  },

  {
    id: "technical-analysis",
    track: "foundations",
    title: "The Technical Analysis Mindset",
    subtitle: "Let the market show its hand",
    minutes: 6,
    xp: 60,
    prereqs: ["traders-toolkit"],
    ref: "Masterclass · Episode 2 · Episode 6",
    objectives: ["Define technical analysis in plain words", "Understand why there's no holy grail", "Learn the three-part trade-entry formula"],
    sections: [
      {
        title: "What technical analysis is",
        blocks: [
          {
            kind: "p",
            text: "Technical analysis means reading the market's own feedback (price) to understand what buyers and sellers are doing and what they're likely to do next. It doesn't predict the future. It shows you **where the odds lean and when to act**.",
          },
          {
            kind: "callout",
            tone: "quote",
            text: "The market always shows its hand. Your job is to be patient enough to see it.",
          },
        ],
      },
      {
        title: "There is no holy grail",
        blocks: [
          {
            kind: "p",
            text: "Anyone selling a robot or a secret indicator that always works is selling a fantasy. Markets change character (trending, ranging, quiet, wild) and any fixed formula that shines in one condition fails in another.",
          },
          {
            kind: "p",
            text: "Think of a boxer. A style that wins a few fights eventually meets an opponent it can't beat. Fighters who last study each opponent and adapt. Traders do the same with the market.",
          },
        ],
      },
      {
        title: "Indicators are followers",
        blocks: [
          {
            kind: "p",
            text: "Indicators are calculated *from* price, so they always lag it, and ten of them will often tell you ten different things at once.",
          },
          {
            kind: "compare",
            left: { title: "Your analysis", items: ["Price action", "Key levels", "Market structure"] },
            right: { title: "Optional confirmation", items: ["Moving averages", "Pivot points", "RSI"] },
          },
        ],
      },
      {
        title: "The trade-entry formula",
        blocks: [
          {
            kind: "steps",
            items: [
              { title: "Key level", text: "Find a true support or resistance area." },
              { title: "Confirmation", text: "Wait for price action showing what the market wants to do next." },
              { title: "Strategy", text: "Execute a defined plan: entry, stop and target." },
            ],
          },
          {
            kind: "callout",
            tone: "key",
            text: "Key level + confirmation + strategy = trade. Miss any one and it's a guess.",
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "Technical analysis is best described as...",
        options: [
          "Predicting the future with certainty",
          "Reading price to see where the odds lean and when to act",
          "Following news headlines",
          "Copying other traders",
        ],
        answer: 1,
        explain: "It's probabilistic. You read evidence and act when it lines up.",
      },
      {
        prompt: "Why are indicators described as lagging?",
        options: ["They load slowly", "They're calculated from past prices, so they trail price", "They only update daily", "They're always wrong"],
        answer: 1,
        explain: "Every indicator is a formula applied to price that has already happened.",
      },
      {
        prompt: "Which is the complete trade-entry recipe?",
        options: ["Indicator signal + hope", "Key level + confirmation + strategy", "Big candle + market order", "News + leverage"],
        answer: 1,
        explain: "Where (level), whether (confirmation) and how (strategy).",
      },
    ],
  },
];
