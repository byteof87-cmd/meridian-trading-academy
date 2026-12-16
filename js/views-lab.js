window.Meridian = window.Meridian || {};
window.Meridian.Views = window.Meridian.Views || {};

window.Meridian.Views.Lab = (function () {
  let scenarioId = 'btc_breakout';
  let fullBars = [];
  let meta = null;
  let visibleCount = 120;
  let indicators = new Set(['EMA20', 'SR']);
  let chart = null;
  let playTimer = null;
  let playSpeed = 1;

  let orderSide = 'LONG';
  let riskPct = 1.0;
  let openPosition = null;
  let sessionTrades = [];

  function loadScenario(id, customSeed) {
    stopPlayback();
    scenarioId = id || 'btc_breakout';
    const data = window.Meridian.MarketEngine.getScenarioBars(scenarioId, customSeed);
    meta = data.meta;
    fullBars = data.bars;
    visibleCount = meta.initialVisible || 120;
    openPosition = null;
    sessionTrades = [];
  }

  function stopPlayback() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
  }

  function getVisibleBars() {
    return fullBars.slice(0, visibleCount);
  }

  function getCurrentBar() {
    return fullBars[Math.min(visibleCount - 1, fullBars.length - 1)];
  }

  function getCurrentATR() {
    const vis = getVisibleBars();
    const atrArr = window.Meridian.MarketEngine.calcATR(vis, 14);
    const val = atrArr[atrArr.length - 1];
    return val || (getCurrentBar().close * 0.015);
  }

  function render(container, params) {
    stopPlayback();
    if (params && params.preset) {
      indicators = new Set(params.preset.indicators || ['EMA20', 'SR']);
      loadScenario(params.preset.scenarioId || 'btc_breakout');
    } else if (!fullBars.length) {
      loadScenario(scenarioId);
    }

    const ME = window.Meridian.MarketEngine;
    const scenarioOptions = Object.values(ME.SCENARIOS).map(s =>
      `<option value="${s.id}" ${s.id === scenarioId ? 'selected' : ''}>${s.name} (${s.timeframe})</option>`
    ).join('');

    container.innerHTML = `
      <div class="view-header" style="margin-bottom: 14px;">
        <div>
          <h1 class="view-title">Interactive Trading Lab</h1>
          <p class="view-subtitle">Bar-by-bar market replay with dynamic risk sizing, live SL/TP simulation, and automatic journal logging.</p>
        </div>
      </div>

      <div class="lab-toolbar">
        <div class="lab-toolbar-group">
          <select id="lab-scenario" class="select" style="width:auto; min-width:250px;" aria-label="Select market scenario">
            ${scenarioOptions}
          </select>
          <button class="btn btn-sm" id="lab-random-btn" title="Generate a fresh randomized market sequence">Randomize</button>
        </div>

        <div class="lab-toolbar-group" role="group" aria-label="Technical indicators">
          ${['EMA20', 'EMA50', 'EMA200', 'BB', 'SR', 'RSI', 'MACD'].map(ind => `
            <button class="ind-pill ${indicators.has(ind) ? 'active' : ''}" data-ind="${ind}">${ind}</button>
          `).join('')}
        </div>

        <div class="lab-toolbar-group">
          <button class="btn btn-sm btn-ghost" id="lab-zoom-in" title="Zoom In">+</button>
          <button class="btn btn-sm btn-ghost" id="lab-zoom-out" title="Zoom Out">-</button>
          <button class="btn btn-sm btn-ghost" id="lab-zoom-fit" title="Reset View">Fit</button>
        </div>
      </div>

      <div class="lab-grid">
        <div style="display:flex; flex-direction:column; gap:14px; min-width:0;">
          <section class="chart-panel">
            <div class="chart-hud" id="lab-hud"></div>
            <div class="chart-canvas-wrap">
              <canvas id="lab-chart-canvas"></canvas>
            </div>
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; padding-top:8px; border-top:1px solid var(--border-subtle);">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <button class="btn btn-primary btn-sm" id="lab-step-btn">Step +1 Bar [Space]</button>
                <button class="btn btn-sm" id="lab-play-btn">Play</button>
                <button class="btn btn-sm btn-ghost" id="lab-speed-btn">1x</button>
                <button class="btn btn-sm btn-ghost" id="lab-skip-btn">Skip +10</button>
                <button class="btn btn-sm btn-ghost" id="lab-reset-btn">Reset Replay</button>
              </div>
              <div class="mono muted" id="lab-bar-counter" style="font-size:12px;"></div>
            </div>
          </section>

          <section class="card" id="lab-positions-panel"></section>
        </div>

        <aside class="card order-ticket" aria-label="Order execution ticket">
          <div class="card-header" style="margin-bottom:4px;">
            <h3 class="card-title">Order Execution Ticket</h3>
            <span class="badge badge-neutral mono" id="lab-equity-badge"></span>
          </div>

          <div class="side-switch">
            <button type="button" class="side-btn ${orderSide === 'LONG' ? 'active-long' : ''}" id="lab-side-long">LONG (Buy)</button>
            <button type="button" class="side-btn ${orderSide === 'SHORT' ? 'active-short' : ''}" id="lab-side-short">SHORT (Sell)</button>
          </div>

          <div class="field">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <label class="field-label" for="lab-risk-pct">Risk % of Equity</label>
              <div class="chip-row">
                ${[0.5, 1, 1.5, 2, 3].map(r => `
                  <button type="button" class="chip-btn risk-chip ${riskPct === r ? 'active' : ''}" data-risk="${r}">${r}%</button>
                `).join('')}
              </div>
            </div>
            <input id="lab-risk-pct" class="input mono" type="number" step="0.25" min="0.1" max="20" value="${riskPct}" />
          </div>

          <div class="field">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <label class="field-label" for="lab-entry">Entry Price</label>
              <button type="button" class="chip-btn" id="lab-sync-price">Use Market</button>
            </div>
            <input id="lab-entry" class="input mono" type="number" step="any" />
          </div>

          <div class="field">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <label class="field-label" for="lab-sl">Stop-Loss</label>
              <div class="chip-row">
                <button type="button" class="chip-btn sl-atr-btn" data-mult="1.0">1× ATR</button>
                <button type="button" class="chip-btn sl-atr-btn" data-mult="1.5">1.5× ATR</button>
              </div>
            </div>
            <input id="lab-sl" class="input mono" type="number" step="any" />
          </div>

          <div class="field">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <label class="field-label" for="lab-tp">Take-Profit</label>
              <div class="chip-row">
                <button type="button" class="chip-btn tp-rr-btn" data-rr="2">2R</button>
                <button type="button" class="chip-btn tp-rr-btn" data-rr="3">3R</button>
              </div>
            </div>
            <input id="lab-tp" class="input mono" type="number" step="any" />
          </div>

          <div class="field">
            <label class="field-label" for="lab-setup">Playbook Setup Tag</label>
            <select id="lab-setup" class="select">
              <option value="EMA Pullback">EMA Pullback</option>
              <option value="Volatility Squeeze">Volatility Squeeze</option>
              <option value="S/R Flip">S/R Flip</option>
              <option value="Liquidity Sweep">Liquidity Sweep</option>
              <option value="Breakout">Breakout</option>
              <option value="Mean Reversion">Mean Reversion</option>
            </select>
          </div>

          <div class="field">
            <label class="field-label" for="lab-notes">Trade Thesis</label>
            <input id="lab-notes" class="input" type="text" placeholder="e.g. Higher low at EMA 20 + volume..." />
          </div>

          <div id="lab-warning" class="warning-banner hidden"></div>

          <div class="ticket-summary" id="lab-ticket-summary"></div>

          <button type="button" class="btn btn-primary btn-full" id="lab-place-order">
            Place Simulated Trade
          </button>
        </aside>
      </div>
    `;

    const canvas = document.getElementById('lab-chart-canvas');
    chart = new window.Meridian.Charts.CandlestickChart(canvas, {
      onHoverBar: (bar) => updateHUD(bar)
    });

    bindLabEvents(container);
    syncTicketDefaults();
    refreshAll();
  }

  function updateHUD(bar) {
    const hud = document.getElementById('lab-hud');
    if (!hud || !bar) return;
    const fmt = window.Meridian.Charts.formatPrice;
    const d = meta ? meta.decimals : 2;
    const isBull = bar.close >= bar.open;
    const atr = getCurrentATR();
    hud.innerHTML = `
      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
        <strong>${meta.symbol}</strong>
        <span class="badge badge-neutral">${meta.timeframe}</span>
        <span class="mono muted">${bar.time}</span>
      </div>
      <div class="mono" style="display:flex; gap:12px; flex-wrap:wrap;">
        <span>O: <strong>${fmt(bar.open, d)}</strong></span>
        <span>H: <strong>${fmt(bar.high, d)}</strong></span>
        <span>L: <strong>${fmt(bar.low, d)}</strong></span>
        <span>C: <strong class="${isBull ? 'text-bull' : 'text-bear'}">${fmt(bar.close, d)}</strong></span>
        <span class="muted">ATR(14): ${fmt(atr, d)}</span>
      </div>
    `;
  }

  function syncTicketDefaults() {
    const bar = getCurrentBar();
    const atr = getCurrentATR();
    const d = meta ? meta.decimals : 2;
    const entryEl = document.getElementById('lab-entry');
    const slEl = document.getElementById('lab-sl');
    const tpEl = document.getElementById('lab-tp');
    if (!entryEl || !bar) return;

    const entry = bar.close;
    const sl = orderSide === 'LONG' ? entry - atr * 1.5 : entry + atr * 1.5;
    const riskDist = Math.abs(entry - sl);
    const tp = orderSide === 'LONG' ? entry + riskDist * 2 : entry - riskDist * 2;

    entryEl.value = entry.toFixed(d);
    slEl.value = sl.toFixed(d);
    tpEl.value = tp.toFixed(d);
    updateTicketPreview();
  }

  function getTicketValues() {
    const equity = window.Meridian.Store.getState().accountBalance;
    const entry = parseFloat(document.getElementById('lab-entry')?.value) || 0;
    const sl = parseFloat(document.getElementById('lab-sl')?.value) || 0;
    const tp = parseFloat(document.getElementById('lab-tp')?.value) || 0;
    const rPct = parseFloat(document.getElementById('lab-risk-pct')?.value) || 0;
    const riskDollars = equity * (rPct / 100);
    const stopDist = Math.abs(entry - sl);
    const qty = stopDist > 0 ? riskDollars / stopDist : 0;
    const rewardDist = Math.abs(tp - entry);
    const rr = stopDist > 0 ? rewardDist / stopDist : 0;
    const rewardDollars = riskDollars * rr;
    return { equity, entry, sl, tp, rPct, riskDollars, stopDist, qty, rr, rewardDollars };
  }

  function updateTicketPreview() {
    const t = getTicketValues();
    const eqBadge = document.getElementById('lab-equity-badge');
    if (eqBadge) eqBadge.textContent = '$' + t.equity.toLocaleString(undefined, { maximumFractionDigits: 0 });

    const validSL = orderSide === 'LONG' ? t.sl < t.entry : t.sl > t.entry;
    const validTP = orderSide === 'LONG' ? t.tp > t.entry : t.tp < t.entry;

    const warnEl = document.getElementById('lab-warning');
    const warnings = [];
    if (!validSL || t.stopDist <= 0) warnings.push('Stop-Loss must be on the protective side of Entry.');
    if (!validTP) warnings.push('Take-Profit should be on the target side of Entry.');
    if (t.rPct > 2) warnings.push(`Risk ${t.rPct}% exceeds the 2% institutional preservation rule.`);
    if (t.rr > 0 && t.rr < 1.5) warnings.push(`Reward-to-Risk (${t.rr.toFixed(2)}R) is below 1.5R minimum.`);

    if (warnEl) {
      if (warnings.length) {
        warnEl.classList.remove('hidden');
        warnEl.innerHTML = warnings.join('<br>');
      } else {
        warnEl.classList.add('hidden');
      }
    }

    const sumEl = document.getElementById('lab-ticket-summary');
    if (sumEl) {
      sumEl.innerHTML = `
        <div class="summary-row"><span>Position Size</span><strong class="mono">${t.qty.toFixed(meta.decimals === 4 ? 0 : 2)} units</strong></div>
        <div class="summary-row"><span>Notional Value</span><strong class="mono">$${(t.qty * t.entry).toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong></div>
        <div class="summary-row"><span>Risk (-1R)</span><strong class="mono text-bear">-$${t.riskDollars.toFixed(2)}</strong></div>
        <div class="summary-row"><span>Target Reward</span><strong class="mono text-bull">+$${t.rewardDollars.toFixed(2)} (${t.rr.toFixed(2)}R)</strong></div>
      `;
    }

    if (chart) {
      chart.setPosition(openPosition, openPosition ? null : { entry: t.entry, sl: t.sl, tp: t.tp });
    }
  }

  function renderPositionsPanel() {
    const panel = document.getElementById('lab-positions-panel');
    if (!panel) return;
    const bar = getCurrentBar();
    const fmt = window.Meridian.Charts.formatPrice;
    const d = meta ? meta.decimals : 2;

    let openHtml = '<p class="muted" style="font-size:13px;">No open position. Configure your risk ticket and click <strong>Place Simulated Trade</strong>, then step bars forward.</p>';
    if (openPosition && bar) {
      const diff = openPosition.side === 'LONG' ? (bar.close - openPosition.entry) : (openPosition.entry - bar.close);
      const unrealPnl = diff * openPosition.qty;
      const unrealR = openPosition.riskDollars > 0 ? unrealPnl / openPosition.riskDollars : 0;
      openHtml = `
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; padding:12px; background:var(--bg-elevated); border-radius:var(--radius-md); border:1px solid var(--border-subtle);">
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:14px;">
            <span class="badge ${openPosition.side === 'LONG' ? 'badge-bull' : 'badge-bear'}">${openPosition.side}</span>
            <div>
              <div style="font-weight:700;">${openPosition.symbol} · <span class="mono">${openPosition.qty.toFixed(2)} units</span></div>
              <div class="mono muted" style="font-size:11.5px;">Entry ${fmt(openPosition.entry, d)} · SL ${fmt(openPosition.sl, d)} · TP ${fmt(openPosition.tp, d)}</div>
            </div>
          </div>
          <div class="mono" style="text-align:right;">
            <div class="${unrealPnl >= 0 ? 'text-bull' : 'text-bear'}" style="font-size:16px; font-weight:700;">
              ${unrealPnl >= 0 ? '+' : ''}$${unrealPnl.toFixed(2)} (${unrealR >= 0 ? '+' : ''}${unrealR.toFixed(2)}R)
            </div>
            <div class="muted" style="font-size:11px;">Mark: ${fmt(bar.close, d)}</div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button class="btn btn-sm" id="pos-be-btn">Move SL to BE</button>
            <button class="btn btn-sm" id="pos-half-btn">Close 50%</button>
            <button class="btn btn-sm btn-bear" id="pos-close-btn">Close Market</button>
          </div>
        </div>
      `;
    }

    const sessionHtml = sessionTrades.length ? `
      <div class="table-wrap" style="margin-top:12px;">
        <table class="data-table">
          <thead><tr><th>Side</th><th>Entry</th><th>Exit</th><th>R</th><th>P&amp;L</th><th>Reason</th></tr></thead>
          <tbody>
            ${sessionTrades.map(st => `
              <tr>
                <td><span class="badge ${st.side === 'LONG' ? 'badge-bull' : 'badge-bear'}">${st.side}</span></td>
                <td class="mono">${fmt(st.entry, d)}</td>
                <td class="mono">${fmt(st.exit, d)}</td>
                <td class="mono ${st.rMultiple >= 0 ? 'text-bull' : 'text-bear'}">${st.rMultiple >= 0 ? '+' : ''}${st.rMultiple.toFixed(2)}R</td>
                <td class="mono ${st.pnl >= 0 ? 'text-bull' : 'text-bear'}">${st.pnl >= 0 ? '+' : ''}$${st.pnl.toFixed(2)}</td>
                <td class="muted">${st.reason}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    ` : '';

    panel.innerHTML = `
      <div class="card-header" style="margin-bottom:10px;">
        <h3 class="card-title">Active Position &amp; Replay Session Log</h3>
        <span class="mono muted" style="font-size:12px;">Auto-logged to Trade Journal</span>
      </div>
      ${openHtml}
      ${sessionHtml}
    `;

    if (openPosition) {
      document.getElementById('pos-be-btn').addEventListener('click', () => {
        openPosition.sl = openPosition.entry;
        window.Meridian.App.toast('Stop-Loss moved to Breakeven.', 'bull');
        refreshAll();
      });
      document.getElementById('pos-half-btn').addEventListener('click', () => {
        closeOpenPosition(bar.close, 'Partial 50% Close', 0.5);
      });
      document.getElementById('pos-close-btn').addEventListener('click', () => {
        closeOpenPosition(bar.close, 'Manual Market Close', 1.0);
      });
    }
  }

  function closeOpenPosition(exitPrice, reason, fraction) {
    if (!openPosition) return;
    const frac = fraction || 1.0;
    const closeQty = openPosition.qty * frac;
    const diff = openPosition.side === 'LONG' ? (exitPrice - openPosition.entry) : (openPosition.entry - exitPrice);
    const pnl = +(diff * closeQty).toFixed(2);
    const partialRisk = openPosition.riskDollars * frac;
    const rMult = partialRisk > 0 ? +(pnl / partialRisk).toFixed(2) : 0;

    const record = {
      symbol: openPosition.symbol,
      side: openPosition.side,
      entry: openPosition.entry,
      exit: exitPrice,
      sl: openPosition.sl,
      tp: openPosition.tp,
      qty: +closeQty.toFixed(4),
      riskAmount: +partialRisk.toFixed(2),
      pnl,
      rMultiple: rMult,
      setup: openPosition.setup,
      emotion: openPosition.riskPct <= 2 ? 'Disciplined' : 'FOMO',
      grade: openPosition.riskPct <= 2 ? (rMult > 0 ? 'A' : 'B') : 'C',
      notes: openPosition.notes || `Lab Replay (${reason})`,
      source: 'sim',
      disciplined: openPosition.riskPct <= 2
    };

    window.Meridian.Store.addTrade(record);
    sessionTrades.unshift(Object.assign({}, record, { reason }));

    if (frac >= 0.99) {
      openPosition = null;
    } else {
      openPosition.qty -= closeQty;
      openPosition.riskDollars -= partialRisk;
    }

    window.Meridian.App.toast(
      `${reason}: ${pnl >= 0 ? '+' : ''}$${pnl.toFixed(2)} (${rMult >= 0 ? '+' : ''}${rMult.toFixed(2)}R)`,
      pnl >= 0 ? 'bull' : 'bear'
    );
    refreshAll();
  }

  function stepBar() {
    if (visibleCount >= fullBars.length) {
      stopPlayback();
      window.Meridian.App.toast('Reached end of replay scenario.', 'bull');
      return false;
    }
    visibleCount += 1;
    const bar = getCurrentBar();

    // Check intrabar SL/TP hit (conservative: SL checked first)
    if (openPosition && bar) {
      if (openPosition.side === 'LONG') {
        if (bar.low <= openPosition.sl) {
          closeOpenPosition(openPosition.sl, 'Stop-Loss Hit', 1.0);
          return true;
        }
        if (bar.high >= openPosition.tp) {
          closeOpenPosition(openPosition.tp, 'Take-Profit Hit', 1.0);
          return true;
        }
      } else {
        if (bar.high >= openPosition.sl) {
          closeOpenPosition(openPosition.sl, 'Stop-Loss Hit', 1.0);
          return true;
        }
        if (bar.low <= openPosition.tp) {
          closeOpenPosition(openPosition.tp, 'Take-Profit Hit', 1.0);
          return true;
        }
      }
    }

    refreshAll();
    return true;
  }

  function refreshAll() {
    const vis = getVisibleBars();
    const bar = getCurrentBar();
    updateHUD(bar);
    const counter = document.getElementById('lab-bar-counter');
    if (counter) counter.textContent = `Bar ${visibleCount} / ${fullBars.length}`;

    if (chart) {
      chart.setData(vis, {
        decimals: meta.decimals,
        indicators: indicators,
        overlayPosition: openPosition
      });
    }
    updateTicketPreview();
    renderPositionsPanel();
  }

  function bindLabEvents(container) {
    document.getElementById('lab-scenario').addEventListener('change', (e) => {
      loadScenario(e.target.value);
      syncTicketDefaults();
      refreshAll();
    });

    document.getElementById('lab-random-btn').addEventListener('click', () => {
      const seed = Math.floor(Math.random() * 900000) + 10000;
      loadScenario(scenarioId, seed);
      syncTicketDefaults();
      refreshAll();
      window.Meridian.App.toast('Generated fresh randomized market sequence.', 'bull');
    });

    container.querySelectorAll('.ind-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        const ind = btn.getAttribute('data-ind');
        if (indicators.has(ind)) {
          indicators.delete(ind);
          btn.classList.remove('active');
        } else {
          if (ind === 'RSI') indicators.delete('MACD');
          if (ind === 'MACD') indicators.delete('RSI');
          indicators.add(ind);
          container.querySelectorAll('.ind-pill').forEach(b => {
            b.classList.toggle('active', indicators.has(b.getAttribute('data-ind')));
          });
        }
        if (chart) chart.setIndicators(indicators);
      });
    });

    document.getElementById('lab-zoom-in').addEventListener('click', () => chart && chart.zoomIn());
    document.getElementById('lab-zoom-out').addEventListener('click', () => chart && chart.zoomOut());
    document.getElementById('lab-zoom-fit').addEventListener('click', () => chart && chart.resetView());

    document.getElementById('lab-step-btn').addEventListener('click', () => stepBar());
    document.getElementById('lab-skip-btn').addEventListener('click', () => {
      for (let i = 0; i < 10; i++) {
        if (!stepBar()) break;
      }
    });
    document.getElementById('lab-reset-btn').addEventListener('click', () => {
      loadScenario(scenarioId);
      syncTicketDefaults();
      refreshAll();
    });

    const playBtn = document.getElementById('lab-play-btn');
    playBtn.addEventListener('click', () => {
      if (playTimer) {
        stopPlayback();
        playBtn.textContent = 'Play';
      } else {
        playBtn.textContent = 'Pause';
        const ms = playSpeed === 1 ? 650 : (playSpeed === 2 ? 320 : 140);
        playTimer = setInterval(() => {
          if (!stepBar()) {
            playBtn.textContent = 'Play';
          }
        }, ms);
      }
    });

    const speedBtn = document.getElementById('lab-speed-btn');
    speedBtn.addEventListener('click', () => {
      playSpeed = playSpeed === 1 ? 2 : (playSpeed === 2 ? 4 : 1);
      speedBtn.textContent = playSpeed + 'x';
      if (playTimer) {
        stopPlayback();
        playBtn.click();
      }
    });

    // Order ticket events
    document.getElementById('lab-side-long').addEventListener('click', () => {
      orderSide = 'LONG';
      document.getElementById('lab-side-long').className = 'side-btn active-long';
      document.getElementById('lab-side-short').className = 'side-btn';
      syncTicketDefaults();
    });
    document.getElementById('lab-side-short').addEventListener('click', () => {
      orderSide = 'SHORT';
      document.getElementById('lab-side-long').className = 'side-btn';
      document.getElementById('lab-side-short').className = 'side-btn active-short';
      syncTicketDefaults();
    });

    container.querySelectorAll('.risk-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        riskPct = parseFloat(btn.getAttribute('data-risk'));
        document.getElementById('lab-risk-pct').value = riskPct;
        container.querySelectorAll('.risk-chip').forEach(b => b.classList.toggle('active', b === btn));
        updateTicketPreview();
      });
    });

    document.getElementById('lab-sync-price').addEventListener('click', () => syncTicketDefaults());

    container.querySelectorAll('.sl-atr-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const mult = parseFloat(btn.getAttribute('data-mult'));
        const entry = parseFloat(document.getElementById('lab-entry').value) || getCurrentBar().close;
        const atr = getCurrentATR();
        const sl = orderSide === 'LONG' ? entry - atr * mult : entry + atr * mult;
        document.getElementById('lab-sl').value = sl.toFixed(meta.decimals);
        updateTicketPreview();
      });
    });

    container.querySelectorAll('.tp-rr-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const rr = parseFloat(btn.getAttribute('data-rr'));
        const entry = parseFloat(document.getElementById('lab-entry').value) || getCurrentBar().close;
        const sl = parseFloat(document.getElementById('lab-sl').value) || entry;
        const dist = Math.abs(entry - sl);
        const tp = orderSide === 'LONG' ? entry + dist * rr : entry - dist * rr;
        document.getElementById('lab-tp').value = tp.toFixed(meta.decimals);
        updateTicketPreview();
      });
    });

    ['lab-risk-pct', 'lab-entry', 'lab-sl', 'lab-tp'].forEach(id => {
      document.getElementById(id).addEventListener('input', updateTicketPreview);
    });

    document.getElementById('lab-place-order').addEventListener('click', () => {
      if (openPosition) {
        window.Meridian.App.toast('Close your current position before opening another.', 'bear');
        return;
      }
      const t = getTicketValues();
      const validSL = orderSide === 'LONG' ? t.sl < t.entry : t.sl > t.entry;
      if (!validSL || t.qty <= 0) {
        window.Meridian.App.toast('Set a valid Stop-Loss on the protective side of Entry.', 'bear');
        return;
      }
      openPosition = {
        symbol: meta.symbol,
        side: orderSide,
        entry: t.entry,
        sl: t.sl,
        tp: t.tp,
        qty: t.qty,
        riskDollars: t.riskDollars,
        riskPct: t.rPct,
        setup: document.getElementById('lab-setup').value,
        notes: document.getElementById('lab-notes').value
      };
      window.Meridian.App.toast(`Opened ${orderSide} ${meta.symbol} (${t.qty.toFixed(2)} units). Step bars to simulate!`, 'bull');
      refreshAll();
    });
  }

  return {
    render,
    stepBar,
    cleanup: stopPlayback
  };
})();
