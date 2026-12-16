window.Meridian = window.Meridian || {};

window.Meridian.Store = (function () {
  const STORAGE_KEY = 'meridian_trading_v1';

  const RANKS = [
    { tier: 1, name: 'Apprentice', minXp: 0 },
    { tier: 2, name: 'Chartist', minXp: 250 },
    { tier: 3, name: 'Risk Manager', minXp: 600 },
    { tier: 4, name: 'Tape Reader', minXp: 1100 },
    { tier: 5, name: 'Master Operator', minXp: 1700 }
  ];

  function createSeedTrades() {
    return [
      {
        id: 'seed-1',
        date: '2026-12-08',
        symbol: 'NVDA',
        side: 'LONG',
        entry: 138.40,
        exit: 143.20,
        sl: 136.00,
        tp: 143.20,
        qty: 416,
        riskAmount: 998.40,
        pnl: 1996.80,
        rMultiple: 2.00,
        setup: 'EMA Pullback',
        emotion: 'Calm',
        grade: 'A',
        notes: 'Clean bounce off EMA 20 with rising volume after 3-bar pullback.',
        source: 'manual',
        disciplined: true
      },
      {
        id: 'seed-2',
        date: '2026-12-09',
        symbol: 'BTC/USD',
        side: 'LONG',
        entry: 91200,
        exit: 90450,
        sl: 90450,
        tp: 93000,
        qty: 1.33,
        riskAmount: 997.50,
        pnl: -997.50,
        rMultiple: -1.00,
        setup: 'Volatility Squeeze',
        emotion: 'Calm',
        grade: 'B',
        notes: 'Valid breakout thesis, stopped cleanly at structural low.',
        source: 'manual',
        disciplined: true
      },
      {
        id: 'seed-3',
        date: '2026-12-10',
        symbol: 'EUR/USD',
        side: 'SHORT',
        entry: 1.0580,
        exit: 1.0505,
        sl: 1.0610,
        tp: 1.0505,
        qty: 333333,
        riskAmount: 1000.00,
        pnl: 2500.00,
        rMultiple: 2.50,
        setup: 'Liquidity Sweep',
        emotion: 'Disciplined',
        grade: 'A',
        notes: 'Swept prior day high and closed back inside range.',
        source: 'manual',
        disciplined: true
      },
      {
        id: 'seed-4',
        date: '2026-12-11',
        symbol: 'SPY',
        side: 'LONG',
        entry: 604.20,
        exit: 601.10,
        sl: 601.10,
        tp: 609.00,
        qty: 645,
        riskAmount: 1999.50,
        pnl: -1999.50,
        rMultiple: -1.00,
        setup: 'Breakout',
        emotion: 'FOMO',
        grade: 'C',
        notes: 'Chased extended green candle without waiting for retest.',
        source: 'manual',
        disciplined: false
      },
      {
        id: 'seed-5',
        date: '2026-12-12',
        symbol: 'XAU/USD',
        side: 'LONG',
        entry: 2642.00,
        exit: 2675.00,
        sl: 2627.00,
        tp: 2675.00,
        qty: 66,
        riskAmount: 990.00,
        pnl: 2178.00,
        rMultiple: 2.20,
        setup: 'S/R Flip',
        emotion: 'Disciplined',
        grade: 'A',
        notes: 'Former resistance held as support on London open retest.',
        source: 'manual',
        disciplined: true
      },
      {
        id: 'seed-6',
        date: '2026-12-14',
        symbol: 'BTC/USD',
        side: 'SHORT',
        entry: 94100,
        exit: 92600,
        sl: 94900,
        tp: 92600,
        qty: 1.25,
        riskAmount: 1000.00,
        pnl: 1875.00,
        rMultiple: 1.88,
        setup: 'Mean Reversion',
        emotion: 'Calm',
        grade: 'B',
        notes: 'RSI bearish divergence at upper Bollinger band.',
        source: 'manual',
        disciplined: true
      }
    ];
  }

  function createDefaultState() {
    const seedTrades = createSeedTrades();
    const seedPnl = seedTrades.reduce((acc, t) => acc + t.pnl, 0);
    return {
      theme: 'dark',
      startingBalance: 100000,
      accountBalance: +(100000 + seedPnl).toFixed(2),
      completedLessons: ['L1'],
      quizScores: { L1: { best: 3, total: 3 } },
      drillStats: {
        attempted: 0,
        correct: 0,
        streak: 0,
        bestStreak: 0,
        completedIds: []
      },
      trades: seedTrades
    };
  }

  let state = null;
  const listeners = [];

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const def = createDefaultState();
        state = Object.assign({}, def, parsed);
        if (!state.drillStats) state.drillStats = def.drillStats;
        if (!Array.isArray(state.trades)) state.trades = def.trades;
        if (!Array.isArray(state.completedLessons)) state.completedLessons = [];
        if (!state.quizScores) state.quizScores = {};
      } else {
        state = createDefaultState();
        save();
      }
    } catch (e) {
      state = createDefaultState();
    }
    return state;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors in restricted environments
    }
    notify();
  }

  function reset() {
    state = createDefaultState();
    save();
    return state;
  }

  function getState() {
    if (!state) load();
    return state;
  }

  function subscribe(fn) {
    listeners.push(fn);
  }

  function notify() {
    listeners.forEach(fn => {
      try { fn(state); } catch (e) {}
    });
  }

  function setTheme(theme) {
    getState().theme = theme === 'light' ? 'light' : 'dark';
    save();
  }

  function addTrade(trade) {
    const s = getState();
    const entry = {
      id: trade.id || ('tr-' + Date.now() + '-' + Math.floor(Math.random() * 1000)),
      date: trade.date || new Date().toISOString().slice(0, 10),
      symbol: String(trade.symbol || 'BTC/USD').toUpperCase(),
      side: trade.side === 'SHORT' ? 'SHORT' : 'LONG',
      entry: Number(trade.entry) || 0,
      exit: Number(trade.exit) || 0,
      sl: Number(trade.sl) || 0,
      tp: Number(trade.tp) || 0,
      qty: Number(trade.qty) || 0,
      riskAmount: Number(trade.riskAmount) || 0,
      pnl: Number(trade.pnl) || 0,
      rMultiple: Number(trade.rMultiple) || 0,
      setup: trade.setup || 'Discretionary',
      emotion: trade.emotion || 'Calm',
      grade: trade.grade || 'B',
      notes: trade.notes || '',
      source: trade.source || 'manual',
      disciplined: trade.disciplined !== false
    };
    s.trades.unshift(entry);
    s.accountBalance = +(s.accountBalance + entry.pnl).toFixed(2);
    save();
    return entry;
  }

  function deleteTrade(id) {
    const s = getState();
    const idx = s.trades.findIndex(t => t.id === id);
    if (idx === -1) return false;
    const removed = s.trades[idx];
    s.trades.splice(idx, 1);
    s.accountBalance = +(s.accountBalance - (Number(removed.pnl) || 0)).toFixed(2);
    save();
    return true;
  }

  function completeLesson(lessonId, score, total) {
    const s = getState();
    if (!s.completedLessons.includes(lessonId)) {
      s.completedLessons.push(lessonId);
    }
    const prev = s.quizScores[lessonId];
    if (!prev || score > prev.best) {
      s.quizScores[lessonId] = { best: score, total: total };
    }
    save();
  }

  function recordDrill(drillId, isCorrect) {
    const s = getState();
    s.drillStats.attempted += 1;
    if (isCorrect) {
      s.drillStats.correct += 1;
      s.drillStats.streak += 1;
      if (s.drillStats.streak > s.drillStats.bestStreak) {
        s.drillStats.bestStreak = s.drillStats.streak;
      }
      if (!s.drillStats.completedIds.includes(drillId)) {
        s.drillStats.completedIds.push(drillId);
      }
    } else {
      s.drillStats.streak = 0;
    }
    save();
  }

  function getStats() {
    const s = getState();
    const trades = s.trades || [];
    const chronological = trades.slice().reverse();

    let wins = 0;
    let losses = 0;
    let grossWin = 0;
    let grossLoss = 0;
    let sumWinR = 0;
    let sumLossR = 0;
    let disciplinedCount = 0;

    let equity = s.startingBalance;
    let peak = equity;
    let maxDrawdownPct = 0;
    const equityCurve = [{ label: 'Start', equity }];

    chronological.forEach((t, i) => {
      const pnl = Number(t.pnl) || 0;
      const r = Number(t.rMultiple) || 0;
      equity += pnl;
      if (equity > peak) peak = equity;
      const dd = peak > 0 ? ((peak - equity) / peak) * 100 : 0;
      if (dd > maxDrawdownPct) maxDrawdownPct = dd;

      equityCurve.push({ label: t.symbol + ' #' + (i + 1), equity: +equity.toFixed(2), date: t.date });

      if (pnl > 0) {
        wins += 1;
        grossWin += pnl;
        sumWinR += r;
      } else if (pnl < 0) {
        losses += 1;
        grossLoss += Math.abs(pnl);
        sumLossR += Math.abs(r);
      }
      if (t.disciplined) disciplinedCount += 1;
    });

    const totalTrades = trades.length;
    const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;
    const profitFactor = grossLoss > 0 ? grossWin / grossLoss : (grossWin > 0 ? 9.99 : 0);
    const avgWinR = wins > 0 ? sumWinR / wins : 0;
    const avgLossR = losses > 0 ? sumLossR / losses : 0;
    const winProb = totalTrades > 0 ? wins / totalTrades : 0;
    const lossProb = totalTrades > 0 ? losses / totalTrades : 0;
    const expectancyR = (winProb * avgWinR) - (lossProb * avgLossR);
    const disciplineScore = totalTrades > 0 ? (disciplinedCount / totalTrades) * 100 : 100;
    const netPnl = s.accountBalance - s.startingBalance;
    const netReturnPct = s.startingBalance > 0 ? (netPnl / s.startingBalance) * 100 : 0;

    // XP: 75 per lesson + 25 per correct drill + 20 per disciplined trade
    const xp =
      (s.completedLessons.length * 75) +
      (s.drillStats.correct * 25) +
      (disciplinedCount * 20);

    let currentRank = RANKS[0];
    let nextRank = RANKS[1];
    for (let i = 0; i < RANKS.length; i++) {
      if (xp >= RANKS[i].minXp) {
        currentRank = RANKS[i];
        nextRank = RANKS[i + 1] || null;
      }
    }

    const rankProgressPct = nextRank
      ? Math.min(100, Math.round(((xp - currentRank.minXp) / (nextRank.minXp - currentRank.minXp)) * 100))
      : 100;

    return {
      equity: s.accountBalance,
      startingBalance: s.startingBalance,
      netPnl,
      netReturnPct,
      totalTrades,
      wins,
      losses,
      winRate,
      profitFactor,
      avgWinR,
      avgLossR,
      expectancyR,
      maxDrawdownPct,
      disciplineScore,
      equityCurve,
      xp,
      currentRank,
      nextRank,
      rankProgressPct
    };
  }

  return {
    load,
    save,
    reset,
    getState,
    subscribe,
    setTheme,
    addTrade,
    deleteTrade,
    completeLesson,
    recordDrill,
    getStats,
    RANKS
  };
})();
