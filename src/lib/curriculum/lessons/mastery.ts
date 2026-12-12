import type { Lesson } from "../types";

export const mastery: Lesson[] = [
  {
    id: "practice-plan",
    track: "mastery",
    title: "Your Practice Plan",
    subtitle: "One focused hour a day beats random screen time",
    minutes: 7,
    xp: 100,
    prereqs: ["journaling", "leverage-margin"],
    ref: "Masterclass · How to Practice",
    objectives: ["Build a daily practice routine", "Backtest with a purpose", "Write a weekly outlook and your own trading plan"],
    sections: [
      {
        title: "The daily hour",
        blocks: [
          {
            kind: "steps",
            items: [
              { title: "Plot levels (15 min)", text: "Mark support and resistance on every market on your watchlist, top-down." },
              { title: "Write a thesis (15 min)", text: "For two or three markets: what would make you buy, sell, or stay out?" },
              { title: "Backtest (20 min)", text: "Hunt for one setup in historical charts and grade each example." },
              { title: "Review (10 min)", text: "Re-read your journal. One lesson learned, written down." },
            ],
          },
          {
            kind: "callout",
            tone: "tip",
            text: "Consistency beats intensity. One focused hour every day builds pattern recognition faster than a ten-hour weekend binge.",
          },
        ],
      },
      {
        title: "Backtesting",
        blocks: [
          {
            kind: "p",
            text: "Scroll back on a chart, hide everything to the right, and step forward one candle at a time. At each candle ask: would I take this trade? Where's my stop? Where's my target? Then reveal the next candle and record the outcome honestly.",
          },
          {
            kind: "practice",
            label: "Open Replay",
            href: "/practice/replay",
            text: "The Replay tool does exactly this, with blind mode, position sizing and automatic stats.",
          },
        ],
      },
      {
        title: "Your trading plan",
        blocks: [
          {
            kind: "p",
            text: "Every weekend, after the weekly candle closes, write your outlook: key levels, the trend on each market, and the scenarios you're waiting for. Then make sure it fits inside your plan.",
          },
          { kind: "widget", widget: "plan-builder" },
          {
            kind: "callout",
            tone: "key",
            text: "Find your style. Swing or intraday, trend or reversal: there's no single right answer, only the one you can execute consistently.",
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "What does good backtesting require?",
        options: [
          "Looking at the whole chart, then picking the winners",
          "Hiding future candles and deciding bar by bar",
          "Only testing winning trades",
          "Changing rules after each loss",
        ],
        answer: 1,
        explain: "Without hiding the future, hindsight makes every setup look perfect.",
      },
      {
        prompt: "When should you write your weekly outlook?",
        options: ["After the weekly candle closes", "Mid-week", "Only after a loss", "Never"],
        answer: 0,
        explain: "The completed weekly candle gives you the full picture.",
      },
      {
        prompt: "Which routine builds skill fastest?",
        options: ["A ten-hour binge once a month", "One focused hour every day", "Watching charts all day without notes", "Trading as often as possible"],
        answer: 1,
        explain: "Short, focused, consistent practice compounds.",
      },
    ],
  },

  {
    id: "demo-to-live",
    track: "mastery",
    title: "From Demo to Live",
    subtitle: "Small size, real emotions",
    minutes: 6,
    xp: 100,
    prereqs: ["practice-plan"],
    ref: "Masterclass · Demo Trading",
    objectives: ["Know what demo trading can and can't teach", "Recognize the emotions real money adds", "Scale up gradually and safely"],
    sections: [
      {
        title: "Demo is for mechanics",
        blocks: [
          {
            kind: "p",
            text: "A demo account teaches the platform, order types and your strategy's rules. What it **can't** teach is how you'll feel with real money on the line, so don't stay on demo forever.",
          },
        ],
      },
      {
        title: "What changes with real money",
        blocks: [
          {
            kind: "terms",
            items: [
              { term: "After a win", def: "Euphoria. You feel unstoppable and start risking more than your plan allows." },
              { term: "After a loss", def: "Fear. You hesitate and skip the next valid setup." },
              { term: "After several losses", def: "Anger. You revenge trade to win it back." },
            ],
          },
          {
            kind: "callout",
            tone: "warn",
            text: "These emotions show up even with tiny amounts of money. That's exactly why you go live small: to meet them while the stakes are low.",
          },
        ],
      },
      {
        title: "The ramp",
        blocks: [
          {
            kind: "steps",
            items: [
              { title: "Demo for a few months", text: "Follow your exact rules and journal every trade." },
              { title: "Go live, tiny", text: "Risk a token amount, as little as $1 per trade. The goal is executing under real pressure." },
              { title: "Track in R", text: "Judge yourself on rule-following and R, not dollars." },
              { title: "Scale gradually", text: "Only after consistent execution, step up toward 1%, and at most 2%, per trade." },
            ],
          },
          {
            kind: "scenario",
            prompt: "You've been profitable on demo for three months. What's the smartest next step?",
            choices: [
              {
                label: "Fund an account and risk 5% per trade to make up for lost time",
                verdict: "bad",
                feedback: "Real emotions plus oversized risk is the classic way new traders blow up.",
              },
              {
                label: "Go live with tiny risk and keep journaling",
                verdict: "good",
                feedback: "Exactly. Meet your emotions at low stakes, prove consistency, then scale.",
              },
              {
                label: "Stay on demo for another two years",
                verdict: "ok",
                feedback: "Safe, but demo can't teach the emotional side. Small live size teaches it with little risk.",
              },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "What can't a demo account teach you?",
        options: ["How to place orders", "Your strategy's rules", "How you react emotionally to real money", "How to read charts"],
        answer: 2,
        explain: "Emotions only show up when real money is at stake.",
      },
      {
        prompt: "After a big win, the main risk is...",
        options: ["Fear", "Euphoria leading to oversized risk", "Boredom", "Nothing"],
        answer: 1,
        explain: "Overconfidence after wins leads to breaking risk rules.",
      },
      {
        prompt: "When moving from demo to live, you should start...",
        options: ["With maximum leverage", "With tiny risk per trade", "With 10% risk per trade", "Without a journal"],
        answer: 1,
        explain: "Small size lets you learn the emotional side cheaply.",
      },
    ],
  },

  {
    id: "capstone",
    track: "mastery",
    title: "Capstone: Put It All Together",
    subtitle: "A full trade, from the weekly chart to the exit",
    minutes: 12,
    xp: 250,
    prereqs: ["reversal-combo", "pivot-entry", "demo-to-live"],
    ref: "Masterclass · Full program review",
    objectives: ["Run a complete top-down analysis", "Turn analysis into a full trade plan", "Pass the final exam"],
    sections: [
      {
        title: "The full process",
        blocks: [
          {
            kind: "steps",
            items: [
              { title: "Map the levels", text: "Monthly and weekly support and resistance. Obvious ones only." },
              { title: "Read the structure", text: "Daily trend: higher highs and lows, lower highs and lows, or a range?" },
              { title: "Wait for price to come to you", text: "No level, no trade." },
              { title: "Demand confirmation", text: "Wicks, engulfings, trend line breaks, time frame confluence." },
              { title: "Choose the strategy", text: "Trend combo, reversal combo or pivot entry." },
              { title: "Plan the numbers", text: "Stop beyond the level, target the next level, at least 1:2, sized for 1% risk." },
              { title: "Check yourself", text: "Pros and cons, argue the opposite, where is price coming from?" },
              { title: "Execute, manage, journal", text: "Follow the plan, then record everything." },
            ],
          },
        ],
      },
      {
        title: "Case study",
        blocks: [
          {
            kind: "walkthrough",
            figure: "tf-confluence",
            steps: [
              { title: "Weekly: the level", text: "Price returns to a weekly zone that was resistance last year and support twice since." },
              { title: "Daily: the reaction", text: "Two daily candles leave long lower wicks in the zone, then a bullish engulfing closes above them." },
              { title: "1H: the trigger", text: "The pullback's trend line breaks and price reclaims the 50 EMA." },
              { title: "The plan", text: "Long on the break, stop below the wicks, target the next weekly resistance at 1:3, risking 1%." },
            ],
          },
        ],
      },
      {
        title: "Decision drills",
        blocks: [
          {
            kind: "scenario",
            prompt:
              "Daily uptrend, price pulled back to support with the 50 EMA, and a bullish engulfing just closed. But the next resistance is only 1R away. Take it?",
            choices: [
              {
                label: "Yes, the setup is great",
                verdict: "bad",
                feedback: "Great setup, poor trade: there's no room. At 1:1 you need to win over half the time just to break even.",
              },
              {
                label: "No, there isn't enough reward for the risk",
                verdict: "good",
                feedback: "A trade is setup plus room to run. Pass, or wait for a break of that resistance.",
              },
              {
                label: "Yes, but move the target past resistance",
                verdict: "ok",
                feedback: "Wishful targets ignore the level in the way. If resistance breaks, a new setup can form.",
              },
            ],
          },
          {
            kind: "scenario",
            prompt: "You're up 4R this week and feel unstoppable. A B-grade setup appears. What do you do?",
            choices: [
              {
                label: "Take it at double size, you're on fire",
                verdict: "bad",
                feedback: "Euphoria talking. Your edge doesn't change because of last week.",
              },
              {
                label: "Skip it, B-grade isn't in your plan",
                verdict: "good",
                feedback: "Discipline is the same after wins as after losses.",
              },
              {
                label: "Take it at normal size",
                verdict: "ok",
                feedback: "Better than doubling, but if B-grade setups aren't in your plan, it's still a deviation.",
              },
            ],
          },
        ],
      },
      {
        title: "Graduation",
        blocks: [
          {
            kind: "callout",
            tone: "key",
            text: "Finishing this program doesn't make you a trader. Executing it with discipline, week after week, does. Keep practicing, keep journaling, and keep your risk small.",
          },
          {
            kind: "practice",
            label: "Open live charts",
            href: "/charts",
            text: "Pick three markets, do a full top-down analysis, and write a plan for each in your journal.",
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "What's the correct order of a top-down analysis?",
        options: ["5m → 1H → daily → weekly", "Weekly/monthly → daily → 1H → 5m", "Daily only", "Whatever chart is open"],
        answer: 1,
        explain: "Start with the map, finish with the trigger.",
      },
      {
        prompt: "Account $12,000, risk 1%, stop distance $3. How many shares?",
        options: ["4", "40", "120", "400"],
        answer: 1,
        explain: "$120 ÷ $3 = 40 shares.",
      },
      {
        prompt: "Which needs the most confirmation?",
        options: ["Trend combo", "Reversal combo", "A with-trend pullback", "None"],
        answer: 1,
        explain: "Reversals fight the current trend, so the evidence bar is higher.",
      },
      {
        prompt: "Bearish divergence at monthly resistance tells you to...",
        options: ["Short immediately", "Watch for price action confirmation", "Buy more", "Ignore the level"],
        answer: 1,
        explain: "Divergence is a warning. Price action is the trigger.",
      },
      {
        prompt: "Price breaks resistance and you missed it. The disciplined play is...",
        options: ["Chase it", "Wait for a retest of the broken level", "Short it", "Use max leverage"],
        answer: 1,
        explain: "The retest confirms the breakout and gives a tight stop.",
      },
      {
        prompt: "The weekly is bearish while the daily is bullish. You...",
        options: ["Buy", "Sell", "Wait for price to resolve the conflict", "Do both"],
        answer: 2,
        explain: "Conflicting time frames mean low probability. Patience.",
      },
      {
        prompt: "Yesterday: H 210, L 190, C 206. What's today's central pivot?",
        options: ["200", "202", "206", "208"],
        answer: 1,
        explain: "(210 + 190 + 206) ÷ 3 = 606 ÷ 3 = 202.",
      },
      {
        prompt: "What should you do before every single entry?",
        options: [
          "Check social media sentiment",
          "Write pros and cons and argue the opposite side",
          "Increase size if you feel confident",
          "Remove your stop-loss",
        ],
        answer: 1,
        explain: "The pre-trade ritual protects you from your own bias.",
      },
    ],
  },
];
