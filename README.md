# TradePro

A beginner-friendly, password-protected learning platform for day trading. It teaches through an interactive lesson map, live candlestick charts, hands-on calculators and practice games.

> Educational use only. Nothing in this app is financial advice.

## What's inside

- **Learning map.** 33 lessons across 9 tracks, laid out as a skill tree. Lessons unlock when their prerequisites are done, and several branches are open at once so learners can choose a direction. Free-roam mode unlocks everything.
- **Lessons.** Step-through sections with animated chart walkthroughs, interactive widgets, knowledge checks, scenarios and a quiz. Passing the quiz earns XP and unlocks the next lessons.
- **Live charts.** Candlestick charts for stocks, indices, crypto, forex and futures. They include EMAs, RSI, volume, pivot points, auto-detected support and resistance, levels you draw yourself, and a coach panel that reads the chart in plain English. Crypto streams in real time over a WebSocket. Other markets refresh on a timer.
- **Practice arena.**
  - Replay trainer: trade real price history bar by bar.
  - Pattern trainer: name the candle or chart pattern.
  - Level spotter: find the hidden support or resistance level.
- **Tools.** Position size, pip value, risk-reward, expectancy, drawdown, leverage, pivots, confluence and more.
- **Journal.** Log trades with a pre-trade checklist, emotions and notes. Results are tracked in R with an equity curve. You can also write a personal trading plan.
- **Glossary.** 73 trading terms in plain English, each linked to the lesson that teaches it.
- **Progress.** XP, levels, streaks and achievements, saved in the browser.
- **Settings.** Display name, green/red or monochrome candles, free-roam, reduced motion, and backup export and import.

## Running locally

Requires Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # then set SITE_PASSWORD (and optionally AUTH_SECRET)
npm run dev
```

Open http://localhost:3000 and enter the password from `.env.local`.

## Environment variables

| Name            | Required | Purpose                                                                       |
| --------------- | -------- | ----------------------------------------------------------------------------- |
| `SITE_PASSWORD` | yes      | The shared password people type to get in.                                    |
| `AUTH_SECRET`   | no       | Extra secret mixed into the login cookie signature. Use a long random string. |

Changing either value signs everyone out. Without `SITE_PASSWORD`, nobody can sign in.

## Deploying to Vercel

1. Push this repository to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository. The defaults for Next.js are correct.
3. Under **Settings → Environment Variables**, add `SITE_PASSWORD` (and `AUTH_SECRET` if you like) for Production and Preview.
4. Deploy, then share the URL and the password.

Every push to the main branch redeploys automatically.

## Market data

- Stocks, indices, forex and futures come from Yahoo Finance's public chart endpoint. Crypto candles come from Coinbase, plus Coinbase's public WebSocket for live ticks. No API keys are needed.
- Responses are cached briefly on the server to stay well within rate limits.
- If a provider is unavailable (for example, rate limiting from a cloud host), the app falls back to clearly labeled simulated data so lessons and practice still work.
- Stock data outside market hours shows the last session.

## Tech

Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS 4, Motion, Zustand and TradingView Lightweight Charts.

## Content

The lesson text, figures and exercises are original material written for this app. Course source files kept locally for reference (`Training Assets*/`) are excluded from git.
