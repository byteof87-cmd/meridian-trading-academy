window.Meridian = window.Meridian || {};

window.Meridian.App = (function () {
  let currentView = 'dashboard';

  const TAPE_ASSETS = [
    { symbol: 'BTC/USD', price: 92480.0, decimals: 2, chg: 1.84 },
    { symbol: 'NVDA', price: 141.25, decimals: 2, chg: 2.31 },
    { symbol: 'EUR/USD', price: 1.0542, decimals: 4, chg: -0.22 },
    { symbol: 'SPY', price: 604.80, decimals: 2, chg: 0.56 },
    { symbol: 'XAU/USD', price: 2658.40, decimals: 2, chg: 0.74 }
  ];

  function renderTape() {
    const tapeEl = document.getElementById('market-tape');
    if (!tapeEl) return;
    tapeEl.innerHTML = TAPE_ASSETS.map(a => {
      const up = a.chg >= 0;
      return `
        <div class="tape-item">
          <span class="tape-sym">${a.symbol}</span>
          <span class="mono">${a.price.toFixed(a.decimals)}</span>
          <span class="tape-chg mono ${up ? 'text-bull' : 'text-bear'}">${up ? '+' : ''}${a.chg.toFixed(2)}%</span>
        </div>
      `;
    }).join('');
  }

  function startTapeTicks() {
    renderTape();
    setInterval(() => {
      TAPE_ASSETS.forEach(a => {
        const deltaPct = (Math.random() - 0.49) * 0.0018;
        a.price = +(a.price * (1 + deltaPct)).toFixed(a.decimals);
        a.chg = +(a.chg + deltaPct * 100).toFixed(2);
      });
      renderTape();
    }, 2500);
  }

  function updateChromeStats() {
    const stats = window.Meridian.Store.getStats();
    const eqEl = document.getElementById('topbar-equity');
    if (eqEl) eqEl.textContent = '$' + stats.equity.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const rankEl = document.getElementById('topbar-rank');
    if (rankEl) rankEl.textContent = stats.currentRank.name;

    const sideRank = document.getElementById('sidebar-rank-name');
    if (sideRank) sideRank.textContent = `Tier ${stats.currentRank.tier} · ${stats.currentRank.name}`;

    const sideXp = document.getElementById('sidebar-xp-val');
    if (sideXp) sideXp.textContent = `${stats.xp} XP`;

    const sideBar = document.getElementById('sidebar-xp-bar');
    if (sideBar) sideBar.style.width = `${stats.rankProgressPct}%`;

    const sideNext = document.getElementById('sidebar-xp-next');
    if (sideNext) {
      sideNext.textContent = stats.nextRank
        ? `Next: ${stats.nextRank.name} (${stats.nextRank.minXp - stats.xp} XP)`
        : 'Master Operator Unlocked';
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const sun = document.getElementById('icon-sun');
    const moon = document.getElementById('icon-moon');
    if (sun && moon) {
      sun.classList.toggle('hidden', theme !== 'light');
      moon.classList.toggle('hidden', theme === 'light');
    }
  }

  function toast(message, kind) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.textContent = message;
    root.appendChild(el);
    setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3600);
  }

  function closeMobileDrawer() {
    const sb = document.getElementById('app-sidebar');
    const bd = document.getElementById('sidebar-backdrop');
    const btn = document.getElementById('btn-mobile-menu');
    if (sb) sb.classList.remove('open');
    if (bd) bd.classList.remove('open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function navigate(view, params) {
    const Views = window.Meridian.Views;
    const viewMap = {
      dashboard: Views.Dashboard,
      academy: Views.Academy,
      lab: Views.Lab,
      tools: Views.Tools,
      journal: Views.Journal,
      drills: Views.Drills
    };

    if (viewMap[currentView] && viewMap[currentView].cleanup) {
      viewMap[currentView].cleanup();
    }

    currentView = viewMap[view] ? view : 'dashboard';
    document.querySelectorAll('.nav-item').forEach(btn => {
      const isAct = btn.getAttribute('data-view') === currentView;
      btn.classList.toggle('active', isAct);
      if (isAct) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    closeMobileDrawer();
    const main = document.getElementById('app-main');
    if (main) {
      viewMap[currentView].render(main, params);
      window.scrollTo(0, 0);
    }
  }

  function init() {
    const Store = window.Meridian.Store;
    const state = Store.load();
    applyTheme(state.theme);
    Store.subscribe(updateChromeStats);
    updateChromeStats();
    startTapeTicks();

    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        navigate(btn.getAttribute('data-view'));
      });
    });

    document.getElementById('btn-theme-toggle').addEventListener('click', () => {
      const next = Store.getState().theme === 'dark' ? 'light' : 'dark';
      Store.setTheme(next);
      applyTheme(next);
      navigate(currentView);
    });

    document.getElementById('btn-reset-demo').addEventListener('click', () => {
      Store.reset();
      applyTheme(Store.getState().theme);
      toast('Demo account, lessons, and journal reset to defaults.', 'bull');
      navigate(currentView);
    });

    const menuBtn = document.getElementById('btn-mobile-menu');
    const sb = document.getElementById('app-sidebar');
    const bd = document.getElementById('sidebar-backdrop');
    if (menuBtn && sb && bd) {
      menuBtn.addEventListener('click', () => {
        const open = !sb.classList.contains('open');
        sb.classList.toggle('open', open);
        bd.classList.toggle('open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
      });
      bd.addEventListener('click', closeMobileDrawer);
    }

    // Global keyboard shortcuts (ignored inside inputs/selects/textareas)
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement ? document.activeElement.tagName : '';
      const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || (document.activeElement && document.activeElement.isContentEditable);

      if (e.key === 'Escape') {
        const modal = document.getElementById('modal-root');
        if (modal && !modal.classList.contains('hidden')) {
          modal.classList.add('hidden');
          modal.innerHTML = '';
        }
        closeMobileDrawer();
        return;
      }

      if (isInput) return;

      const keyNav = { '1': 'dashboard', '2': 'academy', '3': 'lab', '4': 'tools', '5': 'journal', '6': 'drills' };
      if (keyNav[e.key]) {
        navigate(keyNav[e.key]);
      } else if (e.code === 'Space' && currentView === 'lab') {
        e.preventDefault();
        window.Meridian.Views.Lab.stepBar();
      }
    });

    navigate('dashboard');
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    navigate,
    toast
  };
})();
