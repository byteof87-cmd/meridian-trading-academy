window.Meridian = window.Meridian || {};

window.Meridian.App = (function () {
  let currentView = 'dashboard';

  const TAPE_ASSETS = [
    { symbol: 'XAU/USD', price: 2658.40, decimals: 2, chg: 0.74 },
    { symbol: 'EUR/USD', price: 1.0542, decimals: 4, chg: -0.22 },
    { symbol: 'BTC/USD', price: 92480.0, decimals: 2, chg: 1.84 },
    { symbol: 'NVDA', price: 141.25, decimals: 2, chg: 2.31 },
    { symbol: 'SPY', price: 604.80, decimals: 2, chg: 0.56 }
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
    const state = window.Meridian.Store.getState();
    const stats = window.Meridian.Store.getStats();

    const eqEl = document.getElementById('topbar-equity');
    if (eqEl) eqEl.textContent = '$' + stats.equity.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const rankEl = document.getElementById('topbar-rank');
    if (rankEl) rankEl.textContent = stats.currentRank.name;

    const sideRank = document.getElementById('sidebar-rank-name');
    if (sideRank) sideRank.textContent = `Level ${stats.currentRank.tier} · ${stats.currentRank.name}`;

    const sideXp = document.getElementById('sidebar-xp-val');
    if (sideXp) sideXp.textContent = `${stats.xp} XP`;

    const sideNext = document.getElementById('sidebar-xp-next');
    if (sideNext) {
      sideNext.textContent = stats.nextRank
        ? `Next: ${stats.nextRank.name} (${stats.nextRank.minXp - stats.xp} XP)`
        : 'Highest Rank Unlocked';
    }

    const demoBanner = document.getElementById('demo-banner');
    if (demoBanner) demoBanner.classList.toggle('hidden', state.mode !== 'demo');

    document.querySelectorAll('.js-toggle-demo').forEach(btn => {
      btn.textContent = state.mode === 'demo' ? 'Return to My Account' : 'Explore Demo Account';
    });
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

  function closeAccountPopover() {
    const pop = document.getElementById('account-popover');
    const btn = document.getElementById('btn-account-menu');
    if (pop) pop.classList.add('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function openOnboardingModal() {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    modalRoot.classList.remove('hidden');
    modalRoot.innerHTML = `
      <div class="modal-card" style="max-width:580px;">
        <div style="margin-bottom:14px;">
          <h2 style="font-size:24px;">Make your mistakes with virtual money.</h2>
          <p class="muted" style="margin-top:6px; font-size:13.5px;">
            Learn. Practice. Review. Improve. Every new account starts with <strong>0 XP</strong>, a clean journal, and your chosen virtual capital.
          </p>
        </div>

        <form id="onboarding-form" style="display:flex; flex-direction:column; gap:12px;">
          <div class="grid-equal-2">
            <div class="field">
              <label class="field-label" for="ob-name">Your Name</label>
              <input id="ob-name" name="name" class="input" type="text" value="Trader" required />
            </div>
            <div class="field">
              <label class="field-label" for="ob-level">Experience Level</label>
              <select id="ob-level" name="level" class="select">
                <option value="beginner">Complete Beginner</option>
                <option value="some">Some Trading Experience</option>
                <option value="intermediate">Intermediate Trader</option>
                <option value="advanced">Advanced Trader</option>
              </select>
            </div>
            <div class="field">
              <label class="field-label" for="ob-market">Preferred Market</label>
              <select id="ob-market" name="market" class="select">
                <option value="xau_london">XAU/USD (Gold)</option>
                <option value="eurusd_sweep">EUR/USD (Forex)</option>
                <option value="btc_breakout">BTC/USD (Crypto)</option>
                <option value="nvda_pullback">US Equities (NVDA / SPY)</option>
              </select>
            </div>
            <div class="field">
              <label class="field-label" for="ob-balance">Starting Virtual Balance</label>
              <select id="ob-balance" name="startingBalance" class="select mono">
                <option value="100">$100</option>
                <option value="500">$500</option>
                <option value="1000">$1,000</option>
                <option value="10000" selected>$10,000</option>
                <option value="25000">$25,000</option>
                <option value="50000">$50,000</option>
                <option value="100000">$100,000</option>
              </select>
            </div>
          </div>

          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-top:8px; padding-top:12px; border-top:1px solid var(--border-subtle);">
            <button type="button" class="btn btn-ghost" id="ob-demo-btn">Explore Demo Account</button>
            <button type="submit" class="btn btn-primary">Start My Clean Account →</button>
          </div>
        </form>
      </div>
    `;

    const close = () => {
      modalRoot.classList.add('hidden');
      modalRoot.innerHTML = '';
    };

    document.getElementById('ob-demo-btn').addEventListener('click', () => {
      window.Meridian.Store.enterDemoMode();
      close();
      toast('Loaded Demo Account with sample trades & stats.', 'bull');
      navigate('dashboard');
    });

    document.getElementById('onboarding-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      window.Meridian.Store.completeOnboarding({
        name: fd.get('name'),
        level: fd.get('level'),
        market: fd.get('market'),
        startingBalance: Number(fd.get('startingBalance'))
      });
      close();
      toast('Clean personal account created! Start Today\'s Training.', 'bull');
      navigate('dashboard');
    });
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
    closeAccountPopover();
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

    const homeLink = document.getElementById('brand-home-link');
    if (homeLink) {
      homeLink.addEventListener('click', (e) => {
        e.preventDefault();
        navigate('dashboard');
      });
    }

    document.getElementById('btn-theme-toggle').addEventListener('click', () => {
      const next = Store.getState().theme === 'dark' ? 'light' : 'dark';
      Store.setTheme(next);
      applyTheme(next);
      navigate(currentView);
    });

    const accBtn = document.getElementById('btn-account-menu');
    const accPop = document.getElementById('account-popover');
    if (accBtn && accPop) {
      accBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const opening = accPop.classList.contains('hidden');
        accPop.classList.toggle('hidden', !opening);
        accBtn.setAttribute('aria-expanded', String(opening));
      });
      document.addEventListener('click', (e) => {
        if (!accPop.contains(e.target) && e.target !== accBtn) {
          closeAccountPopover();
        }
      });
    }

    document.querySelectorAll('.js-toggle-demo').forEach(btn => {
      btn.addEventListener('click', () => {
        if (Store.getState().mode === 'demo') {
          Store.exitDemoMode();
          toast('Returned to your personal account.', 'bull');
        } else {
          Store.enterDemoMode();
          toast('Switched to Demo Account.', 'bull');
        }
        navigate(currentView);
      });
    });

    document.getElementById('btn-exit-demo').addEventListener('click', () => {
      Store.exitDemoMode();
      toast('Returned to your personal account.', 'bull');
      navigate(currentView);
    });

    document.querySelectorAll('.js-reset-account').forEach(btn => {
      btn.addEventListener('click', () => {
        Store.resetPersonalData();
        applyTheme(Store.getState().theme);
        toast('Account reset to clean slate.', 'bull');
        navigate('dashboard');
        openOnboardingModal();
      });
    });

    document.querySelectorAll('.js-export-backup').forEach(btn => {
      btn.addEventListener('click', () => {
        const json = Store.exportBackupJSON();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'meridian-backup.json';
        a.click();
        URL.revokeObjectURL(url);
        toast('Exported MERIDIAN JSON backup.', 'bull');
      });
    });

    const importInput = document.getElementById('backup-import-input');
    document.querySelectorAll('.js-import-backup').forEach(btn => {
      btn.addEventListener('click', () => importInput.click());
    });
    importInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          Store.importBackupJSON(reader.result);
          applyTheme(Store.getState().theme);
          toast('Backup restored successfully!', 'bull');
          navigate(currentView);
        } catch (err) {
          toast('Could not restore backup: invalid JSON format.', 'bear');
        }
      };
      reader.readAsText(file);
      importInput.value = '';
    });

    const menuBtn = document.getElementById('btn-mobile-menu');
    const closeBtn = document.getElementById('btn-close-drawer');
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
      if (closeBtn) closeBtn.addEventListener('click', closeMobileDrawer);
    }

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
        closeAccountPopover();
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
    if (!state.onboarded) {
      openOnboardingModal();
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    navigate,
    toast
  };
})();
