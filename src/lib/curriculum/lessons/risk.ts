import type { Lesson } from "../types";

export const risk: Lesson[] = [
  {
    id: "risk-per-trade",
    track: "risk",
    title: "The 1% Rule",
    subtitle: "How to survive long enough to get good",
    minutes: 7,
    xp: 90,
    prereqs: ["welcome"],
    ref: "Masterclass · Episode 13",
    objectives: ["Explain why risk per trade matters more than win rate", "Calculate 1% of any account", "Understand the brutal math of drawdowns"],
    sections: [
      {
        title: "Risk a little, every time",
        blocks: [
          {
            kind: "p",
            text: "Professional traders risk a small, fixed slice of their account on each trade, typically **1% or less**. “Risk” means the amount you lose if your stop-loss is hit, not the size of the position.",
          },
          {
            kind: "stats",
            items: [
              { label: "Account", value: "$5,000" },
              { label: "Risk per trade", value: "1%" },
              { label: "Max loss per trade", value: "$50" },
            ],
          },
          {
            kind: "callout",
            tone: "key",
            text: "Your first job isn't to make money. It's to protect the account so you're still here when your skills catch up.",
          },
        ],
      },
      {
        title: "Losing streaks happen",
        blocks: [
          {
            kind: "p",
            text: "Even a solid strategy will eventually hit five, eight, even ten losses in a row. Drag the slider to see what a streak does at different risk levels.",
          },
          { kind: "widget", widget: "drawdown-sim" },
          {
            kind: "stats",
            items: [
              { label: "10 losses at 1%", value: "90.4%", hint: "of the account left" },
              { label: "10 losses at 5%", value: "59.9%", hint: "of the account left" },
              { label: "10 losses at 10%", value: "34.9%", hint: "of the account left" },
            ],
          },
        ],
      },
      {
        title: "Recovery is lopsided",
        blocks: [
          {
            kind: "p",
            text: "Losses and gains aren't symmetric. Lose half your account and you need to **double** what's left just to get back to even.",
          },
          {
            kind: "stats",
            items: [
              { label: "Lose 10%", value: "+11%", hint: "needed to recover" },
              { label: "Lose 25%", value: "+33%", hint: "needed to recover" },
              { label: "Lose 50%", value: "+100%", hint: "needed to recover" },
            ],
          },
          {
            kind: "check",
            question: {
              prompt: "On a $20,000 account, what's the maximum loss per trade under the 1% rule?",
              options: ["$20", "$200", "$2,000", "$1,000"],
              answer: 1,
              explain: "1% of $20,000 is $200.",
            },
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "In the 1% rule, “risk” refers to...",
        options: ["The total size of the position", "The amount lost if the stop-loss is hit", "The broker's fees", "How volatile the market is"],
        answer: 1,
        explain: "Position size can be much bigger. What's capped is the loss at your stop.",
      },
      {
        prompt: "After a 50% drawdown, what gain do you need to get back to even?",
        options: ["50%", "75%", "100%", "150%"],
        answer: 2,
        explain: "Half the money has to double to get back to where it started.",
      },
      {
        prompt: "Why do small risks matter so much?",
        options: [
          "They guarantee wins",
          "Losing streaks are inevitable, and small risk keeps them survivable",
          "Brokers require it",
          "They make trading more exciting",
        ],
        answer: 1,
        explain: "Ten straight losses at 1% leaves about 90% of the account. At 10% it leaves about 35%.",
      },
    ],
  },

  {
    id: "risk-reward",
    track: "risk",
    title: "Risk : Reward",
    subtitle: "Win less often and still come out ahead",
    minutes: 8,
    xp: 100,
    prereqs: ["risk-per-trade"],
    ref: "Masterclass · Episode 13 · Key 1",
    objectives: ["Calculate a trade's risk:reward ratio", "Know the breakeven win rate for any ratio", "Place stops and targets at logical levels"],
    sections: [
      {
        title: "Entry, stop, target",
        blocks: [
          { kind: "figure", figure: "stop-target", caption: "Risk is the distance to your stop. Reward is the distance to your target." },
          {
            kind: "p",
            text: "Every trade has three prices: the **entry**, the **stop-loss** (where you're proven wrong) and the **target** (where you take profit). Risk:reward compares the two distances.",
          },
          { kind: "formula", lines: ["R:R = (target − entry) ÷ (entry − stop)", "Entry 100 · Stop 98 · Target 106  →  1 : 3"] },
        ],
      },
      {
        title: "The magic of 1:2 and up",
        blocks: [
          { kind: "widget", widget: "rr-visualizer" },
          { kind: "formula", lines: ["Breakeven win rate = 1 ÷ (1 + R)"], note: "R is the reward multiple. At 1:2, R = 2." },
          {
            kind: "stats",
            items: [
              { label: "1 : 1", value: "50%", hint: "win rate to break even" },
              { label: "1 : 2", value: "33%", hint: "win rate to break even" },
              { label: "1 : 3", value: "25%", hint: "win rate to break even" },
            ],
          },
          {
            kind: "callout",
            tone: "key",
            text: "Aim for at least 1:2. Then you can be wrong more often than you're right and still grow the account.",
          },
        ],
      },
      {
        title: "Expectancy",
        blocks: [
          {
            kind: "p",
            text: "**Expectancy** is what you make per trade on average, measured in R (multiples of your risk). Play with win rate and R:R to see how they trade off.",
          },
          { kind: "widget", widget: "expectancy" },
          {
            kind: "callout",
            tone: "tip",
            title: "Small accounts grow on big R:R",
            text: "Risking $50 on a trade that pays 1:17 returns $850. A few high-quality, high-R:R trades do more for a small account than dozens of 1:1 scalps.",
          },
        ],
      },
      {
        title: "Where stops and targets go",
        blocks: [
          { kind: "figure", figure: "stop-placement", caption: "Stop beyond the level that proves you wrong. Target the next key level." },
          {
            kind: "list",
            items: [
              "Put the stop **beyond the level or wick** that invalidates the idea, never at a random dollar amount",
              "Put the target **just before the next key level** in your direction",
              "If the next level is too close to offer 1:2, **skip the trade**",
              "Once price has moved well in your favor, some traders move the stop to breakeven, making it a “risk-free” trade. Do it too early and normal pullbacks will knock you out",
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "Entry $50, stop $49, target $53. What's the risk:reward?",
        options: ["1 : 1", "1 : 2", "1 : 3", "3 : 1 against you"],
        answer: 2,
        explain: "Risk $1, reward $3: that's 1:3.",
        figure: "stop-target",
      },
      {
        prompt: "With a 1:2 risk:reward, what win rate do you need to break even?",
        options: ["About 25%", "About 33%", "50%", "66%"],
        answer: 1,
        explain: "1 ÷ (1 + 2) ≈ 33%.",
      },
      {
        prompt: "Where should a stop-loss go?",
        options: [
          "Wherever keeps the loss under $20",
          "Beyond the level that proves the trade idea wrong",
          "Right at the entry price",
          "There's no need for one",
        ],
        answer: 1,
        explain: "The chart decides the stop. Position size then adjusts to keep risk at 1%.",
      },
      {
        prompt: "The next resistance is only 1R above your entry. What's the disciplined choice?",
        options: ["Take it anyway", "Move the target past resistance", "Skip the trade", "Remove the stop"],
        answer: 2,
        explain: "If the room isn't there, the trade isn't there.",
      },
    ],
  },

  {
    id: "position-sizing",
    track: "risk",
    title: "Position Sizing",
    subtitle: "Turn 1% into the right number of shares or lots",
    minutes: 9,
    xp: 110,
    prereqs: ["risk-reward", "how-markets-quote"],
    ref: "Masterclass · Episode 13",
    objectives: [
      "Size a stock position from your stop distance",
      "Size a forex position in pips and lots",
      "See why the stop decides the size, not the other way round",
    ],
    sections: [
      {
        title: "The one formula",
        blocks: [
          { kind: "formula", lines: ["Position size = $ risk ÷ stop distance"] },
          {
            kind: "steps",
            items: [
              { title: "Account $10,000 · risk 1%", text: "Maximum loss on this trade: $100." },
              { title: "Entry $50.00 · stop $48.50", text: "Stop distance: $1.50 per share." },
              { title: "$100 ÷ $1.50 = 66.7", text: "Round down to 66 shares. If the stop hits, you lose about $99." },
            ],
          },
        ],
      },
      {
        title: "Forex: pips and lots",
        blocks: [
          {
            kind: "terms",
            items: [
              { term: "Standard lot", def: "100,000 units, about $10 per pip on pairs quoted in USD like EUR/USD" },
              { term: "Mini lot", def: "10,000 units, about $1 per pip" },
              { term: "Micro lot", def: "1,000 units, about $0.10 per pip" },
            ],
          },
          {
            kind: "steps",
            items: [
              { title: "Account $5,000 · risk 1%", text: "Maximum loss: $50." },
              { title: "Entry 1.0850 · stop 1.0800", text: "Stop distance: 50 pips." },
              { title: "$50 ÷ 50 pips = $1 per pip", text: "That's 1 mini lot on EUR/USD." },
            ],
          },
          {
            kind: "callout",
            tone: "tip",
            text: "Pip values differ by pair (yen pairs and crosses convert through other currencies). Work out the dollars per pip first, then let your platform or the calculator turn it into lots. With an 85-pip stop and $50 at risk, you'd want about $0.59 per pip.",
          },
        ],
      },
      {
        title: "Calculate it",
        blocks: [{ kind: "widget", widget: "position-size" }],
      },
      {
        title: "The stop decides the size",
        blocks: [
          {
            kind: "compare",
            left: { title: "Wide stop", items: ["Stop far from entry", "Smaller position", "Same $ risk"] },
            right: { title: "Tight stop", items: ["Stop close to entry", "Larger position", "Same $ risk"] },
          },
          {
            kind: "callout",
            tone: "warn",
            text: "Never shrink your stop just to fit a bigger position. Put the stop where the chart says, then size the position to match.",
          },
          {
            kind: "check",
            question: {
              prompt: "Account $8,000, risk 1%, stop distance $2.00 per share. How many shares?",
              options: ["4", "40", "400", "80"],
              answer: 1,
              explain: "1% of $8,000 = $80. $80 ÷ $2.00 = 40 shares.",
            },
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "Position size equals...",
        options: ["Account ÷ price", "$ risk ÷ stop distance", "Leverage × margin", "Target ÷ stop"],
        answer: 1,
        explain: "Decide the dollars at risk, divide by how far away the stop is.",
      },
      {
        prompt: "$50 at risk with a 25-pip stop. How much per pip?",
        options: ["$0.50", "$2", "$5", "$25"],
        answer: 1,
        explain: "$50 ÷ 25 pips = $2 per pip.",
      },
      {
        prompt: "If your stop needs to be twice as far away, your position should be...",
        options: ["Twice as big", "The same", "Half as big", "Closed"],
        answer: 2,
        explain: "Double the distance at the same dollar risk means half the size.",
      },
    ],
  },

  {
    id: "leverage-margin",
    track: "risk",
    title: "Leverage & Margin",
    subtitle: "A power tool that cuts both ways",
    minutes: 7,
    xp: 90,
    prereqs: ["position-sizing"],
    ref: "Masterclass · Episode 13",
    objectives: ["Explain leverage and margin in plain words", "See how leverage magnifies losses", "Know what to look for in a broker"],
    sections: [
      {
        title: "Borrowed buying power",
        blocks: [
          {
            kind: "p",
            text: "**Leverage** lets you control a large position with a small deposit called **margin**. At 50:1, $2,000 of margin controls a $100,000 position.",
          },
          {
            kind: "terms",
            items: [
              { term: "US retail forex", def: "Leverage is capped at 50:1 on major pairs and 20:1 on others" },
              { term: "US stocks", def: "Margin accounts typically allow 2:1 overnight, with higher intraday buying power for qualifying day traders" },
              { term: "Margin call", def: "When losses eat into your margin, the broker demands more funds or closes your positions" },
            ],
          },
        ],
      },
      {
        title: "Feel the magnifier",
        blocks: [
          { kind: "widget", widget: "leverage-sim" },
          {
            kind: "p",
            text: "At 50:1, a 1% move against a $100,000 position costs $1,000: half of the $2,000 margin, gone on a move that happens all the time.",
          },
        ],
      },
      {
        title: "Size from the stop and leverage stops mattering",
        blocks: [
          {
            kind: "callout",
            tone: "key",
            text: "If you size every trade from your stop (risking 1%), leverage only decides how much margin is tied up. The danger is using all the leverage you're offered.",
          },
        ],
      },
      {
        title: "Choosing a broker",
        blocks: [
          {
            kind: "list",
            items: [
              "Regulated where you live (in the US: NFA and CFTC for forex, SEC and FINRA for stocks)",
              "Transparent spreads, commissions and financing costs",
              "A stable platform and a free demo account",
              "Day trading rules for small margin accounts (historically the $25,000 pattern day trader minimum in the US) have been under revision, so check your broker's current requirements",
            ],
          },
          {
            kind: "check",
            question: {
              prompt: "You use 20:1 leverage but size each trade to risk 1%. What's your loss if the stop hits?",
              options: ["20% of the account", "1% of the account", "It depends on the leverage", "Nothing"],
              answer: 1,
              explain: "Risk is set by position size and stop. Leverage just affects margin.",
            },
          },
        ],
      },
    ],
    quiz: [
      {
        prompt: "With 50:1 leverage, how much margin controls a $50,000 position?",
        options: ["$100", "$1,000", "$5,000", "$50,000"],
        answer: 1,
        explain: "$50,000 ÷ 50 = $1,000.",
      },
      {
        prompt: "What's the main danger of leverage?",
        options: [
          "It makes charts harder to read",
          "Using all of it magnifies small moves into huge account losses",
          "It's illegal",
          "It slows down your platform",
        ],
        answer: 1,
        explain: "Leverage multiplies losses exactly as much as gains.",
      },
      {
        prompt: "Before trading live with any broker, you should...",
        options: ["Check regulation, costs and practice on demo", "Use the maximum leverage available", "Skip the demo", "Pick whoever has the flashiest ads"],
        answer: 0,
        explain: "Regulation, transparent costs and a demo run protect you before real money is involved.",
      },
    ],
  },
];
