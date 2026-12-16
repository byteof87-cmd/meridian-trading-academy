window.Meridian = window.Meridian || {};

window.Meridian.Drills = (function () {
  function buildBarsWithWarmup(corePrices, startPrice, vol, decimals, revealOffsetFromEnd) {
    const dec = decimals !== undefined ? decimals : 2;
    const warmupCount = 16;
    const leadPrices = [];
    let w = startPrice * (1 - vol * 1.8);
    const step = (startPrice - w) / warmupCount;
    for (let i = 0; i < warmupCount; i++) {
      const jitter = ((i % 3) - 1) * startPrice * vol * 0.35;
      leadPrices.push(+(w + step * i + jitter).toFixed(dec));
    }

    const allPrices = leadPrices.concat(corePrices);
    const bars = [];
    let p = leadPrices[0] * (1 - vol * 0.2);

    for (let i = 0; i < allPrices.length; i++) {
      const target = allPrices[i];
      const open = p;
      const close = target;
      const wick = Math.max(Math.abs(close - open) * 0.45, startPrice * vol * 0.35);
      const high = Math.max(open, close) + wick * (0.5 + ((i * 7) % 5) * 0.15);
      const low = Math.max(0.0001, Math.min(open, close) - wick * (0.5 + ((i * 3) % 5) * 0.15));
      bars.push({
        idx: i,
        time: 'B' + (i + 1),
        open: +open.toFixed(dec),
        high: +high.toFixed(dec),
        low: +low.toFixed(dec),
        close: +close.toFixed(dec),
        volume: 10000 + ((i * 1937) % 9000) + (i > allPrices.length - revealOffsetFromEnd ? 5500 : 0)
      });
      p = close;
    }

    return {
      bars,
      revealStart: allPrices.length - revealOffsetFromEnd
    };
  }

  function makeDrill(cfg) {
    const built = buildBarsWithWarmup(cfg.prices, cfg.prices[0], cfg.vol || 0.005, cfg.decimals || 2, cfg.revealTail || 5);
    return Object.assign({}, cfg, {
      decimals: cfg.decimals || 2,
      bars: built.bars,
      revealStart: built.revealStart
    });
  }

  const DRILL_LIST = [
    makeDrill({
      id: 'D1', tier: 'Beginner', symbol: 'XAU/USD · 4H', decimals: 2, vol: 0.005, revealTail: 6,
      blindHeader: 'Blind Chart #01 · XAU/USD · 4H',
      blindContext: 'Evaluate the recent impulse, current retracement structure, and EMA 20 alignment before deciding.',
      revealedPattern: 'Bull Flag Continuation After Impulse',
      hint: 'Notice how the pullback candles are shallow and orderly above the rising blue EMA 20.',
      answer: 'LONG',
      entryHint: 'Enter above flag upper boundary ($2,638), SL below flag low ($2,626).',
      explanation: 'After a high-momentum impulse leg, shallow consolidation on lighter volume indicates profit-taking rather than distribution. Buyers step back in at EMA 20.',
      prices: [2580,2585,2583,2590,2598,2595,2604,2614,2624,2632,2639,2641,2637,2634,2631,2629,2628,2630,2635,2642,2648,2655,2662,2668]
    }),
    makeDrill({
      id: 'D2', tier: 'Advanced', symbol: 'EUR/USD · 1H', decimals: 4, vol: 0.0018, revealTail: 6,
      blindHeader: 'Blind Chart #02 · EUR/USD · 1H',
      blindContext: 'Price just probed above a prior resistance area (1.0580) and printed a sharp close. Assess acceptance vs rejection.',
      revealedPattern: 'Equal Highs Liquidity Sweep & Reclaim',
      hint: 'Look at the two prior swing highs at 1.0580 and how the latest bar closed back below.',
      answer: 'SHORT',
      entryHint: 'Short on reclaim below 1.0580, SL above sweep wick 1.0598, TP toward 1.0515.',
      explanation: 'Stops above equal highs were harvested on the spike to 1.0594, followed by immediate rejection back inside the range—trapping breakout buyers.',
      prices: [1.0520,1.0540,1.0560,1.0579,1.0562,1.0545,1.0554,1.0568,1.0580,1.0565,1.0551,1.0560,1.0572,1.0579,1.0594,1.0573,1.0562,1.0550,1.0538,1.0529,1.0520,1.0514]
    }),
    makeDrill({
      id: 'D3', tier: 'Developing', symbol: 'XAU/USD · 1H', decimals: 2, vol: 0.004, revealTail: 6,
      blindHeader: 'Blind Chart #03 · XAU/USD · 1H',
      blindContext: 'Assess whether price is at a high-reward boundary or in equilibrium.',
      revealedPattern: 'Mid-Range Choppy Equilibrium (No Edge)',
      hint: 'Compare current price against the upper ($2,655) and lower ($2,605) boundaries.',
      answer: 'WAIT',
      entryHint: 'No edge in the middle of a range. Wait for boundaries ($2,605 or $2,655).',
      explanation: 'Trading the dead center of a sideways range offers ~1:1 coin-flip odds and frequent whipsaws. Standing aside preserves capital.',
      prices: [2610,2635,2655,2640,2620,2605,2625,2648,2632,2618,2638,2624,2641,2627,2633,2629,2636,2622,2642,2619,2635,2628]
    }),
    makeDrill({
      id: 'D4', tier: 'Beginner', symbol: 'SPY · 4H', decimals: 2, vol: 0.004, revealTail: 6,
      blindHeader: 'Blind Chart #04 · SPY · 4H',
      blindContext: 'A prior horizontal shelf broke earlier in the sequence; price has now returned to that area.',
      revealedPattern: 'Support-Turned-Resistance (S/R Flip) Short',
      hint: 'Watch how $590 acted as a floor earlier and is now rejecting from below.',
      answer: 'SHORT',
      entryHint: 'Short at $589.50, SL above $593.00, TP at $580.00.',
      explanation: 'Trapped longs from the $590 shelf sell to exit at breakeven on the retest, flipping old support into fresh resistance.',
      prices: [598,595,591,590.5,594,592,590.2,593,590.4,587,584,582.5,584.5,587.2,589.7,588.6,586.0,583.5,581.2,579.4,577.8,576.5]
    }),
    makeDrill({
      id: 'D5', tier: 'Developing', symbol: 'BTC/USD · 4H', decimals: 2, vol: 0.008, revealTail: 5,
      blindHeader: 'Blind Chart #05 · BTC/USD · 4H',
      blindContext: 'Review the two recent swing lows and the latest close relative to the intermediate swing high.',
      revealedPattern: 'Double Bottom + Higher Low CHoCH',
      hint: 'Notice the second low held higher than the first, followed by a structural break upward.',
      answer: 'LONG',
      entryHint: 'Long on neckline break/retest at 85.3, SL below 83.2.',
      explanation: 'Sellers failed to make a new low on the second test, and buyers reclaimed the intermediate swing high—confirming a Change of Character.',
      prices: [90000,88000,86000,84000,82100,83800,85100,84000,82700,83600,84900,86100,87400,88800,90200,91500,92400]
    }),
    makeDrill({
      id: 'D6', tier: 'Systems', symbol: 'SOL/USD · 1H', decimals: 2, vol: 0.010, revealTail: 6,
      blindHeader: 'Blind Chart #06 · SOL/USD · 1H',
      blindContext: 'Evaluate extension from the 20 EMA and where a logical stop-loss would have to sit.',
      revealedPattern: 'Parabolic Exhaustion — Do Not Chase',
      hint: 'Calculate how far price is above EMA 20 after 6 consecutive vertical bars.',
      answer: 'WAIT',
      entryHint: 'Never chase vertical 4× ATR extensions. Wait for a pullback to structure.',
      explanation: 'Buying after a vertical multi-ATR run puts your structural stop miles away while early longs take profit.',
      prices: [140,141,142,143,145,148,153,160,169,178,181,175,169,166,168,164,162]
    }),
    makeDrill({
      id: 'D7', tier: 'Developing', symbol: 'BTC/USD · 4H', decimals: 2, vol: 0.006, revealTail: 5,
      blindHeader: 'Blind Chart #07 · BTC/USD · 4H',
      blindContext: 'Observe the volatility profile over the last 10 bars and the latest closing bar.',
      revealedPattern: 'Volatility Squeeze Expansion Breakout',
      hint: 'Tight 9-bar compression just resolved with a strong close outside the box.',
      answer: 'LONG',
      entryHint: 'Long at 91,200, SL below box midpoint 89,400, TP 95,000+.',
      explanation: 'Volatility cycles between compression and expansion; a decisive close out of a tight box signals directional release.',
      prices: [86000,88000,89500,89800,89200,89600,89400,89700,89500,89800,89600,91200,92500,93800,94900,96200,97100]
    }),
    makeDrill({
      id: 'D8', tier: 'Beginner', symbol: 'AMD · 1D', decimals: 2, vol: 0.007, revealTail: 5,
      blindHeader: 'Blind Chart #08 · AMD · 1D',
      blindContext: 'Read the sequence of swing highs and lows alongside the EMA 20 slope.',
      revealedPattern: 'Lower High Rejection in Downtrend',
      hint: 'The trend is printing Lower Lows and Lower Highs beneath a falling EMA 20.',
      answer: 'SHORT',
      entryHint: 'Short at $134.00, SL above Lower High $137.50, TP $126.00.',
      explanation: 'Shorting Lower Highs in an established downtrend aligns your trade with dominant institutional distribution.',
      prices: [148,145,142,144,140,136,133,135.5,137.2,135.8,133.9,131.5,129.0,127.4,125.8,124.5]
    }),
    makeDrill({
      id: 'D9', tier: 'Advanced', symbol: 'ETH/USD · 4H', decimals: 2, vol: 0.006, revealTail: 5,
      blindHeader: 'Blind Chart #09 · ETH/USD · 4H',
      blindContext: 'Price briefly broke below prior swing support and just printed a strong closing bar.',
      revealedPattern: 'Failed Breakdown (Bear Trap Reclaim)',
      hint: 'Notice how quickly price reclaimed $3,135 after dipping below $3,100.',
      answer: 'LONG',
      entryHint: 'Long at $3,138 reclaim, SL below trap wick $3,065.',
      explanation: 'Sellers who shorted the breakdown are trapped underwater and forced to cover, fueling a squeeze higher.',
      prices: [3220,3180,3140,3110,3145,3120,3105,3075,3138,3175,3210,3255,3290,3320]
    }),
    makeDrill({
      id: 'D10', tier: 'Beginner', symbol: 'MSFT · 1D', decimals: 2, vol: 0.004, revealTail: 4,
      blindHeader: 'Blind Chart #10 · MSFT · 1D',
      blindContext: 'Compare the sequence of swing lows against the flat overhead resistance.',
      revealedPattern: 'Ascending Triangle Breakout',
      hint: 'Buyers are stepping up at Higher Lows into $424 resistance, and just closed at $426.',
      answer: 'LONG',
      entryHint: 'Long at $426, SL below $419.50, TP $438.',
      explanation: 'Repeated tests of $424 absorbed resting supply while rising lows proved escalating buyer urgency.',
      prices: [412,418,423.8,416,421,423.9,419.5,422.5,424.0,426.2,429.0,432.5,435.0,438.2]
    }),
    makeDrill({
      id: 'D11', tier: 'Developing', symbol: 'TSLA · 4H', decimals: 2, vol: 0.007, revealTail: 5,
      blindHeader: 'Blind Chart #11 · TSLA · 4H',
      blindContext: 'Analyze the three recent swing peaks and the latest close relative to the $244 shelf.',
      revealedPattern: 'Head & Shoulders Neckline Breakdown',
      hint: 'The right shoulder failed to make a new high and price just closed below $244.',
      answer: 'SHORT',
      entryHint: 'Short at $242.50, SL above $250, TP $226.',
      explanation: 'Failure to print a higher high on the right shoulder followed by a neckline break shifts structure bearish.',
      prices: [244,251,255,248,245,254,264,253,244.5,251,254,247,242.5,238,234,230,227,224]
    }),
    makeDrill({
      id: 'D12', tier: 'Systems', symbol: 'XAU/USD · 15M', decimals: 2, vol: 0.002, revealTail: 5,
      blindHeader: 'Blind Chart #12 · XAU/USD · 15M',
      blindContext: 'Candles are tiny, overlapping, and minutes ahead of a major scheduled CPI release.',
      revealedPattern: 'Pre-News Compression — Sit on Hands',
      hint: 'Ask whether spreads and event slippage allow a clean structural stop right now.',
      answer: 'WAIT',
      entryHint: 'Capital preservation is an edge. Let the event spike settle first.',
      explanation: 'Spreads widen and stops suffer severe slippage during major scheduled macro releases.',
      prices: [2640,2641.2,2639.5,2640.8,2639.9,2640.5,2640.1,2640.4,2640.0,2654.0,2628.0,2646.0,2635.0,2642.0]
    }),
    makeDrill({
      id: 'D13', tier: 'Developing', symbol: 'XAU/USD · 4H', decimals: 2, vol: 0.004, revealTail: 4,
      blindHeader: 'Blind Chart #13 · XAU/USD · 4H',
      blindContext: 'Price rallied, pulled back sharply, and is now forming a flat floor while printing Lower Highs.',
      revealedPattern: 'Descending Triangle Breakdown',
      hint: 'Look at the Lower Highs pressing down into the $2,610 support shelf.',
      answer: 'SHORT',
      entryHint: 'Short on close below $2,610 ($2,606), SL above $2,619.',
      explanation: 'Each bounce off $2,610 is weaker than the last, absorbing resting bids until support snaps.',
      prices: [2635,2622,2611,2626,2619,2610.5,2618,2614,2610.2,2605.5,2598,2590,2583,2576]
    }),
    makeDrill({
      id: 'D14', tier: 'Advanced', symbol: 'GBP/USD · 1H', decimals: 4, vol: 0.0018, revealTail: 4,
      blindHeader: 'Blind Chart #14 · GBP/USD · 1H',
      blindContext: 'Price swept below an obvious double bottom at 1.2600 and closed strongly back at 1.2625.',
      revealedPattern: 'Sell-Side Liquidity Sweep & Reclaim',
      hint: 'Compare the sweep low (1.2570) with the immediate reclaim back above 1.2600.',
      answer: 'LONG',
      entryHint: 'Long 1.2625, SL below 1.2565, TP 1.2750.',
      explanation: 'Sell stops below equal lows were triggered and absorbed, trapping late breakdown shorts.',
      prices: [1.2700,1.2650,1.2600,1.2660,1.2630,1.2600,1.2640,1.2570,1.2625,1.2660,1.2700,1.2740,1.2780]
    }),
    makeDrill({
      id: 'D15', tier: 'Beginner', symbol: 'NVDA · 1D', decimals: 2, vol: 0.006, revealTail: 4,
      blindHeader: 'Blind Chart #15 · NVDA · 1D',
      blindContext: 'An established uptrend pulled back to EMA 20 and printed a higher low.',
      revealedPattern: 'EMA 20 Trend Pullback Continuation',
      hint: 'Trend is clearly HH/HL and buyers defended the rising EMA 20.',
      answer: 'LONG',
      entryHint: 'Long $138.40, SL $135.80, TP $144.00.',
      explanation: 'Joining an established uptrend at dynamic EMA 20 support offers favorable reward-to-risk.',
      prices: [124,127,130,133,136,139,141,139.5,138.2,137.8,138.6,140.5,142.8,144.9,146.5]
    }),
    makeDrill({
      id: 'D16', tier: 'Developing', symbol: 'SPY · 1H', decimals: 2, vol: 0.002, revealTail: 4,
      blindHeader: 'Blind Chart #16 · SPY · 1H',
      blindContext: 'Evaluate the size and overlap of the last 8 candles.',
      revealedPattern: 'Tight Inside-Bar Chop — Wait for Resolution',
      hint: 'Both bulls and bears are printing overlapping wicks with zero directional displacement.',
      answer: 'WAIT',
      entryHint: 'Wait for a clean candle close outside the 594–596 box.',
      explanation: 'Entering inside overlapping barbed-wire chop invites random stop-outs in both directions.',
      prices: [595,595.8,594.4,595.5,594.6,595.4,594.7,595.3,594.8,595.2,594.9,595.4,594.5]
    }),
    makeDrill({
      id: 'D17', tier: 'Advanced', symbol: 'XAU/USD · 4H', decimals: 2, vol: 0.004, revealTail: 4,
      blindHeader: 'Blind Chart #17 · XAU/USD · 4H',
      blindContext: 'After a strong breakdown leg, price bounced slowly for 5 bars into the origin candle.',
      revealedPattern: 'Bearish Flag / Order Block Retest',
      hint: 'Compare the steep red impulse leg with the weak, overlapping 5-bar bounce.',
      answer: 'SHORT',
      entryHint: 'Short at $2,642 rejection, SL above $2,652, TP $2,615.',
      explanation: 'Weak counter-trend bounces after impulsive selling typically resolve in trend continuation.',
      prices: [2670,2665,2658,2648,2636,2628,2631,2635,2638,2641,2639,2632,2624,2616,2609]
    }),
    makeDrill({
      id: 'D18', tier: 'Systems', symbol: 'BTC/USD · 1H', decimals: 2, vol: 0.008, revealTail: 4,
      blindHeader: 'Blind Chart #18 · BTC/USD · 1H',
      blindContext: 'Price spiked straight down into support and immediately snapped back above the breakdown level.',
      revealedPattern: 'V-Shape Capitulation Sweep',
      hint: 'Look at the aggressive reclaim candle closing back above 88,500 after the panic flush.',
      answer: 'LONG',
      entryHint: 'Long 88,900, SL below flush wick 86,200, TP 93,500.',
      explanation: 'Forced long liquidations create a vacuum that snaps back violently once sellers exhaust.',
      prices: [92000,91000,90000,89200,88600,86500,89000,90400,91800,93100,94000]
    })
  ];

  function generateRandomDrill(seed) {
    const s = seed || Math.floor(Math.random() * 900000) + 1000;
    const type = s % 3;
    let prices = [];
    let answer = 'LONG';
    let pattern = '';
    let explanation = '';
    if (type === 0) {
      prices = [100,102,104,107,110,113,115,114,113.2,112.6,112.3,113.5,115.2,117.4,119.5,121.2];
      answer = 'LONG';
      pattern = 'Generated Trend Pullback Continuation';
      explanation = 'Orderly pullback after an upward impulse held Higher-Low support and resumed higher.';
    } else if (type === 1) {
      prices = [120,118,115,112,109,107,108.5,110.2,111.0,109.4,107.2,105.0,103.1,101.5];
      answer = 'SHORT';
      pattern = 'Generated Lower-High Continuation';
      explanation = 'Counter-trend bounce stalled at a Lower High beneath resistance and resumed the downtrend.';
    } else {
      prices = [105,107,104,106.5,104.5,106.2,104.8,106.0,105.1,105.9,104.9,105.7,105.0];
      answer = 'WAIT';
      pattern = 'Generated Sideways Chop (No Edge)';
      explanation = 'Overlapping candles in the middle of a tight range provide no asymmetric reward-to-risk.';
    }
    const jitter = ((s % 17) - 8) * 0.08;
    prices = prices.map((p, i) => +(p + jitter * (i % 3 === 0 ? 0.5 : 0)).toFixed(2));
    return makeDrill({
      id: 'GEN-' + s,
      tier: 'Blind',
      symbol: 'SYNTH · 4H',
      decimals: 2,
      vol: 0.005,
      revealTail: 5,
      blindHeader: 'Generated Blind Chart #' + (s % 999),
      blindContext: 'Unseen generated sequence. Evaluate structure, EMA 20, and whether an asymmetric trade exists.',
      revealedPattern: pattern,
      hint: 'Check whether swing highs/lows are trending or overlapping sideways.',
      answer,
      entryHint: answer === 'WAIT' ? 'Stand aside until price breaks range cleanly.' : 'Align with dominant impulse and place stop beyond the recent swing.',
      explanation,
      prices
    });
  }

  return {
    DRILL_LIST,
    generateRandomDrill
  };
})();
