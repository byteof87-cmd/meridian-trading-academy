window.Meridian = window.Meridian || {};
window.Meridian.Views = window.Meridian.Views || {};

window.Meridian.Views.Drills = (function () {
  let currentIdx = 0;
  let drillChart = null;
  let revealTimer = null;
  let answered = false;

  function stopReveal() {
    if (revealTimer) {
      clearInterval(revealTimer);
      revealTimer = null;
    }
  }

  function render(container) {
    stopReveal();
    answered = false;
    const Drills = window.Meridian.Drills.DRILL_LIST;
    const state = window.Meridian.Store.getState();
    const ds = state.drillStats;
    const drill = Drills[currentIdx % Drills.length];
    const acc = ds.attempted > 0 ? Math.round((ds.correct / ds.attempted) * 100) : 0;

    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1 class="view-title">Interactive Pattern Drills</h1>
          <p class="view-subtitle">Train your eye on real price structures: decide Long, Short, or Wait—then watch the market unfold.</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <span class="badge badge-neutral mono">Drill ${currentIdx + 1} / ${Drills.length}</span>
          <span id="drill-accuracy-badge" class="badge badge-accent mono">Accuracy: ${acc}% (${ds.correct}/${ds.attempted})</span>
          <span id="drill-streak-badge" class="badge badge-bull mono">Streak: ${ds.streak} (Best: ${ds.bestStreak})</span>
        </div>
      </div>

      <section class="card" style="max-width: 980px; margin: 0 auto;">
        <div class="card-header" style="flex-wrap:wrap;">
          <div>
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
              <span class="badge badge-accent">${drill.tier}</span>
              <span class="badge badge-neutral mono">${drill.symbol}</span>
            </div>
            <h2 style="font-size:18px;">${drill.title}</h2>
          </div>
          <button class="btn btn-sm btn-ghost" id="drill-skip-btn">Skip Drill →</button>
        </div>

        <p class="muted" style="font-size:13.5px; margin-bottom:12px;">
          <strong>Context:</strong> ${drill.context}
        </p>

        <div class="drill-canvas-wrap">
          <canvas id="drill-chart-canvas"></canvas>
        </div>

        <div class="drill-decisions" id="drill-decisions">
          <button class="btn btn-bull drill-choice-btn" data-choice="LONG">LONG (Buy)</button>
          <button class="btn btn-bear drill-choice-btn" data-choice="SHORT">SHORT (Sell)</button>
          <button class="btn drill-choice-btn" data-choice="WAIT">WAIT (No Trade)</button>
        </div>

        <div id="drill-feedback" class="hidden" style="margin-top:16px; padding-top:16px; border-top:1px solid var(--border-subtle);"></div>
      </section>
    `;

    const canvas = document.getElementById('drill-chart-canvas');
    drillChart = new window.Meridian.Charts.CandlestickChart(canvas);
    const initialBars = drill.bars.slice(0, drill.revealStart);
    drillChart.setData(initialBars, { decimals: 2, indicators: new Set(['EMA20']) });

    document.getElementById('drill-skip-btn').addEventListener('click', () => {
      currentIdx = (currentIdx + 1) % Drills.length;
      render(container);
    });

    container.querySelectorAll('.drill-choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const choice = btn.getAttribute('data-choice');
        const isCorrect = choice === drill.answer;
        window.Meridian.Store.recordDrill(drill.id, isCorrect);
        const updated = window.Meridian.Store.getState().drillStats;
        const newAcc = updated.attempted > 0 ? Math.round((updated.correct / updated.attempted) * 100) : 0;
        const accEl = document.getElementById('drill-accuracy-badge');
        const strEl = document.getElementById('drill-streak-badge');
        if (accEl) accEl.textContent = `Accuracy: ${newAcc}% (${updated.correct}/${updated.attempted})`;
        if (strEl) strEl.textContent = `Streak: ${updated.streak} (Best: ${updated.bestStreak})`;

        container.querySelectorAll('.drill-choice-btn').forEach(b => b.disabled = true);
        revealFutureBars(drill, choice, isCorrect, container);
      });
    });
  }

  function revealFutureBars(drill, choice, isCorrect, container) {
    let cur = drill.revealStart;
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const showFeedback = () => {
      const fb = document.getElementById('drill-feedback');
      if (!fb) return;
      fb.classList.remove('hidden');
      fb.innerHTML = `
        <div class="card" style="background:${isCorrect ? 'var(--bull-soft)' : 'var(--bear-soft)'}; border-color:${isCorrect ? 'var(--bull)' : 'var(--bear)'};">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:8px;">
            <strong style="font-size:15px; color:${isCorrect ? 'var(--bull)' : 'var(--bear)'};">
              ${isCorrect ? '✓ Correct Read (+25 XP)' : `✕ Best Action Was ${drill.answer} (You chose ${choice})`}
            </strong>
            <button class="btn btn-primary btn-sm" id="drill-next-btn">Next Drill →</button>
          </div>
          <p style="margin-bottom:6px;"><strong>Playbook Plan:</strong> ${drill.entryHint}</p>
          <p class="muted">${drill.explanation}</p>
        </div>
      `;
      document.getElementById('drill-next-btn').addEventListener('click', () => {
        currentIdx = (currentIdx + 1) % window.Meridian.Drills.DRILL_LIST.length;
        render(container);
      });
    };

    if (reducedMotion) {
      drillChart.setData(drill.bars, { decimals: 2, indicators: new Set(['EMA20']) });
      showFeedback();
      return;
    }

    revealTimer = setInterval(() => {
      cur += 1;
      drillChart.setData(drill.bars.slice(0, cur), { decimals: 2, indicators: new Set(['EMA20']) });
      if (cur >= drill.bars.length) {
        stopReveal();
        showFeedback();
      }
    }, 90);
  }

  return {
    render,
    cleanup: stopReveal
  };
})();
