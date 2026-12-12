import type { Lesson } from "../types";

export const mindset: Lesson[] = [
  {
    id: "psychology",
    track: "mindset",
    title: "Trading Psychology",
    subtitle: "The market doesn't care what you want",
    minutes: 8,
    xp: 90,
    prereqs: ["welcome"],
    ref: "Masterclass · Psychology",
    objectives: ["Accept losses as a normal business cost", "Recognize fear, greed, euphoria and revenge", "Treat patience as a skill you practice"],
    sections: [
      {
        title: "Two skills, not one",
        blocks: [
          {
            kind: "p",
            text: "Trading takes **chart skill** and **self-control**. Most people who fail had enough of the first and not enough of the second. The good news: self-control is trainable, just like reading charts.",
          },
          {
            kind: "callout",
            tone: "quote",
            text: "The market doesn't care what you want, what you need, or what you think should happen. It only rewards what you do.",
          },
        ],
      },
      {
        title: "Losses are part of the job",
        blocks: [
          {
            kind: "list",
            items: [
              "Every trader takes losses, including the best ones",
              "A **good trade can lose** and a **bad trade can win**, so judge your process, not one result",
              "Don't skip the next good setup because the last one lost",
              "Don't exit a valid trade early out of fear. Let the plan work",
            ],
          },
        ],
      },
      {
        title: "The emotional traps",
        blocks: [
          {
            kind: "terms",
            items: [
              { term: "Fear", def: "Exiting winners too early, skipping valid setups" },
              { term: "Greed", def: "Oversizing, moving targets further away, refusing to take profit" },
              { term: "Euphoria", def: "Feeling invincible after a winning streak and raising risk" },
              { term: "Revenge", def: "Forcing trades to “win it back” after a loss" },
              { term: "FOMO", def: "Chasing a move you missed because everyone else seems to be winning" },
            ],
          },
          {
            kind: "scenario",
            prompt: "You've just taken two losses in a row, both following your plan. A third setup appears that ticks every box. What do you do?",
            choices: [
              {
                label: "Take it with normal 1% risk",
                verdict: "good",
                feedback: "Exactly. Each trade is independent. If the setup is valid, execute it the same way as always.",
              },
              {
                label: "Take it at triple size to win back the losses",
                verdict: "bad",
                feedback: "That's revenge trading. One more loss at triple size turns a normal drawdown into a real problem.",
              },
              {
                label: "Skip it, you're on a losing streak",
                verdict: "ok",
                feedback: "Understandable, but skipping valid setups out of fear means you'll often miss the winner that ends the streak.",
              },
            ],
          },
        ],
      },
      {
        title: "Patience is the edge",
        blocks: [
          {
            kind: "list",
            items: [
              "More trades doesn't mean more profit",
              "The best trades are obvious. If you have to talk yourself into it, it isn't one",
              "Let price come to your levels. Don't chase it",
            ],
          },
          {
            kind: "callout",
            tone: "key",
            text: "Patience is the most important trait a trader can build. Sitting on your hands is a position.",
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "A trade followed your plan perfectly but hit its stop. It was...",
        options: ["A bad trade", "A good trade with a losing outcome", "A reason to quit", "Proof the plan is broken"],
        answer: 1,
        explain: "Judge the process. Good trades can lose; that's what risk management is for.",
      },
      {
        prompt: "Trading bigger right after a loss to “win it back” is called...",
        options: ["Scaling in", "Revenge trading", "Hedging", "Position sizing"],
        answer: 1,
        explain: "It's one of the fastest ways to blow up an account.",
      },
      {
        prompt: "Which statement is true?",
        options: [
          "More trades always means more profit",
          "The best trades are usually obvious",
          "You should trade every day no matter what",
          "Feelings never affect skilled traders",
        ],
        answer: 1,
        explain: "If it takes convincing, it's not an A-grade setup.",
      },
    ],
  },

  {
    id: "pre-trade-checklist",
    track: "mindset",
    title: "The Pre-Trade Ritual",
    subtitle: "Four habits before every single entry",
    minutes: 6,
    xp: 80,
    prereqs: ["psychology"],
    ref: "Masterclass · To Do Before Every Trade",
    objectives: ["Write pros and cons before every entry", "Argue the opposite side of your trade", "Check where price is coming from"],
    sections: [
      {
        title: "The four habits",
        blocks: [
          {
            kind: "steps",
            items: [
              { title: "Write the pros and cons", text: "On paper or in your journal, before you click anything." },
              { title: "Argue the opposite trade", text: "If you had to take the other side, what would your reasons be?" },
              { title: "Look where price is coming from", text: "Don't jump in front of a massive move with heavy momentum behind it." },
              { title: "Is it obvious?", text: "The best trades jump off the chart. If you're squinting, pass." },
            ],
          },
        ],
      },
      {
        title: "Why write it down",
        blocks: [
          {
            kind: "callout",
            tone: "quote",
            text: "Your mind plays tricks on you when you're already biased toward a trade. Writing the pros and cons forces you to see what's really there.",
          },
          {
            kind: "compare",
            left: {
              title: "Pros (a real example)",
              items: [
                "Key monthly level",
                "Very long wick rejecting it",
                "Multiple candle rejections",
                "Shrinking candles into the level",
                "50 EMA nearby",
                "Time frame confluence",
              ],
            },
            right: {
              title: "Cons (same chart)",
              items: [
                "Counter-trend",
                "A momentum candle drove into the level",
                "New buyers at support may not give up easily",
                "Could just be a profit-taking bounce",
              ],
            },
          },
          {
            kind: "p",
            text: "Neither list wins automatically. Laying them side by side tells you whether to act now, wait for more price action, or pass.",
          },
        ],
      },
      {
        title: "Run the checklist",
        blocks: [
          { kind: "widget", widget: "pre-trade" },
          {
            kind: "practice",
            label: "Open the Journal",
            href: "/journal",
            text: "The same checklist lives in the Journal so you can attach it to every trade you log.",
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "Why argue the opposite side of your trade?",
        options: ["To talk yourself out of every trade", "To expose bias and reasons you may be ignoring", "Because brokers require it", "It has no purpose"],
        answer: 1,
        explain: "Seeing the other side's case keeps you honest.",
      },
      {
        prompt: "Price has fallen 15% in three days with huge momentum candles and just reached support. A buy...",
        options: [
          "Is obvious, buy immediately",
          "Means jumping in front of heavy momentum, so wait for evidence the selling is done",
          "Is risk-free",
          "Should use maximum leverage",
        ],
        answer: 1,
        explain: "Always look at where price is coming from. Heavy momentum often runs through levels.",
      },
      {
        prompt: "When should you write down pros and cons?",
        options: ["After the trade closes", "Before every entry", "Only after losses", "Only for big trades"],
        answer: 1,
        explain: "Before every single entry, while it can still change your decision.",
      },
    ],
  },

  {
    id: "journaling",
    track: "mindset",
    title: "Journaling & Review",
    subtitle: "Your journal is your best coach",
    minutes: 6,
    xp: 80,
    prereqs: ["pre-trade-checklist"],
    ref: "Masterclass · Tracking Your Progress",
    objectives: ["Log trades with the details that matter", "Review weekly to find your patterns", "Measure results in R, not dollars"],
    sections: [
      {
        title: "What to log",
        blocks: [
          {
            kind: "list",
            items: [
              "A screenshot of the chart at entry and at exit",
              "Your reasons: the pros and cons you wrote",
              "Entry, stop, target and planned risk:reward",
              "The result, measured in R",
              "What you did right, what you did wrong, what you'd change",
              "How you felt before, during and after",
            ],
          },
        ],
      },
      {
        title: "Measure in R",
        blocks: [
          {
            kind: "p",
            text: "Record results as multiples of your risk: a full stop-out is **−1R**, a trade that hits a 1:3 target is **+3R**. R strips out account size and shows whether your edge is working.",
          },
          {
            kind: "stats",
            items: [
              { label: "Win rate", value: "40%" },
              { label: "Avg win", value: "+2.5R" },
              { label: "Avg loss", value: "−1R" },
              { label: "Expectancy", value: "+0.4R", hint: "per trade" },
            ],
          },
        ],
      },
      {
        title: "The weekly review",
        blocks: [
          {
            kind: "steps",
            items: [
              { title: "After the weekly candle closes", text: "Set aside time each weekend." },
              { title: "Re-read every trade", text: "Tag mistakes: early exits, chasing, oversizing, skipped checklists." },
              { title: "Find the pattern", text: "Which setups pay? Which habits cost you?" },
              { title: "Write next week's outlook", text: "Key levels and scenarios for the markets on your watchlist." },
            ],
          },
          {
            kind: "practice",
            label: "Start your journal",
            href: "/journal",
            text: "Log practice trades from the Replay tool, or plans for live charts. Your stats update automatically.",
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "A trade risked $80 and made $200. In R, that's...",
        options: ["+1R", "+2.5R", "+200R", "−1R"],
        answer: 1,
        explain: "$200 ÷ $80 = 2.5R.",
      },
      {
        prompt: "Why measure in R instead of dollars?",
        options: ["Dollars are confusing", "R shows performance relative to risk, independent of account size", "Brokers require it", "It hides losses"],
        answer: 1,
        explain: "R makes trades comparable and reveals whether the strategy has an edge.",
      },
      {
        prompt: "When is the weekly outlook best written?",
        options: ["Monday at the open", "After the weekly candle closes", "Mid-trade", "Never"],
        answer: 1,
        explain: "Once the weekly candle is complete, you can read the bigger picture calmly.",
      },
    ],
  },
];
