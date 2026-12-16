window.Meridian = window.Meridian || {};

window.Meridian.FoundationsLessons = [
  {
    id: 'L0-1', tier: 0, tierLabel: 'Foundations',
    title: 'What Is Trading, and How Does It Work?',
    duration: '6 min', diagramType: 'market_exchange',
    summary: 'Understand what a financial market actually is, who the participants are, and how buying and selling create price changes.',
    sections: [
      {
        heading: 'A Marketplace of Buyers and Sellers',
        body: 'Trading is simply exchanging one asset for another—such as swapping US Dollars for Gold or shares of a company—with the goal of profiting from price movement. Every transaction requires two sides: a buyer who thinks price will rise (or needs the asset) and a seller who thinks price will fall (or wants cash).',
        bullets: [
          'Buyers bid what they are willing to pay; sellers ask what they want to receive.',
          'Prices rise when more urgent buyers step up to meet higher asking prices.'
        ]
      },
      {
        heading: 'Zero Magic, Pure Supply and Demand',
        body: 'Prices do not move randomly because of "chart lines"—they move because real people, banks, funds, and algorithms decide to buy or sell at specific prices.'
      }
    ],
    workedExample: 'If 1 ounce of Gold costs $2,640 today and rises to $2,660 tomorrow, buying 1 oz at $2,640 and selling at $2,660 yields +$20 gross profit (minus trading fees).',
    failureCase: 'Entering a trade with zero plan because "it went up yesterday." Without knowing why buyers are stepping in or where you are wrong, a sudden drop catches you unprepared.',
    rules: [
      'Always know what you are buying, how much it costs, and where you will exit if wrong.',
      'Practice with virtual money until you understand every button on your screen.'
    ],
    pitfalls: [
      'Treating trading like a get-rich-quick lottery.',
      'Confusing price movement with guaranteed income.'
    ],
    labPreset: { scenarioId: 'xau_london', indicators: ['SR'] },
    quiz: [
      { q: 'What causes an asset’s price to move upward?', options: ['Brokers manually raise prices', 'Aggressive buyers accept higher asking prices, outpacing sellers', 'Time passing on the chart'], answerIdx: 1, explanation: 'Price rises when buying demand absorbs available supply at current levels.' },
      { q: 'In every completed trade, what must exist?', options: ['A buyer and a matching seller', 'A government guarantee', 'At least 10x leverage'], answerIdx: 0, explanation: 'Every buy order must be matched with a seller on the other side.' },
      { q: 'If you buy 2 shares at $50 and sell them at $55, what is your gross profit before fees?', options: ['$5', '$10', '$110'], answerIdx: 1, explanation: '2 shares × ($55 − $50) = $10 gross profit.' },
      { q: 'Why should beginners start with virtual money?', options: ['Virtual markets pay real cash', 'To learn mechanics and risk control without losing real savings', 'To bypass all trading rules'], answerIdx: 1, explanation: 'Paper trading lets you make beginner mistakes safely.' },
      { q: 'Which statement about financial markets is true?', options: ['Every trade has a guaranteed winner', 'Prices reflect ongoing supply and demand from participants', 'Charts force prices to move'], answerIdx: 1, explanation: 'Charts record participant supply and demand; they do not force it.' }
    ]
  },
  {
    id: 'L0-2', tier: 0, tierLabel: 'Foundations',
    title: 'Trading vs. Investing vs. Gambling',
    duration: '6 min', diagramType: 'trade_vs_invest',
    summary: 'Learn the critical differences between long-term investing, rule-based trading, and emotional gambling.',
    sections: [
      {
        heading: 'Three Very Different Activities',
        body: 'Investing means holding quality assets (like index funds or businesses) for years to capture compounding growth. Trading means taking shorter-term positions with predefined entry, stop-loss, and target rules. Gambling means risking money on impulse or luck without a positive-expectancy plan.',
        bullets: [
          'Investing: years-long horizon, broad diversification, rare exits.',
          'Trading: defined risk per trade, strict stop-losses, active management.',
          'Gambling: oversized bets, no stop-loss, chasing losses emotionally.'
        ]
      }
    ],
    workedExample: 'Trader A risks $100 (1% of $10,000) with a pre-set stop-loss and +$200 target. Gambler B risks $4,000 on a hunch with no stop-loss.',
    failureCase: 'Calling an unplanned, losing short-term trade "a long-term investment" just to avoid taking a small stop-loss—turning a controlled loss into a massive drawdown.',
    rules: [
      'Never turn a failed short-term trade into an unplanned "investment."',
      'Separate your long-term savings from your active trading education.'
    ],
    pitfalls: [
      'Expecting active trading to be passive or effortless.',
      'Risking rent or emergency money.'
    ],
    labPreset: { scenarioId: 'spy_channel', indicators: ['EMA20'] },
    quiz: [
      { q: 'What separates disciplined trading from gambling?', options: ['Using faster computers', 'Predefined risk limits, stop-losses, and a repeatable plan', 'Trading more times per day'], answerIdx: 1, explanation: 'Risk control and a tested process separate trading from gambling.' },
      { q: 'What is a classic beginner mistake when a short-term trade goes against you?', options: ['Honoring your stop-loss', 'Removing your stop and calling it a "long-term investment"', 'Reviewing your entry in a journal'], answerIdx: 1, explanation: 'Refusing to exit a broken trade thesis leads to catastrophic losses.' },
      { q: 'Which approach typically holds broad index assets for 5–20+ years?', options: ['Scalping', 'Long-term investing', 'Day trading'], answerIdx: 1, explanation: 'Long-term investing captures multi-year economic compounding.' },
      { q: 'Which capital should NEVER be used for active trading?', options: ['Dedicated risk capital you can afford to lose', 'Rent, bill, or emergency living funds', 'Virtual paper money'], answerIdx: 1, explanation: 'Essential living money creates emotional panic and ruins decision-making.' },
      { q: 'Why do most impulsive traders lose money over time?', options: ['They use stop-losses', 'Oversized bets and emotional chasing destroy their account math', 'They read too many charts'], answerIdx: 1, explanation: 'Poor risk control and emotional chasing create negative expectancy.' }
    ]
  },
  {
    id: 'L0-3', tier: 0, tierLabel: 'Foundations',
    title: 'Markets Overview: Forex, Gold, Stocks, Indices & Crypto',
    duration: '7 min', diagramType: 'asset_classes',
    summary: 'Compare the five major markets—trading hours, volatility, fees, and what drives each asset class.',
    sections: [
      {
        heading: 'Choosing Your Arena',
        body: 'Each market behaves differently:',
        bullets: [
          'Forex (EUR/USD, GBP/USD): 24/5 currency market, high liquidity, tight spreads.',
          'Commodities (XAU/USD Gold): driven by US Dollar, real yields, and macro news; moves fast.',
          'Stocks (NVDA, AAPL): company shares traded during exchange hours; driven by earnings.',
          'Indices (SPY, US100): baskets of top stocks reflecting broad market sentiment.',
          'Crypto (BTC/USD): 24/7 digital assets with higher volatility and wider percentage swings.'
        ]
      }
    ],
    workedExample: 'On a typical day, EUR/USD might move 0.5%–0.8%, XAU/USD 0.8%–1.5%, and BTC/USD 2%–5%. Position size must shrink when volatility rises.',
    failureCase: 'Trading BTC/USD or XAU/USD with the same tight dollar stop you used on a slow stock—normal market noise stops you out repeatedly.',
    rules: [
      'Master ONE market first instead of jumping between 10 tickers.',
      'Learn your chosen market’s active session hours.'
    ],
    pitfalls: [
      'Trading illiquid stocks or crypto during off-hours.',
      'Ignoring earnings dates on stocks or CPI dates on Gold.'
    ],
    labPreset: { scenarioId: 'xau_london', indicators: ['SR'] },
    quiz: [
      { q: 'Which market trades 24 hours a day, 7 days a week (including weekends)?', options: ['US Stocks', 'Cryptocurrency (e.g., BTC/USD)', 'Forex'], answerIdx: 1, explanation: 'Crypto exchanges operate 24/7, while Forex closes on weekends and Stocks have exchange hours.' },
      { q: 'What is XAU/USD?', options: ['Euro vs US Dollar', 'Gold priced in US Dollars', 'US Tech 100 Index'], answerIdx: 1, explanation: 'XAU is the ISO symbol for Gold troy ounces priced against USD.' },
      { q: 'Why should beginners focus on 1–2 instruments initially?', options: ['Each market has unique volatility, spread, and session rhythms', 'Brokers ban trading more than 2 symbols', 'Charts only work on 1 symbol'], answerIdx: 0, explanation: 'Focusing builds familiarity with how that instrument moves.' },
      { q: 'What does an Index like US100 or SPY represent?', options: ['A single currency pair', 'A weighted basket of major stocks', 'A government bond'], answerIdx: 1, explanation: 'Indices track groups of companies.' },
      { q: 'If Asset B is 3× more volatile than Asset A, what should happen to your position size for the same dollar risk?', options: ['It should be 3× larger', 'It should be smaller to match the wider stop distance', 'It should stay identical'], answerIdx: 1, explanation: 'Higher volatility requires wider stops and proportionally smaller position sizes.' }
    ]
  },
  {
    id: 'L0-4', tier: 0, tierLabel: 'Foundations',
    title: 'Understanding Currency Pairs (Base vs. Quote)',
    duration: '6 min', diagramType: 'currency_pair',
    summary: 'Never be confused by EUR/USD or XAU/USD again—learn what the first and second currencies mean.',
    sections: [
      {
        heading: 'Two Currencies in Every Pair',
        body: 'In Forex and Metals, prices are quoted as a ratio: Base Currency / Quote Currency. The Base is always 1 unit; the price tells you how much Quote currency is needed to buy 1 Base unit.',
        bullets: [
          'EUR/USD = 1.0550 means 1 Euro costs 1.0550 US Dollars.',
          'XAU/USD = 2,640.00 means 1 troy ounce of Gold costs $2,640.00.',
          'Buying EUR/USD means buying EUR and simultaneously selling USD.'
        ]
      }
    ],
    workedExample: 'If EUR/USD rises from 1.0500 to 1.0600, the Euro strengthened against the US Dollar (or USD weakened). A Long trader profits; a Short trader loses.',
    failureCase: 'Buying EUR/USD when you actually expect the US Dollar to strengthen—strong USD pushes EUR/USD DOWN.',
    rules: [
      'Always remember: Base is first, Quote is second.',
      'A rising pair means Base is gaining value relative to Quote.'
    ],
    pitfalls: [
      'Confusing USD/JPY direction with EUR/USD direction (USD is Base in USD/JPY, Quote in EUR/USD).'
    ],
    labPreset: { scenarioId: 'eurusd_sweep', indicators: ['SR'] },
    quiz: [
      { q: 'In EUR/USD = 1.0580, which is the Base currency?', options: ['USD', 'EUR', 'Both'], answerIdx: 1, explanation: 'The first currency listed (EUR) is always the Base currency (1 unit).' },
      { q: 'If you expect the US Dollar to get MUCH stronger, what usually happens to EUR/USD?', options: ['EUR/USD tends to fall', 'EUR/USD must rise', 'EUR/USD freezes'], answerIdx: 0, explanation: 'Stronger USD means fewer dollars are needed per Euro, pushing EUR/USD down.' },
      { q: 'What does XAU/USD = 2,650.00 mean?', options: ['1 USD buys 2,650 oz of Gold', '1 troy ounce of Gold costs 2,650.00 USD', 'Gold is up 2,650%'], answerIdx: 1, explanation: 'Quote currency (USD) prices 1 unit of Base (1 oz Gold).' },
      { q: 'Why do EUR/USD and USD/CHF often move in opposite directions?', options: ['USD is Quote in EUR/USD but Base in USD/CHF', 'They are the same currency', 'Exchanges invert CHF'], answerIdx: 0, explanation: 'A stronger USD pushes EUR/USD down and USD/CHF up.' },
      { q: 'Buying GBP/USD expresses a view that:', options: ['GBP will strengthen relative to USD', 'USD will strengthen relative to GBP', 'Both currencies will drop equally'], answerIdx: 0, explanation: 'Buying a pair bets the Base currency rises vs the Quote currency.' }
    ]
  },
  {
    id: 'L0-5', tier: 0, tierLabel: 'Foundations',
    title: 'Buying, Selling, Long & Short Explained',
    duration: '6 min', diagramType: 'long_vs_short',
    summary: 'How traders profit when prices rise (going Long) AND when prices fall (going Short).',
    sections: [
      {
        heading: 'Going Long vs. Going Short',
        body: 'In everyday shopping you only buy first and sell later. In trading, you can profit in both directions:',
        bullets: [
          'LONG (Buy): Buy first at a lower price, sell later at a higher price. Profits if price rises.',
          'SHORT (Sell): Borrow/sell first at a higher price, buy back later at a lower price. Profits if price falls.'
        ]
      }
    ],
    workedExample: 'You Short 10 shares of NVDA at $140.00 and buy them back to close at $134.00. Profit = 10 × ($140 − $134) = +$60.',
    failureCase: 'Shorting without a Stop-Loss during a short squeeze: while a Long can only drop to $0, a Short has theoretically unlimited upside loss if price surges.',
    rules: [
      'Both Long and Short trades MUST have a protective Stop-Loss.',
      'Never short a strong uptrend just because price "feels high."'
    ],
    pitfalls: [
      'Thinking "Short" means a quick 5-minute trade—Short simply means betting on falling prices.'
    ],
    labPreset: { scenarioId: 'gbpusd_trap', indicators: ['EMA20'] },
    quiz: [
      { q: 'What does "going Long" mean?', options: ['Holding for 10 years', 'Buying an asset expecting its price to rise', 'Betting price will fall'], answerIdx: 1, explanation: 'Long means buying to profit from rising prices.' },
      { q: 'If you Short Gold at $2,650 and close at $2,630, what is your result per ounce?', options: ['-$20 loss', '+$20 profit', '$0 breakeven'], answerIdx: 1, explanation: 'Sold at $2,650, bought back lower at $2,630 = +$20/oz profit.' },
      { q: 'If you Short at $100 and price rises to $105, what happens?', options: ['You gain $5/unit', 'You lose $5/unit', 'Nothing until $200'], answerIdx: 1, explanation: 'Rising prices cause losses on Short positions.' },
      { q: 'Why is a Stop-Loss especially critical on Short trades?', options: ['Prices have no ceiling and can spike rapidly', 'Shorts pay 10x spread', 'Shorts cannot be closed manually'], answerIdx: 0, explanation: 'Upside spikes can cause severe losses if unhedged.' },
      { q: 'Does "Shorting" refer to trade duration?', options: ['Yes, under 1 hour', 'No, it refers to direction (profiting from falling prices)', 'Yes, under 1 day'], answerIdx: 1, explanation: 'Short is directional, not time-based.' }
    ]
  },
  {
    id: 'L0-6', tier: 0, tierLabel: 'Foundations',
    title: 'Pips, Points, Ticks & Lot Sizes',
    duration: '7 min', diagramType: 'pips_lots',
    summary: 'Translate chart price changes into exact dollar amounts across Forex, Gold, Indices, and Stocks.',
    sections: [
      {
        heading: 'Measuring Price Movement',
        body: 'Different markets name their smallest price increments differently:',
        bullets: [
          'Forex (EUR/USD): 1 Pip = 0.0001 (4th decimal place). Moving 1.0500 → 1.0525 is +25 pips.',
          'Gold (XAU/USD): 1 Dollar move = $1.00/oz ($2,640 → $2,645 = $5.00 move).',
          'Lots: 1.00 Standard FX Lot = 100,000 units ($10/pip); 0.10 Mini Lot = 10,000 units ($1/pip); 0.01 Micro Lot = 1,000 units ($0.10/pip).',
          'Gold Lots: 1.00 Lot = 100 oz ($100 per $1 move); 0.01 Lot = 1 oz ($1 per $1 move).'
        ]
      }
    ],
    workedExample: 'On 0.10 Lot of XAU/USD (10 oz), a $10 price rise earns 10 oz × $10 = +$100. On 0.10 Lot of EUR/USD (10,000 units), a 20-pip move earns ~$20.',
    failureCase: 'Trading 1.00 Standard Lot on a $500 account: a tiny 20-pip EUR/USD move equals $200 (40% of the entire account!).',
    rules: [
      'Always convert Lot size into exact Dollar Risk before clicking Buy or Sell.',
      'Start with Micro Lots (0.01) or small unit sizes while learning.'
    ],
    pitfalls: [
      'Assuming "0.10 Lot" carries the same dollar risk on Gold as on EUR/USD.'
    ],
    labPreset: { scenarioId: 'xau_london', indicators: ['SR'] },
    quiz: [
      { q: 'EUR/USD moves from 1.0520 to 1.0555. How many pips did it move?', options: ['3.5 pips', '35 pips', '350 pips'], answerIdx: 1, explanation: '0.0035 / 0.0001 = 35 pips.' },
      { q: 'On 0.01 Lot of EUR/USD (1,000 units), approximately how much is 1 pip worth?', options: ['$0.10', '$1.00', '$10.00'], answerIdx: 0, explanation: '1,000 × 0.0001 = $0.10 per pip.' },
      { q: 'On 0.05 Lot of XAU/USD (5 oz), how much do you gain or lose per $10 Gold move?', options: ['$5', '$50', '$500'], answerIdx: 1, explanation: '5 oz × $10 = $50.' },
      { q: 'Why is 1.00 Lot on a $500 account dangerous?', options: ['A routine 25-pip swing can wipe out half the account', 'Brokers forbid 1.00 lots on Tuesdays', 'Spread becomes $0'], answerIdx: 0, explanation: '25 pips × $10/pip = $250 (50% of $500).' },
      { q: 'Does 0.10 Lot have the same dollar risk across Gold and EUR/USD for a 1% stop?', options: ['Yes, always identical', 'No—contract size and stop distance differ, so you must calculate units from risk', 'Yes, if using EMA 20'], answerIdx: 1, explanation: 'Position size must always be derived from dollar risk ÷ stop distance.' }
    ]
  },
  {
    id: 'L0-7', tier: 0, tierLabel: 'Foundations',
    title: 'Leverage, Margin & Liquidation Risk',
    duration: '7 min', diagramType: 'leverage_margin',
    summary: 'Understand how leverage magnifies both gains and losses—and why high leverage does NOT require high risk.',
    sections: [
      {
        heading: 'What Leverage Really Is',
        body: 'Leverage lets you control a larger notional position using a smaller deposit (Margin). For example, 1:100 leverage means $1,000 of margin can control $100,000 notional.',
        bullets: [
          'Leverage is a borrowing capacity—NOT your risk.',
          'Your actual risk is determined by your Position Size × Stop-Loss distance.',
          'If losses exceed your usable margin, the broker forcibly liquidates (Margin Call / Stop Out).'
        ]
      }
    ],
    workedExample: 'Account = $1,000. At 10:1 effective leverage ($10,000 position), a 10% drop wipes out 100% of your account. With a 1% risk stop ($10), you survive easily.',
    failureCase: 'Using maximum available leverage with no stop-loss: a normal 2% market dip triggers automatic liquidation at the worst possible price.',
    rules: [
      'Never size a position based on "how much margin I have left."',
      'Always size from your 1% max risk cap.'
    ],
    pitfalls: [
      'Believing 1:500 leverage makes you safer or richer—it only lowers margin buffers if misused.'
    ],
    labPreset: { scenarioId: 'btc_blowoff', indicators: ['SR'] },
    quiz: [
      { q: 'If you have $1,000 and open a $20,000 position, what is your effective leverage?', options: ['2x', '20x', '200x'], answerIdx: 1, explanation: '$20,000 / $1,000 = 20x effective leverage.' },
      { q: 'At 20x effective leverage without a stop-loss, what adverse price move wipes out 100% of your equity?', options: ['50%', '5%', '100%'], answerIdx: 1, explanation: '5% × 20 = 100% account loss.' },
      { q: 'What actually controls your dollar risk on a trade?', options: ['Your account’s maximum broker leverage setting', 'Position Size × Stop-Loss distance (plus fees)', 'Chart background color'], answerIdx: 1, explanation: 'Risk is set by size and stop distance, not max available leverage.' },
      { q: 'What happens during a Margin Stop-Out?', options: ['The broker lends you free money', 'The broker forcibly closes losing positions to prevent negative equity', 'Your stop-loss widens automatically'], answerIdx: 1, explanation: 'Insufficient free margin triggers forced liquidation.' },
      { q: 'Which habit protects beginners from liquidation?', options: ['Sizing strictly to 1% risk with a hard Stop-Loss', 'Maxing out margin on high-conviction trades', 'Averaging down into losing trades'], answerIdx: 0, explanation: 'Small fixed risk + hard stops prevent margin calls.' }
    ]
  },
  {
    id: 'L0-8', tier: 0, tierLabel: 'Foundations',
    title: 'How Profit, Loss & Spread Costs Are Calculated',
    duration: '6 min', diagramType: 'pnl_spread',
    summary: 'Compute net P&L accurately after spreads and commissions—and see why tiny 5-pip targets get eaten by fees.',
    sections: [
      {
        heading: 'Gross P&L vs. Net P&L',
        body: 'Every trade pays transaction costs (Spread + Commission). Your true profit or loss is:',
        bullets: [
          'Net P&L = (Exit Price − Entry Price) × Units − Fees (for Longs)',
          'Fees matter on both winning AND losing trades—a $100 risk cap must include fees!'
        ]
      }
    ],
    workedExample: '$10,000 account, 1% risk cap ($100), Entry $100, SL $99 ($1 stop), 0.1% round-trip fee ($0.10/unit). Safe size = $100 / ($1 + $0.10) = 90.91 units, so worst-case SL loss including fees equals $100.00.',
    failureCase: 'Scalping for a 2-pip profit when the spread + commission equals 1.5 pips: you pay 75% of your target in costs even when you are right.',
    rules: [
      'Always include round-trip fees inside your risk-cap calculation.',
      'Avoid ultra-tight targets where fees eat >15% of your expected reward.'
    ],
    pitfalls: [
      'Forgetting that fees also increase your loss when stopped out.'
    ],
    labPreset: { scenarioId: 'xau_cpi', indicators: ['SR'] },
    quiz: [
      { q: 'You buy 50 units at $100, sell at $103, and pay $15 total fees. What is your Net P&L?', options: ['+$150', '+$135', '+$165'], answerIdx: 1, explanation: 'Gross = 50 × $3 = $150; Net = $150 − $15 = +$135.' },
      { q: 'If fees are 0.1% round-trip on $100 entry and SL is $1 away, how many units keep total SL loss at $100?', options: ['100 units', '90.91 units', '110 units'], answerIdx: 1, explanation: '$100 / ($1.00 + $0.10) = 90.91 units.' },
      { q: 'Why do high-frequency micro-scalps often fail for beginners?', options: ['Spread and commission consume most of the small target', 'Charts stop updating under 5 minutes', 'Stop-losses do not work on scalps'], answerIdx: 0, explanation: 'Transaction costs compound rapidly when targets are tiny.' },
      { q: 'When you get stopped out for a loss, what happens to trading fees?', options: ['Brokers refund fees on losses', 'Fees are still charged, making the net loss slightly larger', 'Fees only apply to profits'], answerIdx: 1, explanation: 'Fees apply to every executed round-trip trade.' },
      { q: 'If your gross reward is $181.82 and fees are $9.09 on a $100 risk, what is your net R-multiple?', options: ['+1.82R', '+1.73R', '+2.00R'], answerIdx: 1, explanation: '($181.82 − $9.09) / $100 = +1.73R.' }
    ]
  },
  {
    id: 'L0-9', tier: 0, tierLabel: 'Foundations',
    title: 'How to Read a Candlestick Chart from Scratch',
    duration: '7 min', diagramType: 'chart_anatomy',
    summary: 'Navigate axes, timeframes, OHLC bars, and volume histograms without feeling overwhelmed.',
    sections: [
      {
        heading: 'The 4 Parts of Every Price Chart',
        body: 'A trading chart simply plots Price on the vertical right axis and Time on the horizontal bottom axis.',
        bullets: [
          'Green (Bullish) candle: Close > Open (price rose during that period).',
          'Red (Bearish) candle: Close < Open (price fell during that period).',
          'Timeframe (15M, 1H, 4H, 1D): how much time each single candle represents.',
          'Volume bars at the bottom: how many units traded during that candle.'
        ]
      }
    ],
    workedExample: 'On a 4H chart, each candle summarizes 4 hours of trading. Six 4H candles equal one full 24-hour day.',
    failureCase: 'Zooming in too far on a 1-minute chart and panicking over tiny $0.50 wiggles that are invisible on the 4H chart.',
    rules: [
      'Start on clean timeframes (1H, 4H, or 1D) with minimal clutter.',
      'Learn Price + Time + Volume before adding indicators.'
    ],
    pitfalls: [
      'Adding 6 colorful indicators before understanding what a single candle shows.'
    ],
    labPreset: { scenarioId: 'spy_channel', indicators: [] },
    quiz: [
      { q: 'What does a 4H timeframe mean?', options: ['The market is open 4 hours a day', 'Each candlestick represents 4 hours of price action', 'You must hold trades for 4 hours'], answerIdx: 1, explanation: 'The timeframe defines the duration of each bar.' },
      { q: 'If a candle opens at $100 and closes at $104, what color is it normally?', options: ['Green (Bullish)', 'Red (Bearish)', 'Always gray'], answerIdx: 0, explanation: 'Close > Open forms a bullish (green) candle.' },
      { q: 'What is shown along the right vertical axis of a trading chart?', options: ['Time', 'Price', 'Account balance'], answerIdx: 1, explanation: 'Price is plotted vertically; Time is horizontal.' },
      { q: 'What do the vertical bars at the bottom of the price chart measure?', options: ['Trading volume during each candle', 'Your account equity', 'Broker spread'], answerIdx: 0, explanation: 'The histogram tracks volume per bar.' },
      { q: 'Why do beginners benefit from 1H/4H/1D charts over 1M charts?', options: ['Less random noise and more time to think calmly', 'Higher broker fees', '1M charts have no candlesticks'], answerIdx: 0, explanation: 'Higher timeframes filter out frantic micro-noise.' }
    ]
  },
  {
    id: 'L0-10', tier: 0, tierLabel: 'Foundations',
    title: 'Your First Guided Virtual Trade (Risk First)',
    duration: '8 min', diagramType: 'guided_first_trade',
    summary: 'Walk step-by-step through planning, sizing, placing, and reviewing your first simulated trade in the Trading Lab.',
    sections: [
      {
        heading: 'The 5-Step Beginner Checklist',
        body: 'Before clicking Buy or Sell in the Trading Lab, follow this exact sequence:',
        bullets: [
          '1. Read Direction: Is price making higher highs or bouncing in a range?',
          '2. Pick Invalidation (SL): Where is your idea clearly wrong?',
          '3. Pick Target (TP): Aim for at least 2× your stop distance (2R).',
          '4. Cap Risk at 1%: Let the ticket calculate your safe unit/lot size.',
          '5. Write Your Plan & Emotion: Record why you entered, then review after close.'
        ]
      }
    ],
    workedExample: 'Virtual $1,000 account, 1% risk ($10). XAU/USD Entry $2,640, SL $2,630 ($10 stop) → 0.01 Lot (1 oz). TP $2,660 (+$20 = +2.0R).',
    failureCase: 'Clicking Market Buy with 5% risk and no thesis just to see what happens—building bad habits even with virtual money.',
    rules: [
      'Treat every virtual trade as a real execution rep.',
      'Always complete the Post-Trade Review modal to earn full discipline credit.'
    ],
    pitfalls: [
      'Over-sizing or canceling your stop-loss mid-replay.'
    ],
    labPreset: { scenarioId: 'xau_london', indicators: ['EMA20', 'SR'] },
    quiz: [
      { q: 'What is the very first thing you should define after spotting a setup?', options: ['How much profit to spend', 'Where your Stop-Loss invalidates the trade', 'How many indicators to add'], answerIdx: 1, explanation: 'Invalidation defines risk and position size.' },
      { q: 'On a $1,000 account risking 1%, what is your maximum planned loss per trade?', options: ['$100', '$10', '$1'], answerIdx: 1, explanation: '1% of $1,000 = $10.' },
      { q: 'Why aim for 2R targets as a beginner?', options: ['Winners twice as large as losers give margin for error while learning', '2R guarantees 90% win rate', 'It removes spreads'], answerIdx: 0, explanation: 'At 2:1 R:R, even a 40% win rate has positive expectancy.' },
      { q: 'What determines your Discipline Grade in MERIDIAN?', options: ['Only whether the trade made money', 'Following risk, stop-loss, setup, thesis, emotion, and review rules', 'Trading the largest lot size possible'], answerIdx: 1, explanation: 'Discipline grades process adherence independently of luck/P&L.' },
      { q: 'After clicking "Practice This Concept in Trading Lab," what should you do?', options: ['Max out risk at 20%', 'Step bars forward calmly and honor your SL/TP plan', 'Skip writing a thesis'], answerIdx: 1, explanation: 'Practicing disciplined reps builds real execution habits.' }
    ]
  }
];
