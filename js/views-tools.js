window.Meridian = window.Meridian || {};
window.Meridian.Views = window.Meridian.Views || {};

window.Meridian.Views.Tools = (function () {
  const INSTRUMENTS = {
    equities: { label: 'US Equities (Shares)', contractSize: 1, unitName: 'shares', defaultEntry: 100.00, defaultSL: 99.00, defaultTP: 102.00, defaultFee: 0.10, decimals: 2 },
    xauusd:   { label: 'XAU/USD Gold (100 oz/lot)', contractSize: 100, unitName: 'oz', defaultEntry: 2640.00, defaultSL: 2625.00, defaultTP: 2670.00, defaultFee: 0.03, decimals: 2 },
    eurusd:   { label: 'EUR/USD Forex (100k/lot)', contractSize: 100000, unitName: 'units', defaultEntry: 1.0550, defaultSL: 1.0520, defaultTP: 1.0610, defaultFee: 0.02, decimals: 4 },
    btcusd:   { label: 'BTC/USD Crypto (1 BTC)', contractSize: 1, unitName: 'BTC', defaultEntry: 90000.00, defaultSL: 88500.00, defaultTP: 93000.00, defaultFee: 0.10, decimals: 2 },
    us100:    { label: 'US100 Index (Contracts)', contractSize: 1, unitName: 'contracts', defaultEntry: 21000.00, defaultSL: 20900.00, defaultTP: 21200.00, defaultFee: 0.02, decimals: 2 }
  };

  const MISTAKES = [
    {
      id: 'move_sl',
      title: '1. Widening Stop-Loss During Drawdown',
      scenario: 'Long XAU/USD at $2,640 with planned SL $2,625 ($15 = 1R). Price breaks $2,625 on heavy selling and drops to $2,577.',
      disciplined: { label: 'Honored Hard SL @ $2,625', r: -1.0, note: 'Controlled -1.0R loss. Capital and composure preserved for next setup.' },
      impulsive: { label: 'Moved SL to $2,577 hoping for bounce', r: -4.2, note: 'One emotional decision erased over 4 winning 1R trades.' }
    },
    {
      id: 'revenge',
      title: '2. Revenge Sizing (Martingale) After Losses',
      scenario: 'Three consecutive normal losing trades occur in a row during a choppy morning session.',
      disciplined: { label: 'Fixed 1.0% Risk per Trade', r: -3.0, pct: -2.97, note: 'Account retains 97.03% of equity—needs +3.06% to recover.' },
      impulsive: { label: 'Doubled Size (1% → 2% → 4%)', r: -7.0, pct: -6.86, note: 'Chasing losses more than doubled the drawdown in 3 trades.' }
    },
    {
      id: 'fomo_chase',
      title: '3. Chasing Extended Breakouts (FOMO)',
      scenario: 'Asset rallies +3× ATR vertically. Pullback entry offers $5 stop vs $15 target; chasing top forces $15 stop for $10 target.',
      disciplined: { label: 'Waited for Pullback Entry', r: 2.2, note: 'Tight invalidation produced +2.2R reward-to-risk.' },
      impulsive: { label: 'Market Bought Extended Top', r: -1.0, note: 'Normal pullback stopped out the chased entry at -1.0R.' }
    },
    {
      id: 'cut_winners',
      title: '4. Cutting Winners Early at +0.5R',
      scenario: '45% win-rate system over 20 trades. Planned target is +2.0R, but fear causes manual exits at +0.5R while losers hit -1.0R.',
      disciplined: { label: 'Held to +2.0R Target', r: 7.0, note: 'Expectancy = (0.45×2.0) - (0.55×1.0) = +0.35R/trade (+7.0R total).' },
      impulsive: { label: 'Closed Winners at +0.5R', r: -6.5, note: 'Expectancy = (0.45×0.5) - (0.55×1.0) = -0.325R/trade (-6.5R total).' }
    },
    {
      id: 'correlated',
      title: '5. Hidden Correlation Stacking',
      scenario: 'Opening four 1%-risk longs simultaneously in XAU/USD, EUR/USD, GBP/USD, and AUD/USD ahead of US CPI.',
      disciplined: { label: '1.0% Total USD-Short Exposure', r: -1.0, pct: -1.0, note: 'USD spike causes a single controlled -1.0% loss.' },
      impulsive: { label: '4 × 1.0% Correlated Bets', r: -4.0, pct: -4.0, note: 'All four stop out on the same USD candle for a -4.0% hit.' }
    }
  ];

  let selectedMistakeId = 'move_sl';
  let calcSide = 'LONG';

  function render(container) {
    const equity = window.Meridian.Store.getState().accountBalance;

    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1 class="view-title">Risk &amp; Statistical Edge Tools</h1>
          <p class="view-subtitle">Fee-inclusive position sizing, expectancy matrix, 100-path Monte Carlo variance, and Trading Mistakes Lab.</p>
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:20px;">
        <!-- Module 1: Position Size & Risk Calculator -->
        <section class="card">
          <div class="card-header" style="flex-wrap:wrap;">
            <h2 class="card-title">1. Fee-Inclusive Position Size &amp; Risk Calculator</h2>
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
              <select id="ps-instrument" class="select" style="width:auto;" aria-label="Select instrument preset">
                ${Object.keys(INSTRUMENTS).map(k => `<option value="${k}">${INSTRUMENTS[k].label}</option>`).join('')}
              </select>
              <div class="side-switch" style="width:150px;">
                <button type="button" class="chip-btn active" id="ps-side-long" style="padding:6px;">LONG</button>
                <button type="button" class="chip-btn" id="ps-side-short" style="padding:6px;">SHORT</button>
              </div>
            </div>
          </div>

          <div class="grid-equal-2">
            <div style="display:grid; grid-template-columns: repeat(2, 1fr); gap:12px;">
              <div class="field">
                <label class="field-label" for="ps-equity">Account Equity ($)</label>
                <input id="ps-equity" class="input mono" type="number" step="100" value="${Math.round(equity)}" />
              </div>
              <div class="field">
                <label class="field-label" for="ps-risk-pct">Max Risk Cap (%)</label>
                <input id="ps-risk-pct" class="input mono" type="number" step="0.1" min="0.1" max="20" value="1.0" />
              </div>
              <div class="field">
                <label class="field-label" for="ps-entry">Entry Price ($)</label>
                <input id="ps-entry" class="input mono" type="number" step="any" value="100.00" />
              </div>
              <div class="field">
                <label class="field-label" for="ps-sl">Stop-Loss Price ($)</label>
                <input id="ps-sl" class="input mono" type="number" step="any" value="99.00" />
              </div>
              <div class="field">
                <label class="field-label" for="ps-tp">Take-Profit Price ($)</label>
                <input id="ps-tp" class="input mono" type="number" step="any" value="102.00" />
              </div>
              <div class="field">
                <label class="field-label" for="ps-fee">Round-Trip Fee (%)</label>
                <input id="ps-fee" class="input mono" type="number" step="0.01" min="0" value="0.10" />
              </div>
            </div>

            <div style="display:flex; flex-direction:column; gap:12px;">
              <div id="ps-error" class="warning-banner hidden"></div>
              <div class="ticket-summary" id="ps-outputs"></div>
              <div class="card" style="padding:12px; background:var(--bg-base);">
                <div class="field-label" style="margin-bottom:6px;">Drawdown Recovery Asymmetry</div>
                <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:6px; font-size:11.5px;" class="mono">
                  <div><span class="text-bear">-10%</span> → <span class="text-bull">+11.1%</span></div>
                  <div><span class="text-bear">-25%</span> → <span class="text-bull">+33.3%</span></div>
                  <div><span class="text-bear">-50%</span> → <span class="text-bull">+100%</span></div>
                  <div><span class="text-bear">-75%</span> → <span class="text-bull">+300%</span></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Module 2: Expectancy & Edge Matrix -->
        <section class="card">
          <div class="card-header">
            <h2 class="card-title">2. Expectancy &amp; Win-Rate × R:R Edge Matrix</h2>
            <span class="badge badge-neutral">Expectancy = (Win% × AvgWinR) − (Loss% × AvgLossR)</span>
          </div>
          <div class="grid-equal-2">
            <div style="display:flex; flex-direction:column; gap:12px;">
              <div class="field">
                <label class="field-label" for="exp-wr">Win Rate: <span id="exp-wr-val" class="mono text-accent">45%</span></label>
                <input id="exp-wr" type="range" min="15" max="85" step="5" value="45" />
              </div>
              <div class="field">
                <label class="field-label" for="exp-winr">Avg Win (R): <span id="exp-winr-val" class="mono text-bull">2.0R</span></label>
                <input id="exp-winr" type="range" min="0.5" max="5.0" step="0.5" value="2.0" />
              </div>
              <div class="field">
                <label class="field-label" for="exp-lossr">Avg Loss (R): <span id="exp-lossr-val" class="mono text-bear">1.0R</span></label>
                <input id="exp-lossr" type="range" min="0.5" max="2.0" step="0.25" value="1.0" />
              </div>
              <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px;">
                <div class="field">
                  <label class="field-label" for="exp-trades">Trades / Month</label>
                  <input id="exp-trades" class="input mono" type="number" min="1" max="200" value="25" />
                </div>
                <div class="field">
                  <label class="field-label" for="exp-risk">Risk / Trade (%)</label>
                  <input id="exp-risk" class="input mono" type="number" min="0.25" max="10" step="0.25" value="1.0" />
                </div>
              </div>
              <div class="ticket-summary" id="exp-summary"></div>
            </div>

            <div class="table-wrap">
              <div class="field-label" style="margin-bottom:8px;">Expectancy (R) Heatmap: Win Rate vs. Avg Win R (at 1.0R Loss)</div>
              <table class="heatmap-table" id="exp-heatmap"></table>
            </div>
          </div>
        </section>

        <!-- Module 3: Monte Carlo Variance Simulator -->
        <section class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">3. Monte Carlo Variance Simulator (100 Paths × 100 Trades)</h2>
              <p class="muted" style="font-size:12px; margin-top:2px;">Uses your Expectancy parameters above to simulate random losing streaks and 90th-percentile worst drawdowns.</p>
            </div>
            <button class="btn btn-primary" id="btn-run-mc">Run 100-Path Simulation</button>
          </div>

          <div class="kpi-strip" id="mc-stats" style="grid-template-columns: repeat(5, minmax(0, 1fr)); margin-bottom: 14px;"></div>

          <div style="height: 300px; width: 100%; position: relative;">
            <canvas id="mc-canvas"></canvas>
          </div>
        </section>

        <!-- Module 4: Trading Mistakes Lab -->
        <section class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">4. Trading Mistakes Lab — Rule-Following vs. Impulse</h2>
              <p class="muted" style="font-size:12px; margin-top:2px;">Compare the mathematical impact of common trading mistakes against disciplined execution on your account.</p>
            </div>
          </div>
          <div class="tab-pills" id="mistakes-tabs" style="margin-bottom:14px;">
            ${MISTAKES.map(m => `
              <button class="tab-pill ${m.id === selectedMistakeId ? 'active' : ''}" data-mid="${m.id}">${m.title}</button>
            `).join('')}
          </div>
          <div id="mistakes-detail"></div>
        </section>
      </div>
    `;

    function applyInstrumentPreset(key) {
      const inst = INSTRUMENTS[key] || INSTRUMENTS.equities;
      document.getElementById('ps-entry').value = inst.defaultEntry;
      document.getElementById('ps-sl').value = inst.defaultSL;
      document.getElementById('ps-tp').value = inst.defaultTP;
      document.getElementById('ps-fee').value = inst.defaultFee;
      calcSide = 'LONG';
      document.getElementById('ps-side-long').classList.add('active');
      document.getElementById('ps-side-short').classList.remove('active');
      updatePS();
    }

    function updatePS() {
      const instKey = document.getElementById('ps-instrument').value;
      const inst = INSTRUMENTS[instKey] || INSTRUMENTS.equities;
      const eq = parseFloat(document.getElementById('ps-equity').value) || 0;
      const riskPct = parseFloat(document.getElementById('ps-risk-pct').value) || 0;
      const entry = parseFloat(document.getElementById('ps-entry').value) || 0;
      const sl = parseFloat(document.getElementById('ps-sl').value) || 0;
      const tp = parseFloat(document.getElementById('ps-tp').value) || 0;
      const feePct = Math.max(0, parseFloat(document.getElementById('ps-fee').value) || 0);

      const errEl = document.getElementById('ps-error');
      const outEl = document.getElementById('ps-outputs');

      const stopDist = calcSide === 'LONG' ? (entry - sl) : (sl - entry);
      const rewardDist = calcSide === 'LONG' ? (tp - entry) : (entry - tp);
      const errors = [];
      if (eq <= 0 || entry <= 0) errors.push('Account Equity and Entry Price must be positive.');
      if (stopDist <= 0) errors.push(`Invalid Stop-Loss: for ${calcSide}, SL must be ${calcSide === 'LONG' ? 'below' : 'above'} Entry.`);
      if (rewardDist <= 0) errors.push(`Invalid Take-Profit: for ${calcSide}, TP must be ${calcSide === 'LONG' ? 'above' : 'below'} Entry.`);

      if (errors.length) {
        errEl.classList.remove('hidden');
        errEl.innerHTML = errors.join('<br>');
        outEl.innerHTML = `
          <div class="summary-row"><span>Position Size</span><strong class="mono text-bear">Invalid Inputs</strong></div>
          <div class="summary-row"><span>Loss at Stop (incl. fees)</span><strong class="mono text-bear">—</strong></div>
          <div class="summary-row"><span>Net Target Reward</span><strong class="mono text-bear">—</strong></div>
          <div class="summary-row"><span>Breakeven Win Rate</span><strong class="mono">—</strong></div>
        `;
        return;
      }

      errEl.classList.add('hidden');
      const maxDollarRisk = eq * (riskPct / 100);
      const feeRate = feePct / 100;

      // Units solved so (units * stopDist) + (units * entry * feeRate) <= maxDollarRisk
      const rawUnits = maxDollarRisk / (stopDist + entry * feeRate);
      let units = rawUnits;
      let lotsText = '';

      if (inst.contractSize > 1) {
        // Round DOWN to 0.01 lot so actual risk never exceeds cap
        const lots = Math.floor((rawUnits / inst.contractSize) * 100) / 100;
        units = lots * inst.contractSize;
        lotsText = `${lots.toFixed(2)} Lots (${units.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${inst.unitName})`;
      } else {
        lotsText = `${units.toFixed(2)} ${inst.unitName}`;
      }

      const notional = units * entry;
      const roundTripFeeDollars = notional * feeRate;
      const actualLossAtSL = (units * stopDist) + roundTripFeeDollars;
      const netRewardAtTP = (units * rewardDist) - roundTripFeeDollars;
      const netRR = actualLossAtSL > 0 ? netRewardAtTP / actualLossAtSL : 0;
      const breakevenWR = netRR > 0 ? (1 / (1 + netRR)) * 100 : 100;
      const leverage = eq > 0 ? notional / eq : 0;

      outEl.innerHTML = `
        <div class="summary-row"><span>Position Size (Risk-Capped)</span><strong class="mono text-accent">${lotsText}</strong></div>
        <div class="summary-row"><span>Notional Value</span><strong class="mono">$${notional.toLocaleString(undefined, { maximumFractionDigits: 2 })} (${leverage.toFixed(2)}x)</strong></div>
        <div class="summary-row"><span>Actual Loss at SL (incl. $${roundTripFeeDollars.toFixed(2)} fee)</span><strong class="mono text-bear">-$${actualLossAtSL.toFixed(2)}</strong></div>
        <div class="summary-row"><span>Net Target Reward (after fees)</span><strong class="mono ${netRewardAtTP > 0 ? 'text-bull' : 'text-bear'}">${netRewardAtTP >= 0 ? '+' : ''}$${netRewardAtTP.toFixed(2)} (${netRR.toFixed(2)}R)</strong></div>
        <div class="summary-row"><span>Fee-Adjusted Breakeven Win Rate</span><strong class="mono">${breakevenWR.toFixed(2)}%</strong></div>
      `;
    }

    document.getElementById('ps-instrument').addEventListener('change', (e) => applyInstrumentPreset(e.target.value));
    document.getElementById('ps-side-long').addEventListener('click', () => {
      calcSide = 'LONG';
      document.getElementById('ps-side-long').classList.add('active');
      document.getElementById('ps-side-short').classList.remove('active');
      updatePS();
    });
    document.getElementById('ps-side-short').addEventListener('click', () => {
      calcSide = 'SHORT';
      document.getElementById('ps-side-short').classList.add('active');
      document.getElementById('ps-side-long').classList.remove('active');
      updatePS();
    });
    ['ps-equity', 'ps-risk-pct', 'ps-entry', 'ps-sl', 'ps-tp', 'ps-fee'].forEach(id => {
      document.getElementById(id).addEventListener('input', updatePS);
    });
    updatePS();

    // Expectancy Matrix
    function updateExp() {
      const wr = parseFloat(document.getElementById('exp-wr').value);
      const winR = parseFloat(document.getElementById('exp-winr').value);
      const lossR = parseFloat(document.getElementById('exp-lossr').value);
      const tradesMo = parseFloat(document.getElementById('exp-trades').value) || 0;
      const riskPct = parseFloat(document.getElementById('exp-risk').value) || 0;

      document.getElementById('exp-wr-val').textContent = wr + '%';
      document.getElementById('exp-winr-val').textContent = winR.toFixed(1) + 'R';
      document.getElementById('exp-lossr-val').textContent = lossR.toFixed(2) + 'R';

      const wProb = wr / 100;
      const lProb = 1 - wProb;
      const expR = (wProb * winR) - (lProb * lossR);
      const pf = (lProb * lossR) > 0 ? (wProb * winR) / (lProb * lossR) : 9.99;
      const monthlyR = expR * tradesMo;
      const monthlyPct = monthlyR * riskPct;

      document.getElementById('exp-summary').innerHTML = `
        <div class="summary-row"><span>Expectancy per Trade</span><strong class="mono ${expR >= 0 ? 'text-bull' : 'text-bear'}">${expR >= 0 ? '+' : ''}${expR.toFixed(2)}R</strong></div>
        <div class="summary-row"><span>Implied Profit Factor</span><strong class="mono">${pf.toFixed(2)}</strong></div>
        <div class="summary-row"><span>Expected Monthly Edge</span><strong class="mono ${monthlyPct >= 0 ? 'text-bull' : 'text-bear'}">${monthlyR >= 0 ? '+' : ''}${monthlyR.toFixed(1)}R (${monthlyPct >= 0 ? '+' : ''}${monthlyPct.toFixed(1)}%)</strong></div>
      `;

      const wrCols = [30, 40, 45, 50, 60];
      const rrRows = [1.0, 1.5, 2.0, 2.5, 3.0];
      let html = '<thead><tr><th>R:R \\ Win%</th>' + wrCols.map(c => `<th>${c}%</th>`).join('') + '</tr></thead><tbody>';
      rrRows.forEach(r => {
        html += `<tr><th>${r.toFixed(1)}R</th>`;
        wrCols.forEach(c => {
          const val = (c / 100) * r - (1 - c / 100) * 1.0;
          const isMatch = Math.abs(c - wr) <= 2.5 && Math.abs(r - winR) < 0.26;
          html += `<td class="${val >= 0 ? 'heatmap-cell-pos' : 'heatmap-cell-neg'} ${isMatch ? 'heatmap-cell-active' : ''}">${val >= 0 ? '+' : ''}${val.toFixed(2)}R</td>`;
        });
        html += '</tr>';
      });
      html += '</tbody>';
      document.getElementById('exp-heatmap').innerHTML = html;
    }

    ['exp-wr', 'exp-winr', 'exp-lossr', 'exp-trades', 'exp-risk'].forEach(id => {
      document.getElementById(id).addEventListener('input', updateExp);
    });
    updateExp();

    // Monte Carlo Runner (includes 90th-Pct Worst Drawdown)
    function runMonteCarlo() {
      const startEq = parseFloat(document.getElementById('ps-equity').value) || 10000;
      const wr = parseFloat(document.getElementById('exp-wr').value) / 100;
      const winR = parseFloat(document.getElementById('exp-winr').value);
      const lossR = parseFloat(document.getElementById('exp-lossr').value);
      const riskPct = (parseFloat(document.getElementById('exp-risk').value) || 1.0) / 100;

      const numPaths = 100;
      const numTrades = 100;
      const paths = [];
      const maxDDs = [];
      let streak5Count = 0;
      let ruinCount = 0;

      for (let p = 0; p < numPaths; p++) {
        let eq = startEq;
        let peak = eq;
        let maxDD = 0;
        let curLossStreak = 0;
        let had5Streak = false;
        const arr = [eq];

        for (let t = 0; t < numTrades; t++) {
          const isWin = Math.random() < wr;
          const mult = isWin ? winR : -lossR;
          eq = Math.max(0, eq * (1 + riskPct * mult));
          if (eq > peak) peak = eq;
          const dd = peak > 0 ? ((peak - eq) / peak) * 100 : 0;
          if (dd > maxDD) maxDD = dd;

          if (!isWin) {
            curLossStreak += 1;
            if (curLossStreak >= 5) had5Streak = true;
          } else {
            curLossStreak = 0;
          }
          arr.push(eq);
        }

        paths.push(arr);
        maxDDs.push(maxDD);
        if (had5Streak) streak5Count += 1;
        if (maxDD >= 30) ruinCount += 1;
      }

      maxDDs.sort((a, b) => a - b);
      const p90WorstDD = maxDDs[Math.floor(numPaths * 0.90)];
      const avgMaxDD = maxDDs.reduce((a, b) => a + b, 0) / numPaths;

      const p10Path = [];
      const medianPath = [];
      const p90Path = [];
      for (let t = 0; t <= numTrades; t++) {
        const col = paths.map(p => p[t]).sort((a, b) => a - b);
        p10Path.push(col[Math.floor(numPaths * 0.10)]);
        medianPath.push(col[Math.floor(numPaths * 0.50)]);
        p90Path.push(col[Math.floor(numPaths * 0.90)]);
      }

      document.getElementById('mc-stats').innerHTML = `
        <div class="kpi-card"><div class="kpi-label">Median Ending</div><div class="kpi-val text-accent">$${Math.round(medianPath[numTrades]).toLocaleString()}</div></div>
        <div class="kpi-card"><div class="kpi-label">90th-Pct Equity</div><div class="kpi-val text-bull">$${Math.round(p90Path[numTrades]).toLocaleString()}</div></div>
        <div class="kpi-card"><div class="kpi-label">10th-Pct Equity</div><div class="kpi-val ${p10Path[numTrades] >= startEq ? 'text-bull' : 'text-bear'}">$${Math.round(p10Path[numTrades]).toLocaleString()}</div></div>
        <div class="kpi-card"><div class="kpi-label">90th-Pct Worst DD</div><div class="kpi-val text-bear">${p90WorstDD.toFixed(1)}%</div><div class="kpi-sub">Avg DD: ${avgMaxDD.toFixed(1)}%</div></div>
        <div class="kpi-card"><div class="kpi-label">5+ Streak / Ruin(&ge;30%)</div><div class="kpi-val">${streak5Count}% / ${ruinCount}%</div></div>
      `;

      requestAnimationFrame(() => {
        const canvas = document.getElementById('mc-canvas');
        if (canvas) {
          window.Meridian.Charts.drawMonteCarloChart(canvas, paths, medianPath, p10Path, p90Path, startEq);
        }
      });
    }

    document.getElementById('btn-run-mc').addEventListener('click', runMonteCarlo);
    runMonteCarlo();

    // Trading Mistakes Lab
    function renderMistakeDetail() {
      const m = MISTAKES.find(x => x.id === selectedMistakeId) || MISTAKES[0];
      const oneR = Math.round(equity * 0.01);
      const discDollars = Math.round(m.disciplined.r * oneR);
      const impDollars = Math.round(m.impulsive.r * oneR);
      const gap = discDollars - impDollars;

      document.getElementById('mistakes-detail').innerHTML = `
        <div style="padding:12px; background:var(--bg-elevated); border-radius:var(--radius-sm); margin-bottom:12px; font-size:13.5px;">
          <strong>Scenario:</strong> ${m.scenario} <span class="muted">(1% risk = $${oneR.toLocaleString()})</span>
        </div>
        <div class="grid-equal-2">
          <div class="card" style="background:var(--bull-soft); border-color:rgba(16,185,129,0.3);">
            <div class="badge badge-bull" style="margin-bottom:8px;">DISCIPLINED EXECUTION</div>
            <h4 style="font-size:15px; margin-bottom:4px;">${m.disciplined.label}</h4>
            <div class="mono text-bull" style="font-size:20px; font-weight:700; margin-bottom:6px;">
              ${m.disciplined.r >= 0 ? '+' : ''}${m.disciplined.r.toFixed(1)}R (${discDollars >= 0 ? '+' : '-'}$${Math.abs(discDollars).toLocaleString()})
            </div>
            <p style="font-size:13px;">${m.disciplined.note}</p>
          </div>
          <div class="card" style="background:var(--bear-soft); border-color:rgba(239,68,68,0.3);">
            <div class="badge badge-bear" style="margin-bottom:8px;">IMPULSIVE MISTAKE</div>
            <h4 style="font-size:15px; margin-bottom:4px;">${m.impulsive.label}</h4>
            <div class="mono text-bear" style="font-size:20px; font-weight:700; margin-bottom:6px;">
              ${m.impulsive.r >= 0 ? '+' : ''}${m.impulsive.r.toFixed(1)}R (${impDollars >= 0 ? '+' : '-'}$${Math.abs(impDollars).toLocaleString()})
            </div>
            <p style="font-size:13px;">${m.impulsive.note}</p>
          </div>
        </div>
        <div class="mono muted" style="margin-top:10px; font-size:12.5px; text-align:right;">
          Discipline Gap: <strong class="text-accent">$${gap.toLocaleString()}</strong> preserved by following rules.
        </div>
      `;
    }

    document.querySelectorAll('#mistakes-tabs .tab-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedMistakeId = btn.getAttribute('data-mid');
        document.querySelectorAll('#mistakes-tabs .tab-pill').forEach(b => b.classList.toggle('active', b === btn));
        renderMistakeDetail();
      });
    });
    renderMistakeDetail();
  }

  return { render };
})();
