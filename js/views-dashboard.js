window.Meridian = window.Meridian || {};
window.Meridian.Views = window.Meridian.Views || {};

window.Meridian.Views.Dashboard = (function () {
  function fmtCurrency(n) {
    const sign = n < 0 ? '-' : '';
    return sign + '$' + Math.abs(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function render(container) {
    const Store = window.Meridian.Store;
    const Curriculum = window.Meridian.Curriculum;
    const state = Store.getState();
    const stats = Store.getStats();

    const totalLessons = Curriculum.LESSONS.length;
    const completedCount = state.completedLessons.length;
    const pctMastery = Math.round((completedCount / totalLessons) * 100);

    const nextLesson = Curriculum.LESSONS.find(l => !state.completedLessons.includes(l.id)) || Curriculum.LESSONS[0];
    const recentTrades = state.trades.slice(0, 5);

    const radius = 31;
    const circ = 2 * Math.PI * radius;
    const offset = circ - (pctMastery / 100) * circ;

    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1 class="view-title">Trading Mastery Overview</h1>
          <p class="view-subtitle">Structured curriculum, live paper-trading simulator, and statistical edge auditing.</p>
        </div>
        <div class="hero-actions">
          <button class="btn btn-primary" id="dash-go-lab">Open Trading Lab</button>
          <button class="btn" id="dash-go-academy">Continue Academy</button>
        </div>
      </div>

      <section class="card hero-card">
        <div class="hero-left">
          <div class="hero-ring-wrap" aria-label="Curriculum mastery ${pctMastery}%">
            <svg width="76" height="76" viewBox="0 0 76 76">
              <circle cx="38" cy="38" r="${radius}" fill="none" stroke="var(--border-subtle)" stroke-width="6"/>
              <circle cx="38" cy="38" r="${radius}" fill="none" stroke="var(--accent)" stroke-width="6"
                stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"
                transform="rotate(-90 38 38)"/>
            </svg>
            <div class="hero-ring-label">${pctMastery}%</div>
          </div>
          <div>
            <div class="badge badge-accent">Tier ${stats.currentRank.tier} · ${stats.currentRank.name}</div>
            <h2 style="margin-top: 6px; font-size: 18px;">${completedCount} of ${totalLessons} Lessons Mastered · <span class="mono">${stats.xp} XP</span></h2>
            <p class="muted" style="margin-top: 4px; font-size: 13px;">
              ${stats.nextRank
                ? `Earn ${stats.nextRank.minXp - stats.xp} more XP to unlock <strong>${stats.nextRank.name}</strong>.`
                : 'Maximum Mastery Rank unlocked. Keep refining execution in the Trading Lab.'}
            </p>
          </div>
        </div>
        <div class="hero-actions">
          <button class="btn btn-sm" id="dash-go-drills">Practice Pattern Drills</button>
          <button class="btn btn-sm" id="dash-go-tools">Risk &amp; Edge Tools</button>
        </div>
      </section>

      <section class="kpi-strip" aria-label="Account performance KPIs">
        <div class="kpi-card">
          <div class="kpi-label">Paper Equity</div>
          <div class="kpi-val">${fmtCurrency(stats.equity)}</div>
          <div class="kpi-sub">Start: ${fmtCurrency(stats.startingBalance)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Net P&amp;L</div>
          <div class="kpi-val ${stats.netPnl >= 0 ? 'text-bull' : 'text-bear'}">${stats.netPnl >= 0 ? '+' : ''}${fmtCurrency(stats.netPnl)}</div>
          <div class="kpi-sub mono">${stats.netReturnPct >= 0 ? '+' : ''}${stats.netReturnPct.toFixed(2)}% return</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Win Rate</div>
          <div class="kpi-val">${stats.winRate.toFixed(1)}%</div>
          <div class="kpi-sub">${stats.wins}W / ${stats.losses}L (${stats.totalTrades} trades)</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Profit Factor</div>
          <div class="kpi-val">${stats.profitFactor.toFixed(2)}</div>
          <div class="kpi-sub">Max DD: ${stats.maxDrawdownPct.toFixed(2)}%</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Expectancy</div>
          <div class="kpi-val ${stats.expectancyR >= 0 ? 'text-bull' : 'text-bear'}">${stats.expectancyR >= 0 ? '+' : ''}${stats.expectancyR.toFixed(2)}R</div>
          <div class="kpi-sub">Avg Win +${stats.avgWinR.toFixed(2)}R</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Discipline Score</div>
          <div class="kpi-val text-accent">${stats.disciplineScore.toFixed(0)}%</div>
          <div class="kpi-sub">Risk &le; 2% &amp; SL set</div>
        </div>
      </section>

      <div class="grid-2">
        <div style="display:flex; flex-direction:column; gap:18px;">
          <section class="card">
            <div class="card-header">
              <h3 class="card-title">Equity Curve</h3>
              <span class="badge badge-neutral mono">${stats.totalTrades} Closed Trades</span>
            </div>
            <div style="height: 220px; width: 100%; position: relative;">
              <canvas id="dash-equity-canvas"></canvas>
            </div>
          </section>

          <section class="card">
            <div class="card-header">
              <h3 class="card-title">Recent Executions</h3>
              <button class="btn btn-ghost btn-sm" id="dash-view-journal">View All →</button>
            </div>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Symbol</th>
                    <th>Side</th>
                    <th>Setup</th>
                    <th>R</th>
                    <th>P&amp;L</th>
                  </tr>
                </thead>
                <tbody>
                  ${recentTrades.length ? recentTrades.map(t => `
                    <tr>
                      <td class="mono muted">${t.date}</td>
                      <td><strong>${t.symbol}</strong></td>
                      <td><span class="badge ${t.side === 'LONG' ? 'badge-bull' : 'badge-bear'}">${t.side}</span></td>
                      <td>${t.setup}</td>
                      <td class="mono ${t.rMultiple >= 0 ? 'text-bull' : 'text-bear'}">${t.rMultiple >= 0 ? '+' : ''}${Number(t.rMultiple).toFixed(2)}R</td>
                      <td class="mono ${t.pnl >= 0 ? 'text-bull' : 'text-bear'}">${t.pnl >= 0 ? '+' : ''}${fmtCurrency(t.pnl)}</td>
                    </tr>
                  `).join('') : '<tr><td colspan="6" class="muted">No trades logged yet.</td></tr>'}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div style="display:flex; flex-direction:column; gap:18px;">
          <section class="card">
            <div class="card-header">
              <h3 class="card-title">Next Recommended Lesson</h3>
              <span class="badge badge-accent">Tier ${nextLesson.tier} · ${nextLesson.tierLabel}</span>
            </div>
            <h4 style="font-size: 16px; margin-bottom: 6px;">${nextLesson.title}</h4>
            <p class="muted" style="font-size: 13px; margin-bottom: 14px;">${nextLesson.summary}</p>
            <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
              <span class="mono muted" style="font-size:12px;">Est. ${nextLesson.duration} · +75 XP</span>
              <button class="btn btn-primary btn-sm" id="dash-start-next-lesson" data-lesson="${nextLesson.id}">
                Start Lesson →
              </button>
            </div>
          </section>

          <section class="card">
            <div class="card-header">
              <h3 class="card-title">Curriculum Tier Progress</h3>
              <span class="mono muted" style="font-size:12px;">${completedCount}/${totalLessons}</span>
            </div>
            <div style="display:flex; flex-direction:column; gap:12px;">
              ${Curriculum.TIERS.map(t => {
                const tierLessons = Curriculum.LESSONS.filter(l => l.tier === t.tier);
                const done = tierLessons.filter(l => state.completedLessons.includes(l.id)).length;
                const pct = Math.round((done / tierLessons.length) * 100);
                return `
                  <div>
                    <div style="display:flex; justify-content:space-between; font-size:12.5px; margin-bottom:4px;">
                      <span><strong>${t.tier}. ${t.label}</strong> <span class="muted">· ${t.subtitle}</span></span>
                      <span class="mono muted">${done}/${tierLessons.length}</span>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill" style="width:${pct}%"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        </div>
      </div>
    `;

    // Bind navigation actions
    const App = window.Meridian.App;
    document.getElementById('dash-go-lab').addEventListener('click', () => App.navigate('lab'));
    document.getElementById('dash-go-academy').addEventListener('click', () => App.navigate('academy'));
    document.getElementById('dash-go-drills').addEventListener('click', () => App.navigate('drills'));
    document.getElementById('dash-go-tools').addEventListener('click', () => App.navigate('tools'));
    document.getElementById('dash-view-journal').addEventListener('click', () => App.navigate('journal'));
    document.getElementById('dash-start-next-lesson').addEventListener('click', (e) => {
      const lid = e.currentTarget.getAttribute('data-lesson');
      App.navigate('academy', { lessonId: lid });
    });

    requestAnimationFrame(() => {
      const canvas = document.getElementById('dash-equity-canvas');
      if (canvas) window.Meridian.Charts.drawEquityCurve(canvas, stats.equityCurve);
    });
  }

  return { render };
})();
