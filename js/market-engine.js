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
    xau_london: {
      id: 'xau_london',
      symbol: 'XAU/USD',
      blindTitle: 'XAU/USD · 4H · Session #101',
      name: 'XAU/USD · London Open Breakout',
      timeframe: '4H',
      decimals: 2,
      startPrice: 2635.0,
      volatility: 0.0068,
      baseVolume: 28000,
      seed: 44811,
      initialVisible: 120,
      contractSize: 100,
      lotUnitLabel: 'oz',
      spread: 0.35,
      commissionPerUnit: 0.04,
      dataType: 'Synthetic Multi-Regime',
      regimes: [
        { until: 0.30, drift: 0.0007, volMult: 0.85 },
        { until: 0.56, drift: -0.0001, volMult: 0.55 },
        { until: 0.82, drift: 0.0019, volMult: 1.25 },
        { until: 1.00, drift: -0.0004, volMult: 0.9 }
      ]
    },
    xau_cpi: {
      id: 'xau_cpi',
      symbol: 'XAU/USD',
      blindTitle: 'XAU/USD · 15M · Session #102',
      name: 'XAU/USD · High-Volatility News Sweep',
      timeframe: '15M',
      decimals: 2,
      startPrice: 2668.0,
      volatility: 0.0085,
      baseVolume: 42000,
      seed: 91207,
      initialVisible: 120,
      contractSize: 100,
      lotUnitLabel: 'oz',
      spread: 0.55,
      commissionPerUnit: 0.04,
      dataType: 'Synthetic Event Archetype',
      regimes: [
        { until: 0.38, drift: 0.0004, volMult: 0.7 },
        { until: 0.55, drift: 0.0014, volMult: 1.65 },
        { until: 0.78, drift: -0.0018, volMult: 1.4 },
        { until: 1.00, drift: 0.0006, volMult: 0.95 }
      ]
    },
    xau_range: {
      id: 'xau_range',
      symbol: 'XAU/USD',
      blindTitle: 'XAU/USD · 1H · Session #103',
      name: 'XAU/USD · Range Compression & S/R Flip',
      timeframe: '1H',
      decimals: 2,
      startPrice: 2610.0,
      volatility: 0.0075,
      baseVolume: 24000,
      seed: 71933,
      initialVisible: 120,
      contractSize: 100,
      lotUnitLabel: 'oz',
      spread: 0.30,
      commissionPerUnit: 0.04,
      dataType: 'Synthetic Multi-Regime',
      regimes: [
        { until: 0.32, drift: 0.0009, volMult: 0.95 },
        { until: 0.60, drift: -0.0002, volMult: 0.65 },
        { until: 0.85, drift: 0.0018, volMult: 1.2 },
        { until: 1.00, drift: 0.0002, volMult: 0.85 }
      ]
    },
    eurusd_sweep: {
      id: 'eurusd_sweep',
      symbol: 'EUR/USD',
      blindTitle: 'EUR/USD · 1H · Session #201',
      name: 'EUR/USD · Liquidity Sweep & Reversal',
      timeframe: '1H',
      decimals: 4,
      startPrice: 1.0540,
      volatility: 0.0032,
      baseVolume: 92000,
      seed: 8831,
      initialVisible: 120,
      contractSize: 100000,
      lotUnitLabel: 'units',
      spread: 0.00012,
      commissionPerUnit: 0.00003,
      dataType: 'Synthetic Multi-Regime',
      regimes: [
        { until: 0.30, drift: 0.0004, volMult: 0.8 },
        { until: 0.55, drift: 0.0008, volMult: 1.1 },
        { until: 0.64, drift: -0.0019, volMult: 1.45 },
        { until: 0.90, drift: -0.0007, volMult: 0.95 },
        { until: 1.00, drift: 0.0005, volMult: 0.85 }
      ]
    },
    gbpusd_trap: {
      id: 'gbpusd_trap',
      symbol: 'GBP/USD',
      blindTitle: 'GBP/USD · 1H · Session #202',
      name: 'GBP/USD · Bear Trap & Reclaim',
      timeframe: '1H',
      decimals: 4,
      startPrice: 1.2680,
      volatility: 0.0036,
      baseVolume: 78000,
      seed: 64321,
      initialVisible: 120,
      contractSize: 100000,
      lotUnitLabel: 'units',
      spread: 0.00016,
      commissionPerUnit: 0.00003,
      dataType: 'Synthetic Multi-Regime',
      regimes: [
        { until: 0.35, drift: -0.0005, volMult: 0.9 },
        { until: 0.57, drift: -0.0014, volMult: 1.35 },
        { until: 0.84, drift: 0.0012, volMult: 1.1 },
        { until: 1.00, drift: 0.0002, volMult: 0.8 }
      ]
    },
    btc_breakout: {
      id: 'btc_breakout',
      symbol: 'BTC/USD',
      blindTitle: 'BTC/USD · 4H · Session #301',
      name: 'BTC/USD · Volatility Squeeze Breakout',
      timeframe: '4H',
      decimals: 2,
      startPrice: 88200,
      volatility: 0.013,
      baseVolume: 4800,
      seed: 104729,
      initialVisible: 120,
      contractSize: 1,
      lotUnitLabel: 'BTC',
      spread: 18.0,
      commissionPerUnit: 12.0,
      dataType: 'Synthetic Multi-Regime',
      regimes: [
        { until: 0.25, drift: 0.0014, volMult: 1.0 },
        { until: 0.45, drift: -0.0010, volMult: 0.85 },
        { until: 0.62, drift: 0.0002, volMult: 0.42 },
        { until: 0.86, drift: 0.0028, volMult: 1.35 },
        { until: 1.00, drift: -0.0007, volMult: 1.05 }
      ]
    },
    btc_blowoff: {
      id: 'btc_blowoff',
      symbol: 'BTC/USD',
      blindTitle: 'BTC/USD · 4H · Session #302',
      name: 'BTC/USD · Parabolic Exhaustion & Distribution',
      timeframe: '4H',
      decimals: 2,
      startPrice: 84500,
      volatility: 0.015,
      baseVolume: 6100,
      seed: 33981,
      initialVisible: 120,
      contractSize: 1,
      lotUnitLabel: 'BTC',
      spread: 20.0,
      commissionPerUnit: 12.0,
      dataType: 'Synthetic Multi-Regime',
      regimes: [
        { until: 0.42, drift: 0.0024, volMult: 1.1 },
        { until: 0.58, drift: 0.0032, volMult: 1.55 },
        { until: 0.82, drift: -0.0022, volMult: 1.3 },
        { until: 1.00, drift: -0.0006, volMult: 0.9 }
      ]
    },
    nvda_pullback: {
      id: 'nvda_pullback',
      symbol: 'NVDA',
      blindTitle: 'NVDA · 1D · Session #401',
      name: 'NVDA · Uptrend EMA 20 Pullback',
      timeframe: '1D',
      decimals: 2,
      startPrice: 124.5,
      volatility: 0.016,
      baseVolume: 380000,
      seed: 22911,
      initialVisible: 120,
      contractSize: 1,
      lotUnitLabel: 'shares',
      spread: 0.04,
      commissionPerUnit: 0.005,
      dataType: 'Synthetic Multi-Regime',
      regimes: [
        { until: 0.35, drift: 0.0022, volMult: 0.95 },
        { until: 0.56, drift: -0.0015, volMult: 0.8 },
        { until: 0.85, drift: 0.0025, volMult: 1.1 },
        { until: 1.00, drift: 0.0005, volMult: 0.9 }
      ]
    },
    spy_channel: {
      id: 'spy_channel',
      symbol: 'SPY',
      blindTitle: 'SPY · 4H · Session #402',
      name: 'SPY · Institutional Trend Channel',
      timeframe: '4H',
      decimals: 2,
      startPrice: 584.0,
      volatility: 0.0065,
      baseVolume: 510000,
      seed: 55109,
      initialVisible: 120,
      contractSize: 1,
      lotUnitLabel: 'shares',
      spread: 0.03,
      commissionPerUnit: 0.005,
      dataType: 'Synthetic Multi-Regime',
      regimes: [
        { until: 0.40, drift: 0.0011, volMult: 0.85 },
        { until: 0.54, drift: -0.0009, volMult: 0.9 },
        { until: 0.88, drift: 0.0014, volMult: 0.9 },
        { until: 1.00, drift: -0.0003, volMult: 0.8 }
      ]
    },
    nas100_open: {
      id: 'nas100_open',
      symbol: 'US100',
      blindTitle: 'US100 · 15M · Session #403',
      name: 'US100 · NY Open Trend Expansion',
      timeframe: '15M',
      decimals: 2,
      startPrice: 21150.0,
      volatility: 0.0052,
      baseVolume: 35000,
      seed: 77412,
      initialVisible: 120,
      contractSize: 1,
      lotUnitLabel: 'contracts',
      spread: 1.50,
      commissionPerUnit: 0.50,
      dataType: 'Synthetic Multi-Regime',
      regimes: [
        { until: 0.36, drift: 0.0002, volMult: 0.65 },
        { until: 0.55, drift: -0.0012, volMult: 1.1 },
        { until: 0.85, drift: 0.0020, volMult: 1.25 },
        { until: 1.00, drift: 0.0003, volMult: 0.85 }
      ]
    }
  };

  function getScenarioBars(scenarioId, customSeed) {
    const cfg = SCENARIOS[scenarioId] || SCENARIOS.xau_london;
    let regimes = cfg.regimes;
    if (customSeed !== undefined) {
      const r = mulberry32(customSeed);
      regimes = [
        { until: 0.28, drift: (r() - 0.48) * 0.003, volMult: 0.75 + r() * 0.5 },
        { until: 0.55, drift: (r() - 0.50) * 0.003, volMult: 0.55 + r() * 0.7 },
        { until: 0.82, drift: (r() - 0.46) * 0.004, volMult: 0.85 + r() * 0.7 },
        { until: 1.00, drift: (r() - 0.50) * 0.002, volMult: 0.80 + r() * 0.4 }
      ];
    }
    const merged = Object.assign({}, cfg, {
      count: 220,
      seed: customSeed !== undefined ? customSeed : cfg.seed,
      regimes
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
