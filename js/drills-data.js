window.Meridian = window.Meridian || {};

window.Meridian.Drills = (function () {
  function buildBars(prices, startPrice, vol) {
    const bars = [];
    let p = startPrice;
    for (let i = 0; i < prices.length; i++) {
      const target = prices[i];
      const open = p;
      const close = target;
      const wick = Math.max(Math.abs(close - open) * 0.45, startPrice * vol * 0.35);
      const high = Math.max(open, close) + wick * (0.5 + ((i * 7) % 5) * 0.15);
      const low = Math.max(0.0001, Math.min(open, close) - wick * (0.5 + ((i * 3) % 5) * 0.15));
      bars.push({
        idx: i,
        time: 'B' + (i + 1),
        open: +open.toFixed(2),
        high: +high.toFixed(2),
        low: +low.toFixed(2),
        close: +close.toFixed(2),
        volume: 10000 + ((i * 1937) % 9000) + (i > 38 ? 6500 : 0)
      });
      p = close;
    }
    return bars;
  }

  const DRILL_LIST = [
    {
      id: 'D1',
      title: 'Bull Flag Continuation After Impulse',
      tier: 'Beginner',
      symbol: 'NVDA · 4H',
      context: 'Strong upward impulse followed by a shallow, orderly 7-bar pullback into EMA 20 support.',
      answer: 'LONG',
      entryHint: 'Breakout above flag upper boundary ($118.40), SL below flag low ($114.20).',
      explanation: 'After a high-momentum impulse leg, shallow downward-sloping consolidation on lighter volume indicates profit-taking rather than distribution. Buyers step back in at the EMA 20.',
      bars: buildBars([
        100, 101, 100.5, 102, 103.5, 103, 105, 107.5, 110, 113, 116, 118.5, 119.2,
        118.4, 117.6, 117.1, 116.5, 116.1, 115.8, 116.2, 117.4,
        118.9, 120.5, 122.4, 124.0, 125.8, 127.2, 128.5
      ], 99.5, 0.008),
      revealStart: 21
    },
    {
      id: 'D2',
      title: 'Equal Highs Liquidity Sweep & Reclaim',
      tier: 'Advanced',
      symbol: 'EUR/USD · 1H',
      context: 'Price tested $108.00 twice (equal highs). It just spiked to $109.60 and closed sharply back at $107.40.',
      answer: 'SHORT',
      entryHint: 'Short on reclaim below $108.00, SL above sweep high $109.80, TP toward $103.50.',
      explanation: 'Stops above the obvious equal highs were harvested on the spike, followed by immediate rejection back inside the range—confirming trapped breakout buyers.',
      bars: buildBars([
        102, 104, 106, 107.9, 106.2, 104.5, 105.4, 106.8, 108.0, 106.5,
        105.1, 106.0, 107.2, 107.9, 109.4, 107.3,
        106.2, 105.0, 103.8, 102.9, 102.0, 101.4
      ], 101.5, 0.007),
      revealStart: 16
    },
    {
      id: 'D3',
      title: 'Mid-Range Choppy Equilibrium',
      tier: 'Developing',
      symbol: 'XAU/USD · 4H',
      context: 'Price is oscillating sideways in the exact middle of a $2,600–$2,660 range with overlapping wicks.',
      answer: 'WAIT',
      entryHint: 'No edge in the middle of a range. Wait for boundaries ($2,600 or $2,660).',
      explanation: 'Trading the dead center of a sideways range gives 1:1 coin-flip odds and frequent stop-outs. Professionals wait for range extremes or a confirmed breakout.',
      bars: buildBars([
        2610, 2635, 2655, 2640, 2620, 2605, 2625, 2648, 2632, 2618,
        2638, 2624, 2641, 2627, 2633, 2629,
        2636, 2622, 2642, 2619, 2635, 2628
      ], 2608, 0.004),
      revealStart: 16
    },
    {
      id: 'D4',
      title: 'Support-Turned-Resistance (S/R Flip) Short',
      tier: 'Beginner',
      symbol: 'SPY · 4H',
      context: 'Former support at $590 broke down with heavy momentum. Price has now calmly retested $589.80 with a bearish rejection.',
      answer: 'SHORT',
      entryHint: 'Short at $589.50, SL above $593.00, TP at $580.00.',
      explanation: 'Trapped longs from the $590 shelf sell to get out at breakeven on the retest, flipping old support into fresh resistance.',
      bars: buildBars([
        598, 595, 591, 590.5, 594, 592, 590.2, 593, 590.4, 587, 584, 582.5,
        584.5, 587.2, 589.7, 588.6,
        586.0, 583.5, 581.2, 579.4, 577.8, 576.5
      ], 599, 0.004),
      revealStart: 16
    },
    {
      id: 'D5',
      title: 'Double Bottom + Higher Low Reclaim',
      tier: 'Developing',
      symbol: 'BTC/USD · 4H',
      context: 'After a sharp selloff to $82,000, a second test printed a higher low at $82,600 and broke above the neckline ($85,200).',
      answer: 'LONG',
      entryHint: 'Long on neckline break/retest at $85,300, SL below $83,200.',
      explanation: 'Sellers failed to push price to a new low on the second attempt, and buyers reclaimed the intermediate swing high—confirming a Change of Character (CHoCH).',
      bars: buildBars([
        90, 88, 86, 84, 82.1, 83.8, 85.1, 84.0, 82.7, 83.6, 84.9, 86.1,
        87.4, 88.8, 90.2, 91.5, 92.4
      ], 91, 0.008),
      revealStart: 12
    },
    {
      id: 'D6',
      title: 'Parabolic Exhaustion — Do Not FOMO',
      tier: 'Master',
      symbol: 'SOL/USD · 1H',
      context: 'Price has rallied +28% in 6 straight vertical green candles far above EMA 20 with upper wicks starting to appear.',
      answer: 'WAIT',
      entryHint: 'Never chase vertical candles. Wait for pullback to structure or EMA 20.',
      explanation: 'Buying after a vertical 4× ATR extension puts your structural stop miles away while early longs are preparing to take profit.',
      bars: buildBars([
        140, 141, 142, 143, 145, 148, 153, 160, 169, 178, 181,
        175, 169, 166, 168, 164, 162
      ], 139, 0.012),
      revealStart: 11
    },
    {
      id: 'D7',
      title: 'Volatility Squeeze Expansion Breakout',
      tier: 'Developing',
      symbol: 'BTC/USD · 4H',
      context: 'Tight 10-bar compression inside a narrow $89k–$90k box just resolved with a strong-volume close at $91.2k.',
      answer: 'LONG',
      entryHint: 'Long at $91.2k, SL below box midpoint $89.4k, TP $95k+.',
      explanation: 'Volatility mean-reverts: prolonged tight compression builds stored energy that releases directionally on the first decisive range close.',
      bars: buildBars([
        86, 88, 89.5, 89.8, 89.2, 89.6, 89.4, 89.7, 89.5, 89.8, 89.6, 91.2,
        92.5, 93.8, 94.9, 96.2, 97.1
      ], 85.5, 0.006),
      revealStart: 12
    },
    {
      id: 'D8',
      title: 'Lower High Rejection in Downtrend',
      tier: 'Beginner',
      symbol: 'AMD · 1D',
      context: 'Clean downtrend of Lower Lows and Lower Highs. Price bounced weakly to EMA 20 and printed a bearish engulfing close.',
      answer: 'SHORT',
      entryHint: 'Short at $134.00, SL above Lower High $137.50, TP $126.00.',
      explanation: 'Shorting Lower Highs in an established downtrend aligns your trade with dominant institutional distribution.',
      bars: buildBars([
        148, 145, 142, 144, 140, 136, 133, 135.5, 137.2, 135.8, 133.9,
        131.5, 129.0, 127.4, 125.8, 124.5
      ], 149, 0.007),
      revealStart: 11
    },
    {
      id: 'D9',
      title: 'Failed Breakdown Trap (Bear Trap)',
      tier: 'Advanced',
      symbol: 'ETH/USD · 4H',
      context: 'Price dipped briefly below $3,100 support, triggered panic selling, then immediately snapped back above $3,135 on high volume.',
      answer: 'LONG',
      entryHint: 'Long at $3,135 reclaim, SL below trap wick $3,065.',
      explanation: 'Sellers who shorted the breakdown are now underwater and forced to cover, fueling a rapid squeeze higher.',
      bars: buildBars([
        3220, 3180, 3140, 3110, 3145, 3120, 3105, 3075, 3138,
        3175, 3210, 3255, 3290, 3320
      ], 3230, 0.006),
      revealStart: 9
    },
    {
      id: 'D10',
      title: 'Ascending Triangle Breakout',
      tier: 'Beginner',
      symbol: 'MSFT · 1D',
      context: 'Buyers stepped up with Higher Lows ($412 → $416 → $420) into flat $424 resistance, then closed cleanly at $426.',
      answer: 'LONG',
      entryHint: 'Long at $426, SL below $419.50, TP $438.',
      explanation: 'Repeated tests of $424 absorbed resting supply while rising lows proved escalating buyer urgency.',
      bars: buildBars([
        412, 418, 423.8, 416, 421, 423.9, 419.5, 422.5, 424.0, 426.2,
        429.0, 432.5, 435.0, 438.2
      ], 411, 0.004),
      revealStart: 10
    },
    {
      id: 'D11',
      title: 'Head & Shoulders Neckline Breakdown',
      tier: 'Developing',
      symbol: 'TSLA · 4H',
      context: 'Left shoulder ($255), Head ($264), Right shoulder ($254) followed by a decisive close below the $244 neckline.',
      answer: 'SHORT',
      entryHint: 'Short at $242.50, SL above $250, TP $226.',
      explanation: 'Failure to print a higher high on the right shoulder followed by a neckline break shifts structure bearish.',
      bars: buildBars([
        244, 251, 255, 248, 245, 254, 264, 253, 244.5, 251, 254, 247, 242.5,
        238, 234, 230, 227, 224
      ], 242, 0.007),
      revealStart: 13
    },
    {
      id: 'D12',
      title: 'Pre-News Whipsaw Range — Sit on Hands',
      tier: 'Master',
      symbol: 'EUR/USD · 15M',
      context: 'Minutes before FOMC/CPI, candles have tiny bodies and erratic 2-way wicks inside a tight band.',
      answer: 'WAIT',
      entryHint: 'Capital preservation is an edge. Let the event spike settle first.',
      explanation: 'Spreads widen and stop-losses suffer severe slippage during major scheduled macro releases.',
      bars: buildBars([
        105.0, 105.3, 104.8, 105.2, 104.9, 105.1, 104.95, 105.05, 105.0,
        106.2, 104.1, 105.5, 104.6, 105.2
      ], 105.0, 0.004),
      revealStart: 9
    }
  ];

  return {
    DRILL_LIST
  };
})();
