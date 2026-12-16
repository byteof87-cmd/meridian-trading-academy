# MERIDIAN — Trading Mastery & Execution Terminal

An interactive, zero-dependency trading education and paper-trading web application designed to take traders from **Beginner** market mechanics to **Master** statistical edge and risk execution.

## Features

1. **Overview Dashboard**: Mastery rank progress ring, 6-KPI performance strip (Equity, Net P&L, Win Rate, Profit Factor, Expectancy in R, Discipline Score), Equity Curve canvas, and Next Recommended Lesson.
2. **Trading Mastery Academy (20 Lessons, 5 Tiers)**:
   - **Tier 1 (Beginner)**: Order Mechanics, Candlesticks, Market Structure (BOS/CHoCH), S/R Flips.
   - **Tier 2 (Developing)**: EMAs, Volume & RSI Divergence, ATR & Bollinger Squeezes, Chart Patterns & Traps.
   - **Tier 3 (Intermediate)**: Drawdown Asymmetry, R-Multiples & Expectancy, Dynamic Position Sizing, Structural Stops.
   - **Tier 4 (Advanced)**: Liquidity Pools & Stop Sweeps, Order Blocks & FVGs, Multi-Timeframe Execution, Macro & Sessions.
   - **Tier 5 (Master)**: Trading Playbooks, Psychology & Tilt Circuit Breakers, Variance & Risk of Ruin, Execution Auditing.
   - Each lesson includes custom SVG concept diagrams, actionable rules, common traps, a 3-question Mastery Check quiz, and a **"Practice This Concept in Trading Lab"** launcher.
3. **Interactive Trading Lab**: Bar-by-bar OHLCV market replay across 5 curated scenarios (plus randomized market generation), technical overlays (`EMA 20/50/200`, `Bollinger Bands`, `S/R Zones`, `RSI`, `MACD`), dynamic risk-based position sizing, live SL/TP simulation, and automatic Trade Journal logging.
4. **Risk & Edge Tools**: Position Size & Fee Calculator, Interactive Win-Rate × R:R Expectancy Heatmap, and a 100-Path × 100-Trade Monte Carlo Variance Simulator.
5. **Trade Journal & Execution Audit**: Filterable trade ledger, Setup & Emotion analytics, manual `+ Log Trade` modal, and CSV export.
6. **Pattern Drills**: 12 interactive chart-reading drills (`LONG` / `SHORT` / `WAIT`) with bar-by-bar future reveal and institutional explanations.

## Keyboard Shortcuts

- `1` – `6`: Switch between Overview, Academy, Trading Lab, Risk & Edge, Trade Journal, and Pattern Drills.
- `Space`: Step +1 bar forward when in the Trading Lab.
- `Esc`: Close open modals or mobile navigation drawer.

## Running Locally

Because this app uses zero build steps, serve the directory with Python:

```bash
python -m http.server 8765
```

Then open `http://localhost:8765` in your browser.
