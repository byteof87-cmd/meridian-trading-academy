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
    const skills = Store.getSkillScores();
    const coach = Store.getCoachInsights();
    const milestones = Store.getReadinessMilestones();
    const dm = state.dailyMissions;

    const totalLessons = Curriculum.LESSONS.length;
    const completedCount = state.completedLessons.length;
    const pctMastery = Math.round((completedCount / totalLessons) * 100);

    // For Complete Beginner, recommend Level 0 first; otherwise first incomplete lesson
    const nextLesson = Curriculum.LESSONS.find(l => !state.completedLessons.includes(l.id)) || Curriculum.LESSONS[0];
    const recentTrades = state.trades.slice(0, 5);
    const isBeginner = state.profile && state.profile.level === 'beginner';

    const missions = [
      { label: 'Complete 1 Academy lesson (80%+ pass)', cur: Math.min(1, dm.lessons), target: 1, view: 'academy' },
      { label: 'Solve 3 Pattern Drills', cur: Math.min(3, dm.drills), target: 3, view: 'drills' },
      { label: 'Execute 2 disciplined Lab trades', cur: Math.min(2, dm.disciplinedTrades), target: 2, view: 'lab' },
      { label: 'Complete 1 post-trade review', cur: Math.min(1, dm.reviewedTrades), target: 1, view: 'journal' }
    ];

    const primaryAction = missions.find(m => m.cur < m.target) || { view: 'lab' };

    const iconCheck = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="var(--bull)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3.5 8.5 6.5 11.5 12.5 4.5"/></svg>';
    const iconCircle = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="var(--text-muted)" stroke-width="1.5" aria-hidden="true"><circle cx="8" cy="8" r="5"/></svg>';

    const pfText = stats.profitFactor !== null ? stats.profitFactor.toFixed(2) : '—';
    const pfSub = stats.profitFactor !== null ? `Max DD: ${stats.maxDrawdownPct.toFixed(2)}%` : `Need 5+ trades & 1+ loss`;
    const expText = stats.expectancyR !== null ? `${stats.expectancyR >= 0 ? '+' : ''}${stats.expectancyR.toFixed(2)}R` : '—';
    const expSub = stats.expectancyR !== null ? `Avg Win +${stats.avgWinR.toFixed(2)}R` : `Insufficient Data (${stats.totalTrades}/5)`;
    const discText = stats.disciplineScore !== null ? `${stats.disciplineScore.toFixed(0)}%` : '—';

    const kpiHtml = `
      <section class="kpi-strip" aria-label="Account performance KPIs">
        <div class="kpi-card">
          <div class="kpi-label">Virtual Equity</div>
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
          <div class="kpi-val">${stats.totalTrades > 0 ? stats.winRate.toFixed(1) + '%' : '—'}</div>
          <div class="kpi-sub">${stats.wins}W / ${stats.losses}L (${stats.totalTrades})</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Discipline Score</div>
          <div class="kpi-val text-accent">${discText}</div>
          <div class="kpi-sub">8-Factor Process Rubric</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Profit Factor</div>
          <div class="kpi-val">${pfText}</div>
          <div class="kpi-sub">${pfSub}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Expectancy</div>
          <div class="kpi-val ${stats.expectancyR !== null && stats.expectancyR >= 0 ? 'text-bull' : ''}">${expText}</div>
          <div class="kpi-sub">${expSub}</div>
        </div>
      </section>
    `;

    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1 class="view-title">Welcome back, ${state.profile.name}</h1>
          <p class="view-subtitle">Make your mistakes with virtual money. Learn. Practice. Review. Improve.</p>
        </div>
        <div class="hero-actions">
          <button class="btn btn-primary" id="dash-start-training">Start Today's Training →</button>
          <button class="btn" id="dash-go-lab">Open Trading Lab</button>
        </div>
      </div>

      <section class="card hero-card">
        <div class="hero-left">
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <span class="badge badge-accent">Level ${stats.currentRank.tier} · ${stats.currentRank.name}</span>
            <span class="badge badge-bull mono">Streak: ${dm.streakDays}d</span>
            <span class="badge badge-neutral mono">${stats.xp} XP</span>
            <span class="mono muted" style="font-size:12px;">${completedCount}/${totalLessons} Lessons (${pctMastery}%)</span>
          </div>
          <div class="vernier-wrap" aria-label="Curriculum mastery ${pctMastery}%">
            <div class="vernier-scale">
              <div class="vernier-fill" style="width:${pctMastery}%"></div>
              <div class="vernier-needle" style="left:calc(${pctMastery}% - 1px)"></div>
            </div>
            <div class="vernier-ticks">
              <span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span>
            </div>
          </div>
          <p class="muted" style="font-size: 13px;">
            ${stats.nextRank
              ? `Earn ${stats.nextRank.minXp - stats.xp} more XP through lessons (80%+ quiz), drills, and disciplined trades to reach <strong>${stats.nextRank.name}</strong>.`
              : 'Highest tier unlocked. Keep auditing your execution in the Journal.'}
          </p>
        </div>
        <div style="display:flex; flex-direction:column; gap:6px; min-width:270px;">
          <div class="field-label">Today's Training Missions</div>
          ${missions.map(m => `
            <div class="mission-row" data-mview="${m.view}">
              <span style="display:inline-flex; align-items:center; gap:7px;">${m.cur >= m.target ? iconCheck : iconCircle} ${m.label}</span>
              <span class="mono ${m.cur >= m.target ? 'text-bull' : 'muted'}">${m.cur}/${m.target}</span>
            </div>
          `).join('')}
        </div>
      </section>

      ${!isBeginner ? kpiHtml : ''}

      <div class="grid-2">
        <div style="display:flex; flex-direction:column; gap:18px;">
          <section class="card">
            <div class="card-header">
              <h3 class="card-title">Skill Assessment</h3>
              <span class="muted" style="font-size:12px;">Requires 5+ samples per skill</span>
            </div>
            <div style="display:flex; flex-direction:column; gap:11px;">
              ${skills.map(sk => `
                <div class="skill-row" data-sview="${sk.actionView}" style="cursor:pointer;">
                  <div style="display:flex; justify-content:space-between; font-size:12.5px; margin-bottom:4px;">
                    <span><strong>${sk.name}</strong></span>
                    ${sk.score !== null
                      ? `<span class="mono ${sk.score >= 70 ? 'text-bull' : (sk.score >= 40 ? 'text-accent' : 'text-bear')}">${sk.score}%</span>`
                      : `<span class="mono muted" style="font-size:11.5px;">${sk.status}</span>`}
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${sk.score !== null ? sk.score : 0}%"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </section>

          <section class="card">
            <div class="card-header">
              <h3 class="card-title">Educational Readiness Milestones</h3>
              <span class="badge badge-neutral">Practice Tracker</span>
            </div>
            <div style="display:flex; flex-direction:column; gap:10px;">
              ${milestones.map(m => {
                const pct = Math.min(100, Math.round((m.cur / m.target) * 100));
                return `
                  <div>
                    <div style="display:flex; justify-content:space-between; font-size:12.5px; margin-bottom:4px;">
                      <span>${m.label}</span>
                      <span class="mono muted">${m.cur} / ${m.target}</span>
                    </div>
                    <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                  </div>
                `;
              }).join('')}
            </div>
            <p class="muted" style="font-size:11.5px; margin-top:10px;">
              Educational milestones measure study and rule-practice completion; they do not establish future profitability or readiness for live capital.
            </p>
          </section>

          <section class="card">
            <div class="card-header">
              <h3 class="card-title">Equity Curve</h3>
              <span class="badge badge-neutral mono">${stats.totalTrades} Closed Trades</span>
            </div>
            <div style="height: 210px; width: 100%; position: relative;">
              <canvas id="dash-equity-canvas"></canvas>
            </div>
          </section>
        </div>

        <div style="display:flex; flex-direction:column; gap:18px;">
          <section class="card" style="border-color: rgba(217, 160, 54, 0.30);">
            <div class="card-header">
              <h3 class="card-title">Behavioral Trading Coach</h3>
              <span class="badge ${coach.hasEnoughData ? 'badge-accent' : 'badge-neutral'}">${coach.hasEnoughData ? 'Live Audit' : 'Need 5+ Trades'}</span>
            </div>
            <h4 style="font-size:14.5px; margin-bottom:8px;">${coach.headline}</h4>
            <ul class="reader-bullets" style="margin-bottom:12px; font-size:13px;">
              ${coach.bullets.map(b => `<li>${b}</li>`).join('')}
            </ul>
            <div style="padding:9px 11px; background:var(--bg-elevated); border-radius:var(--radius-sm); font-size:12.5px;">
              <strong>Next Assignment:</strong> <span class="muted">${coach.assignment}</span>
            </div>
          </section>

          <section class="card">
            <div class="card-header">
              <h3 class="card-title">Next Recommended Lesson</h3>
              <span class="badge badge-accent">Level ${nextLesson.tier} · ${nextLesson.tierLabel}</span>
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
              <h3 class="card-title">Recent Executions</h3>
              <button class="btn btn-ghost btn-sm" id="dash-view-journal">View All →</button>
            </div>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr><th>Symbol</th><th>Side</th><th>R</th><th>P&amp;L</th><th>Grade</th></tr>
                </thead>
                <tbody>
                  ${recentTrades.length ? recentTrades.map(t => `
                    <tr>
                      <td><strong>${t.symbol}</strong></td>
                      <td><span class="badge ${t.side === 'LONG' ? 'badge-bull' : 'badge-bear'}">${t.side}</span></td>
                      <td class="mono ${t.rMultiple >= 0 ? 'text-bull' : 'text-bear'}">${t.rMultiple >= 0 ? '+' : ''}${Number(t.rMultiple).toFixed(2)}R</td>
                      <td class="mono ${t.pnl >= 0 ? 'text-bull' : 'text-bear'}">${t.pnl >= 0 ? '+' : ''}${fmtCurrency(t.pnl)}</td>
                      <td><span class="badge badge-accent">${t.grade || 'B'}</span></td>
                    </tr>
                  `).join('') : '<tr><td colspan="5" class="muted">Clean slate! Execute your first trade in the Trading Lab.</td></tr>'}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>

      ${isBeginner ? `<div style="margin-top:20px;">${kpiHtml}</div>` : ''}
    `;

    const App = window.Meridian.App;
    document.getElementById('dash-start-training').addEventListener('click', () => App.navigate(primaryAction.view));
    document.getElementById('dash-go-lab').addEventListener('click', () => App.navigate('lab'));
    document.getElementById('dash-view-journal').addEventListener('click', () => App.navigate('journal'));
    document.getElementById('dash-start-next-lesson').addEventListener('click', (e) => {
      App.navigate('academy', { lessonId: e.currentTarget.getAttribute('data-lesson') });
    });

    container.querySelectorAll('.mission-row').forEach(row => {
      row.addEventListener('click', () => App.navigate(row.getAttribute('data-mview')));
    });
    container.querySelectorAll('.skill-row').forEach(row => {
      row.addEventListener('click', () => App.navigate(row.getAttribute('data-sview')));
    });

    requestAnimationFrame(() => {
      const canvas = document.getElementById('dash-equity-canvas');
      if (canvas) window.Meridian.Charts.drawEquityCurve(canvas, stats.equityCurve);
    });
  }

  return { render };
})();
