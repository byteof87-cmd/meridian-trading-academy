window.Meridian = window.Meridian || {};
window.Meridian.Views = window.Meridian.Views || {};

window.Meridian.Views.Drills = (function () {
  let currentIdx = 0;
  let customDrill = null;
  let drillChart = null;
  let revealTimer = null;
  let answered = false;
  let showHint = false;

  function stopReveal() {
    if (revealTimer) {
      clearInterval(revealTimer);
      revealTimer = null;
    }
  }

  function render(container) {
    stopReveal();
    answered = false;
    showHint = false;

    const Drills = window.Meridian.Drills;
    const Store = window.Meridian.Store;
    const state = Store.getState();
    const ds = state.drillStats;
    const mode = ds.mode || 'intermediate';
    const drill = customDrill || Drills.DRILL_LIST[currentIdx % Drills.DRILL_LIST.length];
    const firstAcc = ds.firstAttempted > 0 ? Math.round((ds.firstCorrect / ds.firstAttempted) * 100) : 0;
    const alreadySeen = ds.seenIds.includes(drill.id);

    const headerTitle = mode === 'beginner' ? drill.revealedPattern : drill.blindHeader;
    const headerContext = mode === 'beginner' ? `${drill.blindContext} Hint: ${drill.hint}` : drill.blindContext;

    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1 class="view-title">Interactive Pattern Drills</h1>
          <p class="view-subtitle">Blind chart recognition: read structure without spoilers, decide Long, Short, or Wait, then watch price unfold.</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <span class="badge badge-neutral mono">${customDrill ? 'Generated' : `Drill ${(currentIdx % Drills.DRILL_LIST.length) + 1} / ${Drills.DRILL_LIST.length}`}</span>
          <span id="drill-accuracy-badge" class="badge badge-accent mono">1st-Try Acc: ${firstAcc}% (${ds.firstCorrect}/${ds.firstAttempted})</span>
          <span id="drill-revision-badge" class="badge badge-neutral mono">Revisions: ${ds.revisionAttempts}</span>
          <span id="drill-streak-badge" class="badge badge-bull mono">Streak: ${ds.streak} (Best: ${ds.bestStreak})</span>
        </div>
      </div>

      <div class="filter-bar" style="margin-bottom:14px;">
        <div class="tab-pills" role="group" aria-label="Drill difficulty mode">
          <button class="tab-pill ${mode === 'beginner' ? 'active' : ''}" data-dmode="beginner">Beginner (Guided)</button>
          <button class="tab-pill ${mode === 'intermediate' ? 'active' : ''}" data-dmode="intermediate">Intermediate (Blind)</button>
          <button class="tab-pill ${mode === 'advanced' ? 'active' : ''}" data-dmode="advanced">Advanced (Execution Plan)</button>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-sm" id="drill-gen-btn">Generate Fresh Blind Drill</button>
          <button class="btn btn-sm btn-ghost" id="drill-skip-btn">Next Chart →</button>
        </div>
      </div>

      <section class="card" style="max-width: 980px; margin: 0 auto;">
        <div class="card-header" style="flex-wrap:wrap;">
          <div>
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
              <span class="badge badge-accent">${mode === 'beginner' ? drill.tier : 'BLIND MODE'}</span>
              <span class="badge badge-neutral mono">${drill.symbol}</span>
              ${alreadySeen ? '<span class="badge badge-neutral">Revision Mode (1st-try stats locked)</span>' : '<span class="badge badge-bull">Unseen Chart (+30 XP)</span>'}
            </div>
            <h2 id="drill-title-el" style="font-size:18px;">${headerTitle}</h2>
          </div>
          ${mode !== 'beginner' ? `<button class="btn btn-sm btn-ghost" id="drill-hint-btn">Show Hint</button>` : ''}
        </div>

        <p id="drill-context-el" class="muted" style="font-size:13.5px; margin-bottom:12px;">
          ${headerContext}
        </p>

        <div class="drill-canvas-wrap">
          <canvas id="drill-chart-canvas"></canvas>
        </div>

        ${mode === 'advanced' ? `
          <div class="grid-equal-2" style="margin-top:14px; padding:12px; background:var(--bg-elevated); border-radius:var(--radius-md); border:1px solid var(--border-subtle);">
            <div class="field">
              <label class="field-label" for="drill-adv-sl">Stop-Loss Placement Plan</label>
              <select id="drill-adv-sl" class="select">
                <option value="Structural Swing (1.5x ATR)">Structural Swing (1.5x ATR)</option>
                <option value="Tight Aggressive (0.8x ATR)">Tight Aggressive (0.8x ATR)</option>
                <option value="Wide Buffer (2.5x ATR)">Wide Buffer (2.5x ATR)</option>
                <option value="No Trade / Cash">No Trade / Stay in Cash</option>
              </select>
            </div>
            <div class="field">
              <label class="field-label" for="drill-adv-reason">Your Reasoning (required before reveal)</label>
              <input id="drill-adv-reason" class="input" type="text" placeholder="e.g. Higher low holding EMA 20, clean 2R overhead..." />
            </div>
          </div>
        ` : ''}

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
    drillChart.setData(initialBars, { decimals: drill.decimals || 2, indicators: new Set(['EMA20']) });

    container.querySelectorAll('[data-dmode]').forEach(btn => {
      btn.addEventListener('click', () => {
        Store.setDrillMode(btn.getAttribute('data-dmode'));
        render(container);
      });
    });

    const hintBtn = document.getElementById('drill-hint-btn');
    if (hintBtn) {
      hintBtn.addEventListener('click', () => {
        showHint = !showHint;
        document.getElementById('drill-context-el').textContent = showHint
          ? `${drill.blindContext} Hint: ${drill.hint}`
          : drill.blindContext;
        hintBtn.textContent = showHint ? 'Hide Hint' : 'Show Hint';
      });
    }

    document.getElementById('drill-gen-btn').addEventListener('click', () => {
      customDrill = Drills.generateRandomDrill();
      render(container);
    });

    document.getElementById('drill-skip-btn').addEventListener('click', () => {
      customDrill = null;
      currentIdx = (currentIdx + 1) % Drills.DRILL_LIST.length;
      render(container);
    });

    container.querySelectorAll('.drill-choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (answered) return;
        const choice = btn.getAttribute('data-choice');

        if (mode === 'advanced') {
          const reasonEl = document.getElementById('drill-adv-reason');
          if (!reasonEl || reasonEl.value.trim().length < 5) {
            window.Meridian.App.toast('Advanced mode: write a brief reason before submitting.', 'bear');
            return;
          }
        }

        answered = true;
        const isCorrect = choice === drill.answer;
        const res = Store.recordDrill(drill.id, isCorrect);
        const updated = Store.getState().drillStats;
        const newAcc = updated.firstAttempted > 0 ? Math.round((updated.firstCorrect / updated.firstAttempted) * 100) : 0;

        document.getElementById('drill-accuracy-badge').textContent = `1st-Try Acc: ${newAcc}% (${updated.firstCorrect}/${updated.firstAttempted})`;
        document.getElementById('drill-revision-badge').textContent = `Revisions: ${updated.revisionAttempts}`;
        document.getElementById('drill-streak-badge').textContent = `Streak: ${updated.streak} (Best: ${updated.bestStreak})`;
        document.getElementById('drill-title-el').textContent = drill.revealedPattern;

        container.querySelectorAll('.drill-choice-btn').forEach(b => b.disabled = true);
        revealFutureBars(drill, choice, isCorrect, res.isFirstAttempt, container);
      });
    });
  }

  function revealFutureBars(drill, choice, isCorrect, isFirstAttempt, container) {
    let cur = drill.revealStart;
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const showFeedback = () => {
      const fb = document.getElementById('drill-feedback');
      if (!fb) return;
      const xpNote = isCorrect ? (isFirstAttempt ? ' (+30 XP)' : ' (Revision)') : '';
      fb.classList.remove('hidden');
      fb.innerHTML = `
        <div class="card" style="background:${isCorrect ? 'var(--bull-soft)' : 'var(--bear-soft)'}; border-color:${isCorrect ? 'var(--bull)' : 'var(--bear)'};">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:8px;">
            <strong style="font-size:15px; color:${isCorrect ? 'var(--bull)' : 'var(--bear)'};">
              ${isCorrect ? `✓ Correct Read${xpNote}` : `✕ Best Action Was ${drill.answer} (You chose ${choice})`}
            </strong>
            <button class="btn btn-primary btn-sm" id="drill-next-btn">Next Drill →</button>
          </div>
          <p style="margin-bottom:4px;"><strong>Pattern Revealed:</strong> ${drill.revealedPattern}</p>
          <p style="margin-bottom:6px;"><strong>Playbook Plan:</strong> ${drill.entryHint}</p>
          <p class="muted">${drill.explanation}</p>
        </div>
      `;
      document.getElementById('drill-next-btn').addEventListener('click', () => {
        customDrill = null;
        currentIdx = (currentIdx + 1) % window.Meridian.Drills.DRILL_LIST.length;
        render(container);
      });
    };

    if (reducedMotion) {
      drillChart.setData(drill.bars, { decimals: drill.decimals || 2, indicators: new Set(['EMA20']) });
      showFeedback();
      return;
    }

    revealTimer = setInterval(() => {
      cur += 1;
      drillChart.setData(drill.bars.slice(0, cur), { decimals: drill.decimals || 2, indicators: new Set(['EMA20']) });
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
