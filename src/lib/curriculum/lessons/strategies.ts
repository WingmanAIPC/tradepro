import type { Lesson } from "../types";

export const strategies: Lesson[] = [
  {
    id: "trend-combo",
    track: "strategies",
    title: "The Dynamic Trend Combo",
    subtitle: "Trade with the trend: breakout, pullback, entry",
    minutes: 12,
    xp: 150,
    prereqs: ["timeframe-confluence", "dynamic-sr", "breakouts", "risk-reward"],
    ref: "Masterclass · Episode 14",
    objectives: ["Combine trend, levels and timing into one plan", "Stack confluence for a with-trend entry", "Define entry, stop and target before you click"],
    sections: [
      {
        title: "The idea",
        blocks: [
          {
            kind: "p",
            text: "The **Dynamic Trend Combo** is a trend-following strategy. The higher time frames show a clear trend. Price breaks a key level, pulls back into a zone where several reasons overlap, and you enter when the lower time frame shows the trend resuming.",
          },
          {
            kind: "steps",
            items: [
              { title: "Trend", text: "Weekly and daily agree on direction: higher highs and higher lows (or the reverse)." },
              { title: "Breakout", text: "Price breaks a key level in the direction of the trend." },
              { title: "Pullback into confluence", text: "Price returns to the broken level, ideally alongside the 50 EMA or a Fibonacci level." },
              { title: "Trigger", text: "Lower time frame price action confirms: a rejection wick, an engulfing, or a break of the pullback's trend line." },
              { title: "Plan", text: "Stop beyond the zone, target the next key level, size for 1% risk." },
            ],
          },
        ],
      },
      {
        title: "Walk through a trade",
        blocks: [
          {
            kind: "walkthrough",
            figure: "trend-combo",
            steps: [
              { title: "The trend", text: "Clear higher highs and higher lows, with price above a rising 50 EMA." },
              { title: "The breakout", text: "A momentum candle closes above the prior resistance." },
              { title: "The pullback", text: "Price drifts back to the broken level, which is now support, right where the 50 EMA arrives." },
              { title: "The trigger", text: "The small trend line of the pullback breaks with a strong bullish candle." },
              { title: "The plan", text: "Enter on the break. Stop below the zone, target the next resistance for roughly 1:3." },
            ],
          },
        ],
      },
      {
        title: "Layering confluence",
        blocks: [
          { kind: "figure", figure: "fib-retracement", caption: "Pullbacks often stall near the 50%–61.8% retracement of the prior swing." },
          {
            kind: "p",
            text: "Real examples of this strategy rarely rely on one reason. A typical high-quality long might stack all of these:",
          },
          {
            kind: "list",
            items: [
              "With the higher time frame uptrend",
              "Weekly support zone (old resistance)",
              "Wicks sticking out below the zone",
              "The 0.618 Fibonacci retracement",
              "The 50 EMA",
              "A trend line break on the entry time frame",
            ],
          },
          {
            kind: "callout",
            tone: "tip",
            title: "Fibonacci, briefly",
            text: "Draw the Fibonacci tool from the start to the end of the last impulse move. The 0.5 and 0.618 levels mark common pullback depths. Like the EMA, it's confluence, not a signal on its own.",
          },
        ],
      },
      {
        title: "Your turn",
        blocks: [
          {
            kind: "scenario",
            prompt:
              "Daily uptrend. Price broke above resistance at 1.2500, pulled back to 1.2500, and the 50 EMA is right there. On the 1H, candles are still falling with no rejection yet. What do you do?",
            choices: [
              {
                label: "Buy now, the zone is perfect",
                verdict: "ok",
                feedback: "The zone is great, but you'd be entering without confirmation. If the level fails, you're catching a falling knife.",
              },
              {
                label: "Wait for a 1H rejection or a trend line break, then enter",
                verdict: "good",
                feedback: "Key level + confirmation + strategy. Let price show the buyers are back.",
              },
              {
                label: "Short it, price is falling",
                verdict: "bad",
                feedback: "Shorting into higher time frame support against the trend is the lowest-probability option here.",
              },
            ],
          },
          {
            kind: "practice",
            label: "Practice in Replay",
            href: "/practice/replay",
            text: "Step through historical candles bar by bar and take trend combo entries with real risk sizing.",
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "The Dynamic Trend Combo is a...",
        options: ["Counter-trend strategy", "Trend-following strategy", "News strategy", "Scalping indicator"],
        answer: 1,
        explain: "It trades breakouts and pullbacks in the direction of the higher time frame trend.",
      },
      {
        prompt: "What usually triggers the entry?",
        options: ["Price touching the zone", "Lower time frame price action confirming the trend is resuming", "RSI crossing 50", "A random green candle"],
        answer: 1,
        explain: "The zone is where to look. The trigger is evidence buyers (or sellers) are back.",
      },
      {
        prompt: "Which is NOT typical confluence for a trend combo long?",
        options: ["Weekly support", "0.618 Fibonacci", "50 EMA", "A counter-trend daily downtrend"],
        answer: 3,
        explain: "This strategy trades with the trend. A daily downtrend would conflict with a long.",
      },
      {
        prompt: "Where does the stop go on a trend combo long?",
        options: ["Above the entry", "Below the confluence zone", "At a random $ amount", "No stop needed"],
        answer: 1,
        explain: "If price falls back through the zone, the idea is invalid.",
        figure: "trend-combo",
      },
    ],
  },

  {
    id: "reversal-combo",
    track: "strategies",
    title: "The Dynamic Reversal Combo",
    subtitle: "Catching a turn, with extra proof",
    minutes: 12,
    xp: 160,
    prereqs: ["trend-combo", "trendlines"],
    ref: "Masterclass · Episode 15",
    objectives: [
      "Explain why reversals need more confirmation",
      "Use patterns and trend line breaks as triggers",
      "Target conservatively against the old trend",
    ],
    sections: [
      {
        title: "Contrarian, carefully",
        blocks: [
          {
            kind: "p",
            text: "The **Dynamic Reversal Combo** bets that a trend is ending. That's harder than it sounds: strong trends routinely smash straight through support and resistance. So a reversal trade needs **a lot more evidence** than a trend trade.",
          },
          {
            kind: "list",
            items: [
              "A **major** higher time frame level (monthly or weekly)",
              "**Repeated failure** there: long wicks over several candles",
              "A **pattern**: double top, head & shoulders, wedge",
              "A **break** of the main trend line or the 50 EMA, ideally with a momentum candle",
              "**Lower time frame** confirmation for the entry",
            ],
          },
        ],
      },
      {
        title: "Walk through a reversal",
        blocks: [
          {
            kind: "walkthrough",
            figure: "reversal-combo",
            steps: [
              {
                title: "Major resistance",
                text: "Price reaches a monthly resistance zone and fails to close above it for several candles, leaving long upper wicks.",
              },
              { title: "A pattern forms", text: "On the weekly, a double top takes shape right at the level." },
              { title: "The break", text: "The daily uptrend line breaks with a strong momentum candle, and price slips below the 50 EMA." },
              {
                title: "Entry & target",
                text: "Enter when price retests the broken neckline from below. Target the nearest minor support, not the moon: risking 1% to make about 4%.",
              },
            ],
          },
        ],
      },
      {
        title: "Pattern triggers",
        blocks: [
          {
            kind: "figures",
            items: [
              { figure: "rising-wedge", caption: "Rising wedge + bearish engulfing" },
              { figure: "falling-wedge", caption: "Falling wedge + break above the 50 EMA" },
              { figure: "inverse-hs", caption: "Inverse head & shoulders at major support" },
            ],
          },
          {
            kind: "p",
            text: "With a falling wedge, one approach uses **two entries**: the first on the pullback after the wedge breaks, the second when price breaks the next resistance and retests it as support.",
          },
        ],
      },
      {
        title: "Trend combo vs. reversal combo",
        blocks: [
          {
            kind: "compare",
            left: {
              title: "Trend combo",
              items: ["With the trend", "Fewer confirmations needed", "Targets can run", "Higher win rate"],
            },
            right: {
              title: "Reversal combo",
              items: ["Against the old trend", "Needs heavy confirmation", "Conservative first target", "Bigger R:R when it works"],
            },
          },
          {
            kind: "check",
            question: {
              prompt: "Why does a reversal trade need more confirmation than a trend trade?",
              options: ["Reversals are illegal", "Strong trends often break straight through levels", "Brokers charge more", "It doesn't"],
              answer: 1,
              explain: "You're fighting the market's current momentum, so the evidence bar is higher.",
            },
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "Which level is best suited for a reversal combo?",
        options: ["A 5-minute swing high", "A major monthly or weekly level", "A round number you like", "Any EMA"],
        answer: 1,
        explain: "Reversals need the biggest, most respected levels.",
      },
      {
        prompt: "Which is the strongest reversal evidence?",
        options: [
          "One red candle at resistance",
          "Weeks of long wicks at monthly resistance, a double top and a trend line break",
          "RSI above 70",
          "A friend saying it's overpriced",
        ],
        answer: 1,
        explain: "Multiple independent confirmations across time frames.",
        figure: "reversal-combo",
      },
      {
        prompt: "A sensible first target for a reversal trade is...",
        options: ["The all-time low", "The nearest minor support or resistance", "No target, let it run forever", "Your entry price"],
        answer: 1,
        explain: "Be conservative. The old trend can resume at any time.",
      },
      {
        prompt: "A rising wedge at resistance followed by a bearish engulfing suggests...",
        options: ["A bullish continuation", "A potential reversal lower", "Nothing", "A doji"],
        answer: 1,
        explain: "A tiring pattern at a key level plus a strong bearish candle is classic reversal evidence.",
      },
    ],
  },

  {
    id: "conflicting-timeframes",
    track: "strategies",
    title: "When Time Frames Disagree",
    subtitle: "Wait for price to pick a side",
    minutes: 8,
    xp: 120,
    prereqs: ["timeframe-confluence"],
    ref: "Masterclass · Conflicting Time Frames 1–3",
    objectives: ["Recognize time frame conflict", "Know what evidence settles it", "Treat waiting as a valid position"],
    sections: [
      {
        title: "The conflict",
        blocks: [
          { kind: "figure", figure: "tf-conflict", caption: "Weekly says down. Daily says up. Who's right?" },
          {
            kind: "p",
            text: "Sometimes the weekly chart is bearish while the daily is bullish. Neither is “right” yet. Trading in the middle of that disagreement is a coin flip. The skill is recognizing it and knowing what would settle it.",
          },
        ],
      },
      {
        title: "Three classic cases",
        blocks: [
          {
            kind: "steps",
            items: [
              {
                title: "The big picture agrees, the daily chops",
                text: "Monthly and weekly point the same way, but the daily is sideways. Wait for a daily breakout that shows real buyers (or sellers): volume and momentum.",
              },
              {
                title: "A strong signal into a wall",
                text: "A huge weekly bullish engulfing runs straight into weekly resistance. Buying here means trading against that resistance, so demand extra proof: repeated rejections, a pattern and its break, intraday confluence.",
              },
              {
                title: "Weekly bearish, daily bullish",
                text: "Stand aside. Price will eventually show which time frame is in charge, by breaking the daily structure or by failing at the weekly level.",
              },
            ],
          },
        ],
      },
      {
        title: "Sitting out is a position",
        blocks: [
          {
            kind: "callout",
            tone: "key",
            text: "When time frames conflict, the default is no trade. You're not missing out: you're waiting for the market to resolve the argument for you.",
          },
          {
            kind: "scenario",
            prompt: "EUR/CAD: the weekly just printed a bearish engulfing, but the daily is making higher highs. What's your plan?",
            choices: [
              {
                label: "Buy, the daily trend is up",
                verdict: "bad",
                feedback: "You'd be buying straight into a fresh bearish signal on the higher time frame.",
              },
              {
                label: "Sell, the weekly is bearish",
                verdict: "ok",
                feedback:
                  "The weekly carries more weight, but selling while the daily still makes higher highs is premature. Wait for daily structure to break.",
              },
              {
                label: "Wait for price to show which time frame is correct",
                verdict: "good",
                feedback: "A daily break of structure would align both time frames. Until then, patience.",
              },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "The weekly is bearish and the daily is bullish. The default action is...",
        options: ["Buy", "Sell", "Wait for price to resolve the conflict", "Trade both directions"],
        answer: 2,
        explain: "Conflict means low probability. Let price pick a side first.",
        figure: "tf-conflict",
      },
      {
        prompt: "Monthly and weekly agree, but the daily is choppy. What are you waiting for?",
        options: ["A daily breakout with momentum in the higher time frame direction", "RSI below 30", "A news event", "Nothing, enter now"],
        answer: 0,
        explain: "The breakout aligns the daily with the bigger picture.",
      },
      {
        prompt: "Trading against a higher time frame level requires...",
        options: ["Less confirmation", "Extra confirmation", "Bigger size", "No stop-loss"],
        answer: 1,
        explain: "Counter-level trades need more proof: rejections, pattern breaks, intraday confluence.",
      },
    ],
  },
];
