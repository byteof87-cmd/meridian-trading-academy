window.Meridian = window.Meridian || {};

window.Meridian.Curriculum = (function () {
  const TIERS = [
    { tier: 1, label: 'Beginner', subtitle: 'Market Mechanics & Structure' },
    { tier: 2, label: 'Developing', subtitle: 'Indicators, Momentum & Patterns' },
    { tier: 3, label: 'Intermediate', subtitle: 'Risk, Expectancy & Sizing' },
    { tier: 4, label: 'Advanced', subtitle: 'Liquidity, Order Flow & MTF' },
    { tier: 5, label: 'Master', subtitle: 'Playbooks, Psychology & Variance' }
  ];

  const LESSONS = [
    // ---------------- TIER 1: BEGINNER ----------------
    {
      id: 'L1',
      tier: 1,
      tierLabel: 'Beginner',
      title: 'Market Mechanics, Bid/Ask Spread & Order Types',
      duration: '8 min',
      diagramType: 'order_book',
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
          heading: 'Choosing the Right Order Type',
          body: 'Using the wrong order type leaks edge through slippage. Limit orders control your exact fill price (maker), whereas market and stop-market orders guarantee execution (taker) at the cost of crossing the spread.'
        }
      ],
      rules: [
        'Use Limit orders when entering at planned levels or taking profit into liquidity.',
        'Always place a hard Stop-Loss order in the book—never rely on mental stops.',
        'Avoid trading illiquid hours when spreads widen dramatically.'
      ],
      pitfalls: [
        'Using market orders during thin liquidity or news spikes, suffering severe slippage.',
        'Confusing a Stop-Limit with a Stop-Market on exits (a Stop-Limit can fail to fill during a gap).'
      ],
      labPreset: { scenarioId: 'spy_channel', indicators: ['SR'] },
      quiz: [
        {
          q: 'Which order type guarantees price but does NOT guarantee immediate execution?',
          options: ['Market Order', 'Limit Order', 'Stop-Market Order'],
          answerIdx: 1,
          explanation: 'A Limit Order only fills at your specified price or better; if price never reaches it, it stays unfilled.'
        },
        {
          q: 'What does the Bid-Ask spread represent?',
          options: ['Broker overnight financing fee', 'Difference between highest buyer bid and lowest seller ask', 'Daily ATR volatility range'],
          answerIdx: 1,
          explanation: 'The spread is the gap between the best available buy price (Bid) and sell price (Ask).'
        },
        {
          q: 'Why is a Stop-Market preferred over a Stop-Limit for protective stop-losses?',
          options: ['It pays zero commission', 'It guarantees an exit even if price gaps past your trigger', 'It always fills at a better price'],
          answerIdx: 1,
          explanation: 'In fast markets, price can skip past a Stop-Limit price leaving you trapped in a losing trade.'
        }
      ]
    },
    {
      id: 'L2',
      tier: 1,
      tierLabel: 'Beginner',
      title: 'Reading Candlesticks, Wicks & Rejection',
      duration: '9 min',
      diagramType: 'candlestick',
      summary: 'Decode buyer-seller battles inside every candle: body size, wick rejection, pin bars, and engulfing momentum.',
      sections: [
        {
          heading: 'Anatomy of a Candlestick',
          body: 'A single candlestick compresses four data points—Open, High, Low, Close—into a visual story of control. A large body shows conviction; long wicks reveal failed pushes and aggressive rejection.',
          bullets: [
            'Upper wick = buyers pushed higher, but sellers overwhelmed them before the close.',
            'Lower wick = sellers drove price down, but buyers absorbed supply and reclaimed the level.'
          ]
        },
        {
          heading: 'Context Beats Pattern Names',
          body: 'A hammer candle in the middle of a choppy range is noise. That same hammer sweeping a major support level on high volume is a high-probability rejection signal.'
        }
      ],
      rules: [
        'Wait for the candle to close before acting on a rejection wick.',
        'Only trade pin bars and engulfing candles at key structural levels.'
      ],
      pitfalls: [
        'Memorizing 30 obscure candlestick names without reading location or volume.',
        'Entering mid-candle before the close, only to watch a reversal wick vanish.'
      ],
      labPreset: { scenarioId: 'eurusd_sweep', indicators: ['SR'] },
      quiz: [
        {
          q: 'What does a long lower wick at a major support level typically indicate?',
          options: ['Sellers are in complete control', 'Buyers absorbed selling pressure and rejected lower prices', 'Zero trading volume occurred'],
          answerIdx: 1,
          explanation: 'A long lower wick shows price probed lower, found strong demand, and closed back up near the highs.'
        },
        {
          q: 'When should a candlestick reversal pattern be confirmed?',
          options: ['Halfway through the candle formation', 'Only after the candle closes', 'Before the candle opens'],
          answerIdx: 1,
          explanation: 'Intracandle shapes change constantly; only the close locks in the final auction outcome.'
        },
        {
          q: 'What makes a Bullish Engulfing candle most reliable?',
          options: ['Occurring after an extended rally', 'Forming at key support with expanding volume', 'Having a tiny body and huge upper wick'],
          answerIdx: 1,
          explanation: 'Location at support plus volume confirms real institutional participation.'
        }
      ]
    },
    {
      id: 'L3',
      tier: 1,
      tierLabel: 'Beginner',
      title: 'Market Structure: Trends & Break of Structure (BOS)',
      duration: '10 min',
      diagramType: 'bos_structure',
      summary: 'Identify uptrends (HH/HL), downtrends (LH/LL), Break of Structure (BOS), and Change of Character (CHoCH).',
      sections: [
        {
          heading: 'The Skeleton of Price Action',
          body: 'Before adding any indicator, read swing structure. An uptrend is defined by Higher Highs (HH) and Higher Lows (HL). A downtrend prints Lower Highs (LH) and Lower Lows (LL).',
          bullets: [
            'Break of Structure (BOS): price closes beyond the prior trend swing high/low, confirming continuation.',
            'Change of Character (CHoCH): price breaks the most recent counter-trend swing, warning of a potential reversal.'
          ]
        },
        {
          heading: 'Trading With the Dominant Impulse',
          body: 'Pullbacks inside an uptrend feel scary in real time, yet they offer the highest reward-to-risk entries when aligned with the higher-low structure.'
        }
      ],
      rules: [
        'Require a candle body close—not just a wick—to confirm a valid Break of Structure.',
        'Longs belong at Higher Lows; shorts belong at Lower Highs.'
      ],
      pitfalls: [
        'Shorting every green candle in a strong uptrend because it "looks too high".',
        'Mistaking a minor 1-minute pullback for a full higher-timeframe trend reversal.'
      ],
      labPreset: { scenarioId: 'nvda_pullback', indicators: ['EMA20', 'EMA50'] },
      quiz: [
        {
          q: 'Which sequence defines a healthy uptrend?',
          options: ['Lower Highs and Lower Lows', 'Higher Highs and Higher Lows', 'Equal Highs and Lower Lows'],
          answerIdx: 1,
          explanation: 'Uptrends are characterized by consecutive Higher Highs (HH) and Higher Lows (HL).'
        },
        {
          q: 'What does a Change of Character (CHoCH) signal?',
          options: ['Guaranteed 10x rally', 'First structural crack suggesting the current trend may be shifting', 'Market is closed'],
          answerIdx: 1,
          explanation: 'A CHoCH breaks the protective swing point of the current trend, signaling caution or potential reversal.'
        },
        {
          q: 'Why is a candle close preferred over a wick for confirming BOS?',
          options: ['Wicks often represent liquidity sweeps or fakeouts', 'Closes are calculated differently by brokers', 'Wicks are ignored by computers'],
          answerIdx: 0,
          explanation: 'A close beyond structure proves sustained acceptance rather than a brief stop-run.'
        }
      ]
    },
    {
      id: 'L4',
      tier: 1,
      tierLabel: 'Beginner',
      title: 'Support, Resistance & Role Reversal (S/R Flips)',
      duration: '9 min',
      diagramType: 'sr_flip',
      summary: 'Draw horizontal zones instead of thin lines, grade level strength, and trade the classic Support-to-Resistance flip.',
      sections: [
        {
          heading: 'Zones, Not Laser Lines',
          body: 'Institutional orders cluster across price bands, not exact penny ticks. Treat Support and Resistance as zones anchored by multiple swing reactions.',
          bullets: [
            'Fresh levels with clean, decisive departures hold more unfilled orders.',
            'Levels tested 5+ times weaken as resting liquidity gets absorbed.'
          ]
        },
        {
          heading: 'The Role Reversal (S/R Flip)',
          body: 'When resistance finally breaks with conviction, trapped sellers and sidelined buyers create demand on the retest—turning old resistance into new support.'
        }
      ],
      rules: [
        'Focus on the 2–3 cleanest horizontal levels visible on your chart, not 15 minor lines.',
        'Trade S/R flips after a decisive breakout close and calm pullback.'
      ],
      pitfalls: [
        'Drawing diagonal trendlines through candle bodies to force a pattern.',
        'Buying blindly at support when momentum is crashing straight into it without rejection.'
      ],
      labPreset: { scenarioId: 'xau_range', indicators: ['SR'] },
      quiz: [
        {
          q: 'What happens to a support level after it is tested repeatedly in quick succession?',
          options: ['It becomes infinitely stronger', 'Resting buy orders get absorbed, increasing breakdown risk', 'It automatically turns into an EMA'],
          answerIdx: 1,
          explanation: 'Each test consumes resting demand; eventually sellers overwhelm the remaining bids.'
        },
        {
          q: 'What is an S/R Flip?',
          options: ['Switching brokers', 'Broken resistance acting as new support (or vice versa)', 'Reversing position size mid-trade'],
          answerIdx: 1,
          explanation: 'Once resistance breaks decisively, a retest from above often finds buyers at the former ceiling.'
        },
        {
          q: 'Why should S/R be drawn as zones rather than single-pixel lines?',
          options: ['Canvas rendering is blurry', 'Orders cluster across a price band', 'Single lines are illegal in futures'],
          answerIdx: 1,
          explanation: 'Participants place orders around levels, creating a reaction zone rather than an exact tick.'
        }
      ]
    },

    // ---------------- TIER 2: DEVELOPING ----------------
    {
      id: 'L5',
      tier: 2,
      tierLabel: 'Developing',
      title: 'Moving Averages & Dynamic Trend Alignment',
      duration: '9 min',
      diagramType: 'ema_trend',
      summary: 'Use EMA 20, 50, and 200 to measure trend health, spot dynamic pullback zones, and avoid mean-reversion traps.',
      sections: [
        {
          heading: 'EMA 20 vs 50 vs 200',
          body: 'Exponential Moving Averages weight recent prices more heavily than Simple Moving Averages, making them responsive dynamic reference levels.',
          bullets: [
            'EMA 20: short-term momentum & strong-trend pullback magnet.',
            'EMA 50: intermediate swing trend filter.',
            'EMA 200: institutional bull/bear regime divider.'
          ]
        },
        {
          heading: 'Slope & Separation Matter More Than Crossovers',
          body: 'Golden Crosses and Death Crosses lag severely. Instead, watch whether the 20 > 50 > 200 EMAs are fanned out smoothly (healthy trend) or tangled horizontally (choppy range—stand aside).'
        }
      ],
      rules: [
        'Avoid trend-following EMA setups when the 20 and 50 EMAs are flat and intertwined.',
        'Combine an EMA 20 pullback with a horizontal S/R level for high-confluence entries.'
      ],
      pitfalls: [
        'Buying every EMA crossover in a sideways market (whipsaw death by a thousand cuts).',
        'Treating an EMA as a guaranteed brick wall instead of waiting for price action confirmation.'
      ],
      labPreset: { scenarioId: 'nvda_pullback', indicators: ['EMA20', 'EMA50', 'EMA200'] },
      quiz: [
        {
          q: 'What does it mean when EMA 20, 50, and 200 are flat and crossing repeatedly?',
          options: ['Explosive uptrend', 'Range-bound / choppy market where trend systems underperform', 'Guaranteed breakdown'],
          answerIdx: 1,
          explanation: 'Tangled, flat moving averages signal equilibrium and chop—bad conditions for trend-following.'
        },
        {
          q: 'Why do traders prefer EMAs over SMAs for active pullback entries?',
          options: ['EMAs react faster to recent price changes', 'SMAs cannot be plotted on 4H charts', 'EMAs predict exact earnings dates'],
          answerIdx: 0,
          explanation: 'Exponential weighting reduces lag on recent candles.'
        },
        {
          q: 'What creates "confluence" on an EMA 20 pullback?',
          options: ['The EMA 20 aligns with a prior horizontal S/R flip zone', 'Adding 6 more oscillators', 'Trading on 20x leverage'],
          answerIdx: 0,
          explanation: 'When dynamic support (EMA) overlaps static support (S/R zone), more participants act at the same area.'
        }
      ]
    },
    {
      id: 'L6',
      tier: 2,
      tierLabel: 'Developing',
      title: 'Volume, RSI & Momentum Divergence',
      duration: '10 min',
      diagramType: 'rsi_divergence',
      summary: 'Read volume confirmation on breakouts and spot hidden/regular RSI divergences without falling for overbought myths.',
      sections: [
        {
          heading: 'Volume Is the Fuel Gauge',
          body: 'Price shows direction; volume reveals conviction. Breakouts accompanied by 1.5x–2x average volume have institutional sponsorship, while low-volume breakouts frequently snap back into the range.'
        },
        {
          heading: 'RSI Myths vs Reality',
          body: 'RSI > 70 does NOT mean "short immediately". In powerful uptrends, RSI stays between 50 and 85 for weeks. Use RSI primarily for regime filtering (staying above 40 in uptrends) and spotting momentum divergence at major S/R extremes.',
          bullets: [
            'Bearish Divergence: Price makes a Higher High, RSI makes a Lower High (momentum fading).',
            'Bullish Divergence: Price makes a Lower Low, RSI makes a Higher Low (selling exhausting).'
          ]
        }
      ],
      rules: [
        'Only trade RSI divergence when price is simultaneously at a higher-timeframe S/R level.',
        'Look for volume expansion on breakouts and volume contraction on healthy pullbacks.'
      ],
      pitfalls: [
        'Shorting solely because RSI hit 75 during a breakout.',
        'Trading divergence blindly against a runaway trend without a structural break.'
      ],
      labPreset: { scenarioId: 'btc_breakout', indicators: ['EMA20', 'RSI'] },
      quiz: [
        {
          q: 'What defines a classic Bearish RSI Divergence?',
          options: ['Price makes a Lower Low while RSI makes a Lower Low', 'Price makes a Higher High while RSI prints a Lower High', 'RSI crosses above 50'],
          answerIdx: 1,
          explanation: 'Higher price highs on weaker RSI peaks indicate waning buying momentum.'
        },
        {
          q: 'What volume signature supports a healthy uptrend pullback?',
          options: ['Volume spikes 3x on red pullback candles', 'Volume dries up on the pullback and expands on the bounce', 'Volume is irrelevant'],
          answerIdx: 1,
          explanation: 'Declining volume during a retracement shows lack of aggressive selling.'
        },
        {
          q: 'Why is shorting purely because RSI > 70 dangerous?',
          options: ['RSI can remain overbought throughout an entire strong uptrend', 'RSI only works on stocks', '70 actually means oversold'],
          answerIdx: 0,
          explanation: 'Strong momentum pushes RSI above 70 and keeps it there while price continues climbing.'
        }
      ]
    },
    {
      id: 'L7',
      tier: 2,
      tierLabel: 'Developing',
      title: 'Volatility Cycles, ATR & Bollinger Squeezes',
      duration: '9 min',
      diagramType: 'bb_squeeze',
      summary: 'Volatility alternates between compression and expansion. Use ATR for stops and Bollinger Bands to catch explosive squeezes.',
      sections: [
        {
          heading: 'Volatility Mean-Reverts',
          body: 'Periods of quiet, narrow-range consolidation (compression) inevitably give way to violent directional moves (expansion)—and vice versa. Bollinger Band width visually maps this cycle.'
        },
        {
          heading: 'Average True Range (ATR)',
          body: 'ATR measures how much an asset typically moves per bar. Placing a stop-loss tighter than 1× ATR invites random market noise to stop you out before your thesis even plays out.'
        }
      ],
      rules: [
        'Use ATR (e.g., 1.2× to 1.5× ATR) to size stop distances objectively across different assets.',
        'Watch for tight Bollinger Band squeezes near range highs/lows for explosive breakout setups.'
      ],
      pitfalls: [
        'Using the exact same 10-pip or $1 stop-loss across assets with wildly different ATRs.',
        'Chasing a move after price has already expanded 3× ATR in one session.'
      ],
      labPreset: { scenarioId: 'btc_breakout', indicators: ['BB', 'MACD'] },
      quiz: [
        {
          q: 'What does a tight Bollinger Band "Squeeze" indicate?',
          options: ['Low volatility compression that often precedes a sharp expansion', 'The asset is about to be delisted', 'RSI is at 50'],
          answerIdx: 0,
          explanation: 'Volatility cycles between compression and expansion; narrow bands warn of an impending breakout.'
        },
        {
          q: 'How does ATR help with stop-loss placement?',
          options: ['It predicts news headlines', 'It quantifies normal bar-to-bar noise so stops are not placed too tight', 'It doubles your leverage'],
          answerIdx: 1,
          explanation: 'Setting stops beyond normal ATR noise prevents premature stop-outs.'
        },
        {
          q: 'When is risk-to-reward usually worst?',
          options: ['Inside a tight consolidation before breakout', 'After price has already moved 3× ATR vertically', 'On a calm retest of a broken level'],
          answerIdx: 1,
          explanation: 'Chasing extended 3× ATR moves leaves wide stop distances and poor reward-to-risk.'
        }
      ]
    },
    {
      id: 'L8',
      tier: 2,
      tierLabel: 'Developing',
      title: 'High-Probability Chart Patterns & Trap Failures',
      duration: '10 min',
      diagramType: 'bull_flag',
      summary: 'Trade Bull Flags, Ascending Triangles, and Double Bottoms—plus how to profit when patterns fail and trap traders.',
      sections: [
        {
          heading: 'Why Patterns Work: Order Flow & Trapped Traders',
          body: 'Patterns are not magic geometry; they represent human psychology. A Bull Flag is a brief profit-taking pause inside an aggressive impulse. An Ascending Triangle shows buyers stepping up at higher lows against a fixed supply ceiling.'
        },
        {
          heading: 'Failed Patterns Are Explosive',
          body: 'When a textbook breakout fails immediately and closes back inside the pattern, everyone who bought the breakout is now trapped and forced to sell—fueling a sharp move in the opposite direction.'
        }
      ],
      rules: [
        'Demand a strong impulse leg BEFORE a flag or triangle; continuation patterns need momentum.',
        'When a clean breakout immediately fails back into the range, respect the trap and exit.'
      ],
      pitfalls: [
        'Forcing patterns onto random noise on 1-minute charts.',
        'Buying inside the middle of a choppy range instead of at boundaries or confirmed breaks.'
      ],
      labPreset: { scenarioId: 'xau_range', indicators: ['EMA20', 'SR'] },
      quiz: [
        {
          q: 'What gives a Bull Flag its continuation edge?',
          options: ['A slow, shallow pullback on declining volume following a strong impulse', 'A violent crash on huge volume', 'A flat 200 EMA'],
          answerIdx: 0,
          explanation: 'Orderly profit-taking on low volume shows sellers lack conviction against the prior impulse.'
        },
        {
          q: 'Why can a "failed breakout" move so fast in the opposite direction?',
          options: ['Trapped breakout traders liquidate their positions simultaneously', 'Exchanges reverse trades', 'Volume drops to zero'],
          answerIdx: 0,
          explanation: 'Forced stop-outs from trapped breakout buyers add aggressive sell flow.'
        },
        {
          q: 'In an Ascending Triangle, what are buyers doing?',
          options: ['Making progressively Higher Lows into horizontal resistance', 'Making Lower Highs', 'Abandoning the asset'],
          answerIdx: 0,
          explanation: 'Higher lows demonstrate growing buyer urgency against a static resistance cap.'
        }
      ]
    },

    // ---------------- TIER 3: INTERMEDIATE ----------------
    {
      id: 'L9',
      tier: 3,
      tierLabel: 'Intermediate',
      title: 'Drawdown Asymmetry & The 1%–2% Risk Rule',
      duration: '8 min',
      diagramType: 'drawdown_curve',
      summary: 'Understand why a 50% loss requires a 100% gain to recover—and how capping risk per trade makes survival automatic.',
      sections: [
        {
          heading: 'The Brutal Math of Drawdowns',
          body: 'Losses and gains are asymmetric. Lose 10% and you need +11.1% to break even. Lose 50% and you need +100%. Lose 80% and you need +400% just to get back to zero.',
          bullets: [
            '-10% drawdown → +11.1% needed to recover',
            '-25% drawdown → +33.3% needed to recover',
            '-50% drawdown → +100.0% needed to recover'
          ]
        },
        {
          heading: 'Why 1% Risk Changes Everything',
          body: 'If you risk 1% of equity per trade, even a brutal 8-trade losing streak leaves you with 92.3% of your capital—emotionally calm and mathematically ready to recover.'
        }
      ],
      rules: [
        'Never risk more than 1%–2% of total account equity on a single trade idea.',
        'Implement a daily max loss limit (e.g., -3R or -3%) that automatically ends your session.'
      ],
      pitfalls: [
        'Doubling position size after a loss to "make it back faster" (Martingale ruin).',
        'Risking 10% per trade on a high-conviction idea—no single setup is guaranteed.'
      ],
      labPreset: { scenarioId: 'btc_breakout', indicators: ['EMA20', 'SR'] },
      quiz: [
        {
          q: 'If your account drops by 50%, what percentage gain is required to return to breakeven?',
          options: ['50%', '75%', '100%'],
          answerIdx: 2,
          explanation: 'Going from $50,000 back to $100,000 requires doubling your remaining capital (+100%).'
        },
        {
          q: 'After 10 consecutive losses risking 1% fixed fractional per trade, roughly how much capital remains?',
          options: ['About 90.4%', '50%', '0%'],
          answerIdx: 0,
          explanation: '0.99^10 ≈ 90.4%, keeping you firmly in the game.'
        },
        {
          q: 'What is the primary job of a daily max loss limit?',
          options: ['Preventing emotional tilt from turning a bad day into a blown account', 'Increasing broker rebates', 'Forcing more trades'],
          answerIdx: 0,
          explanation: 'Circuit breakers stop revenge trading before catastrophic drawdowns occur.'
        }
      ]
    },
    {
      id: 'L10',
      tier: 3,
      tierLabel: 'Intermediate',
      title: 'R-Multiples & Positive Expectancy Math',
      duration: '10 min',
      diagramType: 'r_multiple',
      summary: 'Think in R-multiples instead of dollars. Calculate expectancy and see why a 40% win rate can still be wildly profitable.',
      sections: [
        {
          heading: 'Standardizing Performance with R',
          body: '1R equals your initial planned dollar risk on a trade. If you risk $500 and make $1,500, that is a +3R trade. Thinking in R removes account-size bias and exposes true execution quality.',
          bullets: [
            'Expectancy (R) = (Win% × Avg Win R) − (Loss% × Avg Loss R)',
            'At 2:1 Reward-to-Risk, you only need a 33.4% win rate to break even.'
          ]
        },
        {
          heading: 'Win Rate Is Vanity; Expectancy Is Sanity',
          body: 'Many amateur traders chase an 80% win rate by taking tiny profits and letting losers run. One -6R loss erases six +1R wins. Asymmetric +2R to +3R winners let you be wrong more than half the time and still compound.'
        }
      ],
      rules: [
        'Target setups with at least 2R potential to your primary target.',
        'Track every trade in R-multiples in your Trade Journal.'
      ],
      pitfalls: [
        'Cutting winners early at +0.4R out of fear while letting losers hit full -1R.',
        'Evaluating a strategy after only 3 trades instead of a 30+ trade sample.'
      ],
      labPreset: { scenarioId: 'nvda_pullback', indicators: ['EMA20', 'SR'] },
      quiz: [
        {
          q: 'If your Win Rate is 40%, Avg Win is +2.5R, and Avg Loss is -1R, what is your Expectancy?',
          options: ['+0.40R per trade', '-0.20R per trade', '+1.50R per trade'],
          answerIdx: 0,
          explanation: '(0.40 × 2.5) − (0.60 × 1.0) = 1.00 − 0.60 = +0.40R per trade.'
        },
        {
          q: 'What is the breakeven win rate when your Avg Win is 2R and Avg Loss is 1R?',
          options: ['50%', '33.3%', '25%'],
          answerIdx: 1,
          explanation: 'Breakeven Win% = 1 / (1 + R:R) = 1 / 3 = 33.3%.'
        },
        {
          q: 'Why does cutting winners early at +0.5R destroy a 2R system?',
          options: ['It reduces Avg Win R below what your win rate can support', 'It increases exchange fees only', 'It lowers ATR'],
          answerIdx: 0,
          explanation: 'Shrinking winners while keeping -1R losses turns positive expectancy negative.'
        }
      ]
    },
    {
      id: 'L11',
      tier: 3,
      tierLabel: 'Intermediate',
      title: 'Dynamic Position Sizing Formula',
      duration: '8 min',
      diagramType: 'position_sizing',
      summary: 'Calculate exact share/coin/lot quantity from your stop distance so every trade carries identical dollar risk.',
      sections: [
        {
          heading: 'Structure Dictates Stop; Risk Dictates Size',
          body: 'Never pick an arbitrary share count like "100 shares" or "$5,000". First find where your trade thesis is invalidated (Stop Loss), then calculate position size so a stop-out equals your exact planned dollar risk.',
          bullets: [
            'Dollar Risk = Account Equity × Risk %',
            'Stop Distance = |Entry Price − Stop-Loss Price|',
            'Position Size (Units) = Dollar Risk ÷ Stop Distance'
          ]
        },
        {
          heading: 'Wide Stop = Smaller Size; Tight Stop = Larger Size',
          body: 'Notice the elegance: volatile assets automatically get smaller position sizes, while tight structural setups get larger sizes—keeping your portfolio risk constant.'
        }
      ],
      rules: [
        'Always compute Units = (Equity × Risk%) / |Entry − SL| before clicking Buy or Sell.',
        'Account for commissions and spread on ultra-tight stops.'
      ],
      pitfalls: [
        'Widening your stop-loss after entry without reducing size—this secretly multiplies your risk.',
        'Using fixed dollar notional ($10k per trade) regardless of volatility.'
      ],
      labPreset: { scenarioId: 'spy_channel', indicators: ['EMA20'] },
      quiz: [
        {
          q: 'Account = $50,000, Risk = 1% ($500), Entry = $100, Stop = $95. How many shares should you buy?',
          options: ['500 shares', '100 shares', '50 shares'],
          answerIdx: 1,
          explanation: 'Stop distance = $5. Units = $500 / $5 = 100 shares.'
        },
        {
          q: 'If you double your stop distance while keeping Dollar Risk constant, what happens to Position Size?',
          options: ['It doubles', 'It halves', 'It stays the same'],
          answerIdx: 1,
          explanation: 'Units = Risk / Distance; doubling the denominator halves the position size.'
        },
        {
          q: 'Which comes FIRST when planning a trade?',
          options: ['Choosing random leverage', 'Identifying structural invalidation (Stop Loss) on the chart', 'Picking how much money you want to make'],
          answerIdx: 1,
          explanation: 'Chart structure defines the stop; the stop + risk budget then determines position size.'
        }
      ]
    },
    {
      id: 'L12',
      tier: 3,
      tierLabel: 'Intermediate',
      title: 'Structural Stops, Scaling Out & Trailing',
      duration: '9 min',
      diagramType: 'trailing_stop',
      summary: 'Place stops where your thesis breaks, know when to move to breakeven, and trail behind swing lows to capture runners.',
      sections: [
        {
          heading: 'Invalidation-Based Stops',
          body: 'A stop-loss belongs at the price point that proves your trade thesis wrong—such as below the Higher Low in an uptrend or above the liquidity sweep wick in a short—plus a small ATR buffer.'
        },
        {
          heading: 'Managing Winners Without Choking Them',
          body: 'Moving your stop to breakeven too early (at +0.5R) turns winning trades into scratches. Wait until price achieves +1R or breaks a fresh structural swing before removing risk, or scale out 50% at +2R and trail the rest behind Higher Lows.'
        }
      ],
      rules: [
        'Never move a stop-loss further away from entry once in a trade.',
        'Only trail stops behind newly confirmed swing highs/lows or a moving average.'
      ],
      pitfalls: [
        'Moving to breakeven after a tiny bounce, getting wicked out, and watching price hit 4R without you.',
        'Placing stops at obvious round numbers ($100.00) where stop hunts cluster.'
      ],
      labPreset: { scenarioId: 'nvda_pullback', indicators: ['EMA20', 'EMA50'] },
      quiz: [
        {
          q: 'Where should a protective stop-loss be placed?',
          options: ['At an arbitrary round dollar amount', 'Beyond the structural point that invalidates your thesis', 'Directly at entry'],
          answerIdx: 1,
          explanation: 'Your stop marks where the setup is objectively wrong.'
        },
        {
          q: 'What is a major risk of moving your stop to breakeven at +0.3R?',
          options: ['Normal pullback noise will stop you out of eventual big winners', 'Your broker charges extra', 'It increases your risk'],
          answerIdx: 0,
          explanation: 'Trades need room to breathe before a structural shift locks in breakeven.'
        },
        {
          q: 'Which rule is non-negotiable in risk management?',
          options: ['Never widen a stop-loss on a losing trade', 'Always take profit at 1R', 'Never use trailing stops'],
          answerIdx: 0,
          explanation: 'Widening a stop turns a controlled -1R loss into an unbounded loss.'
        }
      ]
    },

    // ---------------- TIER 4: ADVANCED ----------------
    {
      id: 'L13',
      tier: 4,
      tierLabel: 'Advanced',
      title: 'Liquidity Pools, Equal Highs & Stop Sweeps',
      duration: '11 min',
      diagramType: 'liquidity_sweep',
      summary: 'See where retail stops cluster above equal highs and below equal lows—and how smart money engineers sweeps before reversing.',
      sections: [
        {
          heading: 'Why Equal Highs & Lows Are Magnets',
          body: 'Large institutions need massive counterparty liquidity to fill orders without moving price against themselves. Clusters of stop-losses sitting just above obvious Equal Highs (buy stops) or below Equal Lows (sell stops) provide that exact liquidity.',
          bullets: [
            'Buy-Side Liquidity (BSL): resting above swing highs and double tops.',
            'Sell-Side Liquidity (SSL): resting below swing lows and double bottoms.'
          ]
        },
        {
          heading: 'Trading the Sweep (Turtle Soup)',
          body: 'Wait for price to spike through the obvious level, trigger the stops, and immediately close back inside the prior range with strong displacement. Your stop goes just beyond the sweep wick.'
        }
      ],
      rules: [
        'Do not enter a sweep reversal until price reclaims the swept level on a candle close.',
        'Avoid placing your own stop-loss right at obvious equal highs/lows—give it buffer.'
      ],
      pitfalls: [
        'Stepping in front of a true breakout assuming every break is a sweep.',
        'Entering before the reclaim candle closes.'
      ],
      labPreset: { scenarioId: 'eurusd_sweep', indicators: ['SR', 'RSI'] },
      quiz: [
        {
          q: 'Where does Sell-Side Liquidity (SSL) typically rest?',
          options: ['Below obvious swing lows and equal lows', 'Above all-time highs', 'At the 200 EMA'],
          answerIdx: 0,
          explanation: 'Long traders place protective sell-stops below obvious swing lows, creating SSL pools.'
        },
        {
          q: 'What confirms a valid Liquidity Sweep reversal?',
          options: ['Price pierces the level and closes decisively back inside the prior range', 'Price keeps trending away on huge volume', 'RSI hits 50'],
          answerIdx: 0,
          explanation: 'A rapid reclaim after a wick sweep proves stops were harvested rather than a true breakout.'
        },
        {
          q: 'Why do institutions target stop clusters?',
          options: ['They need concentrated counterparty liquidity to fill large size', 'They want to help retail traders', 'To test their internet connection'],
          answerIdx: 0,
          explanation: 'Stop-losses become market orders that absorb large institutional entries.'
        }
      ]
    },
    {
      id: 'L14',
      tier: 4,
      tierLabel: 'Advanced',
      title: 'Order Blocks, Supply/Demand & Fair Value Gaps',
      duration: '11 min',
      diagramType: 'fvg_imbalance',
      summary: 'Locate institutional footprints: displacement candles, Fair Value Gaps (imbalances), and unmitigated supply/demand zones.',
      sections: [
        {
          heading: 'Imbalance & Displacement',
          body: 'When buyers overwhelm sellers violently, price leaves behind a 3-candle Fair Value Gap (FVG)—where Candle 1’s high does not overlap Candle 3’s low. Markets frequently retrace into this inefficiency to rebalance before continuing.'
        },
        {
          heading: 'Order Blocks (Origin of the Move)',
          body: 'An Order Block is the final opposing candle right before a violent displacement move that breaks structure. Unfilled institutional limit orders often sit there awaiting a first retest.'
        }
      ],
      rules: [
        'Only mark FVGs and Order Blocks that caused a clear Break of Structure.',
        'Prioritize fresh, unmitigated zones—once filled, a zone loses potency.'
      ],
      pitfalls: [
        'Drawing 20 tiny FVGs on a 1-minute chart without higher-timeframe trend alignment.',
        'Setting blind limit orders without checking overall market structure.'
      ],
      labPreset: { scenarioId: 'btc_breakout', indicators: ['EMA20', 'SR'] },
      quiz: [
        {
          q: 'How is a bullish 3-candle Fair Value Gap (FVG) defined?',
          options: ['A gap between Candle 1 High and Candle 3 Low across an impulsive Candle 2', 'Three consecutive doji candles', 'Two red candles at support'],
          answerIdx: 0,
          explanation: 'The non-overlapping space between Candle 1’s high and Candle 3’s low marks price inefficiency.'
        },
        {
          q: 'Which Order Blocks carry the highest probability?',
          options: ['Ones that precede a strong displacement and Break of Structure', 'Ones inside flat chop', 'Zones already tested 4 times'],
          answerIdx: 0,
          explanation: 'Displacement + BOS proves genuine institutional sponsorship originated at that zone.'
        },
        {
          q: 'What happens to a supply/demand zone after price revisits and reacts off it once?',
          options: ['Resting orders are partially consumed, making future touches weaker', 'It becomes 10x stronger', 'It disappears from history'],
          answerIdx: 0,
          explanation: 'Fresh (first-touch) zones hold the most unfilled orders.'
        }
      ]
    },
    {
      id: 'L15',
      tier: 4,
      tierLabel: 'Advanced',
      title: 'Multi-Timeframe (MTF) Top-Down Execution',
      duration: '10 min',
      diagramType: 'mtf_pyramid',
      summary: 'Align Higher Timeframe bias, Key Level structure, and Lower Timeframe execution triggers for surgical entries.',
      sections: [
        {
          heading: 'The 3-Timeframe Framework',
          body: 'Zooming into a 5-minute chart without knowing the Daily trend is like driving while staring at the hood. Use a 4x–6x step between timeframes:',
          bullets: [
            'HTF (Daily / 4H): Macro bias and major S/R targets.',
            'ITF (1H / 15m): Setup formation and structural pullback.',
            'LTF (5m / 1m): Precision entry trigger (CHoCH or rejection) for tighter stops.'
          ]
        },
        {
          heading: 'Synchronizing Bias & Trigger',
          body: 'When HTF is bullish and price pulls into a Daily demand zone, drop to the 15m/5m chart and wait for a bullish CHoCH before entering—combining HTF targets with LTF stop precision.'
        }
      ],
      rules: [
        'Never take an LTF trade directly into an opposing HTF S/R wall.',
        'Keep your HTF bias clear before looking for LTF triggers.'
      ],
      pitfalls: [
        'Flip-flopping bias every 5 minutes based on micro-candles.',
        'Using 6 different timeframes and getting analysis paralysis.'
      ],
      labPreset: { scenarioId: 'spy_channel', indicators: ['EMA20', 'EMA50', 'SR'] },
      quiz: [
        {
          q: 'In a top-down workflow, what is the Higher Timeframe (HTF) used for?',
          options: ['Dominant trend bias and major S/R levels', 'Micro-second scalping entries', 'Changing account currency'],
          answerIdx: 0,
          explanation: 'HTF sets the directional roadmap and major liquidity targets.'
        },
        {
          q: 'What is the main advantage of dropping to an LTF trigger at an HTF zone?',
          options: ['Tighter structural stop-loss and higher R:R', 'Zero risk of loss', 'Guaranteed 100% win rate'],
          answerIdx: 0,
          explanation: 'Entering on an LTF confirmation at an HTF level compresses stop distance while targeting HTF swings.'
        },
        {
          q: 'What causes analysis paralysis in MTF trading?',
          options: ['Checking too many conflicting timeframes without assigned roles', 'Using 2–3 structured timeframes', 'Writing a pre-market plan'],
          answerIdx: 0,
          explanation: 'Assigning clear roles (Bias / Setup / Trigger) to 3 timeframes keeps decisions crisp.'
        }
      ]
    },
    {
      id: 'L16',
      tier: 4,
      tierLabel: 'Advanced',
      title: 'Macro Catalysts, Correlations & Trading Sessions',
      duration: '9 min',
      diagramType: 'sessions_flow',
      summary: 'Time your execution around London/NY liquidity windows, respect CPI/FOMC event risk, and avoid hidden correlation traps.',
      sections: [
        {
          heading: 'Session Rhythm & Liquidity',
          body: 'Volume and volatility are not uniform across 24 hours. Asian sessions often range; London open sweeps Asian extremes; New York open (08:30–11:30 EST) delivers peak institutional volume and trend expansion.'
        },
        {
          heading: 'Hidden Correlation Risk',
          body: 'Opening simultaneous longs in BTC, ETH, NVDA, and QQQ is not 4 independent 1% bets—they often move as one correlated risk-on trade. If tech/macro sells off, all four stop out together for a -4% hit.'
        }
      ],
      rules: [
        'Cap total correlated portfolio exposure (e.g., max 2%–3% combined across correlated assets).',
        'Check the economic calendar (CPI, NFP, FOMC) before holding tight-stop positions.'
      ],
      pitfalls: [
        'Taking 5 simultaneous trades on correlated pairs thinking you are diversified.',
        'Trading low-volume mid-day lunch chop where fakeouts dominate.'
      ],
      labPreset: { scenarioId: 'eurusd_sweep', indicators: ['EMA20', 'MACD'] },
      quiz: [
        {
          q: 'Why is holding 4 simultaneous 1%-risk longs in highly correlated tech/crypto assets risky?',
          options: ['They can all stop out together, creating a 4% correlated loss', 'It reduces commission', 'Correlations never affect price'],
          answerIdx: 0,
          explanation: 'High correlation turns separate positions into a single concentrated bet.'
        },
        {
          q: 'When do institutional volume and directional expansion typically peak for US/FX markets?',
          options: ['New York open & London/NY overlap', 'Late Friday afternoon', 'Sunday midnight'],
          answerIdx: 0,
          explanation: 'The London/NY overlap concentrates global liquidity and macro order flow.'
        },
        {
          q: 'How should a trader handle major scheduled catalysts like FOMC or CPI?',
          options: ['Reduce size or stand aside until post-release volatility settles', 'Increase leverage 10x right before the print', 'Delete stop-losses'],
          answerIdx: 0,
          explanation: 'News spikes widen spreads and cause severe slippage across stops.'
        }
      ]
    },

    // ---------------- TIER 5: MASTER ----------------
    {
      id: 'L17',
      tier: 5,
      tierLabel: 'Master',
      title: 'Building an A+ Trading Playbook',
      duration: '10 min',
      diagramType: 'playbook_system',
      summary: 'Codify 2–3 repeatable A+ setups with exact entry criteria, invalidation rules, and grading rubrics so every trade is measurable.',
      sections: [
        {
          heading: 'From Discretionary Guessing to a Playbook',
          body: 'Elite traders do not trade "everything that moves". They specialize in 2–3 well-defined setups (e.g., EMA 20 Pullback, Liquidity Sweep Reclaim, Volatility Squeeze Breakout) with written checklists.',
          bullets: [
            'Context: What market regime does this setup require?',
            'Trigger: What exact candle/structure event gets you in?',
            'Invalidation & Target: Where is SL and where do partials/exits happen?'
          ]
        },
        {
          heading: 'Grading Execution Separately From Outcome',
          body: 'A Grade-A trade can still lose (variance), and a Grade-C FOMO trade can accidentally make money (luck). Grade your process A/B/C independently of P&L.'
        }
      ],
      rules: [
        'Require at least 3 of 4 checklist items before entering any trade.',
        'Tag every trade in your Journal with its exact Setup and Execution Grade.'
      ],
      pitfalls: [
        'Rewarding yourself for a lucky FOMO win—it reinforces bad habits that blow up later.',
        'Constantly changing strategies after 2 normal losses.'
      ],
      labPreset: { scenarioId: 'nvda_pullback', indicators: ['EMA20', 'EMA50', 'SR'] },
      quiz: [
        {
          q: 'Why must Execution Grade (A/B/C) be tracked separately from Dollar P&L?',
          options: ['Good process can lose due to variance, and bad process can win by luck', 'P&L does not matter over 1,000 trades', 'Grades are only for beginners'],
          answerIdx: 0,
          explanation: 'Separating process from short-term outcome prevents reinforcing lucky bad habits.'
        },
        {
          q: 'How many core setups do most consistent master traders focus on?',
          options: ['2 to 3 deeply mastered setups', '25 unrelated setups simultaneously', 'None—pure intuition'],
          answerIdx: 0,
          explanation: 'Depth and repetition in 2–3 setups builds reliable pattern recognition and clean data.'
        },
        {
          q: 'What happens when a market is NOT in your playbook’s required regime?',
          options: ['Sitting in cash is the highest-EV decision', 'Force trades anyway to stay busy', 'Double your risk'],
          answerIdx: 0,
          explanation: 'Edge only exists in specific regimes; cash is an active position.'
        }
      ]
    },
    {
      id: 'L18',
      tier: 5,
      tierLabel: 'Master',
      title: 'Trading Psychology, Tilt & Circuit Breakers',
      duration: '10 min',
      diagramType: 'psychology_loop',
      summary: 'Defeat FOMO, revenge trading, and overconfidence using pre-committed rules and emotional state tagging.',
      sections: [
        {
          heading: 'The Tilt Spiral',
          body: 'Most catastrophic account blowups happen in a single afternoon—not over months. An unexpected loss triggers frustration → revenge trade with 2x size → bigger loss → panic → full tilt.',
          bullets: [
            'FOMO: Chasing an extended move because you feel left behind.',
            'Revenge: Trading immediately after a loss to "erase" the red number.',
            'Euphoria: Sizing up recklessly after a big winning streak.'
          ]
        },
        {
          heading: 'Engineering Discipline Externally',
          body: 'Willpower fails under stress. Use hard rules: 2 consecutive losses = mandatory 30-minute walk; -3R daily loss = platform locked until tomorrow; tag your emotional state before every entry.'
        }
      ],
      rules: [
        'Never trade when tagged as FOMO, Revenge, Bored, or Exhausted.',
        'Step away for the day after hitting your -3R daily circuit breaker.'
      ],
      pitfalls: [
        'Trying to "make back" a morning loss before the closing bell.',
        'Checking unrealized P&L tick-by-tick instead of watching chart structure.'
      ],
      labPreset: { scenarioId: 'eurusd_sweep', indicators: ['SR'] },
      quiz: [
        {
          q: 'What is the most effective defense against a Tilt / Revenge trading spiral?',
          options: ['Pre-committed hard daily loss circuit breakers', 'Staring harder at the 1-minute chart', 'Doubling size to recover quickly'],
          answerIdx: 0,
          explanation: 'Automatic stop-trading rules remove decision-making when emotion impairs judgment.'
        },
        {
          q: 'Why do traders often blow up right after a big winning streak?',
          options: ['Overconfidence leads to abandoning position-sizing limits', 'Markets stop moving', 'Commissions double'],
          answerIdx: 0,
          explanation: 'Euphoria breeds sloppiness and oversized risk right before a normal regime shift.'
        },
        {
          q: 'What should you do when you miss an A+ entry and price has already run 2R?',
          options: ['Let it go and wait for the next pullback or setup', 'Market buy immediately at the top', 'Short it out of spite'],
          answerIdx: 0,
          explanation: 'There is always another trade; chasing ruins R:R and feeds FOMO.'
        }
      ]
    },
    {
      id: 'L19',
      tier: 5,
      tierLabel: 'Master',
      title: 'Variance, Losing Streaks & Risk of Ruin',
      duration: '10 min',
      diagramType: 'monte_carlo',
      summary: 'Even a +0.4R edge experiences 6–8 loss streaks over 100 trades. Use Monte Carlo thinking to survive variance.',
      sections: [
        {
          heading: 'Random Distribution of Wins & Losses',
          body: 'A 50% win rate does NOT mean Win-Loss-Win-Loss. Just like flipping a coin, 100 trades will almost certainly contain a streak of 5 to 7 consecutive losses purely by random chance.',
          bullets: [
            'At 45% Win Rate over 100 trades, a 6-loss streak has >65% probability.',
            'Sizing too aggressively (e.g., 5% risk) turns a normal statistical streak into a 30% crater.'
          ]
        },
        {
          heading: 'Monte Carlo Stress Testing',
          body: 'Before trusting any strategy with real capital, simulate 100+ randomized sequences of its win rate and R:R in the Risk & Edge Tools tab to see your 10th-percentile worst-case drawdown.'
        }
      ],
      rules: [
        'Size your risk per trade so your 10th-percentile Monte Carlo drawdown stays under 15%–20%.',
        'Never abandon a validated edge just because of a normal 4-trade losing streak.'
      ],
      pitfalls: [
        'Assuming backtested average returns happen smoothly in a straight line.',
        'Using Kelly Criterion at full leverage (Full Kelly has brutal drawdowns; use Quarter-Kelly or 0.5%–1.5%).'
      ],
      labPreset: { scenarioId: 'btc_breakout', indicators: ['BB', 'RSI'] },
      quiz: [
        {
          q: 'Over 100 trades with a 50% win rate, how likely is a streak of 5+ consecutive losses?',
          options: ['Almost impossible (<1%)', 'Very common (>80% chance over 100 trials)', 'Impossible if using EMAs'],
          answerIdx: 1,
          explanation: 'Random clustering guarantees multi-loss streaks even in coin-flip or positive-EV systems.'
        },
        {
          q: 'What does Monte Carlo simulation reveal that a simple average expectancy hides?',
          options: ['The range of drawdowns and losing streaks caused by trade-order randomness', 'Exact future prices', 'Broker tax rates'],
          answerIdx: 0,
          explanation: 'Shuffling trade order exposes worst-case drawdown paths.'
        },
        {
          q: 'Why do professionals rarely trade Full Kelly sizing?',
          options: ['Full Kelly produces massive, psychologically unlivable drawdowns', 'Kelly only works in blackjack', 'It requires 0% win rate'],
          answerIdx: 0,
          explanation: 'Fractional Kelly (or 0.5%–1.5% fixed risk) captures most growth with far smoother equity curves.'
        }
      ]
    },
    {
      id: 'L20',
      tier: 5,
      tierLabel: 'Master',
      title: 'Execution Auditing & Compounding Your Edge',
      duration: '11 min',
      diagramType: 'audit_loop',
      summary: 'Run weekly journal reviews: isolate your highest-expectancy setups, cut emotional leaks, and scale capital systematically.',
      sections: [
        {
          heading: 'Your Journal Is Your Proprietary Edge',
          body: 'Most traders lose money not because they lack a good setup, but because 20% of their impulsive trades erase 80% of their disciplined profits. Auditing your journal by Setup and Emotion exposes those leaks in minutes.'
        },
        {
          heading: 'The Quarterly Scaling Protocol',
          body: 'Only scale dollar risk up after completing 30+ Grade-A/B trades with positive expectancy and controlled drawdown. Scale down by 50% during any drawdown exceeding 10% until equity recovers.'
        }
      ],
      rules: [
        'Review your Trade Journal every weekend: cut your worst-performing setup or emotion tag.',
        'Scale risk up slowly after proven consistency; cut risk immediately during drawdowns.'
      ],
      pitfalls: [
        'Ignoring journal reviews when losing (avoidance bias).',
        'Scaling up 3x overnight after one lucky week.'
      ],
      labPreset: { scenarioId: 'spy_channel', indicators: ['EMA20', 'EMA50', 'MACD'] },
      quiz: [
        {
          q: 'What is usually the fastest way for an intermediate trader to become profitable?',
          options: ['Eliminating their worst emotional/impulsive trades (FOMO/Revenge)', 'Adding 5 more indicators', 'Switching timeframes every day'],
          answerIdx: 0,
          explanation: 'Removing negative-EV impulse trades immediately boosts net expectancy.'
        },
        {
          q: 'When should you scale your dollar risk per trade upward?',
          options: ['After a sample of 30+ disciplined trades showing positive expectancy', 'After 1 big win', 'During a 15% drawdown to recover faster'],
          answerIdx: 0,
          explanation: 'Scale into strength backed by a statistically meaningful sample.'
        },
        {
          q: 'What should you do during a drawdown > 10%?',
          options: ['Temporarily halve your risk per trade until you regain rhythm', 'Double your risk per trade', 'Stop using stop-losses'],
          answerIdx: 0,
          explanation: 'De-risking protects capital and confidence until execution stabilizes.'
        }
      ]
    }
  ];

  function renderConceptDiagram(type) {
    const svgStart = '<svg viewBox="0 0 640 210" width="640" height="210" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Concept diagram">';
    const svgEnd = '</svg>';

    const diagrams = {
      candlestick: `
        <rect width="640" height="210" fill="transparent"/>
        <line x1="150" y1="28" x2="150" y2="182" stroke="#10B981" stroke-width="3"/>
        <rect x="130" y="65" width="40" height="75" rx="3" fill="#10B981"/>
        <text x="188" y="38" fill="#9CA3AF" font-size="12" font-family="JetBrains Mono">HIGH (Upper Wick = Rejection)</text>
        <text x="188" y="74" fill="#10B981" font-size="12" font-family="JetBrains Mono">CLOSE</text>
        <text x="188" y="144" fill="#10B981" font-size="12" font-family="JetBrains Mono">OPEN</text>
        <text x="188" y="180" fill="#9CA3AF" font-size="12" font-family="JetBrains Mono">LOW (Lower Wick = Demand Absorbed)</text>
        <line x1="470" y1="35" x2="470" y2="175" stroke="#EF4444" stroke-width="3"/>
        <rect x="450" y="60" width="40" height="70" rx="3" fill="#EF4444"/>
        <text x="435" y="198" fill="#EF4444" font-size="12" font-family="Space Grotesk" font-weight="600">BEARISH CANDLE (Close &lt; Open)</text>
        <text x="85" y="198" fill="#10B981" font-size="12" font-family="Space Grotesk" font-weight="600">BULLISH CANDLE</text>
      `,
      bos_structure: `
        <polyline points="40,170 110,105 160,135 250,65 305,100 410,35 465,75 585,25" fill="none" stroke="#10B981" stroke-width="3"/>
        <line x1="110" y1="105" x2="225" y2="105" stroke="#D9A036" stroke-dasharray="5 4" stroke-width="1.6"/>
        <text x="145" y="96" fill="#D9A036" font-size="11" font-family="JetBrains Mono">BOS</text>
        <line x1="250" y1="65" x2="385" y2="65" stroke="#D9A036" stroke-dasharray="5 4" stroke-width="1.6"/>
        <text x="305" y="57" fill="#D9A036" font-size="11" font-family="JetBrains Mono">BOS</text>
        <circle cx="160" cy="135" r="5" fill="#38BDF8"/><text x="148" y="154" fill="#38BDF8" font-size="11" font-family="JetBrains Mono">HL</text>
        <circle cx="305" cy="100" r="5" fill="#38BDF8"/><text x="293" y="120" fill="#38BDF8" font-size="11" font-family="JetBrains Mono">HL</text>
        <circle cx="465" cy="75" r="5" fill="#38BDF8"/><text x="453" y="95" fill="#38BDF8" font-size="11" font-family="JetBrains Mono">HL</text>
        <text x="240" y="192" fill="#9CA3AF" font-size="12" font-family="Inter">Uptrend = Higher Highs + Higher Lows + Candle-Close BOS</text>
      `,
      sr_flip: `
        <rect x="40" y="92" width="560" height="22" fill="rgba(217,160,54,0.16)" stroke="rgba(217,160,54,0.45)" stroke-dasharray="4 3"/>
        <polyline points="50,175 110,114 165,155 230,114 285,150 355,48 415,96 555,32" fill="none" stroke="#F3F4F6" stroke-width="2.6"/>
        <circle cx="110" cy="114" r="5" fill="#EF4444"/>
        <circle cx="230" cy="114" r="5" fill="#EF4444"/>
        <circle cx="415" cy="96" r="6" fill="#10B981"/>
        <text x="95" y="84" fill="#EF4444" font-size="11" font-family="JetBrains Mono">RESISTANCE</text>
        <text x="370" y="132" fill="#10B981" font-size="12" font-family="JetBrains Mono" font-weight="700">S/R FLIP RETEST (ENTRY)</text>
      `,
      r_multiple: `
        <rect x="70" y="38" width="210" height="44" rx="6" fill="rgba(239,68,68,0.18)" stroke="#EF4444"/>
        <text x="105" y="65" fill="#EF4444" font-size="13" font-family="JetBrains Mono" font-weight="700">RISK = -1R ($500)</text>
        <rect x="70" y="102" width="490" height="54" rx="6" fill="rgba(16,185,129,0.18)" stroke="#10B981"/>
        <text x="150" y="134" fill="#10B981" font-size="14" font-family="JetBrains Mono" font-weight="700">TARGET REWARD = +2.5R ($1,250)</text>
        <text x="70" y="186" fill="#9CA3AF" font-size="12" font-family="Inter">At 2.5R reward-to-risk, you only need a 29% win rate to break even.</text>
      `,
      liquidity_sweep: `
        <line x1="60" y1="68" x2="560" y2="68" stroke="#EF4444" stroke-dasharray="5 4" stroke-width="1.6"/>
        <text x="70" y="58" fill="#EF4444" font-size="11" font-family="JetBrains Mono">EQUAL HIGHS (BUY-SIDE LIQUIDITY / STOPS)</text>
        <polyline points="60,150 130,72 200,125 280,72 340,118 395,38 430,86 540,170" fill="none" stroke="#F3F4F6" stroke-width="2.6"/>
        <circle cx="395" cy="38" r="6" fill="#D9A036"/>
        <text x="410" y="42" fill="#D9A036" font-size="12" font-family="JetBrains Mono" font-weight="700">SWEEP WICK</text>
        <circle cx="430" cy="86" r="5" fill="#10B981"/>
        <text x="444" y="92" fill="#10B981" font-size="11" font-family="JetBrains Mono">RECLAIM SHORT</text>
      `,
      drawdown_curve: `
        <rect x="60" y="28" width="120" height="36" rx="5" fill="rgba(16,185,129,0.16)" stroke="#10B981"/>
        <text x="76" y="50" fill="#10B981" font-size="12" font-family="JetBrains Mono">-10% → +11.1%</text>
        <rect x="200" y="28" width="125" height="36" rx="5" fill="rgba(217,160,54,0.18)" stroke="#D9A036"/>
        <text x="214" y="50" fill="#D9A036" font-size="12" font-family="JetBrains Mono">-25% → +33.3%</text>
        <rect x="345" y="28" width="125" height="36" rx="5" fill="rgba(239,68,68,0.18)" stroke="#EF4444"/>
        <text x="359" y="50" fill="#EF4444" font-size="12" font-family="JetBrains Mono">-50% → +100%</text>
        <rect x="490" y="28" width="120" height="36" rx="5" fill="rgba(239,68,68,0.32)" stroke="#EF4444"/>
        <text x="502" y="50" fill="#EF4444" font-size="12" font-family="JetBrains Mono">-75% → +300%</text>
        <path d="M70,155 Q300,150 560,82" fill="none" stroke="#EF4444" stroke-width="3"/>
        <text x="70" y="185" fill="#9CA3AF" font-size="12" font-family="Inter">Drawdown recovery grows exponentially—capping risk at 1%–2% protects compounding.</text>
      `
    };

    const fallback = `
      <rect x="45" y="34" width="160" height="120" rx="8" fill="rgba(56,189,248,0.1)" stroke="#38BDF8"/>
      <text x="70" y="88" fill="#38BDF8" font-size="13" font-family="Space Grotesk" font-weight="700">1. CONTEXT</text>
      <text x="70" y="108" fill="#9CA3AF" font-size="11" font-family="Inter">Regime &amp; HTF Bias</text>
      <line x1="210" y1="94" x2="238" y2="94" stroke="#D9A036" stroke-width="2"/>
      <rect x="242" y="34" width="160" height="120" rx="8" fill="rgba(217,160,54,0.12)" stroke="#D9A036"/>
      <text x="268" y="88" fill="#D9A036" font-size="13" font-family="Space Grotesk" font-weight="700">2. TRIGGER</text>
      <text x="268" y="108" fill="#9CA3AF" font-size="11" font-family="Inter">Level + Confirmation</text>
      <line x1="406" y1="94" x2="434" y2="94" stroke="#10B981" stroke-width="2"/>
      <rect x="438" y="34" width="160" height="120" rx="8" fill="rgba(16,185,129,0.12)" stroke="#10B981"/>
      <text x="462" y="88" fill="#10B981" font-size="13" font-family="Space Grotesk" font-weight="700">3. RISK MATH</text>
      <text x="462" y="108" fill="#9CA3AF" font-size="11" font-family="Inter">1% Risk + 2R+ Target</text>
      <text x="150" y="188" fill="#9CA3AF" font-size="12" font-family="Inter">Repeatable Execution Framework: Context → Trigger → Position Sizing</text>
    `;

    return svgStart + (diagrams[type] || fallback) + svgEnd;
  }

  return {
    TIERS,
    LESSONS,
    renderConceptDiagram
  };
})();
