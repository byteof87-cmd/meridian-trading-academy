window.Meridian = window.Meridian || {};

window.Meridian.Store = (function () {
  const STORAGE_KEY = 'meridian_trading_v4';

  const RANKS = [
    { tier: 1, name: 'Apprentice', minXp: 0 },
    { tier: 2, name: 'Chartist', minXp: 250 },
    { tier: 3, name: 'Risk Manager', minXp: 600 },
    { tier: 4, name: 'Tape Reader', minXp: 1100 },
    { tier: 5, name: 'Systems Operator', minXp: 1700 }
  ];

  const NONSENSE_RE = /\b(no idea|idk|dunno|random|guessing|just testing|testing|asdf|whatever|nothing|none)\b/i;
  const PLAN_KEYWORD_RE = /(support|resist|ema|sma|trend|high|low|break|sweep|pullback|wick|volume|stop|level|range|retest|zone|target|atr|rsi|macd|diverg|fvg|block|flag|channel|bounce|reject|close|structure|invalid|liquidity|session|sl|tp|bos|choch)/i;

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function isValidThesis(notes) {
    const clean = String(notes || '').trim();
    if (clean.length < 15) return false;
    if (NONSENSE_RE.test(clean)) return false;
    return PLAN_KEYWORD_RE.test(clean);
  }

  function computeDisciplineScore(input) {
    const riskPct = Number(input.riskPct);
    const hasSL = Boolean(input.slDefined);
    const setup = String(input.setup || '');
    const marketBias = String(input.marketBias || 'Structure');
    const entryTrigger = String(input.entryTrigger || 'Confirmation');
    const documentedSetup = Boolean(
      setup &&
      setup !== 'No Setup / Impulse' &&
      marketBias !== 'Unsure / Guessing' &&
      entryTrigger !== 'None / Impulse' &&
      input.chartAligned !== false
    );
    const recordedThesis = isValidThesis(input.notes);
    const preEmotion = String(input.preEmotion || 'Unrecorded');
    const nonImpulsive = ['Calm', 'Focused', 'Disciplined'].includes(preEmotion);
    const dailyLossRespected = input.dailyLossRespected !== false;
    const followedExitPlan = input.followedExitPlan !== false;
    const postReviewNote = String(input.postReviewNote || '').trim();
    const postReviewDone = postReviewNote.length >= 8 && !NONSENSE_RE.test(postReviewNote);

    const breakdown = {
      riskLimit: { label: 'Followed risk limit (<=2%)', weight: 20, met: !isNaN(riskPct) && riskPct > 0 && riskPct <= 2.0 },
      slDefined: { label: 'Stop-loss defined before entry', weight: 15, met: hasSL },
      documentedSetup: { label: 'Valid setup, bias & trigger aligned', weight: 20, met: documentedSetup },
      recordedThesis: { label: 'Actionable structural thesis (15+ chars)', weight: 10, met: recordedThesis },
      nonImpulsive: { label: 'Calm / non-impulsive state', weight: 10, met: nonImpulsive },
      dailyLossRespected: { label: 'Respected daily loss rules', weight: 10, met: dailyLossRespected },
      followedExitPlan: { label: 'Followed exit plan', weight: 10, met: followedExitPlan },
      postReviewDone: { label: 'Meaningful post-trade review', weight: 5, met: postReviewDone }
    };

    let score = 0;
    Object.values(breakdown).forEach(item => {
      if (item.met) score += item.weight;
    });

    let grade = 'F';
    if (score >= 95) grade = 'A+';
    else if (score >= 88) grade = 'A';
    else if (score >= 75) grade = 'B';
    else if (score >= 60) grade = 'C';
    else if (score >= 45) grade = 'D';

    return { score, grade, breakdown };
  }

  function createDemoTrades() {
    const raw = [
      {
        id: 'demo-1', date: '2026-12-08', symbol: 'XAU/USD', side: 'LONG',
        entry: 2632.00, exit: 2662.00, sl: 2617.00, tp: 2662.00, qty: 66, lots: 0.66,
        riskPct: 1.0, riskAmount: 990.00, pnl: 1980.00, rMultiple: 2.00,
        setup: 'EMA Pullback', marketBias: 'Uptrend (HH/HL)', entryTrigger: 'S/R or EMA Retest',
        preEmotion: 'Calm',
        notes: 'Clean pullback to EMA 20 support at London open with higher-low structure.',
        postReviewNote: 'Held cleanly to 2R target without micromanaging.',
        slDefined: true, followedExitPlan: true, chartAligned: true, source: 'demo'
      },
      {
        id: 'demo-2', date: '2026-12-09', symbol: 'BTC/USD', side: 'LONG',
        entry: 91200, exit: 90450, sl: 90450, tp: 93000, qty: 1.33, lots: 1.33,
        riskPct: 1.0, riskAmount: 997.50, pnl: -997.50, rMultiple: -1.00,
        setup: 'Volatility Squeeze', marketBias: 'Range Boundary', entryTrigger: 'Breakout Close',
        preEmotion: 'Focused',
        notes: 'Breakout close above compression box with rising volume and SL below low.',
        postReviewNote: 'Valid thesis, stopped out cleanly at -1R. Controlled loss.',
        slDefined: true, followedExitPlan: true, chartAligned: true, source: 'demo'
      },
      {
        id: 'demo-3', date: '2026-12-10', symbol: 'EUR/USD', side: 'SHORT',
        entry: 1.0580, exit: 1.0505, sl: 1.0610, tp: 1.0505, qty: 333333, lots: 3.33,
        riskPct: 1.0, riskAmount: 1000.00, pnl: 2500.00, rMultiple: 2.50,
        setup: 'Liquidity Sweep', marketBias: 'Range Boundary', entryTrigger: 'Candle Close / Rejection',
        preEmotion: 'Calm',
        notes: 'Swept prior equal highs liquidity and closed back inside range.',
        postReviewNote: 'Patience on reclaim gave tight stop and 2.5R.',
        slDefined: true, followedExitPlan: true, chartAligned: true, source: 'demo'
      },
      {
        id: 'demo-4', date: '2026-12-11', symbol: 'SPY', side: 'LONG',
        entry: 604.20, exit: 601.10, sl: 601.10, tp: 609.00, qty: 645, lots: 645,
        riskPct: 3.0, riskAmount: 1999.50, pnl: -1999.50, rMultiple: -1.00,
        setup: 'No Setup / Impulse', marketBias: 'Unsure / Guessing', entryTrigger: 'None / Impulse',
        preEmotion: 'FOMO',
        notes: 'Chased green bar.',
        postReviewNote: 'Oversized 3% and chased extended candle.',
        slDefined: true, followedExitPlan: false, chartAligned: false, source: 'demo'
      },
      {
        id: 'demo-5', date: '2026-12-12', symbol: 'XAU/USD', side: 'LONG',
        entry: 2642.00, exit: 2675.00, sl: 2627.00, tp: 2675.00, qty: 66, lots: 0.66,
        riskPct: 1.0, riskAmount: 990.00, pnl: 2178.00, rMultiple: 2.20,
        setup: 'S/R Flip', marketBias: 'Uptrend (HH/HL)', entryTrigger: 'S/R or EMA Retest',
        preEmotion: 'Focused',
        notes: 'Former resistance level held as support on retest with strong bounce.',
        postReviewNote: 'Executed S/R flip plan cleanly.',
        slDefined: true, followedExitPlan: true, chartAligned: true, source: 'demo'
      },
      {
        id: 'demo-6', date: '2026-12-14', symbol: 'NVDA', side: 'SHORT',
        entry: 141.00, exit: 137.40, sl: 143.00, tp: 137.40, qty: 500, lots: 500,
        riskPct: 1.0, riskAmount: 1000.00, pnl: 1800.00, rMultiple: 1.80,
        setup: 'Mean Reversion', marketBias: 'Range Boundary', entryTrigger: 'Candle Close / Rejection',
        preEmotion: 'Calm',
        notes: 'Bearish RSI divergence at upper range resistance zone.',
        postReviewNote: 'Executed as planned.',
        slDefined: true, followedExitPlan: true, chartAligned: true, source: 'demo'
      }
    ];
    return raw.map(t => {
      const disc = computeDisciplineScore(t);
      return Object.assign({}, t, {
        disciplineScore: disc.score,
        grade: disc.grade,
        disciplineBreakdown: disc.breakdown,
        disciplined: disc.score >= 75,
        emotion: t.preEmotion
      });
    });
  }

  function createCleanPersonalState(opts) {
    const o = opts || {};
    const bal = Number(o.startingBalance) || 10000;
    const lvl = o.level || 'beginner';
    const drillMode = lvl === 'beginner' ? 'beginner' : (lvl === 'advanced' ? 'advanced' : 'intermediate');
    return {
      onboarded: Boolean(o.onboarded),
      mode: 'personal',
      theme: o.theme || 'light',
      profile: {
        name: (o.name || 'Trader').trim() || 'Trader',
        level: lvl,
        market: o.market || 'xau_london',
        startingBalance: bal
      },
      startingBalance: bal,
      accountBalance: bal,
      completedLessons: [],
      quizScores: {},
      drillStats: {
        firstAttempted: 0,
        firstCorrect: 0,
        revisionAttempts: 0,
        streak: 0,
        bestStreak: 0,
        seenIds: [],
        masteredIds: [],
        mode: drillMode
      },
      dailyMissions: {
        date: todayStr(),
        lessons: 0,
        drills: 0,
        disciplinedTrades: 0,
        reviewedTrades: 0,
        streakDays: 1
      },
      propChallenge: {
        active: false,
        accountSize: bal,
        startEquity: bal,
        peakEquity: bal,
        dailyStartEquity: bal,
        profitTargetPct: 8,
        maxDailyLossPct: 5,
        maxTotalLossPct: 10,
        status: 'idle',
        failReason: ''
      },
      trades: [],
      personalBackup: null
    };
  }

  function createDemoOverlay(existingPersonal) {
    const demoTrades = createDemoTrades();
    const demoPnl = demoTrades.reduce((acc, t) => acc + t.pnl, 0);
    return {
      onboarded: true,
      mode: 'demo',
      theme: (existingPersonal && existingPersonal.theme) || 'light',
      profile: {
        name: 'Demo Account',
        level: 'intermediate',
        market: 'xau_london',
        startingBalance: 100000
      },
      startingBalance: 100000,
      accountBalance: +(100000 + demoPnl).toFixed(2),
      completedLessons: ['L0-1', 'L0-2', 'L1'],
      quizScores: { 'L0-1': { best: 5, total: 5 }, 'L0-2': { best: 4, total: 5 }, L1: { best: 5, total: 5 } },
      drillStats: {
        firstAttempted: 3,
        firstCorrect: 2,
        revisionAttempts: 0,
        streak: 2,
        bestStreak: 2,
        seenIds: ['D1', 'D2', 'D3'],
        masteredIds: ['D1', 'D2'],
        mode: 'intermediate'
      },
      dailyMissions: {
        date: todayStr(),
        lessons: 1,
        drills: 2,
        disciplinedTrades: 1,
        reviewedTrades: 1,
        streakDays: 3
      },
      propChallenge: {
        active: true,
        accountSize: 100000,
        startEquity: 100000,
        peakEquity: +(100000 + demoPnl).toFixed(2),
        dailyStartEquity: +(100000 + demoPnl).toFixed(2),
        profitTargetPct: 8,
        maxDailyLossPct: 5,
        maxTotalLossPct: 10,
        status: 'active',
        failReason: ''
      },
      trades: demoTrades,
      personalBackup: existingPersonal || null
    };
  }

  let state = null;
  const listeners = [];

  function ensureDailyMissions(s) {
    const t = todayStr();
    if (!s.dailyMissions) {
      s.dailyMissions = { date: t, lessons: 0, drills: 0, disciplinedTrades: 0, reviewedTrades: 0, streakDays: 1 };
    } else if (s.dailyMissions.date !== t) {
      const hadActivity = (s.dailyMissions.lessons + s.dailyMissions.drills + s.dailyMissions.disciplinedTrades) > 0;
      s.dailyMissions = {
        date: t,
        lessons: 0,
        drills: 0,
        disciplinedTrades: 0,
        reviewedTrades: 0,
        streakDays: hadActivity ? (s.dailyMissions.streakDays || 1) + 1 : 1
      };
    }
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('meridian_trading_v3');
      if (raw) {
        const parsed = JSON.parse(raw);
        const def = createCleanPersonalState({ onboarded: false });
        const migratedFromV3 = !localStorage.getItem(STORAGE_KEY);
        state = Object.assign({}, def, parsed);
        if (migratedFromV3) state.theme = 'light';
        ensureDailyMissions(state);
        if (migratedFromV3) save();
      } else {
        state = createCleanPersonalState({ onboarded: false });
        save();
      }
    } catch (e) {
      state = createCleanPersonalState({ onboarded: false });
    }
    return state;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
    notify();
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

  function completeOnboarding(opts) {
    const theme = getState().theme;
    state = createCleanPersonalState(Object.assign({}, opts, { onboarded: true, theme }));
    save();
    return state;
  }

  function enterDemoMode() {
    const cur = getState();
    const personal = cur.mode === 'personal' ? JSON.parse(JSON.stringify(cur)) : cur.personalBackup;
    if (personal) delete personal.personalBackup;
    state = createDemoOverlay(personal);
    save();
    return state;
  }

  function exitDemoMode() {
    const cur = getState();
    if (cur.personalBackup) {
      const theme = cur.theme;
      state = Object.assign({}, cur.personalBackup, { theme, onboarded: true, mode: 'personal', personalBackup: null });
    } else {
      state = createCleanPersonalState({ onboarded: true, theme: cur.theme });
    }
    ensureDailyMissions(state);
    save();
    return state;
  }

  function resetPersonalData() {
    const cur = getState();
    state = createCleanPersonalState({ onboarded: false, theme: cur.theme });
    save();
    return state;
  }

  function setTheme(theme) {
    getState().theme = theme === 'light' ? 'light' : 'dark';
    save();
  }

  function addTrade(trade) {
    const s = getState();
    ensureDailyMissions(s);

    const riskPct = Number(trade.riskPct) || (s.accountBalance > 0 && trade.riskAmount ? (Number(trade.riskAmount) / s.accountBalance) * 100 : 1.0);
    const disc = computeDisciplineScore({
      riskPct,
      slDefined: trade.slDefined !== undefined ? trade.slDefined : (Number(trade.sl) > 0),
      setup: trade.setup,
      marketBias: trade.marketBias,
      entryTrigger: trade.entryTrigger,
      chartAligned: trade.chartAligned,
      notes: trade.notes,
      preEmotion: trade.preEmotion || trade.emotion || 'Unrecorded',
      dailyLossRespected: trade.dailyLossRespected !== false,
      followedExitPlan: trade.followedExitPlan !== false,
      postReviewNote: trade.postReviewNote || ''
    });

    const entry = {
      id: trade.id || ('tr-' + Date.now() + '-' + Math.floor(Math.random() * 1000)),
      date: trade.date || todayStr(),
      symbol: String(trade.symbol || 'XAU/USD').toUpperCase(),
      side: trade.side === 'SHORT' ? 'SHORT' : 'LONG',
      entry: Number(trade.entry) || 0,
      exit: Number(trade.exit) || 0,
      sl: Number(trade.sl) || 0,
      tp: Number(trade.tp) || 0,
      qty: Number(trade.qty) || 0,
      lots: Number(trade.lots) || 0,
      riskPct: +riskPct.toFixed(2),
      riskAmount: Number(trade.riskAmount) || 0,
      commission: Number(trade.commission) || 0,
      spreadCost: Number(trade.spreadCost) || 0,
      pnl: Number(trade.pnl) || 0,
      rMultiple: Number(trade.rMultiple) || 0,
      setup: trade.setup || 'No Setup / Impulse',
      marketBias: trade.marketBias || 'Structure',
      entryTrigger: trade.entryTrigger || 'Confirmation',
      chartAligned: trade.chartAligned !== false,
      preEmotion: trade.preEmotion || trade.emotion || 'Unrecorded',
      emotion: trade.preEmotion || trade.emotion || 'Unrecorded',
      notes: trade.notes || '',
      postReviewNote: trade.postReviewNote || '',
      followedExitPlan: trade.followedExitPlan !== false,
      slDefined: trade.slDefined !== undefined ? trade.slDefined : (Number(trade.sl) > 0),
      disciplineScore: disc.score,
      grade: disc.grade,
      disciplineBreakdown: disc.breakdown,
      disciplined: disc.score >= 75,
      source: trade.source || 'manual'
    };

    s.trades.unshift(entry);
    s.accountBalance = +(s.accountBalance + entry.pnl).toFixed(2);

    if (entry.disciplined) s.dailyMissions.disciplinedTrades += 1;
    if ((entry.postReviewNote || '').trim().length >= 8) s.dailyMissions.reviewedTrades += 1;

    updatePropChallenge();
    save();
    return entry;
  }

  function updateTradeReview(id, postReviewNote, followedExitPlan) {
    const s = getState();
    const tr = s.trades.find(t => t.id === id);
    if (!tr) return null;
    tr.postReviewNote = postReviewNote;
    tr.followedExitPlan = followedExitPlan;
    const disc = computeDisciplineScore(tr);
    tr.disciplineScore = disc.score;
    tr.grade = disc.grade;
    tr.disciplineBreakdown = disc.breakdown;
    tr.disciplined = disc.score >= 75;
    if ((postReviewNote || '').trim().length >= 8 && !NONSENSE_RE.test(postReviewNote)) {
      ensureDailyMissions(s);
      s.dailyMissions.reviewedTrades += 1;
    }
    save();
    return tr;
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
    ensureDailyMissions(s);
    if (!s.completedLessons.includes(lessonId)) {
      s.completedLessons.push(lessonId);
      s.dailyMissions.lessons += 1;
    }
    const prev = s.quizScores[lessonId];
    if (!prev || score > prev.best) {
      s.quizScores[lessonId] = { best: score, total: total };
    }
    save();
  }

  function recordDrill(drillId, isCorrect) {
    const s = getState();
    ensureDailyMissions(s);
    const ds = s.drillStats;
    const alreadySeen = ds.seenIds.includes(drillId);

    if (!alreadySeen) {
      ds.seenIds.push(drillId);
      ds.firstAttempted += 1;
      if (isCorrect) {
        ds.firstCorrect += 1;
        ds.streak += 1;
        if (ds.streak > ds.bestStreak) ds.bestStreak = ds.streak;
        if (!ds.masteredIds.includes(drillId)) ds.masteredIds.push(drillId);
      } else {
        ds.streak = 0;
      }
      s.dailyMissions.drills += 1;
    } else {
      ds.revisionAttempts += 1;
      if (isCorrect && !ds.masteredIds.includes(drillId)) {
        ds.masteredIds.push(drillId);
      }
    }
    save();
    return { isFirstAttempt: !alreadySeen };
  }

  function setDrillMode(mode) {
    getState().drillStats.mode = mode;
    save();
  }

  function startPropChallenge(accountSize) {
    const s = getState();
    const size = Number(accountSize) || 10000;
    s.propChallenge = {
      active: true,
      accountSize: size,
      startEquity: s.accountBalance,
      peakEquity: s.accountBalance,
      dailyStartEquity: s.accountBalance,
      profitTargetPct: 8,
      maxDailyLossPct: 5,
      maxTotalLossPct: 10,
      status: 'active',
      failReason: ''
    };
    save();
  }

  function stopPropChallenge() {
    const s = getState();
    s.propChallenge.active = false;
    s.propChallenge.status = 'idle';
    save();
  }

  function updatePropChallenge() {
    const s = getState();
    const pc = s.propChallenge;
    if (!pc || !pc.active || pc.status !== 'active') return;
    if (s.accountBalance > pc.peakEquity) pc.peakEquity = s.accountBalance;

    const pnlFromStart = s.accountBalance - pc.startEquity;
    const targetAmt = pc.accountSize * (pc.profitTargetPct / 100);
    const maxTotalLossAmt = pc.accountSize * (pc.maxTotalLossPct / 100);
    const maxDailyLossAmt = pc.accountSize * (pc.maxDailyLossPct / 100);

    const ddFromStart = pc.startEquity - s.accountBalance;
    const ddDaily = pc.dailyStartEquity - s.accountBalance;

    if (ddDaily >= maxDailyLossAmt) {
      pc.status = 'failed';
      pc.failReason = `Breached ${pc.maxDailyLossPct}% Max Daily Loss limit.`;
    } else if (ddFromStart >= maxTotalLossAmt) {
      pc.status = 'failed';
      pc.failReason = `Breached ${pc.maxTotalLossPct}% Max Total Drawdown limit.`;
    } else if (pnlFromStart >= targetAmt) {
      pc.status = 'passed';
      pc.failReason = '';
    }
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
    let sumDisc = 0;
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

      if (pnl > 0) { wins += 1; grossWin += pnl; sumWinR += r; }
      else if (pnl < 0) { losses += 1; grossLoss += Math.abs(pnl); sumLossR += Math.abs(r); }

      const dScore = t.disciplineScore !== undefined ? Number(t.disciplineScore) : (t.disciplined ? 85 : 40);
      sumDisc += dScore;
      if (dScore >= 75) disciplinedCount += 1;
    });

    const totalTrades = trades.length;
    const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;
    // Honest null when insufficient sample (<5 trades or zero losses)
    const profitFactor = (totalTrades >= 5 && grossLoss > 0) ? (grossWin / grossLoss) : null;
    const avgWinR = wins > 0 ? sumWinR / wins : 0;
    const avgLossR = losses > 0 ? sumLossR / losses : 0;
    const expectancyR = totalTrades >= 5 ? (((wins / totalTrades) * avgWinR) - ((losses / totalTrades) * avgLossR)) : null;
    const disciplineScore = totalTrades > 0 ? (sumDisc / totalTrades) : null;
    const netPnl = s.accountBalance - s.startingBalance;
    const netReturnPct = s.startingBalance > 0 ? (netPnl / s.startingBalance) * 100 : 0;

    const xp =
      (s.completedLessons.length * 75) +
      (s.drillStats.firstCorrect * 30) +
      (disciplinedCount * 25);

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
      disciplinedCount,
      equityCurve,
      xp,
      currentRank,
      nextRank,
      rankProgressPct
    };
  }

  function getSkillScores() {
    const s = getState();
    const trades = s.trades || [];
    const ds = s.drillStats;
    const hasTradeSample = trades.length >= 5;
    const hasDrillSample = ds.firstAttempted >= 5;

    const lessonScore = (ids) => {
      const done = ids.filter(id => s.completedLessons.includes(id)).length;
      return Math.round((done / ids.length) * 100);
    };

    const avgBreakdown = (key) => {
      if (!hasTradeSample) return null;
      const metCount = trades.filter(t => t.disciplineBreakdown && t.disciplineBreakdown[key] && t.disciplineBreakdown[key].met).length;
      return Math.round((metCount / trades.length) * 100);
    };

    const drillAcc = hasDrillSample ? Math.round((ds.firstCorrect / ds.firstAttempted) * 100) : null;

    return [
      {
        name: 'Market Structure',
        score: hasDrillSample ? Math.round((lessonScore(['L3', 'L4', 'L13', 'L14']) * 0.5) + (drillAcc * 0.5)) : null,
        status: hasDrillSample ? null : `Insufficient Data (${ds.firstAttempted}/5 drills)`,
        actionView: 'drills'
      },
      {
        name: 'Candlestick Reading',
        score: hasDrillSample ? Math.round((lessonScore(['L0-9', 'L2', 'L8']) * 0.5) + (drillAcc * 0.5)) : null,
        status: hasDrillSample ? null : `Insufficient Data (${ds.firstAttempted}/5 drills)`,
        actionView: 'drills'
      },
      {
        name: 'Risk Management',
        score: hasTradeSample ? Math.round((avgBreakdown('riskLimit') * 0.65) + (lessonScore(['L9', 'L10', 'L11']) * 0.35)) : null,
        status: hasTradeSample ? null : `Insufficient Data (${trades.length}/5 trades)`,
        actionView: 'lab'
      },
      {
        name: 'Entry Timing',
        score: hasDrillSample ? drillAcc : null,
        status: hasDrillSample ? null : `Insufficient Data (${ds.firstAttempted}/5 drills)`,
        actionView: 'drills'
      },
      {
        name: 'Trade Management',
        score: hasTradeSample ? Math.round((avgBreakdown('followedExitPlan') * 0.65) + (lessonScore(['L12', 'L17']) * 0.35)) : null,
        status: hasTradeSample ? null : `Insufficient Data (${trades.length}/5 trades)`,
        actionView: 'lab'
      },
      {
        name: 'Emotional Discipline',
        score: hasTradeSample ? Math.round((avgBreakdown('nonImpulsive') * 0.7) + (lessonScore(['L18']) * 0.3)) : null,
        status: hasTradeSample ? null : `Insufficient Data (${trades.length}/5 trades)`,
        actionView: 'journal'
      }
    ];
  }

  function getCoachInsights() {
    const s = getState();
    const trades = s.trades || [];

    const bullets = [];
    const noThesis = trades.filter(t => !isValidThesis(t.notes)).length;
    const oversized = trades.filter(t => Number(t.riskPct) > 2.0).length;
    const impulsive = trades.filter(t => ['FOMO', 'Revenge', 'Anxious', 'Unrecorded'].includes(t.preEmotion));

    if (trades.length < 5) {
      if (noThesis > 0) bullets.push(`${noThesis} trade(s) lacked a valid structural thesis (vague or missing).`);
      if (oversized > 0) bullets.push(`${oversized} trade(s) exceeded the 2% risk cap.`);
      return {
        hasEnoughData: false,
        headline: `Insufficient Data (${trades.length}/5 Closed Trades)`,
        bullets: bullets.length
          ? bullets
          : ['Complete at least 5 simulated trades with structured pre-trade plans before evaluating behavioral patterns.'],
        assignment: `Execute ${5 - trades.length} more documented simulated trade(s) in the Trading Lab.`
      };
    }

    const chrono = trades.slice().reverse();
    let postLossOversize = 0;
    for (let i = 1; i < chrono.length; i++) {
      if (chrono[i - 1].pnl < 0 && Number(chrono[i].riskPct) > Number(chrono[i - 1].riskPct) * 1.25) {
        postLossOversize += 1;
      }
    }

    if (postLossOversize > 0) bullets.push(`You increased position risk after a losing trade ${postLossOversize} time(s). Watch for revenge sizing.`);
    if (oversized > 0) bullets.push(`${oversized} of your ${trades.length} trades exceeded the 2% risk limit.`);
    if (noThesis > 0) bullets.push(`${noThesis} trade(s) were entered without an actionable structural thesis.`);
    if (impulsive.length > 0) {
      const impR = impulsive.reduce((a, t) => a + (Number(t.rMultiple) || 0), 0);
      bullets.push(`Trades tagged FOMO/Revenge/Anxious/Unrecorded produced ${impR >= 0 ? '+' : ''}${impR.toFixed(2)}R total.`);
    }
    if (!bullets.length) {
      bullets.push(`Consistent process across ${trades.length} trades: <=2% risk and valid structural theses maintained.`);
    }

    const assignment = oversized > 0 || postLossOversize > 0
      ? 'Assignment: Complete your next 5 trades risking <= 1.0% with zero post-loss size increases.'
      : (noThesis > 0
        ? 'Assignment: Document market bias, confirmation, and invalidation before your next 5 trades.'
        : 'Assignment: Practice 5 blind Pattern Drills in Advanced mode to sharpen stop placement.');

    return {
      hasEnoughData: true,
      headline: `Behavioral Audit (${trades.length} Trades Analyzed)`,
      bullets,
      assignment
    };
  }

  function getReadinessMilestones() {
    const s = getState();
    const stats = getStats();
    return [
      { label: 'Academy Lessons (80%+ pass)', cur: s.completedLessons.length, target: 30 },
      { label: '1st-Try Blind Drills', cur: s.drillStats.firstAttempted, target: 20 },
      { label: 'Disciplined Sim Trades (>=75%)', cur: stats.disciplinedCount, target: 25 }
    ];
  }

  function exportBackupJSON() {
    return JSON.stringify(getState(), null, 2);
  }

  function importBackupJSON(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.trades)) {
      throw new Error('Invalid MERIDIAN backup file.');
    }
    const def = createCleanPersonalState({ onboarded: true });
    state = Object.assign({}, def, parsed, { onboarded: true });
    ensureDailyMissions(state);
    save();
    return state;
  }

  return {
    load,
    save,
    getState,
    subscribe,
    completeOnboarding,
    enterDemoMode,
    exitDemoMode,
    resetPersonalData,
    setTheme,
    addTrade,
    updateTradeReview,
    deleteTrade,
    completeLesson,
    recordDrill,
    setDrillMode,
    startPropChallenge,
    stopPropChallenge,
    getStats,
    getSkillScores,
    getCoachInsights,
    getReadinessMilestones,
    computeDisciplineScore,
    isValidThesis,
    exportBackupJSON,
    importBackupJSON,
    RANKS
  };
})();
