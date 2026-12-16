window.Meridian = window.Meridian || {};
window.Meridian.Views = window.Meridian.Views || {};

window.Meridian.Views.Academy = (function () {
  let selectedTier = 'all';
  let searchQuery = '';
  let activeLessonId = null;

  function render(container, params) {
    if (params && params.lessonId) {
      activeLessonId = params.lessonId;
    }
    if (activeLessonId) {
      renderLessonReader(container, activeLessonId);
    } else {
      renderCatalog(container);
    }
  }

  function renderCatalog(container) {
    const Curriculum = window.Meridian.Curriculum;
    const state = window.Meridian.Store.getState();
    const total = Curriculum.LESSONS.length;
    const doneCount = state.completedLessons.length;

    const filtered = Curriculum.LESSONS.filter(l => {
      const matchTier = selectedTier === 'all' || String(l.tier) === String(selectedTier);
      const q = searchQuery.trim().toLowerCase();
      const matchSearch = !q || l.title.toLowerCase().includes(q) || l.summary.toLowerCase().includes(q);
      return matchTier && matchSearch;
    });

    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1 class="view-title">Trading Academy</h1>
          <p class="view-subtitle">30 structured lessons from Absolute Foundations (Level 0) to Systems &amp; Execution (Level 5). Pass 80%+ (4/5) on each quiz.</p>
        </div>
        <div class="badge badge-accent mono" style="font-size:12.5px; padding:6px 12px;">
          ${doneCount} / ${total} Completed
        </div>
      </div>

      <div class="filter-bar">
        <div class="tab-pills" role="tablist" aria-label="Filter lessons by tier">
          <button class="tab-pill ${selectedTier === 'all' ? 'active' : ''}" data-tier="all">All (${total})</button>
          ${Curriculum.TIERS.map(t => `
            <button class="tab-pill ${String(selectedTier) === String(t.tier) ? 'active' : ''}" data-tier="${t.tier}">
              ${t.tier}. ${t.label}
            </button>
          `).join('')}
        </div>
        <div style="width: 240px; max-width: 100%;">
          <input id="academy-search" class="input" type="search" placeholder="Search concepts (e.g. pips, FVG, XAU)..." value="${searchQuery.replace(/"/g, '&quot;')}" />
        </div>
      </div>

      <div class="lesson-grid">
        ${filtered.length ? filtered.map(l => {
          const isDone = state.completedLessons.includes(l.id);
          const qScore = state.quizScores[l.id];
          return `
            <article class="card lesson-card ${isDone ? 'completed' : ''}">
              <div>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
                  <span class="badge badge-accent">Level ${l.tier} · ${l.tierLabel}</span>
                  ${isDone
                    ? `<span class="badge badge-bull">✓ Completed${qScore ? ` (${qScore.best}/${qScore.total})` : ''}</span>`
                    : `<span class="mono muted" style="font-size:11.5px;">${l.duration}</span>`}
                </div>
                <h3 style="font-size:16.5px; margin-bottom:7px;">${l.title}</h3>
                <p class="muted" style="font-size:13.5px; line-height:1.55;">${l.summary}</p>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; padding-top:8px; border-top:1px solid var(--border-subtle);">
                <span class="mono muted" style="font-size:11px;">+75 XP · 5-Q Exam (80%)</span>
                <button class="btn btn-sm ${isDone ? '' : 'btn-primary'} open-lesson-btn" data-id="${l.id}">
                  ${isDone ? 'Review Lesson' : 'Start Lesson →'}
                </button>
              </div>
            </article>
          `;
        }).join('') : `
          <div class="card" style="grid-column: 1 / -1; text-align:center; padding:32px;">
            <p class="muted">No lessons match "${searchQuery}". Try clearing the search filter.</p>
          </div>
        `}
      </div>
    `;

    container.querySelectorAll('.tab-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedTier = btn.getAttribute('data-tier');
        renderCatalog(container);
      });
    });

    const searchInput = document.getElementById('academy-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderCatalog(container);
      });
    }

    container.querySelectorAll('.open-lesson-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeLessonId = btn.getAttribute('data-id');
        renderLessonReader(container, activeLessonId);
      });
    });
  }

  function renderLessonReader(container, lessonId) {
    const Curriculum = window.Meridian.Curriculum;
    const Store = window.Meridian.Store;
    const App = window.Meridian.App;

    const idx = Curriculum.LESSONS.findIndex(l => l.id === lessonId);
    const lesson = Curriculum.LESSONS[idx >= 0 ? idx : 0];
    const prevLesson = idx > 0 ? Curriculum.LESSONS[idx - 1] : null;
    const nextLesson = idx < Curriculum.LESSONS.length - 1 ? Curriculum.LESSONS[idx + 1] : null;
    const state = Store.getState();
    const isDone = state.completedLessons.includes(lesson.id);

    container.innerHTML = `
      <div class="lesson-reader">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
          <button class="btn btn-sm" id="btn-back-catalog">← Back to Academy</button>
          <div style="display:flex; gap:8px;">
            ${prevLesson ? `<button class="btn btn-sm btn-ghost" id="btn-prev-lesson">← Prev</button>` : ''}
            ${nextLesson ? `<button class="btn btn-sm btn-ghost" id="btn-next-lesson">Next →</button>` : ''}
          </div>
        </div>

        <article class="card lesson-article" style="display:flex; flex-direction:column; gap:22px;">
          <div>
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:10px;">
              <span class="badge badge-accent">Level ${lesson.tier} · ${lesson.tierLabel}</span>
              <span class="badge badge-neutral mono">${lesson.duration}</span>
              ${isDone ? '<span class="badge badge-bull">✓ Completed</span>' : ''}
            </div>
            <h1 class="view-title" style="font-size:26px;">${lesson.title}</h1>
            <p class="view-subtitle" style="margin-top:8px; font-size:15px;">${lesson.summary}</p>
          </div>

          <div class="diagram-box">
            ${Curriculum.renderConceptDiagram(lesson.diagramType)}
          </div>

          ${lesson.sections.map(s => `
            <section class="reader-section">
              <h3>${s.heading}</h3>
              <p class="reader-prose">${s.body}</p>
              ${s.bullets ? `
                <ul class="reader-bullets reader-prose">
                  ${s.bullets.map(b => `<li>${b}</li>`).join('')}
                </ul>
              ` : ''}
            </section>
          `).join('')}

          <div class="grid-equal-2">
            <div class="card" style="background:var(--info-soft); border-color:rgba(56,189,248,0.30);">
              <h4 style="color:var(--info); margin-bottom:8px;">Worked Trade Example</h4>
              <p class="reader-prose" style="font-size:14px;">${lesson.workedExample}</p>
            </div>
            <div class="card" style="background:var(--accent-soft); border-color:rgba(217,160,54,0.32);">
              <h4 style="color:var(--accent); margin-bottom:8px;">When This Concept Fails</h4>
              <p class="reader-prose" style="font-size:14px;">${lesson.failureCase}</p>
            </div>
          </div>

          <div class="grid-equal-2">
            <div class="card" style="background:var(--bull-soft); border-color:rgba(16,185,129,0.28);">
              <h4 style="color:var(--bull); margin-bottom:8px;">Actionable Rules</h4>
              <ul class="reader-bullets" style="color:var(--text-primary); margin-left:16px;">
                ${lesson.rules.map(r => `<li>${r}</li>`).join('')}
              </ul>
            </div>
            <div class="card" style="background:var(--bear-soft); border-color:rgba(239,68,68,0.28);">
              <h4 style="color:var(--bear); margin-bottom:8px;">Common Traps to Avoid</h4>
              <ul class="reader-bullets" style="color:var(--text-primary); margin-left:16px;">
                ${lesson.pitfalls.map(p => `<li>${p}</li>`).join('')}
              </ul>
            </div>
          </div>

          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; padding-top:14px; border-top:1px solid var(--border-subtle);">
            <div>
              <strong>Practical Assignment:</strong>
              <span class="muted"> Launch the Trading Lab with ${lesson.labPreset.indicators.join(', ')} and practice 1 risk-capped setup.</span>
            </div>
            <button class="btn btn-primary" id="btn-practice-in-lab">
              Practice This Concept in Trading Lab →
            </button>
          </div>
        </article>

        <section class="card" id="lesson-quiz-card">
          <div class="card-header">
            <h3 class="card-title">Scenario &amp; Calculation Mastery Check (${lesson.quiz.length} Questions)</h3>
            <span class="muted" style="font-size:12px;">Minimum 80% (${Math.ceil(lesson.quiz.length * 0.8)}/${lesson.quiz.length}) required to complete lesson (+75 XP)</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:14px;">
            ${lesson.quiz.map((qObj, qi) => `
              <div class="quiz-question" data-q="${qi}">
                <div style="font-weight:600; font-size:14.5px;">${qi + 1}. ${qObj.q}</div>
                <div style="display:flex; flex-direction:column; gap:7px;">
                  ${qObj.options.map((opt, oi) => `
                    <label class="quiz-option">
                      <input type="radio" name="quiz-q-${qi}" value="${oi}" />
                      <span>${opt}</span>
                    </label>
                  `).join('')}
                </div>
                <div class="quiz-feedback hidden muted" style="font-size:13px;"></div>
              </div>
            `).join('')}
          </div>
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; margin-top:16px;">
            <div id="quiz-result-summary" class="mono" style="font-weight:600;"></div>
            <button class="btn btn-primary" id="btn-submit-quiz">Submit Mastery Check</button>
          </div>
        </section>
      </div>
    `;

    document.getElementById('btn-back-catalog').addEventListener('click', () => {
      activeLessonId = null;
      renderCatalog(container);
    });
    if (prevLesson) {
      document.getElementById('btn-prev-lesson').addEventListener('click', () => {
        activeLessonId = prevLesson.id;
        renderLessonReader(container, activeLessonId);
      });
    }
    if (nextLesson) {
      document.getElementById('btn-next-lesson').addEventListener('click', () => {
        activeLessonId = nextLesson.id;
        renderLessonReader(container, activeLessonId);
      });
    }

    document.getElementById('btn-practice-in-lab').addEventListener('click', () => {
      App.navigate('lab', { preset: lesson.labPreset });
    });

    document.getElementById('btn-submit-quiz').addEventListener('click', () => {
      let score = 0;
      let answeredAll = true;
      lesson.quiz.forEach((qObj, qi) => {
        const checked = container.querySelector(`input[name="quiz-q-${qi}"]:checked`);
        if (!checked) answeredAll = false;
      });
      if (!answeredAll) {
        App.toast(`Please answer all ${lesson.quiz.length} questions before submitting.`, 'bear');
        return;
      }

      lesson.quiz.forEach((qObj, qi) => {
        const qBox = container.querySelector(`.quiz-question[data-q="${qi}"]`);
        const checked = qBox.querySelector(`input[name="quiz-q-${qi}"]:checked`);
        const chosen = Number(checked.value);
        const options = qBox.querySelectorAll('.quiz-option');
        options.forEach((optEl, oi) => {
          optEl.classList.remove('correct', 'wrong');
          if (oi === qObj.answerIdx) optEl.classList.add('correct');
          else if (oi === chosen) optEl.classList.add('wrong');
        });
        if (chosen === qObj.answerIdx) score += 1;
        const fb = qBox.querySelector('.quiz-feedback');
        fb.classList.remove('hidden');
        fb.innerHTML = `<strong>${chosen === qObj.answerIdx ? 'Correct:' : 'Review:'}</strong> ${qObj.explanation}`;
      });

      const needed = Math.ceil(lesson.quiz.length * 0.8);
      const summaryEl = document.getElementById('quiz-result-summary');
      if (score >= needed) {
        Store.completeLesson(lesson.id, score, lesson.quiz.length);
        summaryEl.innerHTML = `<span class="text-bull">Passed ${score}/${lesson.quiz.length} (${Math.round((score / lesson.quiz.length) * 100)}%) · Lesson Completed!</span>`;
        App.toast(`Lesson "${lesson.title}" completed! (+75 XP)`, 'bull');
      } else {
        summaryEl.innerHTML = `<span class="text-bear">Scored ${score}/${lesson.quiz.length} (${Math.round((score / lesson.quiz.length) * 100)}%) · ${needed}/${lesson.quiz.length} (80%) required to pass.</span>`;
        App.toast(`Score ${needed}/${lesson.quiz.length} (80%) or higher to complete this lesson.`, 'bear');
      }
    });
  }

  return { render };
})();
