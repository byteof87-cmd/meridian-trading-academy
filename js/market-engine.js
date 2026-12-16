window.Meridian = window.Meridian || {};

window.Meridian.MarketEngine = (function () {
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function generateMarketSeries(cfg) {
    const rand = mulberry32(cfg.seed || 42);
    const count = cfg.count || 220;
    const vol = cfg.volatility || 0.012;
    const decimals = cfg.decimals !== undefined ? cfg.decimals : 2;
    const regimes = cfg.regimes || [
      { until: 0.25, drift: 0.0005, volMult: 0.9 },
      { until: 0.45, drift: -0.0012, volMult: 1.0 },
      { until: 0.60, drift: 0.0001, volMult: 0.45 },
      { until: 0.85, drift: 0.0024, volMult: 1.35 },
      { until: 1.00, drift: -0.0006, volMult: 1.1 }
    ];

    const bars = [];
    let price = cfg.startPrice || 100;
    const startTs = Date.UTC(2026, 7, 1, 9, 30);

    for (let i = 0; i < count; i++) {
      const progress = i / count;
      let reg = regimes[regimes.length - 1];
      for (let r = 0; r < regimes.length; r++) {
        if (progress <= regimes[r].until) {
          reg = regimes[r];
          break;
        }
      }

      const n1 = (rand() + rand() + rand() - 1.5) * 0.85;
      const pctMove = reg.drift + n1 * vol * reg.volMult;
      const open = price;
      let close = open * (1 + pctMove);

      // Occasional liquidity sweep wick
      const wickBoost = rand() > 0.88 ? 2.1 : 1.0;
      const range = Math.max(Math.abs(close - open), open * vol * 0.45);
      const upperWick = range * (0.2 + rand() * 0.75 * wickBoost);
      const lowerWick = range * (0.2 + rand() * 0.75 * wickBoost);

      const high = Math.max(open, close) + upperWick;
      const low = Math.max(0.0001, Math.min(open, close) - lowerWick);
      close = Math.max(0.0001, close);

      const baseVol = cfg.baseVolume || 12000;
      const moveFactor = 1 + (Math.abs(close - open) / (open * vol)) * 0.8;
      const volume = Math.round(baseVol * moveFactor * (0.65 + rand() * 0.9));

      const dt = new Date(startTs + i * 3600 * 1000 * 4);
      const timeLabel = dt.toISOString().slice(5, 16).replace('T', ' ');

      bars.push({
        idx: i,
        time: timeLabel,
        open: +open.toFixed(decimals),
        high: +high.toFixed(decimals),
        low: +low.toFixed(decimals),
        close: +close.toFixed(decimals),
        volume
      });
      price = close;
    }

    return bars;
  }

  const SCENARIOS = {
    btc_breakout: {
      id: 'btc_breakout',
      symbol: 'BTC/USD',
      name: 'BTC/USD · Volatility Squeeze Breakout',
      timeframe: '4H',
      decimals: 2,
      startPrice: 88200,
      volatility: 0.013,
      baseVolume: 4800,
      seed: 104729,
      initialVisible: 120,
      description: 'Prolonged Bollinger compression followed by high-volume expansion.',
      regimes: [
        { until: 0.25, drift: 0.0014, volMult: 1.0 },
        { until: 0.45, drift: -0.0010, volMult: 0.85 },
        { until: 0.62, drift: 0.0002, volMult: 0.42 },
        { until: 0.86, drift: 0.0028, volMult: 1.35 },
        { until: 1.00, drift: -0.0007, volMult: 1.05 }
      ]
    },
    nvda_pullback: {
      id: 'nvda_pullback',
      symbol: 'NVDA',
      name: 'NVDA · Uptrend EMA 20 Pullback',
      timeframe: '1D',
      decimals: 2,
      startPrice: 124.5,
      volatility: 0.016,
      baseVolume: 380000,
      seed: 22911,
      initialVisible: 120,
      description: 'Strong institutional uptrend with clean pullbacks into dynamic moving averages.',
      regimes: [
        { until: 0.35, drift: 0.0022, volMult: 0.95 },
        { until: 0.56, drift: -0.0015, volMult: 0.8 },
        { until: 0.85, drift: 0.0025, volMult: 1.1 },
        { until: 1.00, drift: 0.0005, volMult: 0.9 }
      ]
    },
    eurusd_sweep: {
      id: 'eurusd_sweep',
      symbol: 'EUR/USD',
      name: 'EUR/USD · Liquidity Sweep & Reversal',
      timeframe: '1H',
      decimals: 4,
      startPrice: 1.0540,
      volatility: 0.0032,
      baseVolume: 92000,
      seed: 8831,
      initialVisible: 120,
      description: 'Range-bound FX pair with stop-hunt sweeps above equal highs.',
      regimes: [
        { until: 0.30, drift: 0.0004, volMult: 0.8 },
        { until: 0.55, drift: 0.0008, volMult: 1.1 },
        { until: 0.64, drift: -0.0019, volMult: 1.45 },
        { until: 0.90, drift: -0.0007, volMult: 0.95 },
        { until: 1.00, drift: 0.0005, volMult: 0.85 }
      ]
    },
    spy_channel: {
      id: 'spy_channel',
      symbol: 'SPY',
      name: 'SPY · Institutional Trend Channel',
      timeframe: '4H',
      decimals: 2,
      startPrice: 584.0,
      volatility: 0.0065,
      baseVolume: 510000,
      seed: 55109,
      initialVisible: 120,
      description: 'Steady higher-highs and higher-lows structure with shallow retracements.',
      regimes: [
        { until: 0.40, drift: 0.0011, volMult: 0.85 },
        { until: 0.54, drift: -0.0009, volMult: 0.9 },
        { until: 0.88, drift: 0.0014, volMult: 0.9 },
        { until: 1.00, drift: -0.0003, volMult: 0.8 }
      ]
    },
    xau_range: {
      id: 'xau_range',
      symbol: 'XAU/USD',
      name: 'XAU/USD · Range Compression & S/R Flip',
      timeframe: '4H',
      decimals: 2,
      startPrice: 2610.0,
      volatility: 0.0075,
      baseVolume: 24000,
      seed: 71933,
      initialVisible: 120,
      description: 'Gold consolidating between clear supply and demand levels before trend continuation.',
      regimes: [
        { until: 0.32, drift: 0.0009, volMult: 0.95 },
        { until: 0.60, drift: -0.0002, volMult: 0.65 },
        { until: 0.85, drift: 0.0018, volMult: 1.2 },
        { until: 1.00, drift: 0.0002, volMult: 0.85 }
      ]
    }
  };

  function getScenarioBars(scenarioId, customSeed) {
    const cfg = SCENARIOS[scenarioId] || SCENARIOS.btc_breakout;
    const merged = Object.assign({}, cfg, {
      count: 220,
      seed: customSeed !== undefined ? customSeed : cfg.seed
    });
    return {
      meta: merged,
      bars: generateMarketSeries(merged)
    };
  }

  function calcSMA(bars, period) {
    const out = new Array(bars.length).fill(null);
    let sum = 0;
    for (let i = 0; i < bars.length; i++) {
      sum += bars[i].close;
      if (i >= period) sum -= bars[i - period].close;
      if (i >= period - 1) out[i] = sum / period;
    }
    return out;
  }

  function calcEMA(bars, period) {
    const out = new Array(bars.length).fill(null);
    if (bars.length < period) return out;
    const k = 2 / (period + 1);
    let sum = 0;
    for (let i = 0; i < period; i++) sum += bars[i].close;
    let ema = sum / period;
    out[period - 1] = ema;
    for (let i = period; i < bars.length; i++) {
      ema = bars[i].close * k + ema * (1 - k);
      out[i] = ema;
    }
    return out;
  }

  function calcBollinger(bars, period, mult) {
    const p = period || 20;
    const m = mult || 2;
    const mid = calcSMA(bars, p);
    const upper = new Array(bars.length).fill(null);
    const lower = new Array(bars.length).fill(null);

    for (let i = p - 1; i < bars.length; i++) {
      let sqSum = 0;
      for (let j = i - p + 1; j <= i; j++) {
        const diff = bars[j].close - mid[i];
        sqSum += diff * diff;
      }
      const std = Math.sqrt(sqSum / p);
      upper[i] = mid[i] + m * std;
      lower[i] = mid[i] - m * std;
    }
    return { upper, mid, lower };
  }

  function calcRSI(bars, period) {
    const p = period || 14;
    const out = new Array(bars.length).fill(null);
    if (bars.length <= p) return out;

    let gainSum = 0;
    let lossSum = 0;
    for (let i = 1; i <= p; i++) {
      const chg = bars[i].close - bars[i - 1].close;
      if (chg >= 0) gainSum += chg;
      else lossSum += Math.abs(chg);
    }
    let avgGain = gainSum / p;
    let avgLoss = lossSum / p;
    out[p] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

    for (let i = p + 1; i < bars.length; i++) {
      const chg = bars[i].close - bars[i - 1].close;
      const gain = chg > 0 ? chg : 0;
      const loss = chg < 0 ? Math.abs(chg) : 0;
      avgGain = (avgGain * (p - 1) + gain) / p;
      avgLoss = (avgLoss * (p - 1) + loss) / p;
      out[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
    }
    return out;
  }

  function calcMACD(bars, fast, slow, sig) {
    const f = fast || 12;
    const s = slow || 26;
    const g = sig || 9;
    const emaFast = calcEMA(bars, f);
    const emaSlow = calcEMA(bars, s);
    const macd = new Array(bars.length).fill(null);
    const signal = new Array(bars.length).fill(null);
    const hist = new Array(bars.length).fill(null);

    const macdPoints = [];
    for (let i = 0; i < bars.length; i++) {
      if (emaFast[i] !== null && emaSlow[i] !== null) {
        macd[i] = emaFast[i] - emaSlow[i];
        macdPoints.push({ idx: i, val: macd[i] });
      }
    }

    if (macdPoints.length >= g) {
      const k = 2 / (g + 1);
      let sum = 0;
      for (let i = 0; i < g; i++) sum += macdPoints[i].val;
      let ema = sum / g;
      const startIdx = macdPoints[g - 1].idx;
      signal[startIdx] = ema;
      hist[startIdx] = macd[startIdx] - ema;
      for (let i = g; i < macdPoints.length; i++) {
        ema = macdPoints[i].val * k + ema * (1 - k);
        const idx = macdPoints[i].idx;
        signal[idx] = ema;
        hist[idx] = macd[idx] - ema;
      }
    }
    return { macd, signal, hist };
  }

  function calcATR(bars, period) {
    const p = period || 14;
    const out = new Array(bars.length).fill(null);
    if (bars.length <= p) return out;
    const tr = new Array(bars.length).fill(0);
    for (let i = 1; i < bars.length; i++) {
      const h = bars[i].high;
      const l = bars[i].low;
      const pc = bars[i - 1].close;
      tr[i] = Math.max(h - l, Math.abs(h - pc), Math.abs(l - pc));
    }
    let sum = 0;
    for (let i = 1; i <= p; i++) sum += tr[i];
    let atr = sum / p;
    out[p] = atr;
    for (let i = p + 1; i < bars.length; i++) {
      atr = (atr * (p - 1) + tr[i]) / p;
      out[i] = atr;
    }
    return out;
  }

  function detectSRZones(bars) {
    if (!bars || bars.length < 20) return [];
    const pivots = [];
    for (let i = 3; i < bars.length - 3; i++) {
      const b = bars[i];
      const isSwingHigh =
        b.high >= bars[i - 1].high && b.high >= bars[i - 2].high &&
        b.high >= bars[i + 1].high && b.high >= bars[i + 2].high;
      const isSwingLow =
        b.low <= bars[i - 1].low && b.low <= bars[i - 2].low &&
        b.low <= bars[i + 1].low && b.low <= bars[i + 2].low;
      if (isSwingHigh) pivots.push({ price: b.high, type: 'res' });
      if (isSwingLow) pivots.push({ price: b.low, type: 'sup' });
    }

    const lastClose = bars[bars.length - 1].close;
    const tol = lastClose * 0.0085;
    const clusters = [];

    pivots.forEach(p => {
      let found = clusters.find(c => Math.abs(c.price - p.price) <= tol);
      if (found) {
        found.price = (found.price * found.hits + p.price) / (found.hits + 1);
        found.hits += 1;
      } else {
        clusters.push({ price: p.price, hits: 1 });
      }
    });

    clusters.sort((a, b) => b.hits - a.hits);
    return clusters.slice(0, 4).map(c => ({
      price: c.price,
      hits: c.hits,
      kind: c.price >= lastClose ? 'resistance' : 'support'
    }));
  }

  return {
    SCENARIOS,
    generateMarketSeries,
    getScenarioBars,
    calcSMA,
    calcEMA,
    calcBollinger,
    calcRSI,
    calcMACD,
    calcATR,
    detectSRZones
  };
})();
