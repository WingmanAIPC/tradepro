import type { Lesson } from "../types";

export const structure: Lesson[] = [
  {
    id: "market-structure",
    track: "structure",
    title: "Trends, Ranges & Swings",
    subtitle: "The rhythm of higher highs and lower lows",
    minutes: 7,
    xp: 80,
    prereqs: ["candlesticks-101"],
    ref: "Masterclass · Episode 2 · Episode 14",
    objectives: ["Find swing highs and swing lows", "Label uptrends, downtrends and ranges", "Spot the first sign that a trend is turning"],
    sections: [
      {
        title: "Markets move in waves",
        blocks: [
          {
            kind: "p",
            text: "Price never moves in a straight line. It pushes, pauses, pulls back, then pushes again. The turning points of those waves are called **swing highs** and **swing lows**, and they're the skeleton of every chart.",
          },
          {
            kind: "terms",
            items: [
              { term: "Swing high", def: "A peak with lower highs on both sides of it." },
              { term: "Swing low", def: "A trough with higher lows on both sides of it." },
              { term: "Market structure", def: "The sequence of swings, and whether they're climbing, falling or going sideways." },
            ],
          },
        ],
      },
      {
        title: "The three market states",
        blocks: [
          {
            kind: "figures",
            items: [
              { figure: "uptrend", caption: "Uptrend: higher highs and higher lows" },
              { figure: "downtrend", caption: "Downtrend: lower highs and lower lows" },
              { figure: "range", caption: "Range: a ceiling and a floor" },
            ],
          },
          {
            kind: "p",
            text: "In an **uptrend**, each push makes a new high and each pullback holds above the last low. A **downtrend** is the mirror image. In a **range**, price bounces between a ceiling and a floor while buyers and sellers are roughly balanced.",
          },
          {
            kind: "callout",
            tone: "key",
            text: "Trading with the trend is the easier path, because you're swimming with the current. Going against it needs much stronger evidence, which you'll learn in the Reversal Combo.",
          },
        ],
      },
      {
        title: "When a trend turns",
        blocks: [
          {
            kind: "walkthrough",
            figure: "trend-change",
            steps: [
              { title: "Uptrend intact", text: "Higher highs and higher lows. Buyers are in control and every dip gets bought." },
              {
                title: "A lower high",
                text: "Price rallies but can't make a new high. Buyers are running out of steam. That's the first warning, not a signal yet.",
              },
              { title: "Structure breaks", text: "Price closes below the last higher low. The uptrend's rhythm is officially broken." },
              { title: "New downtrend", text: "Lower highs and lower lows begin. Sellers have taken over." },
            ],
          },
          {
            kind: "check",
            question: {
              prompt: "In an uptrend, what's usually the first warning that it may be ending?",
              options: ["A big green candle", "Price fails to make a new high (a lower high)", "Volume increases", "Price touches the 50 EMA"],
              answer: 1,
              explain: "A failed push to a new high shows buyers weakening. A break of the last higher low then confirms it.",
            },
          },
        ],
      },
      {
        title: "No structure, no interest",
        blocks: [
          { kind: "figure", figure: "chop", caption: "Overlapping candles and wicks in both directions: chop." },
          {
            kind: "p",
            text: "Sometimes a market has no structure at all: overlapping candles, wicks on both sides, no clean swings. Markets go through stages, and this is one of them.",
          },
          {
            kind: "callout",
            tone: "tip",
            text: "If you can't describe the structure in one sentence, move on to a cleaner chart. There's always another market.",
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "Which sequence defines a downtrend?",
        options: ["Higher highs, higher lows", "Lower highs, lower lows", "Equal highs, equal lows", "Higher highs, lower lows"],
        answer: 1,
        explain: "Each rally fails lower and each drop goes further: lower highs and lower lows.",
        figure: "downtrend",
      },
      {
        prompt: "What confirms that an uptrend's structure has broken?",
        options: ["One red candle", "A close below the most recent higher low", "RSI above 70", "A news headline"],
        answer: 1,
        explain: "Losing the last higher low breaks the higher-high, higher-low rhythm.",
      },
      {
        prompt: "You open a chart and see overlapping candles with long wicks both ways. What's the smart move?",
        options: ["Buy the next green candle", "Sell the next red candle", "Skip it and find a market with clear structure", "Double your position size"],
        answer: 2,
        explain: "Choppy, structureless markets offer no edge. Patience is a position.",
      },
    ],
  },

  {
    id: "trendlines",
    track: "structure",
    title: "Trend Lines & Breaks",
    subtitle: "Draw the trend, then watch for it to snap",
    minutes: 6,
    xp: 80,
    prereqs: ["market-structure"],
    ref: "Masterclass · Episode 14 · Episode 15",
    objectives: ["Draw a valid trend line", "Read a trend line break as an early warning", "Tell a weak break from a strong one"],
    sections: [
      {
        title: "Drawing a trend line",
        blocks: [
          { kind: "figure", figure: "trendline", caption: "Connect the swing lows in an uptrend, the swing highs in a downtrend." },
          {
            kind: "list",
            items: [
              "In an **uptrend**, connect two or more **higher lows**",
              "In a **downtrend**, connect two or more **lower highs**",
              "The more touches a line has, the more traders are watching it",
              "If you have to slice through candle bodies to make it fit, it isn't a good line",
            ],
          },
        ],
      },
      {
        title: "Why the break matters",
        blocks: [
          {
            kind: "p",
            text: "A trend line traces the **rhythm** of a trend. When price closes through it, that rhythm has changed. It doesn't guarantee a reversal (often the trend is just slowing or going sideways), but it tells you something is different.",
          },
          {
            kind: "compare",
            left: {
              title: "In a trend trade",
              items: ["Draw a line along the small pullback", "Its break signals the main trend resuming", "Used as an entry trigger"],
            },
            right: {
              title: "In a reversal trade",
              items: ["Draw a line along the main trend", "Its break signals the trend may be over", "Needs extra confirmation"],
            },
          },
        ],
      },
      {
        title: "Weak breaks vs. strong breaks",
        blocks: [
          {
            kind: "compare",
            left: {
              title: "Weak",
              items: ["Only a wick pokes through", "Small, hesitant candle", "In the middle of nowhere", "Immediately reclaimed"],
            },
            right: {
              title: "Strong",
              items: ["Candle closes beyond the line", "Momentum candle with a big body", "Happens at a key level", "Followed by a retest that holds"],
            },
          },
          {
            kind: "scenario",
            prompt: "A stock in a steady uptrend dips through its trend line with one small red candle. There's no key level nearby. What do you do?",
            choices: [
              {
                label: "Short it right away",
                verdict: "bad",
                feedback: "One small candle through a line, away from any level, is very little evidence against an established trend.",
              },
              {
                label: "Note it and wait for more evidence",
                verdict: "good",
                feedback: "Exactly. Look for a lower high, a break of structure, a key level or a 50 EMA break before treating it as a turn.",
              },
              {
                label: "Buy more, since it's still an uptrend",
                verdict: "ok",
                feedback:
                  "The trend may well continue, but buying into a broken line without a fresh reason isn't a plan. Wait for the chart to show its hand.",
              },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "In an uptrend, a trend line connects...",
        options: ["The swing highs", "The higher lows", "Every candle's close", "The open of each day"],
        answer: 1,
        explain: "Uptrend lines run along the rising swing lows.",
        figure: "trendline",
      },
      {
        prompt: "Which break is the strongest signal?",
        options: [
          "A wick that pokes through and snaps back",
          "A momentum candle closing through the line at a key level",
          "A tiny doji touching the line",
          "Any break during lunch hour",
        ],
        answer: 1,
        explain: "A decisive close, with momentum, at a meaningful level, carries the most information.",
      },
      {
        prompt: "A trend line break on its own means...",
        options: ["The trend has definitely reversed", "The rhythm changed, so look for more evidence", "You must enter immediately", "Nothing at all"],
        answer: 1,
        explain: "It's a warning and a potential trigger, strongest when combined with other confluence.",
      },
    ],
  },

  {
    id: "dynamic-sr",
    track: "structure",
    title: "Dynamic Support & the 50 EMA",
    subtitle: "A moving level that travels with the trend",
    minutes: 7,
    xp: 90,
    prereqs: ["sr-foundation", "market-structure"],
    ref: "Masterclass · Episode 7",
    objectives: [
      "Explain what an exponential moving average measures",
      "Use the 50 EMA as dynamic support and resistance",
      "Know when the EMA stops being useful",
    ],
    sections: [
      {
        title: "Levels that move",
        blocks: [
          {
            kind: "p",
            text: "Horizontal levels stay put. In a trending market, price often respects a **moving** level instead: a moving average. An **EMA** (exponential moving average) averages recent closing prices while giving extra weight to the newest candles, so it reacts faster than a simple average.",
          },
          { kind: "widget", widget: "ema-explorer" },
          {
            kind: "callout",
            tone: "tip",
            text: "Shorter EMAs hug price tightly. Longer ones are smoother and slower. The 50 is a popular middle ground for spotting the trend's pullback zone.",
          },
        ],
      },
      {
        title: "The 50 EMA as a guide",
        blocks: [
          { kind: "figure", figure: "ema-dynamic", caption: "Pullbacks in a healthy trend often find buyers near a rising 50 EMA." },
          {
            kind: "list",
            items: [
              "Price **above a rising** 50 EMA: bullish bias",
              "Price **below a falling** 50 EMA: bearish bias",
              "Pullbacks to the EMA in a trend often attract buyers or sellers",
              "A decisive close through it can signal a change in character",
            ],
          },
        ],
      },
      {
        title: "Confluence, not a signal",
        blocks: [
          {
            kind: "callout",
            tone: "warn",
            text: "The EMA is a supporting actor. It shines when it lines up with a horizontal level, a trend line or a Fibonacci level. In a choppy range, price slices back and forth through it constantly.",
          },
          {
            kind: "check",
            question: {
              prompt: "Price pulls back to a rising 50 EMA that sits right on an old resistance-turned-support level. Why is that interesting?",
              options: [
                "Two independent reasons for buyers to show up at the same place",
                "The EMA guarantees a bounce",
                "It means the trend is over",
                "It isn't, since EMAs don't work",
              ],
              answer: 0,
              explain: "Confluence: a dynamic level and a horizontal level agreeing. You still wait for price action to confirm.",
            },
          },
          {
            kind: "practice",
            label: "Try it on a live chart",
            href: "/charts",
            text: "Turn on the 50 EMA in Charts and see how trending markets respect it while ranges ignore it.",
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "What makes an EMA different from a simple moving average?",
        options: ["It ignores old prices completely", "It weights recent prices more heavily", "It only uses highs", "It's always above price"],
        answer: 1,
        explain: "Exponential weighting makes the EMA respond faster to new price action.",
      },
      {
        prompt: "In which market condition is the 50 EMA least useful?",
        options: ["A steady uptrend", "A steady downtrend", "A choppy sideways range", "Right after a breakout"],
        answer: 2,
        explain: "In ranges, price crosses the EMA back and forth, so it gives no real guidance.",
      },
      {
        prompt: "Price is below a falling 50 EMA. What's the default bias?",
        options: ["Bullish", "Bearish", "Neutral", "There's no way to tell"],
        answer: 1,
        explain: "Below a falling EMA, the path of least resistance is down until proven otherwise.",
        figure: "ema-dynamic",
      },
    ],
  },
];
