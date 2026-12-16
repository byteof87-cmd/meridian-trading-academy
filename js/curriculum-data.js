window.Meridian = window.Meridian || {};

window.Meridian.Curriculum = (function () {
  const TIERS = [
    { tier: 0, label: 'Foundations', subtitle: 'Absolute Beginner Essentials' },
    { tier: 1, label: 'Beginner', subtitle: 'Market Mechanics & Structure' },
    { tier: 2, label: 'Developing', subtitle: 'Indicators, Momentum & Patterns' },
    { tier: 3, label: 'Intermediate', subtitle: 'Risk, Expectancy & Sizing' },
    { tier: 4, label: 'Advanced', subtitle: 'Liquidity, Order Flow & MTF' },
    { tier: 5, label: 'Systems & Execution', subtitle: 'Playbooks, Psychology & Variance' }
  ];

  const CORE_LESSONS = [
    // ---------------- TIER 1: BEGINNER ----------------
    {
      id: 'L1', tier: 1, tierLabel: 'Beginner',
      title: 'Market Mechanics, Bid/Ask Spread & Order Types',
      duration: '8 min', diagramType: 'order_book',
      summary: 'How liquidity, bid/ask spreads, market orders, limit orders, and stop orders actually execute on an order book.',
      sections: [
        {
          heading: 'Why Price Moves: Liquidity & Aggression',
          body: 'Every trade requires a buyer and a seller. Resting limit orders form the order book (liquidity), while market orders consume that liquidity immediately. Price ticks up when aggressive buyers clear all resting asks at the current level.',
          bullets: [
            'Bid = highest price a buyer is currently willing to pay.',
            'Ask = lowest price a seller is currently willing to accept.',
            'Spread = Ask minus Bid; your immediate transaction cost on market orders.'
          ]
        },
        {
          heading: 'Order Types & Stop Execution Reality',
          body: 'Limit orders control your fill price (maker), whereas Market and Stop-Market orders prioritize execution speed (taker). Important: once triggered, a Stop-Market order becomes a standard market order—during news gaps or thin liquidity, your actual fill price can slip substantially worse than your stop trigger.'
        }
      ],
      workedExample: 'XAU/USD quotes Bid $2,640.00 / Ask $2,640.35 (spread $0.35). A Buy Limit at $2,638.00 waits for sellers; a Market Buy fills at $2,640.35 and starts -$0.35/oz.',
      failureCase: 'Using a Stop-Limit exit during a CPI gap: price jumps from $2,642 straight to $2,635, skipping your $2,640 limit—leaving you unfilled and still exposed.',
      rules: [
        'Use Limit orders when entering at planned pullback levels or taking profit into liquidity.',
        'Always place a hard Stop-Market order for protection, understanding slippage risk during gaps.',
        'Avoid trading illiquid rollover hours when spreads widen 3x–5x.'
      ],
      pitfalls: [
        'Assuming a Stop-Market guarantees your exact stop price during fast volatility.',
        'Confusing a Stop-Limit with a Stop-Market on protective exits.'
      ],
      labPreset: { scenarioId: 'xau_london', indicators: ['SR'] },
      quiz: [
        { q: 'Which order type guarantees fill price (or better) but does NOT guarantee execution?', options: ['Market Order', 'Limit Order', 'Stop-Market Order'], answerIdx: 1, explanation: 'A Limit Order only executes at your specified price or better; if price never reaches it, it remains unfilled.' },
        { q: 'In XAU/USD quoting $2,640.00 / $2,640.40, what happens immediately when you click Market Buy?', options: ['You fill at $2,640.00 with zero cost', 'You fill at $2,640.40, starting -$0.40/oz down due to the spread', 'Your order waits in the book until a seller lowers their ask'], answerIdx: 1, explanation: 'Market buyers cross the spread and hit the Ask ($2,640.40).' },
        { q: 'How does a Stop-Market order behave during a sudden price gap?', options: ['It always fills at your exact trigger price', 'It converts to a market order and can suffer significant slippage past your trigger', 'It cancels automatically'], answerIdx: 1, explanation: 'Stop-Market prioritizes getting out over exact price, so gaps cause slippage.' },
        { q: 'Why can a Stop-Limit protective exit be dangerous in fast markets?', options: ['Price can gap past your limit price, leaving your losing position open', 'It charges 10x commission', 'It turns into a Buy order'], answerIdx: 0, explanation: 'If price skips past the limit price, the Stop-Limit will not fill.' },
        { q: 'What forms the resting liquidity on an order book?', options: ['Market orders', 'Resting Limit orders waiting at various price levels', 'Moving averages'], answerIdx: 1, explanation: 'Limit orders sit on the book providing depth for market orders.' }
      ]
    },
    {
      id: 'L2', tier: 1, tierLabel: 'Beginner',
      title: 'Reading Candlesticks, Wicks & Rejection',
      duration: '9 min', diagramType: 'candlestick',
      summary: 'Decode buyer-seller battles inside every candle: body size, wick rejection, and why location and trend context matter.',
      sections: [
        {
          heading: 'Anatomy of a Candlestick',
          body: 'A single candlestick compresses four data points—Open, High, Low, Close—into an auction summary. A large body reflects directional conviction; long wicks reveal failed pushes and aggressive counter-flow.',
          bullets: [
            'Upper wick = buyers probed higher, but sellers overwhelmed them before the close.',
            'Lower wick = sellers drove price down, but buyers absorbed supply and reclaimed the level.'
          ]
        },
        {
          heading: 'Context Determines Edge—Not Pattern Names',
          body: 'A hammer candle in the middle of a choppy range carries little directional edge on its own. That same hammer sweeping a higher-timeframe support level on rising volume is statistically stronger because resting demand and trapped shorts align—yet any single candle pattern still fails frequently in shifting regimes and always requires a hard stop.'
        }
      ],
      workedExample: 'XAU/USD drops into $2,620 support, wicks down to $2,614, and closes the 4H candle at $2,623. Entry Long at $2,623, SL below the wick at $2,612 ($11 risk), Target $2,645 (+2.0R).',
      failureCase: 'A textbook bullish pin bar forms in the middle of a steep 1H downtrend without touching any prior demand level. Sellers absorb the bounce on the next bar and break the wick low.',
      rules: [
        'Wait for the candle to close before acting on a rejection wick.',
        'Only trade pin bars and engulfing candles at key structural levels with clear invalidation.'
      ],
      pitfalls: [
        'Memorizing obscure candle names without checking trend, location, or volume.',
        'Entering mid-candle before the close, only to watch the rejection wick disappear.'
      ],
      labPreset: { scenarioId: 'eurusd_sweep', indicators: ['SR'] },
      quiz: [
        { q: 'A 4H candle prints a long lower wick at $2,614 and closes at $2,623 inside a sideways chop. Why is this setup lower quality?', options: ['Long lower wicks are always bearish', 'Without a key structural level or trend context, single-candle shapes lack directional edge', '4H candles cannot show buyer absorption'], answerIdx: 1, explanation: 'Edge comes from rejection occurring at an established support/liquidity level.' },
        { q: 'Why do disciplined traders wait for a candle close before entering on a pin bar?', options: ['Intracandle price action can erase a wick before the period finishes', 'Brokers disallow entries during an open candle', 'Spread is always zero at candle close'], answerIdx: 0, explanation: 'A sharp reversal wick mid-bar can turn into a full red breakdown bar by the close.' },
        { q: 'If you enter Long on a bullish engulfing candle at support, where does logical thesis invalidation sit?', options: ['At the midpoint of the engulfing body', 'Below the swing/engulfing low where buyers proved they lost control', 'At a fixed 10-pip distance regardless of volatility'], answerIdx: 1, explanation: 'Breaking below the engulfing low invalidates the buyer absorption thesis.' },
        { q: 'What does a long upper wick at major resistance communicate?', options: ['Buyers attempted higher prices but sellers pushed price back down before the close', 'Zero volume traded at the highs', 'A guaranteed 10% crash next bar'], answerIdx: 0, explanation: 'Upper wicks reflect rejected buying attempts.' },
        { q: 'When comparing two candles with identical bodies, which shows stronger seller rejection?', options: ['One with a huge lower wick', 'One with a huge upper wick at resistance', 'One with zero wicks'], answerIdx: 1, explanation: 'A large upper wick at resistance shows sellers aggressively rejected higher prices.' }
      ]
    },
    {
      id: 'L3', tier: 1, tierLabel: 'Beginner',
      title: 'Market Structure: Trends & Break of Structure (BOS)',
      duration: '10 min', diagramType: 'bos_structure',
      summary: 'Identify uptrends (HH/HL), downtrends (LH/LL), Break of Structure (BOS), and Change of Character (CHoCH).',
      sections: [
        {
          heading: 'The Skeleton of Price Action',
          body: 'Before adding any indicator, read swing structure. An uptrend is defined by Higher Highs (HH) and Higher Lows (HL). A downtrend prints Lower Highs (LH) and Lower Lows (LL).',
          bullets: [
            'Break of Structure (BOS): price closes beyond the prior trend swing high/low, confirming continuation.',
            'Change of Character (CHoCH): price breaks the most recent counter-trend swing, warning of a potential shift.'
          ]
        }
      ],
      workedExample: 'NVDA prints HH at $135, pulls back to HL at $129, then closes above $135 (BOS). Waiting for the next pullback to $134 with SL at $128.50 targets $145 (+2.0R).',
      failureCase: 'Wick-only breakouts: price pokes $0.30 above the prior HH intrabar, then closes back below it. Treating a wick poke as BOS leads to buying the top of a bull trap.',
      rules: ['Require a candle body close to confirm a valid Break of Structure.', 'Longs belong at Higher Lows; shorts belong at Lower Highs.'],
      pitfalls: ['Shorting every green candle in a strong uptrend because it "looks expensive".', 'Mistaking a 5-minute pullback for a Daily trend reversal.'],
      labPreset: { scenarioId: 'nvda_pullback', indicators: ['EMA20', 'EMA50'] },
      quiz: [
        { q: 'Which sequence objectively defines a healthy uptrend?', options: ['Lower Highs and Lower Lows', 'Higher Highs and Higher Lows', 'Equal Highs and Lower Lows'], answerIdx: 1, explanation: 'Uptrends require consecutive Higher Highs (HH) and Higher Lows (HL).' },
        { q: 'What does a Change of Character (CHoCH) signal?', options: ['Guaranteed multi-week trend reversal', 'First structural crack suggesting the current trend may be shifting', 'A continuation breakout'], answerIdx: 1, explanation: 'A CHoCH breaks the protective swing point of the current trend.' },
        { q: 'Why is a candle close preferred over a wick for confirming BOS?', options: ['Wicks often represent brief liquidity sweeps or fakeouts', 'Closes use different price feeds', 'Wicks are excluded from volume'], answerIdx: 0, explanation: 'A close beyond structure proves sustained acceptance.' },
        { q: 'In a clean downtrend, where are higher-R:R Short entries typically located?', options: ['At Lower High pullbacks', 'After 5 consecutive red bars at the lows', 'Above the previous Higher High'], answerIdx: 0, explanation: 'Shorting Lower Highs keeps stops tight above structural invalidation.' },
        { q: 'If an uptrend breaks its most recent Higher Low with a strong close, what just occurred?', options: ['Bullish BOS', 'Bearish CHoCH', 'Bull Flag'], answerIdx: 1, explanation: 'Breaking the latest HL signals a bearish Change of Character.' }
      ]
    },
    {
      id: 'L4', tier: 1, tierLabel: 'Beginner',
      title: 'Support, Resistance & Role Reversal (S/R Flips)',
      duration: '9 min', diagramType: 'sr_flip',
      summary: 'Draw horizontal zones instead of thin lines, grade level strength, and trade the classic Support-to-Resistance flip.',
      sections: [
        {
          heading: 'Zones, Not Laser Lines',
          body: 'Institutional orders cluster across price bands, not exact penny ticks. Treat Support and Resistance as zones anchored by multiple swing reactions.',
          bullets: ['Fresh levels with decisive departures hold more unfilled resting orders.', 'Levels tested 5+ times weaken as resting liquidity gets absorbed.']
        }
      ],
      workedExample: 'XAU/USD rejects $2,625 twice, then closes a 4H bar at $2,634. On the pullback to $2,626, buyers defend the flip. Long $2,626, SL $2,616 ($10 risk), TP $2,648 (+2.2R).',
      failureCase: 'Buying the 5th test of a flat support shelf while price makes Lower Highs into it (descending triangle). Resting bids are exhausted and support snaps.',
      rules: ['Focus on the 2–3 cleanest horizontal zones visible on your chart.', 'Trade S/R flips after a decisive breakout close and calm pullback.'],
      pitfalls: ['Drawing diagonal trendlines through candle bodies to force a pattern.', 'Buying blindly at support when momentum is crashing straight into it without rejection.'],
      labPreset: { scenarioId: 'xau_range', indicators: ['SR'] },
      quiz: [
        { q: 'What happens to a support level after it is tested 5+ times in quick succession?', options: ['It becomes progressively stronger', 'Resting buy orders get absorbed, increasing breakdown risk', 'It automatically converts into a moving average'], answerIdx: 1, explanation: 'Each test consumes resting demand.' },
        { q: 'What creates an S/R Flip?', options: ['A broken ceiling being retested from above and defended as new support', 'Two moving averages crossing', 'Changing chart timeframes'], answerIdx: 0, explanation: 'Once resistance breaks decisively, a retest from above often attracts buyers.' },
        { q: 'Why should S/R be drawn as zones rather than single-pixel lines?', options: ['Orders cluster across a price band', 'Single lines distort RSI calculations', 'Exchanges round all fills to whole dollars'], answerIdx: 0, explanation: 'Market participants place orders around levels, creating a reaction zone.' },
        { q: 'Which support zone is generally freshest?', options: ['One with a single strong departure and no prior retests', 'One touched 7 times this week', 'One in the middle of a tight chop'], answerIdx: 0, explanation: 'Fresh zones retain the most unfilled resting orders.' },
        { q: 'What warns against buying a support zone blindly?', options: ['Price is printing Lower Highs directly into the floor on heavy red volume', 'RSI is at 48', 'EMA 20 is rising'], answerIdx: 0, explanation: 'Lower highs pressing into support indicate building breakdown pressure.' }
      ]
    },

    // ---------------- TIER 2: DEVELOPING ----------------
    {
      id: 'L5', tier: 2, tierLabel: 'Developing',
      title: 'Moving Averages & Dynamic Trend Alignment',
      duration: '9 min', diagramType: 'ema_trend',
      summary: 'Use EMA 20, 50, and 200 to measure trend health, spot dynamic pullback zones, and avoid mean-reversion whipsaws.',
      sections: [
        {
          heading: 'EMA 20 vs 50 vs 200',
          body: 'Exponential Moving Averages weight recent prices more heavily than Simple Moving Averages, making them responsive dynamic reference levels.',
          bullets: ['EMA 20: short-term momentum & strong-trend pullback magnet.', 'EMA 50: intermediate swing trend filter.', 'EMA 200: institutional bull/bear regime divider.']
        }
      ],
      workedExample: 'NVDA trends above rising EMA 20 ($138) and EMA 50 ($132). Price pulls back to $138.20 on light volume and prints a bullish close. Long $138.40, SL $136.00, TP $143.20 (+2.0R).',
      failureCase: 'Buying an EMA 20/50 bullish crossover when both averages are flat inside a 3-week sideways range. Price immediately reverses back below both EMAs.',
      rules: ['Avoid trend-following EMA setups when the 20 and 50 EMAs are flat and intertwined.', 'Combine an EMA 20 pullback with a horizontal S/R level for stronger confluence.'],
      pitfalls: ['Buying every EMA crossover in a sideways market (whipsaw losses).', 'Treating an EMA as a guaranteed brick wall instead of waiting for price action confirmation.'],
      labPreset: { scenarioId: 'nvda_pullback', indicators: ['EMA20', 'EMA50', 'EMA200'] },
      quiz: [
        { q: 'What does it mean when EMA 20, 50, and 200 are flat and crossing repeatedly?', options: ['Explosive institutional uptrend', 'Range-bound / choppy regime where trend systems underperform', 'Imminent volatility squeeze'], answerIdx: 1, explanation: 'Tangled, flat moving averages signal equilibrium and chop.' },
        { q: 'Why do active swing traders prefer EMAs over SMAs for pullback entries?', options: ['EMAs weight recent prices more heavily, reducing lag', 'SMAs cannot be calculated on intraday bars', 'EMAs automatically adjust for spread'], answerIdx: 0, explanation: 'Exponential weighting reacts faster to recent price shifts.' },
        { q: 'What creates stronger confluence on an EMA 20 pullback?', options: ['The EMA 20 aligns with a prior horizontal S/R flip zone', 'Adding three additional oscillators', 'Tightening the stop-loss to 0.2× ATR'], answerIdx: 0, explanation: 'Dynamic support overlapping static structure concentrates reactions.' },
        { q: 'Which EMA alignment reflects a healthy, established uptrend?', options: ['Price > EMA 20 > EMA 50 > EMA 200, all sloping upward', 'EMA 200 > EMA 20 > Price', 'All three EMAs flat at the same price'], answerIdx: 0, explanation: 'Stacked upward-sloping EMAs confirm multi-horizon trend alignment.' },
        { q: 'Why do Golden Cross (50/200) signals often underperform as entry triggers?', options: ['They lag severely and fire long after the initial move has occurred', 'They only work on 1-minute charts', 'They ignore closing prices'], answerIdx: 0, explanation: 'Long-period crossovers confirm late after much of the R:R is gone.' }
      ]
    },
    {
      id: 'L6', tier: 2, tierLabel: 'Developing',
      title: 'Volume, RSI & Momentum Divergence',
      duration: '10 min', diagramType: 'rsi_divergence',
      summary: 'Read volume confirmation on breakouts and spot RSI divergences at key levels without falling for overbought myths.',
      sections: [
        {
          heading: 'Volume & RSI Reality',
          body: 'Price shows direction; volume reveals participation. RSI > 70 does NOT mean "short immediately"—in strong trends RSI stays elevated. Use RSI divergence only when paired with major S/R levels.',
          bullets: ['Bearish Divergence: Price makes Higher High, RSI makes Lower High.', 'Bullish Divergence: Price makes Lower Low, RSI makes Higher Low.']
        }
      ],
      workedExample: 'BTC/USD pushes to $94,200 (new high) while 4H RSI prints 64 vs prior peak 76 at resistance. Short on breakdown below $93,600, SL $94,600, TP $91,600 (+2.0R).',
      failureCase: 'Shorting a bearish RSI divergence in the middle of a parabolic breakout before any structural Lower Low forms.',
      rules: ['Only act on RSI divergence when price is simultaneously at a higher-timeframe S/R level.', 'Look for volume expansion on breakouts and contraction on pullbacks.'],
      pitfalls: ['Shorting purely because RSI crossed above 70.', 'Trading divergence blindly against a runaway trend without a structural break.'],
      labPreset: { scenarioId: 'btc_breakout', indicators: ['EMA20', 'RSI'] },
      quiz: [
        { q: 'What defines a classic Bearish RSI Divergence?', options: ['Price prints a Lower Low while RSI prints a Lower Low', 'Price prints a Higher High while RSI prints a Lower High', 'RSI crosses above 50 on rising volume'], answerIdx: 1, explanation: 'Higher price highs on weaker RSI peaks indicate waning momentum.' },
        { q: 'What volume signature supports a healthy uptrend pullback?', options: ['Volume spikes 3x on red pullback candles', 'Volume dries up on the pullback and expands on the bounce', 'Volume drops to zero on the breakout'], answerIdx: 1, explanation: 'Declining volume during retracements shows lack of aggressive selling.' },
        { q: 'Why is shorting purely because RSI > 70 dangerous?', options: ['RSI can remain overbought throughout an entire strong uptrend', 'RSI only applies to equity markets', '70 indicates oversold conditions'], answerIdx: 0, explanation: 'Strong momentum pushes RSI above 70 and keeps it elevated.' },
        { q: 'What confirms a breakout has stronger institutional participation?', options: ['Volume expands 1.5x–2x above recent average on the breakout bar', 'Volume drops to a 20-bar low', 'RSI is exactly 50'], answerIdx: 0, explanation: 'Volume expansion confirms genuine participation.' },
        { q: 'Before shorting a bearish RSI divergence, what should you wait for?', options: ['A structural break or rejection close at resistance', 'RSI reaching 95', 'Moving your stop-loss further away'], answerIdx: 0, explanation: 'Structure confirms the momentum shift.' }
      ]
    },
    {
      id: 'L7', tier: 2, tierLabel: 'Developing',
      title: 'Volatility Cycles, ATR & Bollinger Squeezes',
      duration: '9 min', diagramType: 'bb_squeeze',
      summary: 'Volatility alternates between compression and expansion. Use ATR for objective stops and Bollinger Bands to spot squeezes.',
      sections: [
        {
          heading: 'Volatility Mean-Reverts & ATR Sizing',
          body: 'Periods of narrow consolidation (compression) give way to directional expansion. ATR measures typical bar-to-bar movement so stops are not placed inside routine noise.'
        }
      ],
      workedExample: 'XAU/USD 4H ATR(14) is $9.50. Entering Long at $2,635, SL at 1.5× ATR ($14.25 below = $2,620.75), target 2R ($2,663.50).',
      failureCase: 'Buying a Bollinger Squeeze breakout that lacks volume and closes back inside the bands (head-fake)—often followed by an opposite move.',
      rules: ['Use ATR (1.2× to 1.5× ATR) to size stop distances objectively.', 'Wait for a decisive candle close outside the squeeze box.'],
      pitfalls: ['Using the exact same $5 stop across assets with wildly different ATRs.', 'Chasing a move after price has already expanded 3× ATR.'],
      labPreset: { scenarioId: 'btc_breakout', indicators: ['BB', 'MACD'] },
      quiz: [
        { q: 'What does a tight Bollinger Band "Squeeze" indicate?', options: ['Low volatility compression that often precedes directional expansion', 'Guaranteed upward breakout', 'Overbought exhaustion'], answerIdx: 0, explanation: 'Volatility cycles between compression and expansion.' },
        { q: 'How does ATR help with stop-loss placement?', options: ['It predicts central bank announcements', 'It quantifies normal bar-to-bar noise so stops sit outside routine fluctuation', 'It increases R:R automatically'], answerIdx: 1, explanation: 'Stops beyond normal ATR noise prevent premature stop-outs.' },
        { q: 'When is reward-to-risk usually worst for a breakout entry?', options: ['On a calm retest of a broken level', 'After price has already expanded 3× ATR vertically', 'Just outside a tight consolidation'], answerIdx: 1, explanation: 'Chasing extended 3× ATR moves leaves wide stop distances.' },
        { q: 'If Asset A has ATR = $2 and Asset B has ATR = $10, how should stops compare?', options: ['Identical $2 stops on both', 'Asset B needs a wider stop (e.g. $15) with smaller unit size', 'Asset B needs a tighter $1 stop'], answerIdx: 1, explanation: 'Adjust stop distance to ATR and scale units down to keep dollar risk constant.' },
        { q: 'Does a Bollinger Squeeze tell you WHICH direction price will break?', options: ['Yes, always upward', 'No—it signals compression; wait for a confirmed directional close', 'Yes, always downward'], answerIdx: 1, explanation: 'Squeezes measure volatility, not direction.' }
      ]
    },
    {
      id: 'L8', tier: 2, tierLabel: 'Developing',
      title: 'Chart Patterns & How Failed Breakouts Create Traps',
      duration: '10 min', diagramType: 'bull_flag',
      summary: 'Trade Bull Flags, Ascending Triangles, and Double Bottoms—plus how to recognize when patterns fail and trap traders.',
      sections: [
        {
          heading: 'Order Flow Behind Patterns & Traps',
          body: 'Patterns represent trader positioning. When a textbook breakout fails immediately and closes back inside the range, trapped breakout buyers liquidate—fueling a fast opposite move.'
        }
      ],
      workedExample: 'Bull Flag on NVDA: impulse $110→$119, shallow flag pullback to $116. Break above $118.50 triggers Long, SL $115.50 ($3 risk), TP $124.50 (+2.0R).',
      failureCase: 'A "Bull Flag" that retraces 75% of the prior impulse on heavy red volume is not a flag—it is distribution.',
      rules: ['Demand a strong impulse leg BEFORE a flag or triangle.', 'When a breakout immediately closes back inside the range, respect the trap and exit.'],
      pitfalls: ['Forcing patterns onto random noise on 1-minute charts.', 'Buying inside the middle of a sideways range.'],
      labPreset: { scenarioId: 'xau_range', indicators: ['EMA20', 'SR'] },
      quiz: [
        { q: 'What distinguishes a healthy Bull Flag from a bearish reversal?', options: ['A shallow, orderly pullback on declining volume following a strong impulse', 'A 75% retracement on surging red volume', 'Flat moving averages across 30 bars'], answerIdx: 0, explanation: 'Orderly profit-taking on low volume shows sellers lack conviction.' },
        { q: 'Why can a failed breakout move rapidly in the opposite direction?', options: ['Trapped breakout traders liquidate their stops simultaneously', 'Exchanges widen spreads to 50%', 'Volume drops to zero'], answerIdx: 0, explanation: 'Forced stop-outs add aggressive opposing order flow.' },
        { q: 'In an Ascending Triangle, what are buyers demonstrating?', options: ['Progressively Higher Lows into horizontal resistance', 'Lower Highs into flat support', 'Decreasing participation at support'], answerIdx: 0, explanation: 'Higher lows demonstrate growing buyer urgency.' },
        { q: 'What confirms a Double Bottom reversal?', options: ['Price reclaims and closes above the intermediate neckline high', 'Two equal lows without any bounce', 'RSI hits 20'], answerIdx: 0, explanation: 'Breaking the neckline confirms buyers regained structure.' },
        { q: 'Where is the weakest place to enter inside a range pattern?', options: ['At range support', 'At the dead center (50% equilibrium) of the range', 'On a confirmed breakout retest'], answerIdx: 1, explanation: 'Mid-range entries offer ~1:1 odds and poor stop placement.' }
      ]
    },

    // ---------------- TIER 3: INTERMEDIATE ----------------
    {
      id: 'L9', tier: 3, tierLabel: 'Intermediate',
      title: 'Drawdown Asymmetry & The 1%–2% Risk Rule',
      duration: '8 min', diagramType: 'drawdown_curve',
      summary: 'Understand why a 50% loss requires a 100% gain to recover—and why capping risk per trade substantially reduces risk of ruin.',
      sections: [
        {
          heading: 'The Brutal Math of Drawdowns',
          body: 'Losses and gains are asymmetric: -10% needs +11.1%, -25% needs +33.3%, -50% needs +100%, -75% needs +300%. Capping risk at 1%–2% per trade substantially reduces risk of ruin—though correlated exposure, severe slippage, or a negative-expectancy strategy can still erode an account over time.'
        }
      ],
      workedExample: '$50,000 account risking 1% ($500) per trade vs 10% ($5,000). After 5 consecutive losses: 1% risk leaves $47,549 (-4.9%); 10% risk leaves $29,524 (-41%, needing +69.4% to recover).',
      failureCase: 'Risking 1% per trade across 5 highly correlated assets simultaneously—a single macro selloff creates a -5% portfolio hit.',
      rules: ['Never risk more than 1%–2% of total equity on a single trade idea.', 'Enforce a daily max loss limit (e.g., -3R) that ends your session.'],
      pitfalls: ['Doubling size after a loss to "make it back faster" (Martingale).', 'Assuming 1% risk guarantees profitability even without a positive-expectancy edge.'],
      labPreset: { scenarioId: 'xau_london', indicators: ['EMA20', 'SR'] },
      quiz: [
        { q: 'If your account drops by 50%, what percentage gain is required to return to breakeven?', options: ['50%', '75%', '100%'], answerIdx: 2, explanation: 'Going from $50k back to $100k requires +100%.' },
        { q: 'After 10 consecutive losses risking 1% fixed fractional per trade, roughly how much capital remains?', options: ['About 90.4%', 'About 80.0%', 'About 50.0%'], answerIdx: 0, explanation: '0.99^10 ≈ 90.4%.' },
        { q: 'Can a 1%-risk trader still lose their account slowly over time?', options: ['No, 1% makes survival mathematically automatic forever', 'Yes—if their strategy has negative expectancy, high fees, or correlated overexposure', 'Only if they use Limit orders'], answerIdx: 1, explanation: 'Position sizing reduces blowup risk, but positive expectancy and correlation control are still required.' },
        { q: 'If you lose 20% of your account, what gain is needed to recover?', options: ['20%', '25%', '40%'], answerIdx: 1, explanation: '0.20 / 0.80 = 25%.' },
        { q: 'What is the primary job of a daily max loss limit?', options: ['Preventing emotional tilt from turning a bad session into a blown account', 'Increasing monthly trade frequency', 'Improving win rate on individual trades'], answerIdx: 0, explanation: 'Circuit breakers stop revenge trading.' }
      ]
    },
    {
      id: 'L10', tier: 3, tierLabel: 'Intermediate',
      title: 'R-Multiples & Positive Expectancy Math',
      duration: '10 min', diagramType: 'r_multiple',
      summary: 'Think in R-multiples instead of dollars. Calculate expectancy and see why a 40% win rate can still compound steadily.',
      sections: [
        {
          heading: 'Standardizing Performance with R',
          body: '1R equals your initial planned dollar risk on a trade. Expectancy (R) = (Win% × Avg Win R) − (Loss% × Avg Loss R). At 2:1 Reward-to-Risk, breakeven win rate is 33.3%.'
        }
      ],
      workedExample: '40% Win Rate, Avg Win +2.5R, Avg Loss -1.0R: Expectancy = (0.40 × 2.5) − (0.60 × 1.0) = +0.40R/trade. Over 50 trades at 1% risk = +20R.',
      failureCase: 'Cutting 2R winners early at +0.6R out of fear while letting losers hit -1.0R: at 45% win rate, Expectancy drops to -0.28R.',
      rules: ['Target setups with at least 2R potential to your primary target.', 'Track every trade in R-multiples in your Trade Journal.'],
      pitfalls: ['Cutting winners early out of fear while letting losers hit full -1R.', 'Evaluating a strategy after 3 trades instead of 30+ trades.'],
      labPreset: { scenarioId: 'nvda_pullback', indicators: ['EMA20', 'SR'] },
      quiz: [
        { q: 'If Win Rate is 40%, Avg Win is +2.5R, and Avg Loss is -1R, what is your Expectancy?', options: ['+0.40R per trade', '-0.20R per trade', '+1.50R per trade'], answerIdx: 0, explanation: '(0.40 × 2.5) − (0.60 × 1.0) = +0.40R.' },
        { q: 'What is the breakeven win rate when your Avg Win is 2R and Avg Loss is 1R?', options: ['50.0%', '33.3%', '25.0%'], answerIdx: 1, explanation: '1 / (1 + 2) = 33.3%.' },
        { q: 'Why does cutting winners early at +0.5R destroy a 2R system?', options: ['It shrinks Avg Win R below what your win rate can support', 'It doubles your stop-loss distance', 'It lowers asset ATR'], answerIdx: 0, explanation: 'Shrinking winners turns positive expectancy negative.' },
        { q: 'If you risk $250 and make $750 net, what is your R-multiple?', options: ['+2.0R', '+3.0R', '+0.33R'], answerIdx: 1, explanation: '$750 / $250 = +3.0R.' },
        { q: 'Which strategy has higher Expectancy?', options: ['70% WR, +0.5R win / -1.0R loss (+0.05R)', '45% WR, +2.0R win / -1.0R loss (+0.35R)', '80% WR, +0.2R win / -1.0R loss (-0.04R)'], answerIdx: 1, explanation: '45% WR at 2:1 R:R yields +0.35R/trade.' }
      ]
    },
    {
      id: 'L11', tier: 3, tierLabel: 'Intermediate',
      title: 'Dynamic Position Sizing Formula',
      duration: '8 min', diagramType: 'position_sizing',
      summary: 'Calculate exact units and Forex/Gold lots (rounding down) from your stop distance and fees so risk never exceeds your cap.',
      sections: [
        {
          heading: 'Structure Dictates Stop; Risk Dictates Size',
          body: 'First find where your trade thesis is invalidated (Stop Loss), then solve Units = Dollar Risk ÷ (Stop Distance + Round-Trip Fee per Unit). Always round contract lots DOWN so your actual worst-case loss never exceeds your risk cap.'
        }
      ],
      workedExample: '$100,000 account, 1% risk cap ($1,000). XAU/USD Entry $2,640, SL $2,625 ($15 stop). Raw units = $1,000 / $15 = 66.67 oz. Rounding DOWN to 0.01 lot gives 0.66 Lots (66 oz) = $990 risk (safely <= $1,000 cap).',
      failureCase: 'Rounding 66.67 oz UP to 0.67 Lots ($1,005 risk) or widening your stop-loss after entry from $15 to $30 without reducing size.',
      rules: ['Always compute Units = Dollar Risk ÷ (Stop Distance + Fees) and round lots DOWN.', 'Never widen a stop-loss after entry.'],
      pitfalls: ['Rounding lot sizes upward past your risk cap.', 'Using fixed lot sizes regardless of stop distance.'],
      labPreset: { scenarioId: 'xau_london', indicators: ['EMA20'] },
      quiz: [
        { q: 'Account = $50,000, Risk = 1% ($500), Entry = $100, Stop = $95, 0% fees. How many shares?', options: ['500 shares', '100 shares', '50 shares'], answerIdx: 1, explanation: '$500 / $5 = 100 shares.' },
        { q: 'Why should Gold/FX lot sizes always be rounded DOWN (e.g., 0.667 -> 0.66 Lots)?', options: ['To ensure actual stop-loss risk never exceeds your intended dollar cap', 'Brokers ban odd numbers', 'It increases reward-to-risk'], answerIdx: 0, explanation: 'Rounding down keeps risk strictly at or below your cap.' },
        { q: 'Account = $10,000, Risk = 1% ($100), Entry = $100, SL = $99, Round-trip fee = 0.1% ($0.10/unit). Safe size?', options: ['100 units', '90.91 units', '110 units'], answerIdx: 1, explanation: '$100 / ($1.00 + $0.10) = 90.91 units.' },
        { q: 'If you double your stop distance while keeping Dollar Risk constant, what happens to Position Size?', options: ['It doubles', 'It halves', 'It stays identical'], answerIdx: 1, explanation: 'Doubling the denominator halves position size.' },
        { q: 'Which decision comes FIRST when planning a trade?', options: ['Choosing random leverage', 'Identifying structural invalidation (Stop Loss) on the chart', 'Deciding how much profit you want'], answerIdx: 1, explanation: 'Structure defines the stop; stop + risk budget define size.' }
      ]
    },
    {
      id: 'L12', tier: 3, tierLabel: 'Intermediate',
      title: 'Structural Stops, Scaling Out & Trailing',
      duration: '9 min', diagramType: 'trailing_stop',
      summary: 'Place stops where your thesis breaks, understand exact R-math on partial closes, and trail behind swing lows.',
      sections: [
        {
          heading: 'Partial Close R-Math & Trailing',
          body: 'Remember: closing 50% of a position at +2.0R realizes +1.0R relative to your original full position size (50% × 2R = +1.0R). Moving the remaining 50% stop to +1.0R locks in an extra +0.5R, guaranteeing +1.5R minimum total.'
        }
      ],
      workedExample: 'Long XAU/USD at $2,630, SL $2,620 ($10 = 1R), 0.20 Lots ($200 risk). At $2,650 (+2R), close 50% (0.10 Lots) to realize +$200 (+1.0R on original risk) and trail remaining 0.10 Lots SL to $2,640 (+1R = +$100 locked). Total locked: +1.5R ($300).',
      failureCase: 'Moving SL to breakeven at +0.4R: routine retests stop you out at $0 right before price hits +3R.',
      rules: ['Never move a stop-loss further away from entry once in a trade.', 'Wait for +1R or a structural swing before moving to breakeven.'],
      pitfalls: ['Confusing +2R on a half-position with +2R on the full original risk.', 'Placing stops at obvious round numbers ($2,600.00).'],
      labPreset: { scenarioId: 'nvda_pullback', indicators: ['EMA20', 'EMA50'] },
      quiz: [
        { q: 'You risk $200 (1R). Price hits +2R and you close 50% of the position. How much R is realized relative to original risk?', options: ['+2.0R', '+1.0R', '+0.5R'], answerIdx: 1, explanation: '50% of +2R = +1.0R ($200) realized.' },
        { q: 'In that same trade, if you trail the remaining 50% stop to +1R, what is your minimum locked total R?', options: ['+1.5R', '+3.0R', '+1.0R'], answerIdx: 0, explanation: '+1.0R realized + (50% × +1.0R) = +1.5R locked.' },
        { q: 'Where should a protective stop-loss be placed?', options: ['At an arbitrary round dollar number', 'Beyond the structural point that invalidates your thesis', 'Directly at entry'], answerIdx: 1, explanation: 'Your stop marks where the setup is objectively wrong.' },
        { q: 'What is the main risk of moving your stop to breakeven at +0.3R?', options: ['Routine pullback noise stops you out of eventual big winners', 'It increases initial risk', 'It widens spread'], answerIdx: 0, explanation: 'Trades need breathing room before structural shifts.' },
        { q: 'Which risk rule is non-negotiable?', options: ['Never widen a stop-loss on a losing trade', 'Always close 100% at +1R', 'Never use trailing stops'], answerIdx: 0, explanation: 'Widening a stop turns a controlled loss into an unbounded loss.' }
      ]
    },

    // ---------------- TIER 4: ADVANCED ----------------
    {
      id: 'L13', tier: 4, tierLabel: 'Advanced',
      title: 'Liquidity Pools, Equal Highs & Stop Sweeps',
      duration: '11 min', diagramType: 'liquidity_sweep',
      summary: 'See where stops cluster above equal highs and below equal lows—and how sweeps trap breakout traders before reversing.',
      sections: [
        {
          heading: 'Why Equal Highs & Lows Are Magnets',
          body: 'Large participants need counterparty liquidity to fill size without excessive slippage. Stop clusters above Equal Highs (BSL) or below Equal Lows (SSL) provide concentrated order flow.'
        }
      ],
      workedExample: 'EUR/USD prints equal highs at 1.0580. London open spikes to 1.0596, then closes the 1H candle back at 1.0572. Short 1.0572, SL 1.0600 (28 pips), TP 1.0502 (+2.5R).',
      failureCase: 'Assuming every break of equal highs is a sweep during a strong macro trend—if price consolidates above 1.0580 instead of reclaiming inside, it is a genuine breakout.',
      rules: ['Wait for price to reclaim the swept level on a candle close.', 'Give your own stops ATR buffer beyond obvious equal highs/lows.'],
      pitfalls: ['Fading a real trend breakout before any reclaim candle closes.', 'Entering while the sweep candle is still spiking.'],
      labPreset: { scenarioId: 'eurusd_sweep', indicators: ['SR', 'RSI'] },
      quiz: [
        { q: 'Where does Sell-Side Liquidity (SSL) typically rest?', options: ['Below obvious swing lows and equal lows', 'Above all-time highs', 'At the 200 EMA'], answerIdx: 0, explanation: 'Long traders place sell-stops below obvious swing lows.' },
        { q: 'What confirms a valid Liquidity Sweep reversal?', options: ['Price pierces the level and closes decisively back inside the prior range', 'Price consolidates cleanly above the broken high for 4 bars', 'Volume drops during the spike'], answerIdx: 0, explanation: 'A rapid reclaim proves stops were harvested rather than a true breakout.' },
        { q: 'Why do large participants target stop clusters?', options: ['They need concentrated counterparty liquidity to fill large orders', 'Stop orders pay lower exchange fees', 'To trigger moving average crossovers'], answerIdx: 0, explanation: 'Stop-losses become market orders that absorb large opposing entries.' },
        { q: 'When does a sweep trade thesis fail?', options: ['When price holds and consolidates beyond the swept level instead of reclaiming', 'When RSI is 52', 'When spread is 0.2 pips'], answerIdx: 0, explanation: 'Acceptance beyond the level signals a real breakout.' },
        { q: 'Where should your Stop-Loss sit on a Short liquidity sweep reclaim?', options: ['Just beyond the sweep wick high plus ATR buffer', 'At entry', '500 pips away'], answerIdx: 0, explanation: 'A new high past the sweep wick invalidates the reversal.' }
      ]
    },
    {
      id: 'L14', tier: 4, tierLabel: 'Advanced',
      title: 'Order Blocks, Supply/Demand & Fair Value Gaps',
      duration: '11 min', diagramType: 'fvg_imbalance',
      summary: 'Identify, validate, and mitigate displacement candles, Fair Value Gaps (imbalances), and order blocks—plus competing interpretations.',
      sections: [
        {
          heading: 'Identification, Validation & Mitigation',
          body: 'A 3-candle Fair Value Gap (FVG) occurs when Candle 1 High and Candle 3 Low do not overlap across an impulsive Candle 2. An Order Block is the final opposing candle before violent displacement that breaks structure (BOS). Mitigation occurs when price returns to fill resting orders. Note: competing traders may view the same zone as a simple S/R flip—focus on the underlying supply/demand imbalance rather than labels.'
        }
      ],
      workedExample: 'XAU/USD displaces from $2,620 to $2,642 leaving an FVG between $2,624 and $2,630. Limit Buy at $2,628, SL $2,619 ($9 risk), TP $2,648 (+2.2R).',
      failureCase: 'Marking an FVG inside a flat, low-momentum range that did NOT break structure—price slices straight through it without reacting.',
      rules: ['Only mark FVGs and Order Blocks that caused a clear Break of Structure.', 'Prioritize fresh, unmitigated zones—once filled, a zone loses potency.'],
      pitfalls: ['Drawing 20 tiny FVGs on a 1-minute chart without HTF bias.', 'Setting blind limit orders against strong opposing momentum.'],
      labPreset: { scenarioId: 'btc_breakout', indicators: ['EMA20', 'SR'] },
      quiz: [
        { q: 'How is a bullish 3-candle Fair Value Gap (FVG) defined?', options: ['A gap between Candle 1 High and Candle 3 Low across an impulsive Candle 2', 'Three consecutive doji candles at support', 'Two bearish candles followed by an inside bar'], answerIdx: 0, explanation: 'Non-overlapping space between C1 High and C3 Low marks imbalance.' },
        { q: 'Which Order Blocks carry higher reliability?', options: ['Ones that precede strong displacement and a Break of Structure', 'Ones inside flat, overlapping chop', 'Zones already mitigated 3 times'], answerIdx: 0, explanation: 'Displacement + BOS proves directional sponsorship.' },
        { q: 'What does "mitigation" mean in supply/demand trading?', options: ['Price revisits an unmitigated zone and fills remaining resting orders', 'Deleting your stop-loss', 'Doubling leverage'], answerIdx: 0, explanation: 'Mitigation consumes the resting orders in that zone.' },
        { q: 'When does an FVG commonly fail to hold price?', options: ['When it formed without a Break of Structure or against HTF order flow', 'When it aligns with an S/R flip', 'When ATR is normal'], answerIdx: 0, explanation: 'Without BOS and HTF alignment, micro-gaps get sliced through.' },
        { q: 'What happens to a supply/demand zone after price reacts off it multiple times?', options: ['Resting orders are consumed, making subsequent touches weaker', 'It doubles in strength', 'It converts into a trendline'], answerIdx: 0, explanation: 'Fresh zones hold the most unfilled orders.' }
      ]
    },
    {
      id: 'L15', tier: 4, tierLabel: 'Advanced',
      title: 'Multi-Timeframe (MTF) Top-Down Execution',
      duration: '10 min', diagramType: 'mtf_pyramid',
      summary: 'Align Higher Timeframe bias, Key Level structure, and Lower Timeframe execution triggers for tighter stops.',
      sections: [
        {
          heading: 'The 3-Timeframe Framework',
          body: 'Use a 4x–6x step between timeframes: HTF (Daily/4H) for macro bias and targets; ITF (1H/15m) for setup formation; LTF (5m) for precision entry trigger.'
        }
      ],
      workedExample: '4H XAU/USD is bullish pulling into $2,625 support. On 15M, price prints a bullish CHoCH at $2,627. Entry $2,627, SL $2,622 ($5 stop instead of $15 4H stop), targeting 4H high $2,652 (+5R).',
      failureCase: 'Buying a 5M bullish CHoCH directly beneath a major 4H resistance ceiling—price stalls immediately at the HTF wall.',
      rules: ['Never take an LTF trade directly into an opposing HTF S/R wall.', 'Keep your HTF bias clear before looking for LTF triggers.'],
      pitfalls: ['Flip-flopping bias every 5 minutes based on micro-candles.', 'Using 6 conflicting timeframes.'],
      labPreset: { scenarioId: 'spy_channel', indicators: ['EMA20', 'EMA50', 'SR'] },
      quiz: [
        { q: 'In a top-down workflow, what is the Higher Timeframe (HTF) used for?', options: ['Dominant trend bias and major S/R targets', 'Calculating tick-level spread', 'Placing 1-minute scalp stops'], answerIdx: 0, explanation: 'HTF sets the directional roadmap.' },
        { q: 'What is the main advantage of dropping to an LTF trigger at an HTF zone?', options: ['Tighter structural stop-loss and improved reward-to-risk', 'Eliminating losing streaks', 'Avoiding spread costs'], answerIdx: 0, explanation: 'LTF confirmation compresses stop distance while targeting HTF swings.' },
        { q: 'What causes analysis paralysis in MTF trading?', options: ['Checking too many conflicting timeframes without assigned roles', 'Assigning Bias / Setup / Trigger roles to 3 timeframes', 'Writing a pre-market plan'], answerIdx: 0, explanation: 'Assigning clear roles keeps decisions crisp.' },
        { q: 'Why avoid taking a 5M Long directly below 4H resistance?', options: ['HTF supply often overwhelms minor LTF momentum', '5M charts have higher commissions', '4H resistance only applies on weekends'], answerIdx: 0, explanation: 'Higher timeframes dominate order flow.' },
        { q: 'What is a typical step ratio between HTF, ITF, and LTF?', options: ['4x to 6x (e.g., 4H -> 1H -> 15M)', '100x (Monthly -> 1M)', '1.1x'], answerIdx: 0, explanation: 'A 4x–6x step provides clear structural hierarchy.' }
      ]
    },
    {
      id: 'L16', tier: 4, tierLabel: 'Advanced',
      title: 'Macro Catalysts, Correlations & Trading Sessions',
      duration: '9 min', diagramType: 'sessions_flow',
      summary: 'Time your execution around London/NY liquidity windows, respect CPI/FOMC event risk, and avoid hidden correlation traps.',
      sections: [
        {
          heading: 'Session Rhythm & Correlation Risk',
          body: 'London/NY overlap delivers peak volume. Opening simultaneous longs in XAU/USD, EUR/USD, and GBP/USD is one concentrated short-USD bet—if USD spikes, all three stop out together.'
        }
      ],
      workedExample: 'Before US CPI at 08:30 EST, XAU/USD spread widens from $0.35 to $1.50+. Standing aside until 08:45 lets the spike settle.',
      failureCase: 'Holding a tight $4 Gold stop through FOMC—slippage fills your stop $12 worse than planned, turning -1R into -3R.',
      rules: ['Cap total correlated portfolio exposure (max 2%–3% combined).', 'Check the economic calendar (CPI, NFP, FOMC) before holding tight stops.'],
      pitfalls: ['Taking 4 simultaneous USD-short trades thinking you are diversified.', 'Trading low-volume mid-day chop.'],
      labPreset: { scenarioId: 'xau_cpi', indicators: ['EMA20', 'MACD'] },
      quiz: [
        { q: 'Why is holding 3 simultaneous 1%-risk longs in XAU/USD, EUR/USD, and GBP/USD risky?', options: ['A sharp USD rally can stop all three out together for a 3% correlated loss', 'It reduces broker margin requirements', 'FX and Gold never correlate'], answerIdx: 0, explanation: 'High correlation turns separate USD-short positions into one concentrated bet.' },
        { q: 'When do institutional volume and directional expansion typically peak for FX and Gold?', options: ['London / New York session overlap', 'Late Friday afternoon', 'Sunday Asian open'], answerIdx: 0, explanation: 'The London/NY overlap concentrates global liquidity.' },
        { q: 'How should a disciplined trader handle major scheduled catalysts like FOMC or CPI?', options: ['Reduce size or stand aside until post-release volatility settles', 'Widen leverage right before the print', 'Remove stop-losses temporarily'], answerIdx: 0, explanation: 'News spikes widen spreads and cause severe slippage.' },
        { q: 'What commonly happens to spreads 60 seconds before NFP or CPI?', options: ['Spreads tighten to zero', 'Spreads widen sharply as liquidity providers pull resting orders', 'Charts stop moving for 1 hour'], answerIdx: 1, explanation: 'Market makers pull quotes ahead of major surprises.' },
        { q: 'Which session typically exhibits tighter range-bound behavior for EUR/USD?', options: ['Asian session', 'NY Open', 'London/NY overlap'], answerIdx: 0, explanation: 'Asian hours often consolidate before London liquidity sweeps.' }
      ]
    },

    // ---------------- TIER 5: SYSTEMS & EXECUTION ----------------
    {
      id: 'L17', tier: 5, tierLabel: 'Systems & Execution',
      title: 'Building an A+ Trading Playbook',
      duration: '10 min', diagramType: 'playbook_system',
      summary: 'Codify 2–3 repeatable setups with exact entry criteria, invalidation rules, and process grading.',
      sections: [
        {
          heading: 'Grading Execution Separately From Outcome',
          body: 'Consistent operators specialize in 2–3 well-defined setups with written checklists. A Grade-A+ trade can lose due to variance, and a Grade-F FOMO trade can win by luck. Grade process independently of P&L.'
        }
      ],
      workedExample: 'You risk 1%, set SL before entry, document an EMA Pullback thesis, and exit cleanly at SL for -$1,000 (-1R). Outcome: Loss. Execution Grade: A+ (100% Discipline).',
      failureCase: 'Scoring a lucky +2R FOMO trade as "good" encourages repeating oversized impulse entries until a -4R loss wipes out weeks of work.',
      rules: ['Require at least 3 of 4 checklist items before entering any trade.', 'Grade process and rule adherence—never P&L.'],
      pitfalls: ['Rewarding yourself for a lucky FOMO win.', 'Abandoning a playbook after 2 normal losses.'],
      labPreset: { scenarioId: 'nvda_pullback', indicators: ['EMA20', 'EMA50', 'SR'] },
      quiz: [
        { q: 'Why must Execution Grade (A+ to F) be scored separately from Dollar P&L?', options: ['Good process can lose due to variance, and bad process can win by luck', 'P&L is irrelevant over 500 trades', 'Grading only applies to losing trades'], answerIdx: 0, explanation: 'Separating process from short-term outcome prevents reinforcing lucky bad habits.' },
        { q: 'How many core setups do most consistent operators focus on?', options: ['2 to 3 deeply mastered setups', '15–20 unrelated setups simultaneously', 'Zero—pure intuition'], answerIdx: 0, explanation: 'Depth and repetition build reliable pattern recognition.' },
        { q: 'What should you do when price action is NOT in your playbook’s required regime?', options: ['Sitting in cash is the highest-EV decision', 'Trade half-size anyway to stay active', 'Switch timeframes until something looks tradable'], answerIdx: 0, explanation: 'Edge only exists in specific regimes.' },
        { q: 'What belongs inside every Playbook setup card?', options: ['Context, Trigger, Invalidation (SL), and Target/Exit rules', 'Only an indicator name', 'Desired monthly income'], answerIdx: 0, explanation: 'Complete rules remove mid-trade guesswork.' },
        { q: 'Can a losing trade (-1R) earn an A+ Execution Grade?', options: ['No, losses are always F', 'Yes, if every risk, setup, thesis, and exit rule was followed', 'Only if you doubled size'], answerIdx: 1, explanation: 'Process adherence defines execution grade.' }
      ]
    },
    {
      id: 'L18', tier: 5, tierLabel: 'Systems & Execution',
      title: 'Trading Psychology, Tilt & Circuit Breakers',
      duration: '10 min', diagramType: 'psychology_loop',
      summary: 'Defeat FOMO, revenge trading, and overconfidence using pre-committed rules and honest emotional tagging.',
      sections: [
        {
          heading: 'The Tilt Spiral & External Circuit Breakers',
          body: 'Willpower fails under stress. Use hard rules: 2 consecutive losses = mandatory 30-minute break; -3R daily loss = platform locked until tomorrow; tag your emotional state honestly before every entry.'
        }
      ],
      workedExample: 'You take two -1R losses in the morning (-2R). Instead of doubling size to 2% to "make it back," you trigger your mandatory 30-minute walk rule and protect the rest of your week.',
      failureCase: 'Allowing "just one more trade" after hitting your -3R daily limit—post-limit trades carry sharply negative expectancy.',
      rules: ['Never trade when tagged as FOMO, Revenge, or Anxious.', 'Step away for the day after hitting your -3R daily circuit breaker.'],
      pitfalls: ['Trying to "make back" a morning loss before the closing bell.', 'Checking unrealized P&L tick-by-tick instead of watching chart structure.'],
      labPreset: { scenarioId: 'eurusd_sweep', indicators: ['SR'] },
      quiz: [
        { q: 'What is the most effective defense against a Tilt / Revenge trading spiral?', options: ['Pre-committed hard daily loss circuit breakers', 'Dropping down to the 1-minute chart for faster recovery', 'Increasing risk per trade to recover in one win'], answerIdx: 0, explanation: 'Automatic stop-trading rules remove decision-making when emotion impairs judgment.' },
        { q: 'Why do traders often suffer large drawdowns right after a winning streak?', options: ['Overconfidence leads to abandoning position-sizing limits', 'Markets stop respecting support and resistance', 'Spreads widen for profitable accounts'], answerIdx: 0, explanation: 'Euphoria breeds sloppiness and oversized risk.' },
        { q: 'What is the disciplined response when you miss an A+ entry and price has already run +2R?', options: ['Let it go and wait for the next pullback or setup', 'Enter at market with a wider stop', 'Fade the move immediately'], answerIdx: 0, explanation: 'Chasing ruins R:R and feeds FOMO.' },
        { q: 'What is "Revenge Trading"?', options: ['Taking impulsive or oversized trades immediately after a loss to erase the red number', 'Waiting 24 hours after a loss', 'Reviewing a losing trade in your journal'], answerIdx: 0, explanation: 'Trading to recover ego/money rather than following a setup.' },
        { q: 'Why tag your emotional state BEFORE entering a trade?', options: ['It creates a pause to catch FOMO/anxiety before risking capital', 'It changes broker margin', 'It improves indicator speed'], answerIdx: 0, explanation: 'Pre-trade awareness prevents impulsive entries.' }
      ]
    },
    {
      id: 'L19', tier: 5, tierLabel: 'Systems & Execution',
      title: 'Variance, Losing Streaks & Risk of Ruin',
      duration: '10 min', diagramType: 'monte_carlo',
      summary: 'Even a +0.4R edge experiences 6–8 loss streaks over 100 trades. Use Monte Carlo thinking to survive variance.',
      sections: [
        {
          heading: 'Random Distribution & Monte Carlo Stress Testing',
          body: 'Over 100 trades at a 45%–50% win rate, streaks of 5–7 consecutive losses occur routinely by pure randomness. Simulate 100 randomized paths in Risk & Edge Tools to inspect your 90th-Pct Worst Drawdown before trusting any sizing level.'
        }
      ],
      workedExample: '45% Win Rate, 2:1 R:R (+0.35R expectancy). At 1% risk, the 90th-Pct Worst Drawdown in Monte Carlo typically stays around 10%–14%; at 4% risk, 90th-Pct Worst Drawdown exceeds 35%–45%.',
      failureCase: 'Abandoning a validated +0.35R strategy after 6 consecutive losses—right before positive expectancy mean-reverts.',
      rules: ['Size risk per trade so your 90th-Pct Worst Drawdown stays under 15%–20%.', 'Never abandon a validated edge because of a normal statistical losing streak.'],
      pitfalls: ['Assuming backtested average returns happen smoothly in a straight line.', 'Using Full Kelly sizing (use 0.5%–1.5% fixed fractional instead).'],
      labPreset: { scenarioId: 'btc_breakout', indicators: ['BB', 'RSI'] },
      quiz: [
        { q: 'Over 100 trades with a 50% win rate, how likely is a streak of 5+ consecutive losses?', options: ['Under 5% chance', 'Very common (>80% chance over 100 trials)', 'Impossible with a positive profit factor'], answerIdx: 1, explanation: 'Random clustering guarantees multi-loss streaks.' },
        { q: 'What does Monte Carlo simulation reveal that average expectancy hides?', options: ['The range of drawdowns and losing streaks caused by trade-order randomness', 'Exact future market prices', 'Optimal indicator periods'], answerIdx: 0, explanation: 'Shuffling trade order exposes worst-case drawdown paths.' },
        { q: 'Why do professionals rarely trade Full Kelly sizing?', options: ['Full Kelly produces massive, psychologically unlivable drawdowns', 'Kelly only applies to options', 'It requires a 90% win rate'], answerIdx: 0, explanation: 'Fractional sizing captures steady growth with smoother curves.' },
        { q: 'What does "90th-Pct Worst Drawdown" in Risk & Edge Tools measure?', options: ['The drawdown exceeded only by the worst 10% of simulated 100-trade paths', 'Your average winning trade', 'Broker overnight fee'], answerIdx: 0, explanation: 'It shows a realistic stress-test worst-case drawdown.' },
        { q: 'If 4% risk produces a 40% worst-case drawdown in Monte Carlo, what should you adjust?', options: ['Lower risk per trade to 1%–1.5%', 'Increase risk to 8%', 'Ignore drawdown'], answerIdx: 0, explanation: 'Reducing risk per trade scales drawdown down proportionally.' }
      ]
    },
    {
      id: 'L20', tier: 5, tierLabel: 'Systems & Execution',
      title: 'Execution Auditing & Compounding Your Edge',
      duration: '11 min', diagramType: 'audit_loop',
      summary: 'Run weekly journal reviews: isolate your highest-expectancy setups, cut emotional leaks, and scale capital systematically.',
      sections: [
        {
          heading: 'Your Journal Is Your Proprietary Edge',
          body: 'Many developing traders lose money not because they lack a good setup, but because a handful of impulsive trades erase their disciplined gains. Auditing your journal by Setup, Emotion, and Discipline Score exposes those leaks.'
        }
      ],
      workedExample: 'Journal audit shows EMA Pullbacks earned +14R across 18 trades, while Impulse/FOMO trades lost -9R across 7 trades (net +5R). Eliminating those -9R FOMO trades raises net performance from +5R to +14R—2.8× the original result.',
      failureCase: 'Skipping journal reviews during losing weeks (avoidance bias)—the exact moments when auditing mistakes is most valuable.',
      rules: ['Review your Trade Journal every weekend: eliminate your worst-performing setup or emotion tag.', 'Scale risk up slowly after 30+ disciplined trades; halve risk during drawdowns > 10%.'],
      pitfalls: ['Ignoring journal reviews during drawdowns.', 'Doubling position size overnight after one lucky week.'],
      labPreset: { scenarioId: 'spy_channel', indicators: ['EMA20', 'EMA50', 'MACD'] },
      quiz: [
        { q: 'If your setups earned +14R and FOMO trades lost -9R (net +5R), what happens to net R if you eliminate FOMO?', options: ['It doubles to +10R', 'It rises from +5R to +14R (2.8× improvement)', 'It stays +5R'], answerIdx: 1, explanation: '+14R / +5R = 2.8× net performance.' },
        { q: 'When should you scale your risk per trade upward?', options: ['After a sample of 30+ disciplined trades showing positive expectancy', 'After 2 consecutive winning trades', 'During a 15% drawdown to recover faster'], answerIdx: 0, explanation: 'Scale into strength backed by a statistically meaningful sample.' },
        { q: 'What is the disciplined response during a drawdown exceeding 10%?', options: ['Temporarily halve your risk per trade until execution stabilizes', 'Double risk per trade to recover quickly', 'Remove stop-losses on strong convictions'], answerIdx: 0, explanation: 'De-risking protects capital and confidence.' },
        { q: 'Why do traders often avoid reviewing losing weeks?', options: ['Avoidance bias—facing mistakes feels uncomfortable, even though it holds the highest learning value', 'Journals delete losing trades automatically', 'Reviewing losses lowers win rate'], answerIdx: 0, explanation: 'Facing mistakes objectively is how leaks get fixed.' },
        { q: 'What minimum trade sample should you collect before judging a strategy’s expectancy?', options: ['3 trades', '30+ documented trades', '1 trade'], answerIdx: 1, explanation: 'Small samples are dominated by random variance.' }
      ]
    }
  ];

  const LESSONS = (window.Meridian.FoundationsLessons || []).concat(CORE_LESSONS);

  // 30 Unique Custom SVG Diagrams (Zero generic fallback reuse)
  function renderConceptDiagram(type) {
    const svgStart = '<svg viewBox="0 0 640 210" width="640" height="210" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Educational concept diagram">';
    const svgEnd = '</svg>';

    const diagrams = {
      market_exchange: `
        <rect x="40" y="40" width="170" height="90" rx="8" fill="rgba(16,185,129,0.14)" stroke="var(--bull)"/>
        <text x="68" y="75" fill="var(--bull)" font-size="13" font-family="Newsreader" font-weight="700">BUYERS (BIDS)</text>
        <text x="65" y="98" fill="var(--text-secondary)" font-size="11" font-family="IBM Plex Mono">Bid $2,640.00</text>
        <rect x="245" y="55" width="150" height="60" rx="8" fill="rgba(217,160,54,0.16)" stroke="var(--accent)"/>
        <text x="278" y="83" fill="var(--accent)" font-size="12" font-family="Newsreader" font-weight="700">ORDER BOOK</text>
        <text x="266" y="101" fill="var(--text-primary)" font-size="11" font-family="IBM Plex Mono">Matches Trades</text>
        <rect x="430" y="40" width="170" height="90" rx="8" fill="rgba(239,68,68,0.14)" stroke="var(--bear)"/>
        <text x="456" y="75" fill="var(--bear)" font-size="13" font-family="Newsreader" font-weight="700">SELLERS (ASKS)</text>
        <text x="454" y="98" fill="var(--text-secondary)" font-size="11" font-family="IBM Plex Mono">Ask $2,640.35</text>
        <text x="110" y="175" fill="var(--text-secondary)" font-size="12" font-family="Plus Jakarta Sans">Every trade pairs a buyer and a seller; price rises when demand clears asks.</text>
      `,
      trade_vs_invest: `
        <rect x="35" y="32" width="180" height="130" rx="8" fill="rgba(56,189,248,0.12)" stroke="var(--info)"/>
        <text x="72" y="60" fill="var(--info)" font-size="13" font-family="Newsreader" font-weight="700">INVESTING</text>
        <text x="52" y="88" fill="var(--text-primary)" font-size="11" font-family="Plus Jakarta Sans">• Years-long horizon</text>
        <text x="52" y="110" fill="var(--text-primary)" font-size="11" font-family="Plus Jakarta Sans">• Broad compounding</text>
        <rect x="230" y="32" width="180" height="130" rx="8" fill="rgba(16,185,129,0.14)" stroke="var(--bull)"/>
        <text x="275" y="60" fill="var(--bull)" font-size="13" font-family="Newsreader" font-weight="700">TRADING</text>
        <text x="247" y="88" fill="var(--text-primary)" font-size="11" font-family="Plus Jakarta Sans">• 1% Risk + Hard SL</text>
        <text x="247" y="110" fill="var(--text-primary)" font-size="11" font-family="Plus Jakarta Sans">• Repeatable playbook</text>
        <rect x="425" y="32" width="180" height="130" rx="8" fill="rgba(239,68,68,0.14)" stroke="var(--bear)"/>
        <text x="466" y="60" fill="var(--bear)" font-size="13" font-family="Newsreader" font-weight="700">GAMBLING</text>
        <text x="442" y="88" fill="var(--text-primary)" font-size="11" font-family="Plus Jakarta Sans">• Impulse / No SL</text>
        <text x="442" y="110" fill="var(--text-primary)" font-size="11" font-family="Plus Jakarta Sans">• Chasing losses</text>
        <text x="165" y="190" fill="var(--text-secondary)" font-size="12" font-family="Plus Jakarta Sans">Risk rules and documented edge separate trading from gambling.</text>
      `,
      asset_classes: `
        <rect x="30" y="40" width="110" height="100" rx="6" fill="rgba(56,189,248,0.12)" stroke="var(--info)"/><text x="56" y="75" fill="var(--info)" font-size="12" font-family="IBM Plex Mono" font-weight="700">FOREX</text><text x="46" y="100" fill="var(--text-secondary)" font-size="10.5" font-family="Plus Jakarta Sans">24/5 · Tight</text>
        <rect x="148" y="40" width="110" height="100" rx="6" fill="rgba(217,160,54,0.16)" stroke="var(--accent)"/><text x="166" y="75" fill="var(--accent)" font-size="12" font-family="IBM Plex Mono" font-weight="700">XAU/USD</text><text x="162" y="100" fill="var(--text-secondary)" font-size="10.5" font-family="Plus Jakarta Sans">Gold · Fast</text>
        <rect x="266" y="40" width="110" height="100" rx="6" fill="rgba(16,185,129,0.12)" stroke="var(--bull)"/><text x="290" y="75" fill="var(--bull)" font-size="12" font-family="IBM Plex Mono" font-weight="700">STOCKS</text><text x="278" y="100" fill="var(--text-secondary)" font-size="10.5" font-family="Plus Jakarta Sans">Session Hrs</text>
        <rect x="384" y="40" width="110" height="100" rx="6" fill="rgba(168,85,247,0.12)" stroke="#A855F7"/><text x="404" y="75" fill="#A855F7" font-size="12" font-family="IBM Plex Mono" font-weight="700">INDICES</text><text x="396" y="100" fill="var(--text-secondary)" font-size="10.5" font-family="Plus Jakarta Sans">SPY / US100</text>
        <rect x="502" y="40" width="110" height="100" rx="6" fill="rgba(239,68,68,0.12)" stroke="var(--bear)"/><text x="524" y="75" fill="var(--bear)" font-size="12" font-family="IBM Plex Mono" font-weight="700">CRYPTO</text><text x="514" y="100" fill="var(--text-secondary)" font-size="10.5" font-family="Plus Jakarta Sans">24/7 · High Vol</text>
        <text x="140" y="178" fill="var(--text-secondary)" font-size="12" font-family="Plus Jakarta Sans">Master 1–2 markets first; adjust position size to each asset's volatility.</text>
      `,
      currency_pair: `
        <rect x="90" y="42" width="180" height="80" rx="8" fill="rgba(16,185,129,0.14)" stroke="var(--bull)"/>
        <text x="130" y="76" fill="var(--bull)" font-size="16" font-family="IBM Plex Mono" font-weight="700">EUR (Base)</text>
        <text x="138" y="100" fill="var(--text-secondary)" font-size="11.5" font-family="Plus Jakarta Sans">Always 1 Unit</text>
        <text x="296" y="90" fill="var(--accent)" font-size="26" font-family="IBM Plex Mono">/</text>
        <rect x="340" y="42" width="210" height="80" rx="8" fill="rgba(56,189,248,0.14)" stroke="var(--info)"/>
        <text x="380" y="76" fill="var(--info)" font-size="16" font-family="IBM Plex Mono" font-weight="700">USD (Quote)</text>
        <text x="366" y="100" fill="var(--text-secondary)" font-size="11.5" font-family="Plus Jakarta Sans">= 1.0550 Dollars per 1 Euro</text>
        <text x="120" y="168" fill="var(--text-primary)" font-size="12.5" font-family="Plus Jakarta Sans">EUR/USD rising = Euro stronger vs Dollar · XAU/USD = Price of 1 oz Gold in USD</text>
      `,
      long_vs_short: `
        <rect x="55" y="34" width="245" height="126" rx="8" fill="rgba(16,185,129,0.12)" stroke="var(--bull)"/>
        <text x="120" y="60" fill="var(--bull)" font-size="14" font-family="Newsreader" font-weight="700">LONG (BUY)</text>
        <polyline points="80,136 135,112 195,88 265,58" fill="none" stroke="var(--bull)" stroke-width="3"/>
        <text x="82" y="148" fill="var(--text-secondary)" font-size="11" font-family="IBM Plex Mono">Buy Low → Sell High</text>
        <rect x="340" y="34" width="245" height="126" rx="8" fill="rgba(239,68,68,0.12)" stroke="var(--bear)"/>
        <text x="400" y="60" fill="var(--bear)" font-size="14" font-family="Newsreader" font-weight="700">SHORT (SELL)</text>
        <polyline points="365,68 425,92 485,116 555,140" fill="none" stroke="var(--bear)" stroke-width="3"/>
        <text x="368" y="148" fill="var(--text-secondary)" font-size="11" font-family="IBM Plex Mono">Sell High → Buy Low</text>
        <text x="155" y="190" fill="var(--text-secondary)" font-size="12" font-family="Plus Jakarta Sans">Both directions require a hard Stop-Loss before entry.</text>
      `,
      pips_lots: `
        <rect x="45" y="35" width="170" height="110" rx="8" fill="rgba(217,160,54,0.12)" stroke="var(--accent)"/>
        <text x="68" y="62" fill="var(--accent)" font-size="12.5" font-family="IBM Plex Mono" font-weight="700">0.01 MICRO LOT</text>
        <text x="68" y="88" fill="var(--text-primary)" font-size="11.5" font-family="IBM Plex Mono">FX: $0.10 / pip</text>
        <text x="68" y="110" fill="var(--text-primary)" font-size="11.5" font-family="IBM Plex Mono">Gold: $1 / $1 move</text>
        <rect x="235" y="35" width="170" height="110" rx="8" fill="rgba(56,189,248,0.12)" stroke="var(--info)"/>
        <text x="262" y="62" fill="var(--info)" font-size="12.5" font-family="IBM Plex Mono" font-weight="700">0.10 MINI LOT</text>
        <text x="258" y="88" fill="var(--text-primary)" font-size="11.5" font-family="IBM Plex Mono">FX: $1.00 / pip</text>
        <text x="258" y="110" fill="var(--text-primary)" font-size="11.5" font-family="IBM Plex Mono">Gold: $10 / $1 move</text>
        <rect x="425" y="35" width="170" height="110" rx="8" fill="rgba(239,68,68,0.12)" stroke="var(--bear)"/>
        <text x="444" y="62" fill="var(--bear)" font-size="12.5" font-family="IBM Plex Mono" font-weight="700">1.00 STD LOT</text>
        <text x="446" y="88" fill="var(--text-primary)" font-size="11.5" font-family="IBM Plex Mono">FX: $10.00 / pip</text>
        <text x="446" y="110" fill="var(--text-primary)" font-size="11.5" font-family="IBM Plex Mono">Gold: $100 / $1 move</text>
        <text x="120" y="182" fill="var(--text-secondary)" font-size="12" font-family="Plus Jakarta Sans">Always compute Lot size from Dollar Risk ÷ Stop Distance (never guess).</text>
      `,
      leverage_margin: `
        <rect x="55" y="45" width="210" height="95" rx="8" fill="rgba(16,185,129,0.12)" stroke="var(--bull)"/>
        <text x="76" y="76" fill="var(--bull)" font-size="13" font-family="Newsreader" font-weight="700">1% RISK CAP ($10)</text>
        <text x="76" y="100" fill="var(--text-secondary)" font-size="11.5" font-family="Plus Jakarta Sans">Hard Stop-Loss protects equity</text>
        <rect x="355" y="45" width="230" height="95" rx="8" fill="rgba(239,68,68,0.15)" stroke="var(--bear)"/>
        <text x="376" y="76" fill="var(--bear)" font-size="13" font-family="Newsreader" font-weight="700">20x UNHEDGED LEVERAGE</text>
        <text x="376" y="100" fill="var(--text-secondary)" font-size="11.5" font-family="Plus Jakarta Sans">Just a -5% move = 100% Wipeout</text>
        <text x="125" y="176" fill="var(--text-secondary)" font-size="12" font-family="Plus Jakarta Sans">Leverage is borrowing capacity; Position Size × Stop Distance is your true risk.</text>
      `,
      pnl_spread: `
        <rect x="65" y="42" width="510" height="44" rx="6" fill="rgba(16,185,129,0.14)" stroke="var(--bull)"/>
        <text x="90" y="69" fill="var(--bull)" font-size="13" font-family="IBM Plex Mono">Gross Move − (Spread + Commission) = Net P&amp;L</text>
        <rect x="65" y="104" width="510" height="44" rx="6" fill="rgba(239,68,68,0.14)" stroke="var(--bear)"/>
        <text x="90" y="131" fill="var(--bear)" font-size="13" font-family="IBM Plex Mono">Units = Max Risk ÷ (Stop Distance + Fee per Unit)</text>
        <text x="120" y="182" fill="var(--text-secondary)" font-size="12" font-family="Plus Jakarta Sans">Include fees inside unit sizing so worst-case stop-outs obey your 1% risk cap.</text>
      `,
      chart_anatomy: `
        <rect x="55" y="25" width="490" height="145" fill="none" stroke="var(--border-strong)" stroke-width="1.5"/>
        <line x1="120" y1="55" x2="120" y2="115" stroke="var(--bull)" stroke-width="2"/><rect x="112" y="70" width="16" height="32" fill="var(--bull)"/>
        <line x1="200" y1="45" x2="200" y2="105" stroke="var(--bull)" stroke-width="2"/><rect x="192" y="55" width="16" height="34" fill="var(--bull)"/>
        <line x1="280" y1="50" x2="280" y2="120" stroke="var(--bear)" stroke-width="2"/><rect x="272" y="60" width="16" height="42" fill="var(--bear)"/>
        <rect x="112" y="148" width="16" height="20" fill="rgba(16,185,129,0.35)"/>
        <rect x="192" y="142" width="16" height="26" fill="rgba(16,185,129,0.35)"/>
        <rect x="272" y="145" width="16" height="23" fill="rgba(239,68,68,0.35)"/>
        <text x="555" y="55" fill="var(--accent)" font-size="11" font-family="IBM Plex Mono">PRICE</text>
        <text x="555" y="75" fill="var(--text-secondary)" font-size="11" font-family="IBM Plex Mono">AXIS</text>
        <text x="250" y="192" fill="var(--text-secondary)" font-size="11" font-family="IBM Plex Mono">TIME AXIS (15M / 1H / 4H / 1D)</text>
        <text x="330" y="155" fill="var(--text-secondary)" font-size="11" font-family="Plus Jakarta Sans">Volume Histogram</text>
      `,
      guided_first_trade: `
        <rect x="25" y="52" width="108" height="72" rx="6" fill="rgba(56,189,248,0.12)" stroke="var(--info)"/><text x="38" y="88" fill="var(--info)" font-size="11.5" font-family="IBM Plex Mono" font-weight="700">1. BIAS</text>
        <rect x="145" y="52" width="108" height="72" rx="6" fill="rgba(239,68,68,0.12)" stroke="var(--bear)"/><text x="155" y="88" fill="var(--bear)" font-size="11.5" font-family="IBM Plex Mono" font-weight="700">2. STOP (SL)</text>
        <rect x="265" y="52" width="108" height="72" rx="6" fill="rgba(16,185,129,0.12)" stroke="var(--bull)"/><text x="276" y="88" fill="var(--bull)" font-size="11.5" font-family="IBM Plex Mono" font-weight="700">3. TARGET (2R)</text>
        <rect x="385" y="52" width="108" height="72" rx="6" fill="rgba(217,160,54,0.14)" stroke="var(--accent)"/><text x="398" y="88" fill="var(--accent)" font-size="11.5" font-family="IBM Plex Mono" font-weight="700">4. 1% SIZE</text>
        <rect x="505" y="52" width="108" height="72" rx="6" fill="rgba(168,85,247,0.14)" stroke="#A855F7"/><text x="518" y="88" fill="#A855F7" font-size="11.5" font-family="IBM Plex Mono" font-weight="700">5. REVIEW</text>
        <text x="140" y="168" fill="var(--text-secondary)" font-size="12" font-family="Plus Jakarta Sans">Follow the 5-step risk-first checklist on every virtual trade.</text>
      `,
      order_book: `
        <rect x="60" y="34" width="220" height="120" rx="8" fill="rgba(16,185,129,0.12)" stroke="var(--bull)"/>
        <text x="90" y="60" fill="var(--bull)" font-size="13" font-family="IBM Plex Mono" font-weight="700">BID BOOK (Buyers)</text>
        <text x="90" y="88" fill="var(--text-primary)" font-size="12" font-family="IBM Plex Mono">2,640.00  |  45 oz</text>
        <text x="90" y="110" fill="var(--text-secondary)" font-size="12" font-family="IBM Plex Mono">2,639.50  |  120 oz</text>
        <rect x="360" y="34" width="220" height="120" rx="8" fill="rgba(239,68,68,0.12)" stroke="var(--bear)"/>
        <text x="390" y="60" fill="var(--bear)" font-size="13" font-family="IBM Plex Mono" font-weight="700">ASK BOOK (Sellers)</text>
        <text x="390" y="88" fill="var(--text-primary)" font-size="12" font-family="IBM Plex Mono">2,640.35  |  30 oz</text>
        <text x="390" y="110" fill="var(--text-secondary)" font-size="12" font-family="IBM Plex Mono">2,641.00  |  110 oz</text>
        <text x="292" y="95" fill="var(--accent)" font-size="12" font-family="IBM Plex Mono">$0.35</text>
        <text x="285" y="112" fill="var(--text-secondary)" font-size="10.5" font-family="Plus Jakarta Sans">Spread</text>
        <text x="120" y="184" fill="var(--text-secondary)" font-size="12" font-family="Plus Jakarta Sans">Limit orders add liquidity; Market &amp; Stop-Market orders consume liquidity.</text>
      `,
      candlestick: `
        <line x1="150" y1="28" x2="150" y2="182" stroke="var(--bull)" stroke-width="3"/><rect x="130" y="65" width="40" height="75" rx="3" fill="var(--bull)"/>
        <text x="188" y="38" fill="var(--text-secondary)" font-size="12" font-family="IBM Plex Mono">HIGH (Upper Wick = Rejection)</text>
        <text x="188" y="74" fill="var(--bull)" font-size="12" font-family="IBM Plex Mono">CLOSE</text>
        <text x="188" y="144" fill="var(--bull)" font-size="12" font-family="IBM Plex Mono">OPEN</text>
        <text x="188" y="180" fill="var(--text-secondary)" font-size="12" font-family="IBM Plex Mono">LOW (Lower Wick = Demand Absorbed)</text>
        <line x1="490" y1="35" x2="490" y2="175" stroke="var(--bear)" stroke-width="3"/><rect x="470" y="60" width="40" height="70" rx="3" fill="var(--bear)"/>
        <text x="435" y="198" fill="var(--bear)" font-size="12" font-family="Newsreader" font-weight="600">BEARISH CANDLE</text>
        <text x="95" y="198" fill="var(--bull)" font-size="12" font-family="Newsreader" font-weight="600">BULLISH CANDLE</text>
      `,
      bos_structure: `
        <polyline points="40,170 110,105 160,135 250,65 305,100 410,35 465,75 585,25" fill="none" stroke="var(--bull)" stroke-width="3"/>
        <line x1="110" y1="105" x2="225" y2="105" stroke="var(--accent)" stroke-dasharray="5 4" stroke-width="1.6"/><text x="145" y="96" fill="var(--accent)" font-size="11" font-family="IBM Plex Mono">BOS</text>
        <line x1="250" y1="65" x2="385" y2="65" stroke="var(--accent)" stroke-dasharray="5 4" stroke-width="1.6"/><text x="305" y="57" fill="var(--accent)" font-size="11" font-family="IBM Plex Mono">BOS</text>
        <circle cx="160" cy="135" r="5" fill="var(--info)"/><text x="148" y="154" fill="var(--info)" font-size="11" font-family="IBM Plex Mono">HL</text>
        <circle cx="305" cy="100" r="5" fill="var(--info)"/><text x="293" y="120" fill="var(--info)" font-size="11" font-family="IBM Plex Mono">HL</text>
        <circle cx="465" cy="75" r="5" fill="var(--info)"/><text x="453" y="95" fill="var(--info)" font-size="11" font-family="IBM Plex Mono">HL</text>
        <text x="140" y="192" fill="var(--text-secondary)" font-size="12" font-family="Plus Jakarta Sans">Uptrend = Higher Highs + Higher Lows + Candle-Close BOS</text>
      `,
      sr_flip: `
        <rect x="40" y="92" width="560" height="22" fill="rgba(217,160,54,0.16)" stroke="rgba(217,160,54,0.45)" stroke-dasharray="4 3"/>
        <polyline points="50,175 110,114 165,155 230,114 285,150 355,48 415,96 555,32" fill="none" stroke="var(--text-primary)" stroke-width="2.6"/>
        <circle cx="110" cy="114" r="5" fill="var(--bear)"/><circle cx="230" cy="114" r="5" fill="var(--bear)"/><circle cx="415" cy="96" r="6" fill="var(--bull)"/>
        <text x="95" y="84" fill="var(--bear)" font-size="11" font-family="IBM Plex Mono">RESISTANCE</text>
        <text x="370" y="132" fill="var(--bull)" font-size="12" font-family="IBM Plex Mono" font-weight="700">S/R FLIP RETEST (ENTRY)</text>
      `,
      ema_trend: `
        <polyline points="40,165 110,130 165,142 245,95 305,112 405,62 475,78 585,30" fill="none" stroke="var(--text-primary)" stroke-width="2.5"/>
        <path d="M40,175 Q240,135 585,55" fill="none" stroke="var(--info)" stroke-width="2.4"/>
        <path d="M40,188 Q260,160 585,92" fill="none" stroke="var(--accent)" stroke-width="2"/>
        <circle cx="305" cy="112" r="5" fill="var(--bull)"/><text x="278" y="132" fill="var(--bull)" font-size="11" font-family="IBM Plex Mono">EMA 20 Bounce</text>
        <text x="480" y="64" fill="var(--info)" font-size="11" font-family="IBM Plex Mono">EMA 20</text>
        <text x="480" y="108" fill="var(--accent)" font-size="11" font-family="IBM Plex Mono">EMA 50</text>
      `,
      rsi_divergence: `
        <polyline points="50,95 140,42 220,76 320,28 390,70" fill="none" stroke="var(--text-primary)" stroke-width="2.4"/>
        <line x1="140" y1="42" x2="320" y2="28" stroke="var(--bull)" stroke-dasharray="4 3"/><text x="195" y="25" fill="var(--bull)" font-size="11" font-family="IBM Plex Mono">PRICE HIGHER HIGH</text>
        <line x1="40" y1="112" x2="600" y2="112" stroke="var(--border-strong)"/>
        <polyline points="50,158 140,126 220,162 320,144 390,176" fill="none" stroke="var(--accent)" stroke-width="2.4"/>
        <line x1="140" y1="126" x2="320" y2="144" stroke="var(--bear)" stroke-dasharray="4 3"/><text x="200" y="128" fill="var(--bear)" font-size="11" font-family="IBM Plex Mono">RSI LOWER HIGH (BEARISH DIV)</text>
        <text x="425" y="75" fill="var(--bear)" font-size="11.5" font-family="Plus Jakarta Sans">Momentum fading at resistance</text>
      `,
      bb_squeeze: `
        <path d="M50,45 L190,82 L330,84 L410,40 L570,22" fill="none" stroke="var(--info)" stroke-width="2"/>
        <path d="M50,155 L190,118 L330,116 L410,145 L570,158" fill="none" stroke="var(--info)" stroke-width="2"/>
        <rect x="190" y="84" width="140" height="32" fill="rgba(217,160,54,0.16)" stroke="var(--accent)" stroke-dasharray="4 3"/>
        <polyline points="60,100 190,100 330,98 415,52 555,34" fill="none" stroke="var(--bull)" stroke-width="2.5"/>
        <text x="205" y="74" fill="var(--accent)" font-size="11.5" font-family="IBM Plex Mono">SQUEEZE</text>
        <text x="415" y="82" fill="var(--bull)" font-size="11.5" font-family="IBM Plex Mono">EXPANSION</text>
      `,
      bull_flag: `
        <polyline points="55,175 130,115 190,52 230,72 265,64 300,82 335,74 430,32 545,18" fill="none" stroke="var(--bull)" stroke-width="2.8"/>
        <line x1="190" y1="52" x2="345" y2="75" stroke="var(--accent)" stroke-dasharray="4 3" stroke-width="1.6"/>
        <line x1="190" y1="74" x2="345" y2="97" stroke="var(--accent)" stroke-dasharray="4 3" stroke-width="1.6"/>
        <text x="80" y="95" fill="var(--text-primary)" font-size="11" font-family="IBM Plex Mono">IMPULSE</text>
        <text x="225" y="116" fill="var(--accent)" font-size="11" font-family="IBM Plex Mono">SHALLOW FLAG</text>
        <text x="425" y="55" fill="var(--bull)" font-size="11" font-family="IBM Plex Mono">BREAKOUT</text>
      `,
      drawdown_curve: `
        <rect x="60" y="28" width="120" height="36" rx="5" fill="rgba(16,185,129,0.16)" stroke="var(--bull)"/><text x="76" y="50" fill="var(--bull)" font-size="12" font-family="IBM Plex Mono">-10% → +11.1%</text>
        <rect x="200" y="28" width="125" height="36" rx="5" fill="rgba(217,160,54,0.18)" stroke="var(--accent)"/><text x="214" y="50" fill="var(--accent)" font-size="12" font-family="IBM Plex Mono">-25% → +33.3%</text>
        <rect x="345" y="28" width="125" height="36" rx="5" fill="rgba(239,68,68,0.18)" stroke="var(--bear)"/><text x="359" y="50" fill="var(--bear)" font-size="12" font-family="IBM Plex Mono">-50% → +100%</text>
        <rect x="490" y="28" width="120" height="36" rx="5" fill="rgba(239,68,68,0.32)" stroke="var(--bear)"/><text x="502" y="50" fill="var(--bear)" font-size="12" font-family="IBM Plex Mono">-75% → +300%</text>
        <path d="M70,155 Q300,150 560,82" fill="none" stroke="var(--bear)" stroke-width="3"/>
        <text x="70" y="185" fill="var(--text-secondary)" font-size="12" font-family="Plus Jakarta Sans">Losses require exponentially larger gains to recover.</text>
      `,
      r_multiple: `
        <rect x="70" y="38" width="210" height="44" rx="6" fill="rgba(239,68,68,0.18)" stroke="var(--bear)"/><text x="105" y="65" fill="var(--bear)" font-size="13" font-family="IBM Plex Mono" font-weight="700">RISK = -1R ($500)</text>
        <rect x="70" y="102" width="490" height="54" rx="6" fill="rgba(16,185,129,0.18)" stroke="var(--bull)"/><text x="150" y="134" fill="var(--bull)" font-size="14" font-family="IBM Plex Mono" font-weight="700">TARGET REWARD = +2.5R ($1,250)</text>
        <text x="70" y="186" fill="var(--text-secondary)" font-size="12" font-family="Plus Jakarta Sans">At 2.5R reward-to-risk, breakeven win rate is 28.6%.</text>
      `,
      position_sizing: `
        <rect x="50" y="42" width="540" height="50" rx="6" fill="rgba(217,160,54,0.14)" stroke="var(--accent)"/>
        <text x="75" y="72" fill="var(--accent)" font-size="14" font-family="IBM Plex Mono" font-weight="700">Units = Dollar Risk ÷ (Stop Distance + Fee/Unit)</text>
        <rect x="50" y="110" width="255" height="56" rx="6" fill="rgba(16,185,129,0.12)" stroke="var(--bull)"/>
        <text x="72" y="136" fill="var(--bull)" font-size="12" font-family="IBM Plex Mono">Tight Stop → Larger Size</text>
        <text x="72" y="155" fill="var(--text-secondary)" font-size="11" font-family="Plus Jakarta Sans">Same $100 risk</text>
        <rect x="335" y="110" width="255" height="56" rx="6" fill="rgba(56,189,248,0.12)" stroke="var(--info)"/>
        <text x="357" y="136" fill="var(--info)" font-size="12" font-family="IBM Plex Mono">Wide Stop → Smaller Size</text>
        <text x="357" y="155" fill="var(--text-secondary)" font-size="11" font-family="Plus Jakarta Sans">Always round lots DOWN</text>
      `,
      trailing_stop: `
        <polyline points="50,165 130,120 190,140 290,72 350,96 470,40 560,26" fill="none" stroke="var(--bull)" stroke-width="2.6"/>
        <line x1="50" y1="150" x2="210" y2="150" stroke="var(--bear)" stroke-dasharray="4 3"/><text x="60" y="143" fill="var(--bear)" font-size="10.5" font-family="IBM Plex Mono">Initial SL (-1R)</text>
        <line x1="280" y1="104" x2="550" y2="104" stroke="var(--accent)" stroke-dasharray="4 3"/><text x="365" y="120" fill="var(--accent)" font-size="10.5" font-family="IBM Plex Mono">Trail SL (+1R = +0.5R locked on 50%)</text>
        <circle cx="290" cy="72" r="5" fill="var(--bull)"/><text x="235" y="58" fill="var(--bull)" font-size="10.5" font-family="IBM Plex Mono">Close 50% @ +2R (+1.0R)</text>
      `,
      liquidity_sweep: `
        <line x1="60" y1="68" x2="560" y2="68" stroke="var(--bear)" stroke-dasharray="5 4" stroke-width="1.6"/>
        <text x="70" y="58" fill="var(--bear)" font-size="11" font-family="IBM Plex Mono">EQUAL HIGHS (BUY-SIDE LIQUIDITY / STOPS)</text>
        <polyline points="60,150 130,72 200,125 280,72 340,118 395,38 430,86 540,170" fill="none" stroke="var(--text-primary)" stroke-width="2.6"/>
        <circle cx="395" cy="38" r="6" fill="var(--accent)"/><text x="410" y="42" fill="var(--accent)" font-size="12" font-family="IBM Plex Mono" font-weight="700">SWEEP WICK</text>
        <circle cx="430" cy="86" r="5" fill="var(--bull)"/><text x="444" y="92" fill="var(--bull)" font-size="11" font-family="IBM Plex Mono">RECLAIM SHORT</text>
      `,
      fvg_imbalance: `
        <line x1="120" y1="125" x2="120" y2="175" stroke="var(--bull)" stroke-width="2"/><rect x="106" y="135" width="28" height="30" fill="var(--bull)"/><text x="86" y="190" fill="var(--text-secondary)" font-size="10.5" font-family="IBM Plex Mono">Candle 1</text>
        <line x1="210" y1="45" x2="210" y2="150" stroke="var(--bull)" stroke-width="2"/><rect x="196" y="58" width="28" height="82" fill="var(--bull)"/><text x="176" y="190" fill="var(--text-secondary)" font-size="10.5" font-family="IBM Plex Mono">Candle 2</text>
        <line x1="300" y1="32" x2="300" y2="90" stroke="var(--bull)" stroke-width="2"/><rect x="286" y="42" width="28" height="36" fill="var(--bull)"/><text x="266" y="190" fill="var(--text-secondary)" font-size="10.5" font-family="IBM Plex Mono">Candle 3</text>
        <rect x="135" y="90" width="440" height="35" fill="rgba(217,160,54,0.18)" stroke="var(--accent)" stroke-dasharray="4 3"/>
        <text x="345" y="112" fill="var(--accent)" font-size="12" font-family="IBM Plex Mono" font-weight="700">FAIR VALUE GAP (IMBALANCE)</text>
        <polyline points="315,65 390,104 520,38" fill="none" stroke="var(--info)" stroke-width="2.2" stroke-dasharray="5 3"/>
      `,
      mtf_pyramid: `
        <rect x="160" y="25" width="320" height="44" rx="6" fill="rgba(56,189,248,0.14)" stroke="var(--info)"/><text x="215" y="52" fill="var(--info)" font-size="12.5" font-family="IBM Plex Mono" font-weight="700">HTF (4H / 1D): Bias &amp; Targets</text>
        <rect x="120" y="82" width="400" height="44" rx="6" fill="rgba(217,160,54,0.14)" stroke="var(--accent)"/><text x="195" y="109" fill="var(--accent)" font-size="12.5" font-family="IBM Plex Mono" font-weight="700">ITF (1H / 15M): Pullback Setup Zone</text>
        <rect x="80" y="139" width="480" height="44" rx="6" fill="rgba(16,185,129,0.14)" stroke="var(--bull)"/><text x="165" y="166" fill="var(--bull)" font-size="12.5" font-family="IBM Plex Mono" font-weight="700">LTF (5M): Precision CHoCH Entry + Tight SL</text>
      `,
      sessions_flow: `
        <rect x="40" y="50" width="160" height="80" rx="6" fill="rgba(156,163,175,0.12)" stroke="#6B7280"/><text x="68" y="84" fill="var(--text-secondary)" font-size="12" font-family="IBM Plex Mono">ASIA SESSION</text><text x="72" y="106" fill="var(--text-secondary)" font-size="11" font-family="Plus Jakarta Sans">Often ranges</text>
        <rect x="220" y="50" width="175" height="80" rx="6" fill="rgba(56,189,248,0.14)" stroke="var(--info)"/><text x="252" y="84" fill="var(--info)" font-size="12" font-family="IBM Plex Mono">LONDON OPEN</text><text x="246" y="106" fill="var(--text-primary)" font-size="11" font-family="Plus Jakarta Sans">Sweeps Asia H/L</text>
        <rect x="415" y="50" width="185" height="80" rx="6" fill="rgba(16,185,129,0.16)" stroke="var(--bull)"/><text x="435" y="84" fill="var(--bull)" font-size="12" font-family="IBM Plex Mono">LDN / NY OVERLAP</text><text x="445" y="106" fill="var(--text-primary)" font-size="11" font-family="Plus Jakarta Sans">Peak Volume &amp; Trend</text>
        <text x="125" y="170" fill="var(--text-secondary)" font-size="12" font-family="Plus Jakarta Sans">Check CPI/FOMC calendar &amp; cap correlated USD exposure to 2%–3%.</text>
      `,
      playbook_system: `
        <rect x="55" y="40" width="245" height="115" rx="8" fill="rgba(16,185,129,0.14)" stroke="var(--bull)"/>
        <text x="80" y="70" fill="var(--bull)" font-size="13" font-family="IBM Plex Mono" font-weight="700">GRADE A+ PROCESS (-1R)</text>
        <text x="80" y="96" fill="var(--text-primary)" font-size="11.5" font-family="Plus Jakarta Sans">Followed setup, 1% risk, SL, thesis</text>
        <text x="80" y="118" fill="var(--bull)" font-size="11.5" font-family="Plus Jakarta Sans">Outcome = Variance (Good trade)</text>
        <rect x="340" y="40" width="245" height="115" rx="8" fill="rgba(239,68,68,0.14)" stroke="var(--bear)"/>
        <text x="365" y="70" fill="var(--bear)" font-size="13" font-family="IBM Plex Mono" font-weight="700">GRADE F IMPULSE (+2R)</text>
        <text x="365" y="96" fill="var(--text-primary)" font-size="11.5" font-family="Plus Jakarta Sans">5% risk, FOMO, no thesis</text>
        <text x="365" y="118" fill="var(--bear)" font-size="11.5" font-family="Plus Jakarta Sans">Outcome = Luck (Dangerous habit)</text>
      `,
      psychology_loop: `
        <rect x="55" y="38" width="150" height="55" rx="6" fill="rgba(239,68,68,0.14)" stroke="var(--bear)"/><text x="72" y="70" fill="var(--bear)" font-size="12" font-family="IBM Plex Mono">1. Loss → Anger</text>
        <rect x="245" y="38" width="150" height="55" rx="6" fill="rgba(239,68,68,0.18)" stroke="var(--bear)"/><text x="262" y="70" fill="var(--bear)" font-size="12" font-family="IBM Plex Mono">2. 2x Revenge Bet</text>
        <rect x="435" y="38" width="150" height="55" rx="6" fill="rgba(239,68,68,0.28)" stroke="var(--bear)"/><text x="458" y="70" fill="var(--bear)" font-size="12" font-family="IBM Plex Mono">3. Tilt Blowup</text>
        <rect x="110" y="122" width="420" height="50" rx="8" fill="rgba(16,185,129,0.14)" stroke="var(--bull)"/>
        <text x="145" y="152" fill="var(--bull)" font-size="13" font-family="IBM Plex Mono" font-weight="700">CIRCUIT BREAKER: -3R Daily Limit = Lock Platform</text>
      `,
      monte_carlo: `
        <path d="M50,120 Q200,90 580,35" fill="none" stroke="var(--bull)" stroke-width="2.4"/><text x="510" y="28" fill="var(--bull)" font-size="11" font-family="IBM Plex Mono">P90 Path</text>
        <path d="M50,120 Q220,105 580,75" fill="none" stroke="var(--accent)" stroke-width="2.4"/><text x="510" y="68" fill="var(--accent)" font-size="11" font-family="IBM Plex Mono">Median</text>
        <path d="M50,120 Q180,155 320,145 T580,115" fill="none" stroke="var(--bear)" stroke-width="2.4"/><text x="510" y="132" fill="var(--bear)" font-size="11" font-family="IBM Plex Mono">P10 / DD</text>
        <text x="70" y="182" fill="var(--text-secondary)" font-size="12" font-family="Plus Jakarta Sans">100 randomized trade sequences expose 90th-Pct Worst Drawdown before risking capital.</text>
      `,
      audit_loop: `
        <rect x="55" y="45" width="160" height="80" rx="8" fill="rgba(56,189,248,0.12)" stroke="var(--info)"/><text x="75" y="80" fill="var(--info)" font-size="12" font-family="IBM Plex Mono" font-weight="700">A+ SETUPS</text><text x="85" y="102" fill="var(--bull)" font-size="13" font-family="IBM Plex Mono">+14.0R</text>
        <rect x="240" y="45" width="160" height="80" rx="8" fill="rgba(239,68,68,0.14)" stroke="var(--bear)"/><text x="260" y="80" fill="var(--bear)" font-size="12" font-family="IBM Plex Mono" font-weight="700">FOMO LEAKS</text><text x="275" y="102" fill="var(--bear)" font-size="13" font-family="IBM Plex Mono">-9.0R</text>
        <rect x="425" y="45" width="165" height="80" rx="8" fill="rgba(16,185,129,0.16)" stroke="var(--bull)"/><text x="442" y="80" fill="var(--bull)" font-size="12" font-family="IBM Plex Mono" font-weight="700">CUT LEAKS</text><text x="438" y="102" fill="var(--text-primary)" font-size="12" font-family="IBM Plex Mono">+5R → +14R (2.8×)</text>
        <text x="145" y="168" fill="var(--text-secondary)" font-size="12" font-family="Plus Jakarta Sans">Auditing emotional leaks often multiplies net performance faster than new indicators.</text>
      `
    };

    return svgStart + (diagrams[type] || diagrams.guided_first_trade) + svgEnd;
  }

  return {
    TIERS,
    LESSONS,
    renderConceptDiagram
  };
})();
