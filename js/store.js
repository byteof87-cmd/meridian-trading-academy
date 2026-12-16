window.Meridian = window.Meridian || {};

window.Meridian.Store = (function () {
  const STORAGE_KEY = 'meridian_trading_v2';

  const RANKS = [
    { tier: 1, name: 'Apprentice', minXp: 0 },
    { tier: 2, name: 'Chartist', minXp: 250 },
    { tier: 3, name: 'Risk Manager', minXp: 600 },
    { tier: 4, name: 'Tape Reader', minXp: 1100 },
    { tier: 5, name: 'Systems Operator', minXp: 1700 }
  ];

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function computeDisciplineScore(input) {
    const riskPct = Number(input.riskPct);
    const hasSL = Boolean(input.slDefined);
    const setup = String(input.setup || '');
    const documentedSetup = Boolean(setup && setup !== 'No Setup / Impulse');
    const notes = String(input.notes || '').trim();
    const recordedThesis = notes.length >= 10;
    const preEmotion = String(input.preEmotion || 'Unrecorded');
    const nonImpulsive = ['Calm', 'Focused', 'Disciplined'].includes(preEmotion);
    const dailyLossRespected = input.dailyLossRespected !== false;
    const followedExitPlan = input.followedExitPlan !== false;
    const postReviewNote = String(input.postReviewNote || '').trim();
    const postReviewDone = postReviewNote.length >= 5;

    const breakdown = {
      riskLimit: { label: 'Followed risk limit (<=2%)', weight: 20, met: !isNaN(riskPct) && riskPct > 0 && riskPct <= 2.0 },
      slDefined: { label: 'Stop-loss defined before entry', weight: 15, met: hasSL },
      documentedSetup: { label: 'Followed documented setup', weight: 20, met: documentedSetup },
      recordedThesis: { label: 'Recorded trade reasoning', weight: 10, met: recordedThesis },
      nonImpulsive: { label: 'Calm / non-impulsive state', weight: 10, met: nonImpulsive },
      dailyLossRespected: { label: 'Respected daily loss rules', weight: 10, met: dailyLossRespected },
      followedExitPlan: { label: 'Followed exit plan', weight: 10, met: followedExitPlan },
      postReviewDone: { label: 'Completed post-trade review', weight: 5, met: postReviewDone }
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
        setup: 'EMA Pullback', preEmotion: 'Calm',
        notes: 'Clean pullback to EMA 20 at London open support.',
        postReviewNote: 'Held cleanly to 2R target without micromanaging.',
        slDefined: true, followedExitPlan: true, source: 'demo'
      },
      {
        id: 'demo-2', date: '2026-12-09', symbol: 'BTC/USD', side: 'LONG',
        entry: 91200, exit: 90450, sl: 90450, tp: 93000, qty: 1.33, lots: 1.33,
        riskPct: 1.0, riskAmount: 997.50, pnl: -997.50, rMultiple: -1.00,
        setup: 'Volatility Squeeze', preEmotion: 'Focused',
        notes: 'Breakout above compression box with rising volume.',
        postReviewNote: 'Valid thesis, stopped out cleanly at -1R. Good loss.',
        slDefined: true, followedExitPlan: true, source: 'demo'
      },
      {
        id: 'demo-3', date: '2026-12-10', symbol: 'EUR/USD', side: 'SHORT',
        entry: 1.0580, exit: 1.0505, sl: 1.0610, tp: 1.0505, qty: 333333, lots: 3.33,
        riskPct: 1.0, riskAmount: 1000.00, pnl: 2500.00, rMultiple: 2.50,
        setup: 'Liquidity Sweep', preEmotion: 'Calm',
        notes: 'Swept prior day equal highs and reclaimed range.',
        postReviewNote: 'Patience on reclaim gave tight stop and 2.5R.',
        slDefined: true, followedExitPlan: true, source: 'demo'
      },
      {
        id: 'demo-4', date: '2026-12-11', symbol: 'SPY', side: 'LONG',
        entry: 604.20, exit: 601.10, sl: 601.10, tp: 609.00, qty: 645, lots: 645,
        riskPct: 3.0, riskAmount: 1999.50, pnl: -1999.50, rMultiple: -1.00,
        setup: 'No Setup / Impulse', preEmotion: 'FOMO',
        notes: 'Chased green bar.',
        postReviewNote: 'Oversized 3% and chased extended candle. Never again.',
        slDefined: true, followedExitPlan: false, source: 'demo'
      },
      {
        id: 'demo-5', date: '2026-12-12', symbol: 'XAU/USD', side: 'LONG',
        entry: 2642.00, exit: 2675.00, sl: 2627.00, tp: 2675.00, qty: 66, lots: 0.66,
        riskPct: 1.0, riskAmount: 990.00, pnl: 2178.00, rMultiple: 2.20,
        setup: 'S/R Flip', preEmotion: 'Focused',
        notes: 'Former resistance held as support on retest.',
        postReviewNote: 'Textbook S/R flip.',
        slDefined: true, followedExitPlan: true, source: 'demo'
      },
      {
        id: 'demo-6', date: '2026-12-14', symbol: 'NVDA', side: 'SHORT',
        entry: 141.00, exit: 137.40, sl: 143.00, tp: 137.40, qty: 500, lots: 500,
        riskPct: 1.0, riskAmount: 1000.00, pnl: 1800.00, rMultiple: 1.80,
        setup: 'Mean Reversion', preEmotion: 'Calm',
        notes: 'Bearish divergence at upper Bollinger band.',
        postReviewNote: 'Executed as planned.',
        slDefined: true, followedExitPlan: true, source: 'demo'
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
    const bal = Number(o.startingBalance) || 100000;
    return {
      onboarded: Boolean(o.onboarded),
      mode: 'personal',
      theme: o.theme || 'dark',
      profile: {
        name: (o.name || 'Trader').trim() || 'Trader',
        level: o.level || 'beginner',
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
        mode: o.level === 'advanced' ? 'advanced' : 'intermediate'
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
      theme: (existingPersonal && existingPersonal.theme) || 'dark',
      profile: {
        name: 'Demo Account',
        level: 'intermediate',
        market: 'xau_london',
        startingBalance: 100000
      },
      startingBalance: 100000,
      accountBalance: +(100000 + demoPnl).toFixed(2),
      completedLessons: ['L1', 'L2'],
      quizScores: { L1: { best: 3, total: 3 }, L2: { best: 3, total: 3 } },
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
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const def = createCleanPersonalState({ onboarded: false });
        state = Object.assign({}, def, parsed);
        ensureDailyMissions(state);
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
    state = createCleanPersonalState({
      onboarded: false,
      theme: cur.theme
    });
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
    if ((entry.postReviewNote || '').trim().length >= 5) s.dailyMissions.reviewedTrades += 1;

    updatePropChallenge(entry.pnl);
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
    if ((postReviewNote || '').trim().length >= 5) {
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
    const size = Number(accountSize) || 100000;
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
    const profitFactor = grossLoss > 0 ? grossWin / grossLoss : (grossWin > 0 ? 9.99 : 0);
    const avgWinR = wins > 0 ? sumWinR / wins : 0;
    const avgLossR = losses > 0 ? sumLossR / losses : 0;
    const expectancyR = totalTrades > 0 ? ((wins / totalTrades) * avgWinR) - ((losses / totalTrades) * avgLossR) : 0;
    const disciplineScore = totalTrades > 0 ? (sumDisc / totalTrades) : 0;
    const netPnl = s.accountBalance - s.startingBalance;
    const netReturnPct = s.startingBalance > 0 ? (netPnl / s.startingBalance) * 100 : 0;

    // XP rewards learning & rule adherence—NOT raw trade count or lucky profit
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
    const drillAcc = ds.firstAttempted > 0 ? Math.round((ds.firstCorrect / ds.firstAttempted) * 100) : 0;

    const lessonScore = (ids) => {
      const done = ids.filter(id => s.completedLessons.includes(id)).length;
      return Math.round((done / ids.length) * 100);
    };

    const avgBreakdown = (key) => {
      if (!trades.length) return null;
      const metCount = trades.filter(t => t.disciplineBreakdown && t.disciplineBreakdown[key] && t.disciplineBreakdown[key].met).length;
      return Math.round((metCount / trades.length) * 100);
    };

    const riskMgmt = avgBreakdown('riskLimit') !== null
      ? Math.round((avgBreakdown('riskLimit') * 0.6) + (lessonScore(['L9', 'L10', 'L11', 'L12']) * 0.4))
      : lessonScore(['L9', 'L10', 'L11', 'L12']);

    const tradeMgmt = avgBreakdown('followedExitPlan') !== null
      ? Math.round((avgBreakdown('followedExitPlan') * 0.6) + (lessonScore(['L12', 'L17', 'L20']) * 0.4))
      : lessonScore(['L12', 'L17', 'L20']);

    const emoDisc = avgBreakdown('nonImpulsive') !== null
      ? Math.round((avgBreakdown('nonImpulsive') * 0.65) + (lessonScore(['L18']) * 0.35))
      : lessonScore(['L18']);

    return [
      { name: 'Market Structure', score: Math.round((lessonScore(['L3', 'L4', 'L13', 'L14']) * 0.6) + (drillAcc * 0.4)), actionView: 'academy' },
      { name: 'Candlestick Reading', score: Math.round((lessonScore(['L2', 'L8']) * 0.5) + (drillAcc * 0.5)), actionView: 'drills' },
      { name: 'Risk Management', score: riskMgmt, actionView: 'tools' },
      { name: 'Entry Timing', score: ds.firstAttempted > 0 ? drillAcc : lessonScore(['L5', 'L6', 'L15']), actionView: 'drills' },
      { name: 'Trade Management', score: tradeMgmt, actionView: 'lab' },
      { name: 'Emotional Discipline', score: emoDisc, actionView: 'journal' }
    ];
  }

  function getCoachInsights() {
    const s = getState();
    const trades = s.trades || [];
    if (!trades.length) {
      return {
        headline: 'Ready to build your baseline.',
        bullets: [
          'Complete Lesson 1 or 2 in the Academy to unlock your first core concepts.',
          'Run 3 blind Pattern Drills to establish your Entry Timing score.',
          'Place a 1%-risk simulated trade in the Trading Lab with a written thesis.'
        ],
        assignment: 'Complete 1 Academy lesson and 3 blind Pattern Drills today.'
      };
    }

    const bullets = [];
    const noThesis = trades.filter(t => !t.notes || t.notes.trim().length < 10).length;
    const oversized = trades.filter(t => Number(t.riskPct) > 2.0).length;
    const impulsive = trades.filter(t => ['FOMO', 'Revenge', 'Anxious', 'Unrecorded'].includes(t.preEmotion));

    // Check post-loss sizing spikes
    const chrono = trades.slice().reverse();
    let postLossOversize = 0;
    for (let i = 1; i < chrono.length; i++) {
      if (chrono[i - 1].pnl < 0 && Number(chrono[i].riskPct) > Number(chrono[i - 1].riskPct) * 1.25) {
        postLossOversize += 1;
      }
    }

    if (postLossOversize > 0) {
      bullets.push(`You increased position risk after a losing trade ${postLossOversize} time(s). Watch for revenge sizing.`);
    }
    if (oversized > 0) {
      bullets.push(`${oversized} of your ${trades.length} trades exceeded the 2% risk limit.`);
    }
    if (noThesis > 0) {
      bullets.push(`${noThesis} trade(s) were entered without a documented 10+ character thesis.`);
    }
    if (impulsive.length > 0) {
      const impR = impulsive.reduce((a, t) => a + (Number(t.rMultiple) || 0), 0);
      bullets.push(`Trades tagged FOMO/Revenge/Unrecorded produced ${impR >= 0 ? '+' : ''}${impR.toFixed(2)}R total.`);
    }

    if (!bullets.length) {
      bullets.push(`Strong execution: ${trades.length} trades logged with consistent <=2% risk and documented reasoning.`);
    }

    const assignment = oversized > 0 || postLossOversize > 0
      ? 'Assignment: Complete your next 5 trades risking <= 1.0% with zero post-loss size increases.'
      : (noThesis > 0
        ? 'Assignment: Write a clear setup & invalidation thesis before placing your next 5 trades.'
        : 'Assignment: Practice 5 blind Pattern Drills in Advanced mode to sharpen stop placement.');

    return {
      headline: `Behavioral Audit (${trades.length} Trades Analyzed)`,
      bullets,
      assignment
    };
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
    computeDisciplineScore,
    exportBackupJSON,
    importBackupJSON,
    RANKS
  };
})();
