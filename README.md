# MERIDIAN — Trading Education & Simulated Execution Terminal

**Make your mistakes with virtual money.**
Learn how markets work, practice trading on interactive charts, and discover the mistakes holding you back. Build your skills through structured lessons, interactive simulated market replay, and personalized performance reviews.

**Learn. Practice. Review. Improve.**

## What's Inside (v3.0)

- **30-Lesson Curriculum (Levels 0–5)**: Starts with **Level 0: Absolute Foundations** (what trading is, currency pairs, pips/lots, leverage/margin, spread-adjusted P&L, candlestick basics) before advancing through Structure, Indicators, Risk Math, Liquidity/FVGs, and Systems & Execution. Every lesson features a **unique custom SVG diagram**, concrete **Worked Trade Example**, **When This Concept Fails**, and a **5-question 80%-pass Mastery Check**.
- **Fee-Inclusive Risk & Edge Tools + Trading Mistakes Lab**: Exact risk-capped position sizing (rounding contract lots down so stop-loss + fees never exceed your risk cap), strict SL/TP validation, 100-Path Monte Carlo with **90th-Pct Worst Drawdown**, and 5 interactive **Trading Mistakes Lab** comparisons.
- **Anti-Gaming 8-Factor Discipline Grading**: Validates structured pre-trade direction, entry trigger, chart alignment, and meaningful thesis (rejecting vague/nonsense notes), and displays **`Insufficient Data`** until at least 5 trades/drills exist.
- **Blind Pattern Drills (18 Curated + Procedural Generator)**: Realistic FX/Gold/Crypto/Equity prices with visible `EMA 20` warmup bars, `Beginner (Guided)`, `Intermediate (Blind)`, and `Advanced` modes.
- **Interactive Simulated Market Replay**: 10 synthetic multi-regime scenarios (including 3 `XAU/USD` Gold sessions), Blind Mode, Market & Pending Limit orders, lot sizing, interactive H-Line drawing, Full-Screen chart mode, and a `$10k–$200k` **Prop Firm Challenge** tracker.

## Running Locally

```bash
python -m http.server 8765
```

Open `http://localhost:8765` in your browser.
