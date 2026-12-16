window.Meridian = window.Meridian || {};
window.Meridian.Views = window.Meridian.Views || {};

window.Meridian.Views.Journal = (function () {
  let filterSetup = 'ALL';
  let filterSide = 'ALL';
  let filterSource = 'ALL';

  function groupStats(trades, key) {
    const map = {};
    trades.forEach(t => {
      const k = t[key] || 'Unrecorded';
      if (!map[k]) map[k] = { name: k, count: 0, wins: 0, sumR: 0, sumPnl: 0 };
      map[k].count += 1;
      if (t.pnl > 0) map[k].wins += 1;
      map[k].sumR += Number(t.rMultiple) || 0;
      map[k].sumPnl += Number(t.pnl) || 0;
    });
    return Object.values(map).sort((a, b) => b.sumR - a.sumR);
  }

  function render(container) {
    const Store = window.Meridian.Store;
    const state = Store.getState();
    const stats = Store.getStats();
    const coach = Store.getCoachInsights();

    const setups = ['ALL', ...Array.from(new Set(state.trades.map(t => t.setup)))];
    const filtered = state.trades.filter(t => {
      if (filterSetup !== 'ALL' && t.setup !== filterSetup) return false;
      if (filterSide !== 'ALL' && t.side !== filterSide) return false;
      if (filterSource !== 'ALL' && t.source !== filterSource) return false;
      return true;
    });

    const setupBreakdown = groupStats(state.trades, 'setup');
    const emotionBreakdown = groupStats(state.trades, 'preEmotion');

    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1 class="view-title">Trade Journal &amp; Execution Audit</h1>
          <p class="view-subtitle">Process is graded independently of P&amp;L using the 8-factor discipline rubric.</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-sm" id="jrn-export-csv">Export CSV</button>
          <button class="btn btn-primary btn-sm" id="jrn-add-btn">+ Log Trade</button>
        </div>
      </div>

      <section class="card" style="margin-bottom:18px; border-color:rgba(217,160,54,0.3);">
        <div class="card-header" style="margin-bottom:8px;">
          <h3 class="card-title">Behavioral Coach Summary — ${coach.headline}</h3>
          <span class="badge badge-accent mono">Avg Discipline: ${stats.disciplineScore !== null ? stats.disciplineScore.toFixed(0) + '%' : '—'}</span>
        </div>
        <p style="font-size:13.5px; margin-bottom:6px;">${coach.bullets.join(' ')}</p>
        <p class="muted" style="font-size:12.5px;"><strong>${coach.assignment}</strong></p>
      </section>

      <div class="grid-3" style="margin-bottom: 18px;">
        <section class="card">
          <div class="card-header"><h3 class="card-title">Equity Curve</h3></div>
          <div style="height: 175px; position: relative;">
            <canvas id="jrn-equity-canvas"></canvas>
          </div>
        </section>

        <section class="card">
          <div class="card-header"><h3 class="card-title">Performance by Setup</h3></div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${setupBreakdown.map(s => {
              const wr = Math.round((s.wins / s.count) * 100);
              return `
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:12.5px;">
                  <div><strong>${s.name}</strong> <span class="muted">(${s.count})</span></div>
                  <div class="mono">
                    <span class="muted">${wr}% WR · </span>
                    <span class="${s.sumR >= 0 ? 'text-bull' : 'text-bear'}">${s.sumR >= 0 ? '+' : ''}${s.sumR.toFixed(2)}R</span>
                  </div>
                </div>
              `;
            }).join('') || '<p class="muted">No trades logged yet.</p>'}
          </div>
        </section>

        <section class="card">
          <div class="card-header"><h3 class="card-title">Performance by Emotion</h3></div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${emotionBreakdown.map(e => {
              const wr = Math.round((e.wins / e.count) * 100);
              return `
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:12.5px;">
                  <div><strong>${e.name}</strong> <span class="muted">(${e.count})</span></div>
                  <div class="mono">
                    <span class="muted">${wr}% WR · </span>
                    <span class="${e.sumR >= 0 ? 'text-bull' : 'text-bear'}">${e.sumR >= 0 ? '+' : ''}${e.sumR.toFixed(2)}R</span>
                  </div>
                </div>
              `;
            }).join('') || '<p class="muted">No trades logged yet.</p>'}
          </div>
        </section>
      </div>

      <section class="card">
        <div class="card-header" style="flex-wrap:wrap;">
          <h3 class="card-title">Trade Ledger (${filtered.length})</h3>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <select id="jrn-filter-setup" class="select" style="width:auto;">
              ${setups.map(s => `<option value="${s}" ${s === filterSetup ? 'selected' : ''}>Setup: ${s}</option>`).join('')}
            </select>
            <select id="jrn-filter-side" class="select" style="width:auto;">
              <option value="ALL" ${filterSide === 'ALL' ? 'selected' : ''}>Side: All</option>
              <option value="LONG" ${filterSide === 'LONG' ? 'selected' : ''}>LONG</option>
              <option value="SHORT" ${filterSide === 'SHORT' ? 'selected' : ''}>SHORT</option>
            </select>
            <select id="jrn-filter-source" class="select" style="width:auto;">
              <option value="ALL" ${filterSource === 'ALL' ? 'selected' : ''}>Source: All</option>
              <option value="sim" ${filterSource === 'sim' ? 'selected' : ''}>Simulator</option>
              <option value="manual" ${filterSource === 'manual' ? 'selected' : ''}>Manual</option>
            </select>
          </div>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Symbol</th>
                <th>Side</th>
                <th>Setup</th>
                <th>Emotion</th>
                <th>Entry → Exit</th>
                <th>R-Mult</th>
                <th>P&amp;L</th>
                <th>Discipline</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.length ? filtered.map(t => `
                <tr>
                  <td class="mono muted">${t.date}</td>
                  <td><strong>${t.symbol}</strong></td>
                  <td><span class="badge ${t.side === 'LONG' ? 'badge-bull' : 'badge-bear'}">${t.side}</span></td>
                  <td>${t.setup}</td>
                  <td><span class="badge ${['FOMO', 'Revenge', 'Anxious', 'Unrecorded'].includes(t.preEmotion) ? 'badge-bear' : 'badge-neutral'}">${t.preEmotion}</span></td>
                  <td class="mono muted">${t.entry} → ${t.exit}</td>
                  <td class="mono ${t.rMultiple >= 0 ? 'text-bull' : 'text-bear'}">${t.rMultiple >= 0 ? '+' : ''}${Number(t.rMultiple).toFixed(2)}R</td>
                  <td class="mono ${t.pnl >= 0 ? 'text-bull' : 'text-bear'}">${t.pnl >= 0 ? '+' : ''}$${Number(t.pnl).toFixed(2)}</td>
                  <td><span class="badge ${t.disciplineScore >= 85 ? 'badge-bull' : (t.disciplineScore >= 65 ? 'badge-accent' : 'badge-bear')}">${t.grade} (${t.disciplineScore}%)</span></td>
                  <td><button class="btn btn-ghost btn-sm jrn-del-btn" data-id="${t.id}" title="Delete trade">Delete</button></td>
                </tr>
              `).join('') : '<tr><td colspan="10" class="muted">No trades logged yet.</td></tr>'}
            </tbody>
          </table>
        </div>
      </section>
    `;

    document.getElementById('jrn-filter-setup').addEventListener('change', (e) => { filterSetup = e.target.value; render(container); });
    document.getElementById('jrn-filter-side').addEventListener('change', (e) => { filterSide = e.target.value; render(container); });
    document.getElementById('jrn-filter-source').addEventListener('change', (e) => { filterSource = e.target.value; render(container); });

    container.querySelectorAll('.jrn-del-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        Store.deleteTrade(btn.getAttribute('data-id'));
        window.Meridian.App.toast('Trade removed from journal.', 'bull');
        render(container);
      });
    });

    document.getElementById('jrn-add-btn').addEventListener('click', () => openLogModal(container));
    document.getElementById('jrn-export-csv').addEventListener('click', () => exportCSV(filtered));

    requestAnimationFrame(() => {
      const canvas = document.getElementById('jrn-equity-canvas');
      if (canvas) window.Meridian.Charts.drawEquityCurve(canvas, stats.equityCurve);
    });
  }

  function openLogModal(container) {
    const modalRoot = document.getElementById('modal-root');
    modalRoot.classList.remove('hidden');
    modalRoot.innerHTML = `
      <div class="modal-card">
        <div class="card-header">
          <h3 class="card-title">Log Trade to Journal</h3>
          <button class="icon-btn" id="modal-close-btn" aria-label="Close modal">✕</button>
        </div>
        <form id="log-trade-form" style="display:flex; flex-direction:column; gap:12px;">
          <div class="grid-equal-2">
            <div class="field"><label class="field-label">Date</label><input name="date" type="date" class="input mono" value="${new Date().toISOString().slice(0, 10)}" required /></div>
            <div class="field"><label class="field-label">Symbol</label><input name="symbol" type="text" class="input mono" placeholder="XAU/USD" value="XAU/USD" required /></div>
            <div class="field"><label class="field-label">Side</label><select name="side" class="select"><option value="LONG">LONG</option><option value="SHORT">SHORT</option></select></div>
            <div class="field"><label class="field-label">Setup</label><select name="setup" class="select"><option>EMA Pullback</option><option>S/R Flip</option><option>Liquidity Sweep</option><option>Volatility Squeeze</option><option>Breakout</option><option>Mean Reversion</option><option>No Setup / Impulse</option></select></div>
            <div class="field"><label class="field-label">Entry Price</label><input name="entry" type="number" step="any" class="input mono" value="2640.00" required /></div>
            <div class="field"><label class="field-label">Exit Price</label><input name="exit" type="number" step="any" class="input mono" value="2660.00" required /></div>
            <div class="field"><label class="field-label">Risk ($)</label><input name="riskAmount" type="number" step="any" class="input mono" value="1000" required /></div>
            <div class="field"><label class="field-label">Net P&amp;L ($)</label><input name="pnl" type="number" step="any" class="input mono" value="2000" required /></div>
            <div class="field"><label class="field-label">Pre-Trade Emotion</label><select name="preEmotion" class="select"><option>Calm</option><option>Focused</option><option>Anxious</option><option>FOMO</option><option>Revenge</option><option>Unrecorded</option></select></div>
            <div class="field"><label class="field-label">SL Defined Before Entry?</label><select name="slDefined" class="select"><option value="yes">Yes</option><option value="no">No</option></select></div>
          </div>
          <div class="field"><label class="field-label">Trade Thesis</label><input name="notes" class="input" type="text" placeholder="Why did you enter this trade?" /></div>
          <div class="field"><label class="field-label">Post-Trade Review</label><input name="postReviewNote" class="input" type="text" placeholder="Execution lesson..." /></div>
          <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:6px;">
            <button type="button" class="btn btn-ghost" id="modal-cancel-btn">Cancel</button>
            <button type="submit" class="btn btn-primary">Save Trade</button>
          </div>
        </form>
      </div>
    `;

    const closeModal = () => {
      modalRoot.classList.add('hidden');
      modalRoot.innerHTML = '';
    };
    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    document.getElementById('modal-cancel-btn').addEventListener('click', closeModal);

    document.getElementById('log-trade-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const riskAmount = parseFloat(fd.get('riskAmount')) || 1000;
      const pnl = parseFloat(fd.get('pnl')) || 0;
      const saved = window.Meridian.Store.addTrade({
        date: fd.get('date'),
        symbol: fd.get('symbol'),
        side: fd.get('side'),
        setup: fd.get('setup'),
        entry: parseFloat(fd.get('entry')),
        exit: parseFloat(fd.get('exit')),
        riskAmount,
        pnl,
        rMultiple: +(pnl / riskAmount).toFixed(2),
        preEmotion: fd.get('preEmotion'),
        slDefined: fd.get('slDefined') === 'yes',
        notes: fd.get('notes'),
        postReviewNote: fd.get('postReviewNote'),
        followedExitPlan: true,
        source: 'manual'
      });
      closeModal();
      window.Meridian.App.toast(`Trade saved · Discipline Grade ${saved.grade} (${saved.disciplineScore}%)`, 'bull');
      render(container);
    });
  }

  function exportCSV(trades) {
    const headers = ['Date', 'Symbol', 'Side', 'Setup', 'Emotion', 'Entry', 'Exit', 'Risk($)', 'P&L($)', 'R-Multiple', 'Discipline(%)', 'Grade', 'Notes', 'Review'];
    const rows = trades.map(t => [
      t.date, t.symbol, t.side, t.setup, t.preEmotion, t.entry, t.exit, t.riskAmount, t.pnl, t.rMultiple, t.disciplineScore, t.grade,
      '"' + String(t.notes || '').replace(/"/g, '""') + '"',
      '"' + String(t.postReviewNote || '').replace(/"/g, '""') + '"'
    ].join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'meridian-trade-journal.csv';
    a.click();
    URL.revokeObjectURL(url);
    window.Meridian.App.toast('Exported trade journal CSV.', 'bull');
  }

  return { render };
})();
