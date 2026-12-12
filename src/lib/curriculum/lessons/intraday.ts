import type { Lesson } from "../types";

export const intraday: Lesson[] = [
  {
    id: "pivot-points",
    track: "intraday",
    title: "Pivot Points",
    subtitle: "Pre-calculated levels for the trading day",
    minutes: 8,
    xp: 110,
    prereqs: ["dynamic-sr"],
    ref: "Masterclass · Pivot Entries",
    objectives: ["Calculate the daily pivot levels", "Use pivots as intraday support and resistance", "Combine pivots with the 50 EMA"],
    sections: [
      {
        title: "Levels from yesterday",
        blocks: [
          {
            kind: "p",
            text: "**Pivot points** are support and resistance levels calculated from the previous day's high, low and close. Because millions of traders and algorithms plot the same numbers, they often attract reactions during the day.",
          },
          {
            kind: "formula",
            lines: ["P  = (High + Low + Close) ÷ 3", "R1 = 2P − Low      S1 = 2P − High", "R2 = P + (High − Low)      S2 = P − (High − Low)"],
            note: "Yesterday: H 112, L 100, C 109  →  P 107 · R1 114 · S1 102 · R2 119 · S2 95",
          },
        ],
      },
      {
        title: "Calculate them",
        blocks: [{ kind: "widget", widget: "pivot-calculator" }],
      },
      {
        title: "How day traders use them",
        blocks: [
          { kind: "figure", figure: "pivot-levels", caption: "Today's price reacting around yesterday's pivot levels." },
          {
            kind: "list",
            items: [
              "The central pivot **P** is the day's balance point: above it leans bullish, below it bearish",
              "R1 and S1 are the most common reaction areas",
              "Pivots are strongest when they line up with a key level or the **50 EMA on the 1H chart**",
              "Plot them on 1H and lower. They're intraday tools",
            ],
          },
          {
            kind: "check",
            question: {
              prompt: "Yesterday's H = 50, L = 40, C = 48. What's today's central pivot?",
              options: ["45", "46", "48", "44"],
              answer: 1,
              explain: "(50 + 40 + 48) ÷ 3 = 138 ÷ 3 = 46.",
            },
          },
          {
            kind: "practice",
            label: "Turn on pivots in Charts",
            href: "/charts",
            text: "Switch to the 15m or 1H chart and enable Pivots to see today's levels on a live market.",
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "Daily pivot points are calculated from...",
        options: ["Today's open", "The previous day's high, low and close", "The 50 EMA", "The weekly candle's volume"],
        answer: 1,
        explain: "P = (H + L + C) ÷ 3 using yesterday's values.",
      },
      {
        prompt: "R1 equals...",
        options: ["2P − Low", "2P − High", "P + High", "(H + L) ÷ 2"],
        answer: 0,
        explain: "R1 = 2P − L. S1 = 2P − H.",
      },
      {
        prompt: "When is a pivot level most meaningful?",
        options: ["When it lines up with the 50 EMA or a key level", "When it's far from any other level", "Only on the monthly chart", "Never"],
        answer: 0,
        explain: "Confluence again: a pivot plus another reason is far stronger.",
        figure: "pivot-levels",
      },
    ],
  },

  {
    id: "pivot-entry",
    track: "intraday",
    title: "The Pivot Entry",
    subtitle: "Get in early on a fresh trend change",
    minutes: 10,
    xp: 140,
    prereqs: ["pivot-points", "trend-combo"],
    ref: "Masterclass · Pivot Entries",
    objectives: ["Spot a pivot plus 50 EMA rejection on the 1H", "Time the trigger on the 5-minute chart", "Know when to pass"],
    sections: [
      {
        title: "The setup",
        blocks: [
          {
            kind: "walkthrough",
            figure: "pivot-entry",
            steps: [
              { title: "Context first", text: "Price is at a key higher time frame level with good daily price action. That's why we're watching at all." },
              { title: "Double rejection on 1H", text: "Price rejects both a pivot level and the 50 EMA at the same time." },
              { title: "Drop to the 5-minute", text: "Wait for the 5m to break its trend line and its own 50 EMA, or to print a higher high." },
              { title: "Enter and manage", text: "Enter on the break. Stop beyond the rejection wick, target the next pivot or key level." },
            ],
          },
        ],
      },
      {
        title: "A reversal, just earlier",
        blocks: [
          {
            kind: "p",
            text: "The pivot entry is essentially the reversal combo with an **earlier trigger**. The trigger event is a fresh trend change on the intraday chart. You get a tighter stop and a better risk:reward, in exchange for less confirmation.",
          },
          {
            kind: "callout",
            tone: "tip",
            text: "When price reaches a key level with good daily and intraday price action, try the pivot entry first. Consider holding as a swing trade only if the weekly candles keep showing strength in the following weeks.",
          },
        ],
      },
      {
        title: "When to pass",
        blocks: [
          {
            kind: "list",
            items: [
              "Price has just hit a weekly level **against** your direction",
              "Only one of pivot or EMA is rejected, not both",
              "The 5-minute chart is choppy with no structure",
              "You'd have to chase far from the rejection to get in",
            ],
          },
          {
            kind: "callout",
            tone: "quote",
            text: "You don't have to trade this way. It's one tool. The main focus is always top-down, multi time frame analysis.",
          },
          {
            kind: "scenario",
            prompt: "On the 1H, price rejects R1 and the 50 EMA together, right under weekly resistance. The 5m hasn't broken its trend line yet. What now?",
            choices: [
              {
                label: "Short immediately on the 1H rejection",
                verdict: "ok",
                feedback: "The context is good, but you'd be skipping the trigger. Without the 5m break, your stop is wider and confirmation thinner.",
              },
              {
                label: "Wait for the 5m trend line and 50 EMA break, then short",
                verdict: "good",
                feedback: "That's the full pivot entry: context, double rejection, then a lower time frame trigger.",
              },
              {
                label: "Buy, since price is above the pivot",
                verdict: "bad",
                feedback: "Buying into weekly resistance after a double rejection fights every piece of evidence on the chart.",
              },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "The pivot entry looks for a 1H rejection of...",
        options: ["Only RSI", "Both a pivot level and the 50 EMA", "Yesterday's open", "Any moving average"],
        answer: 1,
        explain: "Two levels rejecting together is the core of the setup.",
        figure: "pivot-entry",
      },
      {
        prompt: "Which chart provides the final trigger?",
        options: ["Monthly", "Daily", "5-minute", "Weekly"],
        answer: 2,
        explain: "The 5m trend line and EMA break gives the precise entry.",
      },
      {
        prompt: "What's the trade-off of the pivot entry versus waiting for a full daily reversal?",
        options: ["Earlier entry and tighter stop, but less confirmation", "It's strictly better in every way", "It needs no stop", "It only works on Fridays"],
        answer: 0,
        explain: "Getting in early on a fresh trend change gives a better R:R at the cost of confirmation.",
      },
    ],
  },

  {
    id: "intraday-toolkit",
    track: "intraday",
    title: "The Intraday Toolkit",
    subtitle: "EMA crosses, pullbacks and scaling in",
    minutes: 9,
    xp: 130,
    prereqs: ["pivot-entry", "divergence"],
    ref: "Masterclass · Intraday Trading Vol. 1",
    objectives: ["Read the 14 and 50 EMA relationship", "Enter on pullbacks and rejections", "Scale in with open profit, not new risk"],
    sections: [
      {
        title: "Quality over frequency",
        blocks: [
          {
            kind: "callout",
            tone: "warn",
            text: "Intraday charts tempt you to trade constantly. Choosing frequency over quality is how accounts die. Every tool here is for finding better trades, not more trades.",
          },
        ],
      },
      {
        title: "The 14 and 50 EMA",
        blocks: [
          { kind: "figure", figure: "ema-cross", caption: "When the fast 14 EMA crosses above the slower 50, short-term momentum turns bullish." },
          {
            kind: "list",
            items: [
              "**14 above 50:** short-term bullish bias, so look for longs on pullbacks",
              "**14 below 50:** short-term bearish bias, so look for shorts on rallies",
              "The cross itself is a heads-up. The entry is a **pullback and rejection** in the new direction",
              "Crosses in choppy markets whipsaw back and forth, so check the structure first",
            ],
          },
        ],
      },
      {
        title: "Scaling in",
        blocks: [
          { kind: "figure", figure: "scaling-in", caption: "Trade 2 is funded by locking in trade 1's profit." },
          {
            kind: "p",
            text: "Scaling in means adding a second position to a winning trade **using the open profit** as your risk. Move trade 1's stop far enough into profit that if trade 2 gets stopped out, the combined result is about breakeven. Your original capital isn't at any extra risk.",
          },
          {
            kind: "steps",
            items: [
              { title: "Trade 1 is working", text: "Price has moved well in your favor and left a new pullback." },
              { title: "Lock in profit", text: "Trail trade 1's stop so it banks at least what trade 2 risks." },
              { title: "Add trade 2", text: "Enter on the new pullback's trigger with its own stop." },
            ],
          },
        ],
      },
      {
        title: "Signals alone don't work",
        blocks: [
          {
            kind: "p",
            text: "EMA crosses, RSI and divergence are all derived from price. On their own they whipsaw. Combined with levels and price action, they help you time entries and manage trades.",
          },
          {
            kind: "check",
            question: {
              prompt: "You scale in correctly. Trade 2 hits its stop. What should the combined result be?",
              options: ["A big loss", "Roughly breakeven or better", "Exactly −2R", "Account blown"],
              answer: 1,
              explain: "Trade 1's locked-in profit covers trade 2's risk.",
            },
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "The 14 EMA is below the 50 EMA. Your intraday bias is...",
        options: ["Bullish", "Bearish", "Neutral", "Undefined"],
        answer: 1,
        explain: "Fast below slow means short-term momentum is down.",
        figure: "ema-cross",
      },
      {
        prompt: "Scaling in correctly means risking...",
        options: ["Twice your normal amount", "Open profit from the first trade", "Your whole account", "Borrowed money"],
        answer: 1,
        explain: "The second position is funded by profit already locked in.",
        figure: "scaling-in",
      },
      {
        prompt: "Why do indicator signals alone fail?",
        options: ["They're too expensive", "Without levels and price action, they whipsaw in choppy markets", "They only work in crypto", "They don't fail"],
        answer: 1,
        explain: "Price action plus indicators beats indicators alone.",
      },
    ],
  },

  {
    id: "reading-live-price",
    track: "intraday",
    title: "Thinking in Real Time",
    subtitle: "What goes through a trader's mind at a key level",
    minutes: 8,
    xp: 120,
    prereqs: ["pivot-entry", "conflicting-timeframes"],
    ref: "Masterclass · What Goes Through Our Mind · Price Action Reaction",
    objectives: ["Work through a live chart step by step", "Know when a level has failed", "Use support and resistance as guidance, not law"],
    sections: [
      {
        title: "At the level",
        blocks: [
          { kind: "figure", figure: "live-session", caption: "Price approaching a key level in real time." },
          {
            kind: "steps",
            items: [
              { title: "Where is price coming from?", text: "A slow drift or a violent momentum move? Momentum often runs straight through." },
              { title: "What happened here last time?", text: "Did this level produce a big reaction before? On which time frame?" },
              { title: "How are candles behaving?", text: "Shrinking candles and wicks sticking out show momentum fading. Big bodies show it isn't." },
              { title: "Is there a trigger?", text: "A pivot plus EMA rejection, a trend line break, an engulfing. No trigger, no trade." },
            ],
          },
        ],
      },
      {
        title: "No reaction, no level",
        blocks: [
          {
            kind: "p",
            text: "Support and resistance are **guidance, not the law**. If price slices through a level with no reaction at all, the level has failed. Don't argue with it, and don't hold a losing trade hoping it'll matter again.",
          },
          {
            kind: "callout",
            tone: "key",
            text: "Draw at the wick or the close? Both, and adjust to each level. What matters is whether price reacts.",
          },
        ],
      },
      {
        title: "Stages of a market",
        blocks: [
          {
            kind: "p",
            text: "Markets cycle through stages: trend, pause, range, breakout, new trend. Your setups only work in some of them. Recognizing the stage tells you which tool to reach for, or that it's time to wait.",
          },
          {
            kind: "practice",
            label: "Replay a session",
            href: "/practice/replay",
            text: "Use Replay to step through candles one at a time and narrate your thinking before each new bar.",
          },
          {
            kind: "check",
            question: {
              prompt: "Price reaches a key support level and blows through it with a huge momentum candle, no wick, no pause. The level is...",
              options: ["Still valid, buy now", "Failed, at least for now", "Stronger than ever", "A pivot point"],
              answer: 1,
              explain: "Without a reaction, the level is invalid. Respect what price is telling you.",
            },
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "As price approaches a level, which behavior suggests momentum is fading?",
        options: ["Bigger and bigger candles", "Shrinking candles with wicks sticking out", "A gap in your direction", "Rising volume on each push"],
        answer: 1,
        explain: "Smaller candles and rejection wicks show the push is losing steam.",
      },
      {
        prompt: "Support and resistance are best treated as...",
        options: ["Unbreakable laws", "Guidance that needs a price reaction", "Random lines", "Exact prices"],
        answer: 1,
        explain: "A level is only valid if price reacts to it.",
      },
      {
        prompt: "Before entering at a level, the first question is...",
        options: ["How much can I make?", "Where is price coming from?", "What's my favorite indicator saying?", "What's on the news?"],
        answer: 1,
        explain: "Context first: a violent move into a level behaves very differently from a slow drift.",
      },
    ],
  },
];
