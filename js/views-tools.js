window.Meridian = window.Meridian || {};
window.Meridian.Views = window.Meridian.Views || {};

window.Meridian.Views.Tools = (function () {
  function render(container) {
    const equity = window.Meridian.Store.getState().accountBalance;

    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1 class="view-title">Risk &amp; Statistical Edge Tools</h1>
          <p class="view-subtitle">Precision position sizing, expectancy matrix, and 100-path Monte Carlo variance stress testing.</p>
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:20px;">
        <!-- Module 1: Position Size & Risk Calculator -->
        <section class="card">
          <div class="card-header">
            <h2 class="card-title">1. Dynamic Position Size &amp; Risk Calculator</h2>
            <span class="badge badge-accent">Units = (Equity × Risk%) ÷ |Entry − SL|</span>
          </div>
          <div class="grid-equal-2">
            <div style="display:grid; grid-template-columns: repeat(2, 1fr); gap:12px;">
              <div class="field">
                <label class="field-label" for="ps-equity">Account Equity ($)</label>
                <input id="ps-equity" class="input mono" type="number" step="100" value="${Math.round(equity)}" />
              </div>
              <div class="field">
                <label class="field-label" for="ps-risk-pct">Risk Per Trade (%)</label>
                <input id="ps-risk-pct" class="input mono" type="number" step="0.1" min="0.1" max="20" value="1.0" />
              </div>
              <div class="field">
                <label class="field-label" for="ps-entry">Entry Price ($)</label>
                <input id="ps-entry" class="input mono" type="number" step="0.01" value="140.00" />
              </div>
              <div class="field">
                <label class="field-label" for="ps-sl">Stop-Loss Price ($)</label>
                <input id="ps-sl" class="input mono" type="number" step="0.01" value="136.50" />
              </div>
              <div class="field">
                <label class="field-label" for="ps-tp">Take-Profit Price ($)</label>
                <input id="ps-tp" class="input mono" type="number" step="0.01" value="148.75" />
              </div>
              <div class="field">
                <label class="field-label" for="ps-fee">Est. Round-Trip Fee (%)</label>
                <input id="ps-fee" class="input mono" type="number" step="0.01" min="0" value="0.06" />
              </div>
            </div>

            <div style="display:flex; flex-direction:column; gap:12px;">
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
              <p class="muted" style="font-size:12px; margin-top:2px;">Uses your Expectancy parameters above to simulate random losing streaks and equity dispersion.</p>
            </div>
            <button class="btn btn-primary" id="btn-run-mc">Run 100-Path Simulation</button>
          </div>

          <div class="kpi-strip" id="mc-stats" style="grid-template-columns: repeat(5, minmax(0, 1fr)); margin-bottom: 14px;"></div>

          <div style="height: 300px; width: 100%; position: relative;">
            <canvas id="mc-canvas"></canvas>
          </div>
        </section>
      </div>
    `;

    // Bind Position Sizer
    const psInputs = ['ps-equity', 'ps-risk-pct', 'ps-entry', 'ps-sl', 'ps-tp', 'ps-fee'];
    function updatePS() {
      const eq = parseFloat(document.getElementById('ps-equity').value) || 0;
      const riskPct = parseFloat(document.getElementById('ps-risk-pct').value) || 0;
      const entry = parseFloat(document.getElementById('ps-entry').value) || 0;
      const sl = parseFloat(document.getElementById('ps-sl').value) || 0;
      const tp = parseFloat(document.getElementById('ps-tp').value) || 0;
      const feePct = parseFloat(document.getElementById('ps-fee').value) || 0;

      const dollarRisk = eq * (riskPct / 100);
      const stopDist = Math.abs(entry - sl);
      const units = stopDist > 0 ? dollarRisk / stopDist : 0;
      const notional = units * entry;
      const estFees = notional * (feePct / 100);
      const rewardDist = Math.abs(tp - entry);
      const grossReward = units * rewardDist;
      const netReward = grossReward - estFees;
      const netRR = dollarRisk > 0 ? netReward / dollarRisk : 0;
      const breakevenWR = netRR > 0 ? (1 / (1 + netRR)) * 100 : 100;
      const leverage = eq > 0 ? notional / eq : 0;

      document.getElementById('ps-outputs').innerHTML = `
        <div class="summary-row"><span>Position Size</span><strong class="mono text-accent">${units.toFixed(2)} units</strong></div>
        <div class="summary-row"><span>Notional Value</span><strong class="mono">$${notional.toLocaleString(undefined, { maximumFractionDigits: 2 })} (${leverage.toFixed(2)}x)</strong></div>
        <div class="summary-row"><span>Planned Dollar Risk (-1R)</span><strong class="mono text-bear">-$${dollarRisk.toFixed(2)}</strong></div>
        <div class="summary-row"><span>Net Target Reward (after fees)</span><strong class="mono text-bull">+$${netReward.toFixed(2)} (${netRR.toFixed(2)}R)</strong></div>
        <div class="summary-row"><span>Breakeven Win Rate</span><strong class="mono">${breakevenWR.toFixed(1)}%</strong></div>
      `;
    }
    psInputs.forEach(id => document.getElementById(id).addEventListener('input', updatePS));
    updatePS();

    // Bind Expectancy Matrix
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

    // Monte Carlo Runner
    function runMonteCarlo() {
      const startEq = parseFloat(document.getElementById('ps-equity').value) || 100000;
      const wr = parseFloat(document.getElementById('exp-wr').value) / 100;
      const winR = parseFloat(document.getElementById('exp-winr').value);
      const lossR = parseFloat(document.getElementById('exp-lossr').value);
      const riskPct = (parseFloat(document.getElementById('exp-risk').value) || 1.0) / 100;

      const numPaths = 100;
      const numTrades = 100;
      const paths = [];
      let sumMaxDD = 0;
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
        sumMaxDD += maxDD;
        if (had5Streak) streak5Count += 1;
        if (maxDD >= 30) ruinCount += 1;
      }

      const p10Path = [];
      const medianPath = [];
      const p90Path = [];
      for (let t = 0; t <= numTrades; t++) {
        const col = paths.map(p => p[t]).sort((a, b) => a - b);
        p10Path.push(col[Math.floor(numPaths * 0.10)]);
        medianPath.push(col[Math.floor(numPaths * 0.50)]);
        p90Path.push(col[Math.floor(numPaths * 0.90)]);
      }

      const medEnd = medianPath[numTrades];
      const p90End = p90Path[numTrades];
      const p10End = p10Path[numTrades];

      document.getElementById('mc-stats').innerHTML = `
        <div class="kpi-card"><div class="kpi-label">Median Ending</div><div class="kpi-val text-accent">$${Math.round(medEnd).toLocaleString()}</div></div>
        <div class="kpi-card"><div class="kpi-label">90th Percentile</div><div class="kpi-val text-bull">$${Math.round(p90End).toLocaleString()}</div></div>
        <div class="kpi-card"><div class="kpi-label">10th Percentile</div><div class="kpi-val ${p10End >= startEq ? 'text-bull' : 'text-bear'}">$${Math.round(p10End).toLocaleString()}</div></div>
        <div class="kpi-card"><div class="kpi-label">Avg Max Drawdown</div><div class="kpi-val text-bear">${(sumMaxDD / numPaths).toFixed(1)}%</div></div>
        <div class="kpi-card"><div class="kpi-label">5+ Loss Streak / Ruin(&ge;30%)</div><div class="kpi-val">${streak5Count}% / ${ruinCount}%</div></div>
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
  }

  return { render };
})();
