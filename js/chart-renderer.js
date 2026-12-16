window.Meridian = window.Meridian || {};

window.Meridian.Charts = (function () {
  function getThemeColors() {
    const cs = getComputedStyle(document.documentElement);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      bg: cs.getPropertyValue('--bg-surface').trim() || '#FCFBF8',
      bgAlt: cs.getPropertyValue('--bg-base').trim() || '#F3EFE6',
      text: cs.getPropertyValue('--text-secondary').trim() || '#495952',
      textStrong: cs.getPropertyValue('--text-primary').trim() || '#121C18',
      tagText: isDark ? '#08120F' : '#FCFBF8',
      grid: cs.getPropertyValue('--border-subtle').trim() || '#DCD4C4',
      accent: cs.getPropertyValue('--accent').trim() || '#8A5D0E',
      bull: cs.getPropertyValue('--bull').trim() || '#0C7A55',
      bear: cs.getPropertyValue('--bear').trim() || '#C43A2B',
      info: cs.getPropertyValue('--info').trim() || '#1D5E8C'
    };
  }

  function formatPrice(val, decimals) {
    if (val === null || val === undefined || isNaN(val)) return '—';
    const d = decimals !== undefined ? decimals : (Math.abs(val) < 10 ? 4 : 2);
    return Number(val).toFixed(d);
  }

  class CandlestickChart {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.opts = opts || {};
      this.bars = [];
      this.decimals = 2;
      this.indicators = new Set();
      this.overlayPosition = null;
      this.pendingOrder = null;
      this.previewOrder = null;
      this.userLines = [];
      this.drawMode = false;
      this._lastScale = null;

      this.viewCount = 72;
      this.viewEnd = 0;
      this.hoverIdx = null;
      this.hoverY = null;
      this.isDragging = false;
      this.dragMoved = false;
      this.dragStartX = 0;
      this.dragStartEnd = 0;

      this._bindEvents();
      this._observeResize();
    }

    _observeResize() {
      if (typeof ResizeObserver !== 'undefined') {
        this._ro = new ResizeObserver(() => this.render());
        if (this.canvas.parentElement) {
          this._ro.observe(this.canvas.parentElement);
        }
      }
    }

    destroy() {
      if (this._ro) this._ro.disconnect();
    }

    setDrawMode(enabled) {
      this.drawMode = Boolean(enabled);
      this.canvas.style.cursor = this.drawMode ? 'cell' : 'crosshair';
    }

    clearUserLines() {
      this.userLines = [];
      this.render();
    }

    _bindEvents() {
      const c = this.canvas;
      c.addEventListener('wheel', (e) => {
        if (!this.bars.length) return;
        e.preventDefault();
        const delta = e.deltaY > 0 ? 6 : -6;
        this.viewCount = Math.max(20, Math.min(160, this.viewCount + delta));
        this._clampView();
        this.render();
      }, { passive: false });

      c.addEventListener('mousedown', (e) => {
        this.isDragging = true;
        this.dragMoved = false;
        this.dragStartX = e.clientX;
        this.dragStartEnd = this.viewEnd;
      });

      window.addEventListener('mousemove', (e) => {
        if (!this.isDragging) return;
        if (Math.abs(e.clientX - this.dragStartX) > 4) this.dragMoved = true;
        if (this.drawMode && !this.dragMoved) return;
        const rect = c.getBoundingClientRect();
        const plotW = Math.max(100, rect.width - 74);
        const pxPerBar = plotW / this.viewCount;
        const barDelta = Math.round((this.dragStartX - e.clientX) / Math.max(2, pxPerBar));
        this.viewEnd = this.dragStartEnd + barDelta;
        this._clampView();
        this.render();
      });

      window.addEventListener('mouseup', (e) => {
        if (this.isDragging && !this.dragMoved && this.drawMode && this._lastScale) {
          const rect = c.getBoundingClientRect();
          const y = e.clientY - rect.top;
          const sc = this._lastScale;
          if (y >= sc.padTop && y <= sc.padTop + sc.mainH) {
            const price = sc.maxP - ((y - sc.padTop) / sc.mainH) * sc.pSpan;
            this.userLines.push(+price.toFixed(this.decimals));
            this.render();
          }
        }
        this.isDragging = false;
      });

      c.addEventListener('dblclick', () => {
        this.resetView();
      });

      c.addEventListener('mousemove', (e) => {
        if (this.isDragging || !this.bars.length) return;
        const rect = c.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const padLeft = 10;
        const padRight = 72;
        const plotW = rect.width - padLeft - padRight;
        if (x < padLeft || x > padLeft + plotW) {
          this.hoverIdx = null;
          this.hoverY = null;
          this.render();
          return;
        }
        const startIdx = Math.max(0, this.viewEnd - this.viewCount + 1);
        const visibleCount = this.viewEnd - startIdx + 1;
        const rel = (x - padLeft) / plotW;
        const idx = Math.min(this.viewEnd, Math.max(startIdx, startIdx + Math.floor(rel * visibleCount)));
        this.hoverIdx = idx;
        this.hoverY = y;
        if (this.opts.onHoverBar) {
          this.opts.onHoverBar(this.bars[idx], idx);
        }
        this.render();
      });

      c.addEventListener('mouseleave', () => {
        this.hoverIdx = null;
        this.hoverY = null;
        if (this.opts.onHoverBar && this.bars.length) {
          this.opts.onHoverBar(this.bars[this.bars.length - 1], this.bars.length - 1);
        }
        this.render();
      });
    }

    _clampView() {
      const maxEnd = Math.max(0, this.bars.length - 1);
      const minEnd = Math.min(maxEnd, Math.min(this.viewCount - 1, maxEnd));
      this.viewEnd = Math.max(minEnd, Math.min(maxEnd, this.viewEnd));
    }

    setData(bars, opts) {
      const prevLen = this.bars.length;
      const wasAtEnd = prevLen === 0 || this.viewEnd >= prevLen - 2;
      this.bars = bars || [];
      if (opts) {
        if (opts.decimals !== undefined) this.decimals = opts.decimals;
        if (opts.indicators) this.indicators = new Set(opts.indicators);
        if (opts.overlayPosition !== undefined) this.overlayPosition = opts.overlayPosition;
        if (opts.pendingOrder !== undefined) this.pendingOrder = opts.pendingOrder;
        if (opts.previewOrder !== undefined) this.previewOrder = opts.previewOrder;
      }
      if (wasAtEnd) {
        this.viewEnd = Math.max(0, this.bars.length - 1);
      }
      this._clampView();
      this.render();
    }

    setIndicators(indSet) {
      this.indicators = new Set(indSet);
      this.render();
    }

    setPosition(pos, preview, pending) {
      this.overlayPosition = pos || null;
      this.previewOrder = preview || null;
      this.pendingOrder = pending || null;
      this.render();
    }

    zoomIn() {
      this.viewCount = Math.max(20, Math.round(this.viewCount * 0.78));
      this._clampView();
      this.render();
    }

    zoomOut() {
      this.viewCount = Math.min(160, Math.round(this.viewCount * 1.25));
      this._clampView();
      this.render();
    }

    resetView() {
      this.viewCount = Math.min(72, Math.max(24, this.bars.length));
      this.viewEnd = Math.max(0, this.bars.length - 1);
      this.render();
    }

    render() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = window.devicePixelRatio || 1;
      const w = Math.floor(rect.width);
      const h = Math.floor(rect.height);
      if (this.canvas.width !== w * dpr || this.canvas.height !== h * dpr) {
        this.canvas.width = w * dpr;
        this.canvas.height = h * dpr;
      }

      const ctx = this.ctx;
      ctx.save();
      ctx.scale(dpr, dpr);

      const C = getThemeColors();
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, w, h);

      if (!this.bars.length) {
        ctx.fillStyle = C.text;
        ctx.font = '13px Plus Jakarta Sans, sans-serif';
        ctx.fillText('No market data loaded', 24, 40);
        ctx.restore();
        return;
      }

      const showRSI = this.indicators.has('RSI');
      const showMACD = this.indicators.has('MACD');
      const hasOsc = showRSI || showMACD;

      const padLeft = 10;
      const padRight = 72;
      const padTop = 14;
      const padBottom = 24;
      const plotW = Math.max(80, w - padLeft - padRight);
      const oscH = hasOsc ? Math.min(115, Math.floor(h * 0.24)) : 0;
      const oscGap = hasOsc ? 14 : 0;
      const mainH = Math.max(120, h - padTop - padBottom - oscH - oscGap);

      const startIdx = Math.max(0, this.viewEnd - this.viewCount + 1);
      const endIdx = Math.min(this.bars.length - 1, this.viewEnd);
      const visible = this.bars.slice(startIdx, endIdx + 1);
      const n = visible.length;
      if (!n) { ctx.restore(); return; }

      const ME = window.Meridian.MarketEngine;
      const ema20 = this.indicators.has('EMA20') ? ME.calcEMA(this.bars, 20) : null;
      const ema50 = this.indicators.has('EMA50') ? ME.calcEMA(this.bars, 50) : null;
      const ema200 = this.indicators.has('EMA200') ? ME.calcEMA(this.bars, 200) : null;
      const bb = this.indicators.has('BB') ? ME.calcBollinger(this.bars, 20, 2) : null;
      const srZones = this.indicators.has('SR') ? ME.detectSRZones(this.bars) : [];

      let minP = Infinity;
      let maxP = -Infinity;
      let maxVol = 1;

      for (let i = startIdx; i <= endIdx; i++) {
        const b = this.bars[i];
        if (b.low < minP) minP = b.low;
        if (b.high > maxP) maxP = b.high;
        if (b.volume > maxVol) maxVol = b.volume;
        if (bb && bb.upper[i] !== null) {
          if (bb.upper[i] > maxP) maxP = bb.upper[i];
          if (bb.lower[i] < minP) minP = bb.lower[i];
        }
      }

      const activeLineRef = this.overlayPosition || this.pendingOrder || this.previewOrder;
      if (activeLineRef) {
        [activeLineRef.entry, activeLineRef.sl, activeLineRef.tp].forEach(p => {
          if (p && !isNaN(p)) {
            if (p > maxP) maxP = p;
            if (p < minP) minP = p;
          }
        });
      }

      const pPad = (maxP - minP) * 0.08 || maxP * 0.01;
      minP -= pPad;
      maxP += pPad;
      const pSpan = maxP - minP || 1;
      this._lastScale = { padTop, mainH, minP, maxP, pSpan };

      const yOfPrice = (p) => padTop + (1 - (p - minP) / pSpan) * mainH;
      const stepX = plotW / n;
      const candleW = Math.max(2, Math.min(14, stepX * 0.66));
      const xOfLocal = (localIdx) => padLeft + (localIdx + 0.5) * stepX;

      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.fillStyle = C.text;
      const gridRows = 5;
      for (let g = 0; g <= gridRows; g++) {
        const y = padTop + (mainH / gridRows) * g;
        const pVal = maxP - (pSpan / gridRows) * g;
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(padLeft + plotW, y);
        ctx.stroke();
        ctx.fillText(formatPrice(pVal, this.decimals), padLeft + plotW + 6, y + 4);
      }

      if (srZones.length) {
        srZones.forEach(z => {
          if (z.price < minP || z.price > maxP) return;
          const zy = yOfPrice(z.price);
          ctx.fillStyle = z.kind === 'resistance' ? 'rgba(239, 68, 68, 0.10)' : 'rgba(16, 185, 129, 0.10)';
          ctx.fillRect(padLeft, zy - 5, plotW, 10);
          ctx.strokeStyle = z.kind === 'resistance' ? 'rgba(239, 68, 68, 0.55)' : 'rgba(16, 185, 129, 0.55)';
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(padLeft, zy);
          ctx.lineTo(padLeft + plotW, zy);
          ctx.stroke();
          ctx.setLineDash([]);
        });
      }

      // User-drawn horizontal S/R lines
      if (this.userLines.length) {
        this.userLines.forEach(price => {
          if (price < minP || price > maxP) return;
          const ly = yOfPrice(price);
          ctx.strokeStyle = C.info;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([7, 3]);
          ctx.beginPath();
          ctx.moveTo(padLeft, ly);
          ctx.lineTo(padLeft + plotW, ly);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = C.info;
          ctx.font = 'bold 10px "IBM Plex Mono", monospace';
          ctx.fillText('LINE ' + formatPrice(price, this.decimals), padLeft + 8, ly - 4);
        });
      }

      const drawOrderOverlay = (ord, mode) => {
        if (!ord || !ord.entry) return;
        const isPreview = mode === 'preview';
        const isPending = mode === 'pending';
        const yEntry = yOfPrice(ord.entry);
        const ySL = ord.sl ? yOfPrice(ord.sl) : null;
        const yTP = ord.tp ? yOfPrice(ord.tp) : null;

        if (ySL !== null) {
          ctx.fillStyle = isPreview ? 'rgba(239, 68, 68, 0.06)' : 'rgba(239, 68, 68, 0.12)';
          ctx.fillRect(padLeft, Math.min(yEntry, ySL), plotW, Math.abs(ySL - yEntry));
        }
        if (yTP !== null) {
          ctx.fillStyle = isPreview ? 'rgba(16, 185, 129, 0.06)' : 'rgba(16, 185, 129, 0.12)';
          ctx.fillRect(padLeft, Math.min(yEntry, yTP), plotW, Math.abs(yTP - yEntry));
        }

        const drawPriceLine = (yVal, price, color, label) => {
          if (yVal === null || yVal < padTop - 4 || yVal > padTop + mainH + 4) return;
          ctx.strokeStyle = color;
          ctx.lineWidth = isPreview ? 1 : 1.5;
          ctx.setLineDash(isPreview ? [3, 4] : [6, 4]);
          ctx.beginPath();
          ctx.moveTo(padLeft, yVal);
          ctx.lineTo(padLeft + plotW, yVal);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = color;
          ctx.font = 'bold 10px "IBM Plex Mono", monospace';
          ctx.fillText(label + ' ' + formatPrice(price, this.decimals), padLeft + 8, yVal - 4);
          ctx.fillRect(padLeft + plotW + 2, yVal - 9, padRight - 4, 18);
          ctx.fillStyle = C.tagText;
          ctx.fillText(formatPrice(price, this.decimals), padLeft + plotW + 6, yVal + 3);
        };

        const entryLbl = isPending ? 'LIMIT ' + ord.side : (isPreview ? 'EST ENTRY' : 'ENTRY');
        drawPriceLine(yEntry, ord.entry, C.accent, entryLbl);
        if (ySL !== null) drawPriceLine(ySL, ord.sl, C.bear, 'SL');
        if (yTP !== null) drawPriceLine(yTP, ord.tp, C.bull, 'TP');
      };

      if (this.overlayPosition) drawOrderOverlay(this.overlayPosition, 'active');
      else if (this.pendingOrder) drawOrderOverlay(this.pendingOrder, 'pending');
      else if (this.previewOrder) drawOrderOverlay(this.previewOrder, 'preview');

      const volMaxH = mainH * 0.18;
      for (let i = 0; i < n; i++) {
        const b = visible[i];
        const x = xOfLocal(i);
        const vh = (b.volume / maxVol) * volMaxH;
        ctx.fillStyle = b.close >= b.open ? 'rgba(16, 185, 129, 0.22)' : 'rgba(239, 68, 68, 0.22)';
        ctx.fillRect(x - candleW / 2, padTop + mainH - vh, candleW, vh);
      }

      if (bb) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.lineWidth = 1.2;
        [bb.upper, bb.lower].forEach(series => {
          ctx.beginPath();
          let started = false;
          for (let i = 0; i < n; i++) {
            const v = series[startIdx + i];
            if (v === null) continue;
            const x = xOfLocal(i);
            const y = yOfPrice(v);
            if (!started) { ctx.moveTo(x, y); started = true; }
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        });
      }

      for (let i = 0; i < n; i++) {
        const b = visible[i];
        const x = xOfLocal(i);
        const isBull = b.close >= b.open;
        const col = isBull ? C.bull : C.bear;
        const yHigh = yOfPrice(b.high);
        const yLow = yOfPrice(b.low);
        const yOpen = yOfPrice(b.open);
        const yClose = yOfPrice(b.close);

        ctx.strokeStyle = col;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, yHigh);
        ctx.lineTo(x, yLow);
        ctx.stroke();

        const top = Math.min(yOpen, yClose);
        const bodyH = Math.max(1.5, Math.abs(yClose - yOpen));
        ctx.fillStyle = col;
        ctx.fillRect(x - candleW / 2, top, candleW, bodyH);
      }

      const drawLineSeries = (series, color) => {
        if (!series) return;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        let started = false;
        for (let i = 0; i < n; i++) {
          const v = series[startIdx + i];
          if (v === null) continue;
          const x = xOfLocal(i);
          const y = yOfPrice(v);
          if (!started) { ctx.moveTo(x, y); started = true; }
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      };

      drawLineSeries(ema20, '#38BDF8');
      drawLineSeries(ema50, '#D9A036');
      drawLineSeries(ema200, '#A855F7');

      const lastBar = visible[n - 1];
      const yLast = yOfPrice(lastBar.close);
      ctx.fillStyle = lastBar.close >= lastBar.open ? C.bull : C.bear;
      ctx.fillRect(padLeft + plotW + 2, yLast - 9, padRight - 4, 18);
      ctx.fillStyle = C.tagText;
      ctx.font = 'bold 10.5px "IBM Plex Mono", monospace';
      ctx.fillText(formatPrice(lastBar.close, this.decimals), padLeft + plotW + 6, yLast + 3.5);

      if (hasOsc) {
        const oscTop = padTop + mainH + oscGap;
        ctx.strokeStyle = C.grid;
        ctx.strokeRect(padLeft, oscTop, plotW, oscH);

        if (showRSI) {
          const rsi = ME.calcRSI(this.bars, 14);
          const y70 = oscTop + (1 - 70 / 100) * oscH;
          const y30 = oscTop + (1 - 30 / 100) * oscH;
          ctx.strokeStyle = 'rgba(156, 163, 175, 0.35)';
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(padLeft, y70); ctx.lineTo(padLeft + plotW, y70);
          ctx.moveTo(padLeft, y30); ctx.lineTo(padLeft + plotW, y30);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.strokeStyle = C.accent;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          let started = false;
          for (let i = 0; i < n; i++) {
            const v = rsi[startIdx + i];
            if (v === null) continue;
            const x = xOfLocal(i);
            const y = oscTop + (1 - v / 100) * oscH;
            if (!started) { ctx.moveTo(x, y); started = true; }
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          ctx.fillStyle = C.text;
          ctx.font = '10px "IBM Plex Mono", monospace';
          ctx.fillText('RSI(14)', padLeft + 6, oscTop + 12);
          ctx.fillText('70', padLeft + plotW + 6, y70 + 3);
          ctx.fillText('30', padLeft + plotW + 6, y30 + 3);
        } else if (showMACD) {
          const macdObj = ME.calcMACD(this.bars);
          let maxAbs = 0.0001;
          for (let i = 0; i < n; i++) {
            const idx = startIdx + i;
            [macdObj.macd[idx], macdObj.signal[idx], macdObj.hist[idx]].forEach(v => {
              if (v !== null && Math.abs(v) > maxAbs) maxAbs = Math.abs(v);
            });
          }
          const yZero = oscTop + oscH / 2;
          ctx.strokeStyle = 'rgba(156, 163, 175, 0.35)';
          ctx.beginPath();
          ctx.moveTo(padLeft, yZero); ctx.lineTo(padLeft + plotW, yZero);
          ctx.stroke();

          for (let i = 0; i < n; i++) {
            const hv = macdObj.hist[startIdx + i];
            if (hv === null) continue;
            const x = xOfLocal(i);
            const barH = (hv / maxAbs) * (oscH * 0.44);
            ctx.fillStyle = hv >= 0 ? 'rgba(16, 185, 129, 0.55)' : 'rgba(239, 68, 68, 0.55)';
            ctx.fillRect(x - candleW / 2, hv >= 0 ? yZero - barH : yZero, candleW, Math.abs(barH));
          }

          [
            { arr: macdObj.macd, col: '#38BDF8' },
            { arr: macdObj.signal, col: '#D9A036' }
          ].forEach(s => {
            ctx.strokeStyle = s.col;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            let started = false;
            for (let i = 0; i < n; i++) {
              const v = s.arr[startIdx + i];
              if (v === null) continue;
              const x = xOfLocal(i);
              const y = yZero - (v / maxAbs) * (oscH * 0.44);
              if (!started) { ctx.moveTo(x, y); started = true; }
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          });

          ctx.fillStyle = C.text;
          ctx.font = '10px "IBM Plex Mono", monospace';
          ctx.fillText('MACD(12,26,9)', padLeft + 6, oscTop + 12);
        }
      }

      ctx.fillStyle = C.text;
      ctx.font = '10px "IBM Plex Mono", monospace';
      const labelStep = Math.max(1, Math.floor(n / 6));
      for (let i = 0; i < n; i += labelStep) {
        const x = xOfLocal(i);
        ctx.fillText(visible[i].time, Math.max(padLeft, x - 26), h - 6);
      }

      if (this.hoverIdx !== null && this.hoverIdx >= startIdx && this.hoverIdx <= endIdx) {
        const localIdx = this.hoverIdx - startIdx;
        const cx = xOfLocal(localIdx);
        ctx.strokeStyle = 'rgba(217, 160, 54, 0.45)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(cx, padTop);
        ctx.lineTo(cx, h - padBottom);
        if (this.hoverY !== null && this.hoverY >= padTop && this.hoverY <= padTop + mainH) {
          ctx.moveTo(padLeft, this.hoverY);
          ctx.lineTo(padLeft + plotW, this.hoverY);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.restore();
    }
  }

  function drawEquityCurve(canvas, points) {
    if (!canvas || !canvas.parentElement) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dpr = window.devicePixelRatio || 1;
    const w = Math.floor(rect.width);
    const h = Math.floor(rect.height);
    canvas.width = w * dpr;
    canvas.height = h * dpr;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);

    const C = getThemeColors();
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, w, h);

    if (!points || points.length < 2) {
      ctx.fillStyle = C.text;
      ctx.font = '12.5px Plus Jakarta Sans, sans-serif';
      ctx.fillText('Place simulated trades or log executions to plot your equity curve.', 18, h / 2);
      ctx.restore();
      return;
    }

    const padL = 62;
    const padR = 16;
    const padT = 18;
    const padB = 26;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const vals = points.map(p => p.equity);
    let minV = Math.min(...vals);
    let maxV = Math.max(...vals);
    const span = maxV - minV || maxV * 0.02 || 1000;
    minV -= span * 0.12;
    maxV += span * 0.12;

    const xOf = (i) => padL + (i / (points.length - 1)) * plotW;
    const yOf = (v) => padT + (1 - (v - minV) / (maxV - minV)) * plotH;

    ctx.strokeStyle = C.grid;
    ctx.fillStyle = C.text;
    ctx.font = '10.5px "IBM Plex Mono", monospace';
    for (let g = 0; g <= 4; g++) {
      const y = padT + (plotH / 4) * g;
      const val = maxV - ((maxV - minV) / 4) * g;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillText('$' + Math.round(val).toLocaleString(), 6, y + 3.5);
    }

    const startY = yOf(points[0].equity);
    ctx.strokeStyle = 'rgba(156, 163, 175, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(padL, startY);
    ctx.lineTo(padL + plotW, startY);
    ctx.stroke();
    ctx.setLineDash([]);

    const lastEq = points[points.length - 1].equity;
    const lineCol = lastEq >= points[0].equity ? C.bull : C.bear;

    ctx.beginPath();
    ctx.moveTo(xOf(0), padT + plotH);
    points.forEach((p, i) => ctx.lineTo(xOf(i), yOf(p.equity)));
    ctx.lineTo(xOf(points.length - 1), padT + plotH);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    grad.addColorStop(0, lastEq >= points[0].equity ? 'rgba(16,185,129,0.28)' : 'rgba(239,68,68,0.28)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    points.forEach((p, i) => {
      const x = xOf(i);
      const y = yOf(p.equity);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    points.forEach((p, i) => {
      ctx.fillStyle = lineCol;
      ctx.beginPath();
      ctx.arc(xOf(i), yOf(p.equity), 3, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  function drawMonteCarloChart(canvas, paths, medianPath, p10Path, p90Path, startEquity) {
    if (!canvas || !canvas.parentElement) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dpr = window.devicePixelRatio || 1;
    const w = Math.floor(rect.width);
    const h = Math.floor(rect.height);
    canvas.width = w * dpr;
    canvas.height = h * dpr;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);

    const C = getThemeColors();
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, w, h);

    const padL = 68;
    const padR = 76;
    const padT = 18;
    const padB = 26;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    let minV = startEquity;
    let maxV = startEquity;
    paths.forEach(path => {
      path.forEach(v => {
        if (v < minV) minV = v;
        if (v > maxV) maxV = v;
      });
    });
    const span = maxV - minV || startEquity * 0.1;
    minV = Math.max(0, minV - span * 0.06);
    maxV += span * 0.06;

    const steps = medianPath.length - 1;
    const xOf = (i) => padL + (i / steps) * plotW;
    const yOf = (v) => padT + (1 - (v - minV) / (maxV - minV)) * plotH;

    ctx.strokeStyle = C.grid;
    ctx.fillStyle = C.text;
    ctx.font = '10.5px "IBM Plex Mono", monospace';
    for (let g = 0; g <= 4; g++) {
      const y = padT + (plotH / 4) * g;
      const val = maxV - ((maxV - minV) / 4) * g;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillText('$' + Math.round(val).toLocaleString(), 6, y + 3.5);
    }

    ctx.strokeStyle = 'rgba(156, 163, 175, 0.14)';
    ctx.lineWidth = 1;
    paths.forEach(path => {
      ctx.beginPath();
      path.forEach((v, i) => {
        const x = xOf(i);
        const y = yOf(v);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    });

    const drawHighlight = (arr, color, label) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      arr.forEach((v, i) => {
        const x = xOf(i);
        const y = yOf(v);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      const endY = yOf(arr[arr.length - 1]);
      ctx.fillStyle = color;
      ctx.font = 'bold 10.5px "IBM Plex Mono", monospace';
      ctx.fillText(label, padL + plotW + 6, endY + 3);
    };

    drawHighlight(p90Path, C.bull, 'P90');
    drawHighlight(medianPath, C.accent, 'MED');
    drawHighlight(p10Path, C.bear, 'P10');

    ctx.fillStyle = C.text;
    ctx.font = '10px "IBM Plex Mono", monospace';
    ctx.fillText('Trade 0', padL, h - 6);
    ctx.fillText('Trade ' + steps, padL + plotW - 52, h - 6);

    ctx.restore();
  }

  return {
    CandlestickChart,
    drawEquityCurve,
    drawMonteCarloChart,
    formatPrice
  };
})();
