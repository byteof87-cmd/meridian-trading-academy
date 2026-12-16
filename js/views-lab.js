window.Meridian = window.Meridian || {};
window.Meridian.Views = window.Meridian.Views || {};

window.Meridian.Views.Lab = (function () {
  let scenarioId = 'xau_london';
  let fullBars = [];
  let meta = null;
  let visibleCount = 120;
  let indicators = new Set(['EMA20', 'SR']);
  let chart = null;
  let playTimer = null;
  let playSpeed = 1;
  let blindMode = true;
  let drawMode = false;
  let isFullscreen = false;

  let orderSide = 'LONG';
  let orderType = 'MARKET';
  let riskPct = 1.0;
  let openPosition = null;
  let pendingOrder = null;
  let sessionTrades = [];

  function loadScenario(id, customSeed) {
    stopPlayback();
    scenarioId = id || 'xau_london';
    const data = window.Meridian.MarketEngine.getScenarioBars(scenarioId, customSeed);
    meta = data.meta;
    fullBars = data.bars;
    visibleCount = meta.initialVisible || 120;
    openPosition = null;
    pendingOrder = null;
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

  function renderPropHUD() {
    const pc = window.Meridian.Store.getState().propChallenge;
    const eq = window.Meridian.Store.getState().accountBalance;
    if (!pc || !pc.active) {
      return `
        <div class="card" style="padding:10px 14px; margin-bottom:14px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
          <div style="font-size:13px;">
            <strong>Prop Firm Challenge Mode:</strong>
            <span class="muted">Test yourself against +8% Profit Target, -5% Daily Loss, and -10% Max Drawdown rules.</span>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${[10000, 25000, 50000, 100000, 200000].map(sz => `
              <button class="btn btn-sm prop-start-btn" data-size="${sz}">$${(sz / 1000)}k</button>
            `).join('')}
          </div>
        </div>
      `;
    }

    const pnl = eq - pc.startEquity;
    const targetAmt = pc.accountSize * (pc.profitTargetPct / 100);
    const maxTotalAmt = pc.accountSize * (pc.maxTotalLossPct / 100);
    const maxDailyAmt = pc.accountSize * (pc.maxDailyLossPct / 100);
    const remTotal = Math.max(0, maxTotalAmt - Math.max(0, pc.startEquity - eq));
    const remDaily = Math.max(0, maxDailyAmt - Math.max(0, pc.dailyStartEquity - eq));
    const statusBadge = pc.status === 'passed' ? 'badge-bull' : (pc.status === 'failed' ? 'badge-bear' : 'badge-accent');

    return `
      <div class="card" style="padding:10px 14px; margin-bottom:14px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <span class="badge ${statusBadge}">PROP CHALLENGE: ${pc.status.toUpperCase()}</span>
          <span class="mono" style="font-size:12.5px;">Size: $${pc.accountSize.toLocaleString()}</span>
          <span class="mono ${pnl >= 0 ? 'text-bull' : 'text-bear'}" style="font-size:12.5px;">Progress: ${pnl >= 0 ? '+' : ''}$${pnl.toFixed(0)} / +$${targetAmt.toFixed(0)}</span>
          <span class="mono muted" style="font-size:12px;">Daily Left: $${remDaily.toFixed(0)}</span>
          <span class="mono muted" style="font-size:12px;">Max DD Left: $${remTotal.toFixed(0)}</span>
          ${pc.failReason ? `<span class="text-bear" style="font-size:12px;">${pc.failReason}</span>` : ''}
        </div>
        <button class="btn btn-sm btn-ghost" id="prop-stop-btn">End Challenge</button>
      </div>
    `;
  }

  function render(container, params) {
    stopPlayback();
    const state = window.Meridian.Store.getState();
    if (params && params.preset) {
      indicators = new Set(params.preset.indicators || ['EMA20', 'SR']);
      loadScenario(params.preset.scenarioId || state.profile.market || 'xau_london');
    } else if (!fullBars.length) {
      loadScenario(state.profile.market || scenarioId);
    }

    const ME = window.Meridian.MarketEngine;
    const scenarioOptions = Object.values(ME.SCENARIOS).map(s =>
      `<option value="${s.id}" ${s.id === scenarioId ? 'selected' : ''}>${blindMode ? s.blindTitle : s.name} (${s.timeframe})</option>`
    ).join('');

    container.innerHTML = `
      <div class="view-header" style="margin-bottom: 12px;">
        <div>
          <h1 class="view-title">Interactive Simulated Market Replay</h1>
          <p class="view-subtitle">Synthetic multi-regime market simulator with fee-inclusive lot sizing, pending orders, and anti-gaming discipline grading.</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <span class="badge badge-neutral" title="All replay price series are deterministic synthetic multi-regime data">${meta.dataType}</span>
          <button class="btn btn-sm ${blindMode ? 'btn-primary' : ''}" id="lab-blind-btn">${blindMode ? 'Blind Mode: ON' : 'Blind Mode: OFF'}</button>
        </div>
      </div>

      <div id="lab-prop-hud">${renderPropHUD()}</div>

      <div class="lab-toolbar">
        <div class="lab-toolbar-group">
          <select id="lab-scenario" class="select" style="width:auto; min-width:230px;" aria-label="Select market scenario">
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
          <button class="ind-pill ${drawMode ? 'active' : ''}" id="lab-draw-btn" title="Click chart to place horizontal S/R line">Draw H-Line</button>
          <button class="btn btn-sm btn-ghost" id="lab-clear-lines" title="Remove drawn lines">Clear</button>
          <button class="btn btn-sm btn-ghost" id="lab-zoom-in" title="Zoom In">+</button>
          <button class="btn btn-sm btn-ghost" id="lab-zoom-out" title="Zoom Out">-</button>
          <button class="btn btn-sm btn-ghost" id="lab-zoom-fit" title="Reset View">Fit</button>
          <button class="btn btn-sm btn-ghost" id="lab-fullscreen-btn" title="Toggle Full-Screen Chart">${isFullscreen ? 'Exit Full' : 'Expand'}</button>
        </div>
      </div>

      <div class="lab-grid ${isFullscreen ? 'lab-fullscreen' : ''}">
        <div style="display:flex; flex-direction:column; gap:14px; min-width:0;">
          <section class="chart-panel">
            <div class="chart-hud" id="lab-hud"></div>
            <div class="chart-canvas-wrap" style="${isFullscreen ? 'height:580px;' : ''}">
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

          <div class="side-switch">
            <button type="button" class="chip-btn ${orderType === 'MARKET' ? 'active' : ''}" id="lab-type-market" style="padding:7px;">Market Order</button>
            <button type="button" class="chip-btn ${orderType === 'LIMIT' ? 'active' : ''}" id="lab-type-limit" style="padding:7px;">Pending Limit</button>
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
              <label class="field-label" for="lab-entry">${orderType === 'LIMIT' ? 'Limit Entry Price' : 'Entry Price'}</label>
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

          <div class="grid-equal-2" style="gap:8px;">
            <div class="field">
              <label class="field-label" for="lab-bias">Market Direction</label>
              <select id="lab-bias" class="select">
                <option value="Unsure / Guessing">Unsure / Guessing</option>
                <option value="Uptrend (HH/HL)" selected>Uptrend (HH/HL)</option>
                <option value="Downtrend (LH/LL)">Downtrend (LH/LL)</option>
                <option value="Range Boundary">Range Boundary</option>
              </select>
            </div>
            <div class="field">
              <label class="field-label" for="lab-trigger">Entry Confirmation</label>
              <select id="lab-trigger" class="select">
                <option value="None / Impulse">None / Impulse</option>
                <option value="S/R or EMA Retest" selected>S/R or EMA Retest</option>
                <option value="Candle Close / Rejection">Candle Close / Rejection</option>
                <option value="Breakout Close">Breakout Close</option>
              </select>
            </div>
          </div>

          <div class="grid-equal-2" style="gap:8px;">
            <div class="field">
              <label class="field-label" for="lab-setup">Playbook Setup</label>
              <select id="lab-setup" class="select">
                <option value="No Setup / Impulse">No Setup / Impulse</option>
                <option value="EMA Pullback" selected>EMA Pullback</option>
                <option value="Volatility Squeeze">Volatility Squeeze</option>
                <option value="S/R Flip">S/R Flip</option>
                <option value="Liquidity Sweep">Liquidity Sweep</option>
                <option value="Breakout">Breakout</option>
                <option value="Mean Reversion">Mean Reversion</option>
              </select>
            </div>
            <div class="field">
              <label class="field-label" for="lab-emotion">Emotional State</label>
              <select id="lab-emotion" class="select">
                <option value="Unrecorded">Select State...</option>
                <option value="Calm">Calm</option>
                <option value="Focused">Focused</option>
                <option value="Anxious">Anxious</option>
                <option value="FOMO">FOMO</option>
                <option value="Revenge">Revenge</option>
              </select>
            </div>
          </div>

          <div class="field">
            <label class="field-label" for="lab-notes">Pre-Trade Thesis (include level/structure &amp; invalidation)</label>
            <input id="lab-notes" class="input" type="text" placeholder="e.g. Higher low holding EMA 20 support, invalidation below swing low..." />
          </div>

          <div id="lab-warning" class="warning-banner hidden"></div>

          <div class="ticket-summary" id="lab-ticket-summary"></div>

          <button type="button" class="btn btn-primary btn-full" id="lab-place-order">
            ${orderType === 'LIMIT' ? 'Place Pending Limit Order' : 'Place Simulated Market Trade'}
          </button>
        </aside>
      </div>
    `;

    const canvas = document.getElementById('lab-chart-canvas');
    chart = new window.Meridian.Charts.CandlestickChart(canvas, {
      onHoverBar: (bar) => updateHUD(bar)
    });
    chart.setDrawMode(drawMode);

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
        <span class="muted">ATR: ${fmt(atr, d)} · Spread: ${meta.spread}</span>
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

    const entry = orderType === 'LIMIT'
      ? (orderSide === 'LONG' ? bar.close - atr * 0.6 : bar.close + atr * 0.6)
      : bar.close;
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
    const maxRiskDollars = equity * (rPct / 100);
    const stopDist = Math.abs(entry - sl);
    const contractSize = (meta && meta.contractSize) || 1;
    const feePerUnit = ((meta && meta.spread) || 0) + (((meta && meta.commissionPerUnit) || 0) * 2);
    const rawQty = stopDist > 0 ? maxRiskDollars / (stopDist + feePerUnit) : 0;
    let qty = rawQty;
    let lots = rawQty;
    if (contractSize > 1) {
      lots = Math.floor((rawQty / contractSize) * 100) / 100;
      qty = lots * contractSize;
    }
    const spreadCost = qty * ((meta && meta.spread) || 0);
    const commCost = qty * ((meta && meta.commissionPerUnit) || 0) * 2;
    const riskDollars = (qty * stopDist) + spreadCost + commCost;
    const rewardDist = Math.abs(tp - entry);
    const netReward = Math.max(0, (qty * rewardDist) - spreadCost - commCost);
    const rr = riskDollars > 0 ? netReward / riskDollars : 0;
    return { equity, entry, sl, tp, rPct, riskDollars, stopDist, qty, lots, contractSize, spreadCost, commCost, rr, rewardDollars: netReward };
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
    if (t.rPct > 2) warnings.push(`Risk ${t.rPct}% exceeds the 2% preservation rule (-20 discipline pts).`);
    if (t.rr > 0 && t.rr < 1.5) warnings.push(`Reward-to-Risk (${t.rr.toFixed(2)}R) is below 1.5R.`);

    if (warnEl) {
      if (warnings.length) {
        warnEl.classList.remove('hidden');
        warnEl.innerHTML = warnings.join('<br>');
      } else {
        warnEl.classList.add('hidden');
      }
    }

    const sizeText = t.contractSize > 1
      ? `${t.lots.toFixed(2)} Lots (${t.qty.toFixed(0)} ${meta.lotUnitLabel})`
      : `${t.qty.toFixed(2)} ${meta.lotUnitLabel}`;

    const sumEl = document.getElementById('lab-ticket-summary');
    if (sumEl) {
      sumEl.innerHTML = `
        <div class="summary-row"><span>Position Size</span><strong class="mono">${sizeText}</strong></div>
        <div class="summary-row"><span>Est. Spread + Comm.</span><strong class="mono muted">-$${(t.spreadCost + t.commCost).toFixed(2)}</strong></div>
        <div class="summary-row"><span>Risk (-1R)</span><strong class="mono text-bear">-$${t.riskDollars.toFixed(2)}</strong></div>
        <div class="summary-row"><span>Net Target Reward</span><strong class="mono text-bull">+$${t.rewardDollars.toFixed(2)} (${t.rr.toFixed(2)}R)</strong></div>
      `;
    }

    if (chart) {
      chart.setPosition(openPosition, (openPosition || pendingOrder) ? null : { entry: t.entry, sl: t.sl, tp: t.tp }, pendingOrder);
    }
  }

  function renderPositionsPanel() {
    const panel = document.getElementById('lab-positions-panel');
    if (!panel) return;
    const bar = getCurrentBar();
    const fmt = window.Meridian.Charts.formatPrice;
    const d = meta ? meta.decimals : 2;

    let statusHtml = '<p class="muted" style="font-size:13px;">No active position or pending order. Configure your risk ticket and place a trade to start.</p>';

    if (pendingOrder) {
      statusHtml = `
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; padding:12px; background:var(--accent-soft); border-radius:var(--radius-md); border:1px solid rgba(217,160,54,0.35);">
          <div>
            <span class="badge badge-accent">PENDING ${pendingOrder.side} LIMIT</span>
            <div class="mono" style="margin-top:4px; font-size:12.5px;">Limit @ ${fmt(pendingOrder.entry, d)} · SL ${fmt(pendingOrder.sl, d)} · TP ${fmt(pendingOrder.tp, d)}</div>
          </div>
          <button class="btn btn-sm btn-ghost" id="pos-cancel-pending">Cancel Order</button>
        </div>
      `;
    } else if (openPosition && bar) {
      const diff = openPosition.side === 'LONG' ? (bar.close - openPosition.entry) : (openPosition.entry - bar.close);
      const unrealPnl = (diff * openPosition.qty) - openPosition.spreadCost - openPosition.commCost;
      const unrealR = openPosition.riskDollars > 0 ? unrealPnl / openPosition.riskDollars : 0;
      statusHtml = `
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; padding:12px; background:var(--bg-elevated); border-radius:var(--radius-md); border:1px solid var(--border-subtle);">
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:12px;">
            <span class="badge ${openPosition.side === 'LONG' ? 'badge-bull' : 'badge-bear'}">${openPosition.side}</span>
            <div>
              <div style="font-weight:700;">${openPosition.symbol} · <span class="mono">${openPosition.contractSize > 1 ? openPosition.lots.toFixed(2) + ' Lots' : openPosition.qty.toFixed(2) + ' units'}</span></div>
              <div class="mono muted" style="font-size:11.5px;">Entry ${fmt(openPosition.entry, d)} · SL ${fmt(openPosition.sl, d)} · TP ${fmt(openPosition.tp, d)}</div>
            </div>
          </div>
          <div class="mono" style="text-align:right;">
            <div class="${unrealPnl >= 0 ? 'text-bull' : 'text-bear'}" style="font-size:16px; font-weight:700;">
              ${unrealPnl >= 0 ? '+' : ''}$${unrealPnl.toFixed(2)} (${unrealR >= 0 ? '+' : ''}${unrealR.toFixed(2)}R)
            </div>
            <div class="muted" style="font-size:11px;">Net of spread &amp; commission</div>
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
          <thead><tr><th>Side</th><th>Entry → Exit</th><th>R</th><th>Net P&amp;L</th><th>Grade</th><th>Reason</th></tr></thead>
          <tbody>
            ${sessionTrades.map(st => `
              <tr>
                <td><span class="badge ${st.side === 'LONG' ? 'badge-bull' : 'badge-bear'}">${st.side}</span></td>
                <td class="mono">${fmt(st.entry, d)} → ${fmt(st.exit, d)}</td>
                <td class="mono ${st.rMultiple >= 0 ? 'text-bull' : 'text-bear'}">${st.rMultiple >= 0 ? '+' : ''}${st.rMultiple.toFixed(2)}R</td>
                <td class="mono ${st.pnl >= 0 ? 'text-bull' : 'text-bear'}">${st.pnl >= 0 ? '+' : ''}$${st.pnl.toFixed(2)}</td>
                <td><span class="badge badge-accent">${st.grade} (${st.disciplineScore}%)</span></td>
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
        <span class="mono muted" style="font-size:12px;">8-Factor Discipline Graded</span>
      </div>
      ${statusHtml}
      ${sessionHtml}
    `;

    if (pendingOrder) {
      document.getElementById('pos-cancel-pending').addEventListener('click', () => {
        pendingOrder = null;
        window.Meridian.App.toast('Pending limit order canceled.', 'bull');
        refreshAll();
      });
    } else if (openPosition) {
      document.getElementById('pos-be-btn').addEventListener('click', () => {
        openPosition.sl = openPosition.entry;
        window.Meridian.App.toast('Stop-Loss moved to Breakeven.', 'bull');
        refreshAll();
      });
      document.getElementById('pos-half-btn').addEventListener('click', () => {
        closeOpenPosition(bar.close, 'Partial 50% Close', 0.5, false);
      });
      document.getElementById('pos-close-btn').addEventListener('click', () => {
        closeOpenPosition(bar.close, 'Manual Market Close', 1.0, true);
      });
    }
  }

  function openPostTradeReviewModal(savedTrade) {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    modalRoot.classList.remove('hidden');

    const iconOk = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="var(--bull)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3.5 8.5 6.5 11.5 12.5 4.5"/></svg>';
    const iconNo = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="var(--bear)" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="4" x2="12" y2="12"/><line x1="12" y1="4" x2="4" y2="12"/></svg>';
    const rows = Object.values(savedTrade.disciplineBreakdown || {}).map(item => `
      <div style="display:flex; justify-content:space-between; font-size:12.5px; padding:5px 0; border-bottom:1px solid var(--border-subtle);">
        <span style="display:inline-flex; align-items:center; gap:7px;">${item.met ? iconOk : iconNo} ${item.label}</span>
        <span class="mono muted">${item.met ? item.weight : 0}/${item.weight}%</span>
      </div>
    `).join('');

    modalRoot.innerHTML = `
      <div class="modal-card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Post-Trade Discipline Review</h3>
            <span class="muted" style="font-size:12px;">Process is graded separately from P&amp;L.</span>
          </div>
          <span class="badge badge-accent mono" style="font-size:14px;">Grade ${savedTrade.grade} (${savedTrade.disciplineScore}%)</span>
        </div>

        <div style="display:flex; justify-content:space-between; padding:10px 12px; background:var(--bg-elevated); border-radius:var(--radius-sm); margin-bottom:12px;" class="mono">
          <span>${savedTrade.symbol} ${savedTrade.side}</span>
          <span class="${savedTrade.pnl >= 0 ? 'text-bull' : 'text-bear'}">${savedTrade.pnl >= 0 ? '+' : ''}$${savedTrade.pnl.toFixed(2)} (${savedTrade.rMultiple >= 0 ? '+' : ''}${savedTrade.rMultiple.toFixed(2)}R)</span>
        </div>

        <div style="margin-bottom:14px;">${rows}</div>

        <form id="post-review-form" style="display:flex; flex-direction:column; gap:10px;">
          <label style="display:flex; align-items:center; gap:8px; font-size:13px; cursor:pointer;">
            <input type="checkbox" name="followedExitPlan" ${savedTrade.followedExitPlan ? 'checked' : ''} />
            <span>I followed my predefined exit plan without panic interference</span>
          </label>
          <div class="field">
            <label class="field-label">Post-Trade Reflection (+5% discipline score)</label>
            <input name="postReviewNote" class="input" type="text" placeholder="What did you execute well or what needs fixing?" />
          </div>
          <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:4px;">
            <button type="button" class="btn btn-ghost" id="review-skip-btn">Skip</button>
            <button type="submit" class="btn btn-primary">Save Reflection</button>
          </div>
        </form>
      </div>
    `;

    const close = () => {
      modalRoot.classList.add('hidden');
      modalRoot.innerHTML = '';
    };

    document.getElementById('review-skip-btn').addEventListener('click', close);
    document.getElementById('post-review-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const updated = window.Meridian.Store.updateTradeReview(
        savedTrade.id,
        fd.get('postReviewNote'),
        fd.get('followedExitPlan') === 'on'
      );
      if (updated) {
        const st = sessionTrades.find(x => x.id === savedTrade.id);
        if (st) {
          st.grade = updated.grade;
          st.disciplineScore = updated.disciplineScore;
        }
        renderPositionsPanel();
        window.Meridian.App.toast(`Review saved! Updated Grade: ${updated.grade} (${updated.disciplineScore}%)`, 'bull');
      }
      close();
    });
  }

  function closeOpenPosition(exitPrice, reason, fraction, askReview) {
    if (!openPosition) return;
    const frac = fraction || 1.0;
    const closeQty = openPosition.qty * frac;
    const diff = openPosition.side === 'LONG' ? (exitPrice - openPosition.entry) : (openPosition.entry - exitPrice);
    const fees = (openPosition.spreadCost + openPosition.commCost) * frac;
    const pnl = +((diff * closeQty) - fees).toFixed(2);
    const partialRisk = openPosition.riskDollars * frac;
    const rMult = partialRisk > 0 ? +(pnl / partialRisk).toFixed(2) : 0;

    const record = window.Meridian.Store.addTrade({
      symbol: openPosition.symbol,
      side: openPosition.side,
      entry: openPosition.entry,
      exit: exitPrice,
      sl: openPosition.sl,
      tp: openPosition.tp,
      qty: +closeQty.toFixed(4),
      lots: +(openPosition.lots * frac).toFixed(2),
      riskPct: openPosition.riskPct,
      riskAmount: +partialRisk.toFixed(2),
      spreadCost: +(openPosition.spreadCost * frac).toFixed(2),
      commission: +(openPosition.commCost * frac).toFixed(2),
      pnl,
      rMultiple: rMult,
      setup: openPosition.setup,
      marketBias: openPosition.marketBias,
      entryTrigger: openPosition.entryTrigger,
      chartAligned: openPosition.chartAligned,
      preEmotion: openPosition.preEmotion,
      notes: openPosition.notes,
      slDefined: true,
      followedExitPlan: reason !== 'Manual Market Close',
      source: 'sim'
    });

    sessionTrades.unshift(Object.assign({}, record, { reason }));

    if (frac >= 0.99) {
      openPosition = null;
    } else {
      openPosition.qty -= closeQty;
      openPosition.lots -= (openPosition.lots * frac);
      openPosition.riskDollars -= partialRisk;
    }

    document.getElementById('lab-prop-hud').innerHTML = renderPropHUD();
    bindPropButtons();

    window.Meridian.App.toast(
      `${reason}: ${pnl >= 0 ? '+' : ''}$${pnl.toFixed(2)} (${rMult >= 0 ? '+' : ''}${rMult.toFixed(2)}R) · Grade ${record.grade}`,
      pnl >= 0 ? 'bull' : 'bear'
    );
    refreshAll();

    if (askReview) {
      stopPlayback();
      const playBtn = document.getElementById('lab-play-btn');
      if (playBtn) playBtn.textContent = 'Play';
      openPostTradeReviewModal(record);
    }
  }

  function stepBar() {
    if (visibleCount >= fullBars.length) {
      stopPlayback();
      window.Meridian.App.toast('Reached end of replay scenario.', 'bull');
      return false;
    }
    visibleCount += 1;
    const bar = getCurrentBar();

    // Trigger pending limit order if touched
    if (!openPosition && pendingOrder && bar) {
      if (bar.low <= pendingOrder.entry && bar.high >= pendingOrder.entry) {
        openPosition = pendingOrder;
        pendingOrder = null;
        window.Meridian.App.toast(`Limit Order Filled: ${openPosition.side} ${openPosition.symbol} @ ${openPosition.entry}`, 'bull');
        refreshAll();
        return true;
      }
    }

    if (openPosition && bar) {
      if (openPosition.side === 'LONG') {
        if (bar.low <= openPosition.sl) {
          closeOpenPosition(openPosition.sl, 'Stop-Loss Hit', 1.0, true);
          return true;
        }
        if (bar.high >= openPosition.tp) {
          closeOpenPosition(openPosition.tp, 'Take-Profit Hit', 1.0, true);
          return true;
        }
      } else {
        if (bar.high >= openPosition.sl) {
          closeOpenPosition(openPosition.sl, 'Stop-Loss Hit', 1.0, true);
          return true;
        }
        if (bar.low <= openPosition.tp) {
          closeOpenPosition(openPosition.tp, 'Take-Profit Hit', 1.0, true);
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
        overlayPosition: openPosition,
        pendingOrder: pendingOrder
      });
    }
    updateTicketPreview();
    renderPositionsPanel();
  }

  function bindPropButtons() {
    document.querySelectorAll('.prop-start-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const sz = Number(btn.getAttribute('data-size'));
        window.Meridian.Store.startPropChallenge(sz);
        document.getElementById('lab-prop-hud').innerHTML = renderPropHUD();
        bindPropButtons();
        window.Meridian.App.toast(`Started $${sz.toLocaleString()} Prop Challenge!`, 'bull');
      });
    });
    const stopBtn = document.getElementById('prop-stop-btn');
    if (stopBtn) {
      stopBtn.addEventListener('click', () => {
        window.Meridian.Store.stopPropChallenge();
        document.getElementById('lab-prop-hud').innerHTML = renderPropHUD();
        bindPropButtons();
      });
    }
  }

  function bindLabEvents(container) {
    bindPropButtons();

    document.getElementById('lab-blind-btn').addEventListener('click', () => {
      blindMode = !blindMode;
      render(container);
    });

    document.getElementById('lab-fullscreen-btn').addEventListener('click', () => {
      isFullscreen = !isFullscreen;
      render(container);
    });

    document.getElementById('lab-draw-btn').addEventListener('click', (e) => {
      drawMode = !drawMode;
      e.currentTarget.classList.toggle('active', drawMode);
      if (chart) chart.setDrawMode(drawMode);
      if (drawMode) window.Meridian.App.toast('Draw H-Line active: click anywhere on chart to mark a level.', 'bull');
    });

    document.getElementById('lab-clear-lines').addEventListener('click', () => {
      if (chart) chart.clearUserLines();
    });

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
      window.Meridian.App.toast('Generated fresh unseen market sequence.', 'bull');
    });

    container.querySelectorAll('.ind-pill[data-ind]').forEach(btn => {
      btn.addEventListener('click', () => {
        const ind = btn.getAttribute('data-ind');
        if (indicators.has(ind)) {
          indicators.delete(ind);
          btn.classList.remove('active');
        } else {
          if (ind === 'RSI') indicators.delete('MACD');
          if (ind === 'MACD') indicators.delete('RSI');
          indicators.add(ind);
          container.querySelectorAll('.ind-pill[data-ind]').forEach(b => {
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
          if (!stepBar()) playBtn.textContent = 'Play';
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

    document.getElementById('lab-type-market').addEventListener('click', () => {
      orderType = 'MARKET';
      document.getElementById('lab-type-market').classList.add('active');
      document.getElementById('lab-type-limit').classList.remove('active');
      document.getElementById('lab-place-order').textContent = 'Place Simulated Market Trade';
      syncTicketDefaults();
    });
    document.getElementById('lab-type-limit').addEventListener('click', () => {
      orderType = 'LIMIT';
      document.getElementById('lab-type-limit').classList.add('active');
      document.getElementById('lab-type-market').classList.remove('active');
      document.getElementById('lab-place-order').textContent = 'Place Pending Limit Order';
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
      if (openPosition || pendingOrder) {
        window.Meridian.App.toast('Close or cancel your current order before placing another.', 'bear');
        return;
      }
      const t = getTicketValues();
      const validSL = orderSide === 'LONG' ? t.sl < t.entry : t.sl > t.entry;
      if (!validSL || t.qty <= 0) {
        window.Meridian.App.toast('Set a valid Stop-Loss on the protective side of Entry.', 'bear');
        return;
      }

      const marketBias = document.getElementById('lab-bias').value;
      const entryTrigger = document.getElementById('lab-trigger').value;
      const vis = getVisibleBars();
      const ema20 = window.Meridian.MarketEngine.calcEMA(vis, 20);
      const ema50 = window.Meridian.MarketEngine.calcEMA(vis, 50);
      const e20 = ema20[ema20.length - 1];
      const e50 = ema50[ema50.length - 1];
      let chartAligned = true;
      if (e20 && e50) {
        if (marketBias === 'Uptrend (HH/HL)' && e20 < e50 * 0.995) chartAligned = false;
        if (marketBias === 'Downtrend (LH/LL)' && e20 > e50 * 1.005) chartAligned = false;
      }

      const payload = {
        symbol: meta.symbol,
        side: orderSide,
        entry: t.entry,
        sl: t.sl,
        tp: t.tp,
        qty: t.qty,
        lots: t.lots,
        contractSize: t.contractSize,
        riskDollars: t.riskDollars,
        riskPct: t.rPct,
        spreadCost: t.spreadCost,
        commCost: t.commCost,
        setup: document.getElementById('lab-setup').value,
        marketBias,
        entryTrigger,
        chartAligned,
        preEmotion: document.getElementById('lab-emotion').value,
        notes: document.getElementById('lab-notes').value
      };

      if (orderType === 'LIMIT') {
        pendingOrder = payload;
        window.Meridian.App.toast(`Pending ${orderSide} Limit set @ ${t.entry}. Step bars to fill!`, 'bull');
      } else {
        openPosition = payload;
        window.Meridian.App.toast(`Opened ${orderSide} ${meta.symbol}. Step bars to simulate!`, 'bull');
      }
      refreshAll();
    });
  }

  return {
    render,
    stepBar,
    cleanup: stopPlayback
  };
})();
