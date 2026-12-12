import type { Lesson } from "../types";

export const levels: Lesson[] = [
  {
    id: "sr-foundation",
    track: "levels",
    title: "Support & Resistance",
    subtitle: "The floors and ceilings every trader watches",
    minutes: 8,
    xp: 90,
    prereqs: ["market-structure"],
    ref: "Masterclass · Episode 3 · Key 2",
    objectives: ["Define support and resistance", "Explain why levels work: supply, demand and memory", "Understand role reversal and why levels are zones"],
    sections: [
      {
        title: "Floors and ceilings",
        blocks: [
          { kind: "figure", figure: "sr-basic", caption: "Support catches falling price. Resistance caps rising price." },
          {
            kind: "p",
            text: "**Support** is an area where buying pressure has been strong enough to stop price from falling further. **Resistance** is an area where selling pressure has stopped price from rising. They're the most important tool in this whole program.",
          },
        ],
      },
      {
        title: "Why levels work",
        blocks: [
          {
            kind: "list",
            items: [
              "**Supply and demand:** traders who missed the last bounce leave orders at the same price, hoping for a second chance",
              "**Memory:** traders who bought at the top and got stuck want out at breakeven, adding selling pressure when price returns",
              "**Self-fulfilling:** so many people watch the same obvious levels that their orders make those levels matter",
            ],
          },
          {
            kind: "callout",
            tone: "quote",
            text: "Price has memory. Areas that mattered before tend to matter again.",
          },
        ],
      },
      {
        title: "Role reversal",
        blocks: [
          { kind: "figure", figure: "sr-flip", caption: "Broken resistance becomes support on the retest." },
          {
            kind: "p",
            text: "When resistance breaks, it often becomes **support** on the way back down, and broken support often becomes resistance. Levels that have acted as **both** are the strongest you'll find: true support and resistance.",
          },
        ],
      },
      {
        title: "Zones, not lines",
        blocks: [
          { kind: "figure", figure: "sr-zone", caption: "Mark the area where reactions cluster, not one exact price." },
          {
            kind: "p",
            text: "Price rarely turns at the exact same tick twice. Treat levels as **zones** that cover where the wicks and bodies of past reactions cluster.",
          },
          {
            kind: "callout",
            tone: "key",
            text: "A level tells you where to pay attention, not when to enter. Wait for price to react there first.",
          },
          {
            kind: "check",
            question: {
              prompt: "A level that has acted as both support and resistance is...",
              options: ["Weaker, since it has been broken", "Stronger, a true S/R level", "Irrelevant now", "Only valid on the 1-minute chart"],
              answer: 1,
              explain: "Role reversal shows the level matters to both buyers and sellers.",
            },
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "Support is best described as...",
        options: [
          "A price where selling always stops",
          "An area where buying pressure has stopped declines before",
          "The lowest price of the year",
          "Wherever the 50 EMA is",
        ],
        answer: 1,
        explain: "It's an area of demand where falling price has found buyers before.",
      },
      {
        prompt: "Price breaks above resistance at $120 and later falls back to $120. What often happens?",
        options: ["$120 acts as support", "Price always crashes", "The level disappears", "Volume drops to zero"],
        answer: 0,
        explain: "Role reversal: old resistance frequently becomes new support.",
        figure: "sr-flip",
      },
      {
        prompt: "Why draw levels as zones instead of single lines?",
        options: ["Zones look nicer", "Price rarely reverses at the exact same price twice", "Single lines are against the rules", "Zones guarantee profits"],
        answer: 1,
        explain: "Reactions cluster in an area, so a zone captures reality better than a razor-thin line.",
      },
      {
        prompt: "Price reaches a strong resistance zone. What should you do first?",
        options: ["Sell immediately", "Buy, because it will break", "Watch for a reaction that confirms the level", "Close your platform"],
        answer: 2,
        explain: "Levels are where you look. Price action is what tells you to act.",
      },
    ],
  },

  {
    id: "plotting-sr",
    track: "levels",
    title: "Plotting Levels Like a Pro",
    subtitle: "Five criteria for levels that actually matter",
    minutes: 9,
    xp: 100,
    prereqs: ["sr-foundation"],
    ref: "Masterclass · Key 3",
    objectives: ["Grade any level against five criteria", "Keep charts clean and obvious", "Handle false breakouts without panic"],
    sections: [
      {
        title: "The five criteria",
        blocks: [
          {
            kind: "steps",
            items: [
              { title: "Clear swing highs and lows", text: "The level sits at an obvious turning point, not in the middle of a move." },
              { title: "Multiple touches and rejections", text: "Price has reacted there more than once." },
              { title: "Acted as both support and resistance", text: "Role reversal shows both sides respect it." },
              { title: "A drastic move away", text: "Price left the level with force, proof that real orders sat there." },
              { title: "Recently respected", text: "A level that worked last month beats one from a decade ago." },
            ],
          },
          {
            kind: "callout",
            tone: "tip",
            text: "A level doesn't need all five. The more it ticks, the more weight it carries.",
          },
        ],
      },
      {
        title: "Spot the level",
        blocks: [
          {
            kind: "p",
            text: "Click where you think the strongest level is. You'll be scored on how close you get to the zone the market respected most.",
          },
          { kind: "widget", widget: "sr-spotter" },
        ],
      },
      {
        title: "Keep it simple",
        blocks: [
          {
            kind: "list",
            items: [
              "**The more obvious, the better.** If you have to squint, it isn't a key level",
              "Two to four levels per chart is plenty. Twenty lines means no levels",
              "Plot on the higher time frames first, then refine on lower ones",
              "**Wick or close?** Use both: let your zone cover where the wicks and closes cluster",
            ],
          },
        ],
      },
      {
        title: "False breakouts",
        blocks: [
          { kind: "figure", figure: "false-breakout", caption: "Price pokes through, traps breakout buyers, then snaps back." },
          {
            kind: "p",
            text: "Sometimes price pushes through a level and quickly closes back inside. That's a **false breakout**. The level is still valid, and often stronger, because the traders who chased the break are now trapped on the wrong side.",
          },
          {
            kind: "check",
            question: {
              prompt: "Price wicks above a key resistance zone, then the candle closes back below it. What does that suggest?",
              options: [
                "The level is broken, so delete it",
                "A false breakout: sellers defended the level",
                "Buyers are fully in control",
                "Nothing, wicks don't matter",
              ],
              answer: 1,
              explain: "The close tells the story. A wick above that fails to hold shows rejection.",
            },
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "Which is NOT one of the five criteria for a strong level?",
        options: ["Multiple touches", "Acted as both support and resistance", "It's a round number you like", "A drastic move away"],
        answer: 2,
        explain: "Personal preference isn't a criterion. The market's past behavior is.",
      },
      {
        prompt: "Your chart has 15 horizontal lines on it. What's the problem?",
        options: ["Not enough lines", "Too cluttered to tell which levels really matter", "Lines should be diagonal", "Nothing, more is better"],
        answer: 1,
        explain: "Keep it simple: a handful of obvious levels beats a forest of lines.",
      },
      {
        prompt: "A false breakout typically...",
        options: [
          "Invalidates the level forever",
          "Traps traders who chased the break, often fueling a move the other way",
          "Only happens in crypto",
          "Means you should widen every stop",
        ],
        answer: 1,
        explain: "Trapped traders exiting add fuel in the opposite direction.",
        figure: "false-breakout",
      },
    ],
  },

  {
    id: "higher-timeframes",
    track: "levels",
    title: "Higher Time Frames First",
    subtitle: "Start with the monthly and weekly, then zoom in",
    minutes: 7,
    xp: 90,
    prereqs: ["plotting-sr"],
    ref: "Masterclass · Key 4",
    objectives: ["Explain why higher time frame levels carry more weight", "Run a top-down analysis", "Filter out lower time frame noise"],
    sections: [
      {
        title: "Why bigger is stronger",
        blocks: [
          {
            kind: "p",
            text: "A level on the monthly chart reflects years of decisions by the largest players in the market. A level on the 5-minute chart may reflect a few minutes of noise. When they disagree, **the higher time frame usually wins**.",
          },
          { kind: "widget", widget: "timeframe-zoom" },
        ],
      },
      {
        title: "Top-down analysis",
        blocks: [
          {
            kind: "steps",
            items: [
              { title: "Monthly & weekly", text: "Mark the key levels. You should be able to spot them within seconds." },
              { title: "Daily", text: "Identify the trend and structure. Where is price relative to those levels?" },
              { title: "4H & 1H", text: "Watch how price approaches the level: momentum building, or fading?" },
              { title: "15m & 5m", text: "Only now look for a precise entry trigger." },
            ],
          },
          {
            kind: "callout",
            tone: "key",
            text: "If you can't see a level within a few seconds on the weekly chart, it probably isn't a key level.",
          },
        ],
      },
      {
        title: "Beware the noise",
        blocks: [
          {
            kind: "p",
            text: "The lower you go, the more random the movement. Beginners who live on the 1-minute chart see a “signal” every few seconds and trade far too much. Lower time frames are for **timing**, never for the big decision.",
          },
          {
            kind: "check",
            question: {
              prompt: "The 5-minute chart looks bullish, but price is pressing into a major weekly resistance. Which matters more?",
              options: ["The 5-minute chart", "The weekly resistance", "They're equal", "Neither"],
              answer: 1,
              explain: "Higher time frame levels carry more weight. Be very careful buying straight into one.",
            },
          },
          {
            kind: "practice",
            label: "Top-down on a live chart",
            href: "/charts",
            text: "Pick any market, start on the weekly (1W), mark two levels, then step down to the daily and the 1H.",
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "In a top-down analysis, which chart do you check first?",
        options: ["5-minute", "1-hour", "Weekly or monthly", "Whatever is open"],
        answer: 2,
        explain: "Start with the map (monthly/weekly) before zooming into the streets.",
      },
      {
        prompt: "Why do higher time frame levels carry more weight?",
        options: [
          "They're drawn with thicker lines",
          "They represent more participants and more money over more time",
          "They update more often",
          "They never break",
        ],
        answer: 1,
        explain: "More time and more volume behind a level means more orders defending it.",
      },
      {
        prompt: "What are the lowest time frames best used for?",
        options: ["Deciding the trend", "Finding key levels", "Timing a precise entry", "Nothing"],
        answer: 2,
        explain: "The big decision comes from above. The lower time frame is just the trigger.",
      },
    ],
  },

  {
    id: "timeframe-confluence",
    track: "levels",
    title: "Time Frame Confluence",
    subtitle: "When the big picture and the small picture agree",
    minutes: 8,
    xp: 110,
    prereqs: ["higher-timeframes"],
    ref: "Masterclass · Key 5",
    objectives: ["Define confluence", "Stack evidence across time frames", "Read long wicks as confirmation"],
    sections: [
      {
        title: "What confluence means",
        blocks: [
          {
            kind: "p",
            text: "**Confluence** is when several independent reasons point to the same conclusion. One reason is a guess. Three or four lining up at the same place is a high-probability area.",
          },
          { kind: "figure", figure: "confluence-stack", caption: "Each layer adds an independent reason." },
          { kind: "widget", widget: "confluence-meter" },
        ],
      },
      {
        title: "Across time frames",
        blocks: [
          { kind: "figure", figure: "tf-confluence", caption: "Weekly support, a daily rejection and a 1H trigger, all agreeing." },
          {
            kind: "p",
            text: "The strongest setups agree **up and down the ladder**: a weekly level, a daily rejection at that level, and an intraday trigger in the same direction.",
          },
        ],
      },
      {
        title: "Wicks: the longer, the better",
        blocks: [
          { kind: "figure", figure: "wick-rejection", caption: "Long wicks at a level show price tried and failed." },
          {
            kind: "p",
            text: "A long wick at a key level is the market showing its hand: price went there, and the other side slammed it back. Several long wicks in a row at the same zone is even stronger.",
          },
        ],
      },
      {
        title: "The biggest mistake",
        blocks: [
          {
            kind: "callout",
            tone: "warn",
            text: "Hunting for the perfect indicator combo (the holy grail) instead of reading levels and price action. Indicators can confirm. They can't replace the chart.",
          },
          {
            kind: "formula",
            lines: ["Key level  +  confirmation  +  strategy", "= a trade worth taking"],
            note: "This formula is the backbone of both combo strategies.",
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "Which is the best example of confluence?",
        options: [
          "Three indicators all derived from price saying buy",
          "Weekly support + daily long-wick rejection + 1H trend line break",
          "A friend's tip plus a news headline",
          "A big green candle on the 1-minute chart",
        ],
        answer: 1,
        explain: "Independent evidence across time frames, all agreeing at a key level.",
      },
      {
        prompt: "Several long lower wicks at a weekly support zone suggest...",
        options: ["Sellers are in control", "Buyers are repeatedly defending the zone", "The level is about to vanish", "Nothing useful"],
        answer: 1,
        explain: "Each wick is a failed attempt to push lower. Buyers keep stepping in.",
        figure: "wick-rejection",
      },
      {
        prompt: "What's the trade-entry formula?",
        options: ["Indicator + leverage", "Key level + confirmation + strategy", "News + gut feeling", "Breakout + all-in"],
        answer: 1,
        explain: "Where to look, proof the market agrees, and a defined plan.",
      },
    ],
  },
];
