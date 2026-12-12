import type { Lesson } from "../types";

export const priceAction: Lesson[] = [
  {
    id: "candle-signals",
    track: "price-action",
    title: "Candle Signals",
    subtitle: "Rejection wicks, engulfings, momentum and indecision",
    minutes: 9,
    xp: 100,
    prereqs: ["candlesticks-101"],
    ref: "Masterclass · Key 5 · Weighing Pros vs. Cons",
    objectives: [
      "Recognize rejection wicks, engulfings and momentum candles",
      "Read shrinking candles as fading momentum",
      "Understand why location matters more than the pattern",
    ],
    sections: [
      {
        title: "Rejection wicks",
        blocks: [
          { kind: "figure", figure: "wick-rejection", caption: "A long lower wick: sellers pushed down, buyers slammed it back." },
          {
            kind: "p",
            text: "A candle with a **long wick and a small body** shows a failed push. At support, a long lower wick (often called a hammer or pin bar) says buyers rejected lower prices. At resistance, a long upper wick (a shooting star) says sellers rejected higher prices.",
          },
        ],
      },
      {
        title: "Engulfing candles",
        blocks: [
          {
            kind: "figures",
            items: [
              { figure: "engulfing-bull", caption: "Bullish engulfing" },
              { figure: "engulfing-bear", caption: "Bearish engulfing" },
            ],
          },
          {
            kind: "p",
            text: "An **engulfing** candle's body completely covers the body before it, in the opposite direction. It shows one side overpowering the other within a single period, which is especially meaningful on daily and weekly candles.",
          },
        ],
      },
      {
        title: "Momentum, fading momentum and indecision",
        blocks: [
          {
            kind: "figures",
            items: [
              { figure: "momentum-candle", caption: "Momentum candle: big body, small wicks" },
              { figure: "shrinking-candles", caption: "Shrinking candles: momentum fading" },
              { figure: "doji", caption: "Doji: indecision" },
            ],
          },
          {
            kind: "list",
            items: [
              "**Momentum candle:** a large body closing near its extreme means conviction",
              "**Shrinking candles with wicks sticking out** as price approaches a level means the push is running out of fuel",
              "**Doji:** open and close almost equal means a standoff between buyers and sellers",
            ],
          },
        ],
      },
      {
        title: "Location, location, location",
        blocks: [
          {
            kind: "callout",
            tone: "key",
            text: "A perfect hammer in the middle of nowhere means very little. The same hammer at a weekly support zone, in line with the trend, is a real signal.",
          },
          {
            kind: "check",
            question: {
              prompt: "Price falls into a major support zone and prints a bullish engulfing on the daily chart. What does that add?",
              options: [
                "Nothing, patterns are random",
                "Confirmation that buyers are defending the level",
                "Proof the downtrend will continue",
                "A reason to sell",
              ],
              answer: 1,
              explain: "Price action at a key level is exactly the confirmation the trade-entry formula asks for.",
            },
          },
          {
            kind: "practice",
            label: "Pattern Trainer",
            href: "/practice/patterns",
            text: "Drill these candles in quick timed rounds until you can name them at a glance.",
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "A candle with a long lower wick and a small body at support suggests...",
        options: ["Sellers are in control", "Buyers rejected lower prices", "The market is closed", "A gap down is coming"],
        answer: 1,
        explain: "The long lower wick shows a push down that failed: buyers stepped in.",
        figure: "wick-rejection",
      },
      {
        prompt: "A bearish engulfing candle's body...",
        options: ["Sits inside the previous candle", "Completely covers the previous bullish body", "Has no wicks", "Is always very small"],
        answer: 1,
        explain: "It engulfs the prior candle's body, showing sellers overpowering buyers.",
        figure: "engulfing-bear",
      },
      {
        prompt: "Price approaches resistance with each candle smaller than the last and wicks poking up. This shows...",
        options: ["Momentum building", "Momentum fading", "A guaranteed breakout", "Nothing"],
        answer: 1,
        explain: "Shrinking candles with wicks sticking out are a classic sign of momentum loss.",
        figure: "shrinking-candles",
      },
      {
        prompt: "Why does location matter more than the pattern itself?",
        options: [
          "Patterns only work on Mondays",
          "A pattern at a key level has real orders behind it; in the middle of nowhere it's noise",
          "Location doesn't matter",
          "Because indicators say so",
        ],
        answer: 1,
        explain: "Candles confirm what happens at levels. Without the level there's nothing to confirm.",
      },
    ],
  },

  {
    id: "chart-patterns",
    track: "price-action",
    title: "Chart Patterns",
    subtitle: "Double tops, head & shoulders, wedges and triangles",
    minutes: 10,
    xp: 110,
    prereqs: ["candle-signals", "market-structure"],
    ref: "Masterclass · Episode 15",
    objectives: ["Identify double tops/bottoms and head & shoulders", "Read wedges and triangles", "Know where each pattern's trigger is"],
    sections: [
      {
        title: "Double tops & bottoms",
        blocks: [
          {
            kind: "figures",
            items: [
              { figure: "double-top", caption: "Double top: two failed pushes, then the neckline breaks" },
              { figure: "double-bottom", caption: "Double bottom: the bullish mirror image" },
            ],
          },
          {
            kind: "p",
            text: "Price tests a level twice and fails twice. The pattern only **confirms** when price breaks the **neckline**, the swing between the two tests. Before that, it's just a range.",
          },
        ],
      },
      {
        title: "Head & shoulders",
        blocks: [
          {
            kind: "walkthrough",
            figure: "head-shoulders",
            steps: [
              { title: "Left shoulder", text: "The uptrend makes a normal high and pullback." },
              { title: "The head", text: "A higher high, but the pullback after it erases the gains." },
              { title: "Right shoulder", text: "A lower high. Buyers can't reach the head again, so the trend is failing." },
              { title: "Neckline break", text: "Price closes below the neckline. That's the trigger, with a stop above the right shoulder." },
            ],
          },
          {
            kind: "callout",
            tone: "tip",
            text: "The inverse head & shoulders is the bullish version at the end of a downtrend. Aggressive traders sometimes enter on the right shoulder itself, but only with plenty of other confluence.",
          },
        ],
      },
      {
        title: "Wedges & triangles",
        blocks: [
          {
            kind: "figures",
            items: [
              { figure: "rising-wedge", caption: "Rising wedge: often breaks down" },
              { figure: "falling-wedge", caption: "Falling wedge: often breaks up" },
              { figure: "triangle", caption: "Triangle: compression before expansion" },
            ],
          },
          {
            kind: "p",
            text: "A **rising wedge** makes higher highs and higher lows that squeeze together: each push buys less ground, so buyers are tiring. A **falling wedge** is the opposite. **Triangles** show price coiling tighter and tighter before a breakout.",
          },
        ],
      },
      {
        title: "Patterns need context",
        blocks: [
          {
            kind: "callout",
            tone: "key",
            text: "A pattern at a key level, agreeing with the higher time frames, is worth trading. The same shape in the middle of a range is noise.",
          },
          {
            kind: "check",
            question: {
              prompt: "When is a double top confirmed?",
              options: ["As soon as price touches the level a second time", "When price breaks below the neckline", "When RSI hits 70", "After three touches"],
              answer: 1,
              explain: "Until the neckline breaks, the market is just ranging between two levels.",
            },
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "In a head & shoulders, the right shoulder is...",
        options: ["A higher high than the head", "A lower high than the head", "Always the tallest peak", "Below the neckline"],
        answer: 1,
        explain: "The failure to reach the head again shows the trend weakening.",
        figure: "head-shoulders",
      },
      {
        prompt: "A rising wedge usually signals...",
        options: ["Strengthening buyers", "Tiring buyers and a likely break down", "A guaranteed new high", "Nothing"],
        answer: 1,
        explain: "Converging higher highs and higher lows show each push gaining less ground.",
        figure: "rising-wedge",
      },
      {
        prompt: "What's the typical trigger for pattern trades?",
        options: ["The first touch of the pattern", "A decisive break of the neckline or pattern boundary", "Any red candle", "A news release"],
        answer: 1,
        explain: "The break of the boundary is the market confirming the pattern.",
      },
      {
        prompt: "The same triangle forms twice: once at a weekly level, once mid-range. Which is more meaningful?",
        options: ["Mid-range", "At the weekly level", "Both equally", "Neither"],
        answer: 1,
        explain: "Context gives patterns their power.",
      },
    ],
  },

  {
    id: "breakouts",
    track: "price-action",
    title: "Breakouts & Retests",
    subtitle: "Why patient traders wait for the pullback",
    minutes: 8,
    xp: 100,
    prereqs: ["chart-patterns", "sr-foundation"],
    ref: "Masterclass · Breakout Trading",
    objectives: ["Tell a real breakout from a fake one", "Trade the retest instead of chasing", "Recognize when there's simply no trade"],
    sections: [
      {
        title: "Breakout, then pullback",
        blocks: [
          {
            kind: "walkthrough",
            figure: "breakout-retest",
            steps: [
              { title: "Pressure builds", text: "Price compresses under resistance, testing it again and again." },
              { title: "The breakout", text: "A momentum candle closes clearly above the level." },
              { title: "The retest", text: "Price pulls back to the broken level, which now acts as support." },
              { title: "The entry", text: "A rejection at the retest is the entry, with a tight stop below the level." },
            ],
          },
        ],
      },
      {
        title: "Why wait for the retest?",
        blocks: [
          {
            kind: "compare",
            left: {
              title: "Chasing the break",
              items: ["Buys the top of a spike", "Wide stop far below", "Worse risk:reward", "Vulnerable to fakeouts"],
            },
            right: {
              title: "Trading the retest",
              items: ["Confirms the break is real", "Better price", "Tight stop just past the level", "Much better risk:reward"],
            },
          },
          {
            kind: "p",
            text: "The pullback is the market **proving** the breakout. If price returns and the old level holds, you have evidence. If it collapses back through, you just avoided a false breakout.",
          },
        ],
      },
      {
        title: "No price action, no trade",
        blocks: [
          { kind: "figure", figure: "false-breakout", caption: "The fakeout: closes back inside and traps the chasers." },
          {
            kind: "callout",
            tone: "key",
            text: "No breakout and no price action means no trade. Sometimes the retest never comes, and that's fine. Missing a trade costs nothing.",
          },
          {
            kind: "scenario",
            prompt: "A stock blasts through resistance on a huge candle. You missed the move and it's already far above the level. What now?",
            choices: [
              {
                label: "Buy now before it runs further",
                verdict: "bad",
                feedback: "Chasing puts your stop far away and your entry at the worst price. That's FOMO, not a plan.",
              },
              {
                label: "Wait to see if it retests the broken level",
                verdict: "good",
                feedback: "Let the market come back to you. If the retest holds with a rejection, you get a confirmed, tight-stop entry.",
              },
              {
                label: "Short it because it went up too much",
                verdict: "bad",
                feedback: "Fighting a fresh momentum breakout with no reversal evidence is gambling.",
              },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "After a breakout above resistance, the old resistance often becomes...",
        options: ["Irrelevant", "Support on the retest", "A new resistance higher up", "A trend line"],
        answer: 1,
        explain: "Role reversal is exactly what the retest entry is built on.",
        figure: "breakout-retest",
      },
      {
        prompt: "The main advantage of waiting for a retest is...",
        options: ["You never miss a move", "Confirmation plus a tighter stop and better risk:reward", "It's more exciting", "Brokers charge less"],
        answer: 1,
        explain: "Confirmation and a tight stop next to the level make the trade far more efficient.",
      },
      {
        prompt: "Price breaks out, then closes back inside the range on the next candle. This is...",
        options: ["A confirmed breakout", "A likely false breakout", "A double bottom", "A reason to add more"],
        answer: 1,
        explain: "Failing to hold beyond the level suggests the breakout was a trap.",
        figure: "false-breakout",
      },
    ],
  },

  {
    id: "divergence",
    track: "price-action",
    title: "RSI & Divergence",
    subtitle: "When price and momentum stop agreeing",
    minutes: 8,
    xp: 100,
    prereqs: ["candle-signals", "technical-analysis"],
    ref: "Masterclass · Intraday Trading Vol. 1",
    objectives: ["Read RSI and its overbought and oversold zones", "Spot bullish and bearish divergence", "Know why RSI alone fails in strong trends"],
    sections: [
      {
        title: "What RSI measures",
        blocks: [
          {
            kind: "p",
            text: "The **Relative Strength Index** compares the size of recent up moves to recent down moves on a 0 to 100 scale, usually over 14 candles. Above **70** is called overbought, below **30** oversold.",
          },
          {
            kind: "stats",
            items: [
              { label: "Overbought", value: "> 70", hint: "Strong recent buying" },
              { label: "Neutral", value: "30–70", hint: "Balanced" },
              { label: "Oversold", value: "< 30", hint: "Strong recent selling" },
            ],
          },
        ],
      },
      {
        title: "The overbought trap",
        blocks: [
          {
            kind: "p",
            text: "In a strong uptrend, RSI can sit above 70 for weeks while price keeps climbing. Selling just because RSI is overbought is one of the most common beginner mistakes. Overbought describes strength, not a top.",
          },
        ],
      },
      {
        title: "Divergence",
        blocks: [
          {
            kind: "figures",
            items: [
              { figure: "divergence-bear", caption: "Bearish: price higher high, RSI lower high" },
              { figure: "divergence-bull", caption: "Bullish: price lower low, RSI higher low" },
            ],
          },
          {
            kind: "p",
            text: "Divergence is when price and RSI **disagree**. If price makes a higher high but RSI makes a lower high, the push had less force behind it, so momentum is fading. It's more meaningful when it happens inside the overbought or oversold zone and at a key level.",
          },
        ],
      },
      {
        title: "A warning, not a trigger",
        blocks: [
          {
            kind: "callout",
            tone: "warn",
            text: "Divergence can persist for a long time. Treat it as a heads-up, then wait for price action (a trend line break, an engulfing, a break of structure) before acting.",
          },
          {
            kind: "check",
            question: {
              prompt: "Price makes a lower low while RSI makes a higher low, right at weekly support. What is it?",
              options: ["Bearish divergence", "Bullish divergence", "No signal", "Overbought"],
              answer: 1,
              explain: "Selling momentum is weakening at a key level: bullish divergence. Now wait for price action.",
            },
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "RSI has been above 70 for two weeks while price keeps rising. This means...",
        options: ["Sell immediately", "Buying is strong; overbought isn't a sell signal by itself", "The chart is broken", "Volume is zero"],
        answer: 1,
        explain: "In trends, RSI can stay overbought for a long time.",
      },
      {
        prompt: "Bearish divergence is...",
        options: ["Price higher high, RSI higher high", "Price higher high, RSI lower high", "Price lower low, RSI higher low", "RSI below 30"],
        answer: 1,
        explain: "Price pushes higher with less momentum behind it.",
        figure: "divergence-bear",
      },
      {
        prompt: "What should you wait for after spotting divergence?",
        options: ["Nothing, enter now", "Price action confirmation", "A second indicator", "The weekend"],
        answer: 1,
        explain: "Signals alone don't work. Price action plus indicators do.",
      },
    ],
  },
];
