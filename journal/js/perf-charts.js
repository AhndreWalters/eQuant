/*
 * eQuant Performance charts.
 *
 * Visual design adapted from the open-source Trade Journal by LuxAlgo
 * (https://github.com/LuxAlgo/trade-journal, MIT License, Copyright (c) 2026
 * LuxAlgo Global, LLC). eQuant is an independent project and is not affiliated
 * with or endorsed by LuxAlgo.
 *
 * Design rules carried over:
 *  - P&L colour is never load-bearing: bars grow from a zero baseline, values are
 *    printed as signed text in tooltips, green/red only reinforces.
 *  - Equity is a single-series area whose line and fill split at zero.
 *  - Horizontal gridlines only, a visible baseline axis, muted ink ticks.
 *  - Card tooltips (12px radius), dashed vertical cursor on line charts, a soft
 *    band cursor on bar charts.
 *  - One value axis per pane: secondary measures get their own aligned pane.
 */

const luxState = { scatterX: 'hold', scatterY: 'pnl' };

function luxAlpha(colour, a) {
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(colour).trim());
    if (!m) return colour;
    let h = m[1];
    if (h.length === 3) h = [...h].map(x => x + x).join('');
    const n = parseInt(h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
// Canvas cannot read CSS variables, so resolve the theme once per chart.
function luxTokens(el) {
    const s = getComputedStyle(el);
    const v = (name, fallback) => s.getPropertyValue(name).trim() || fallback;
    return {
        brand: v('--accent', '#4da3ff'),
        profit: v('--profit', '#0ca30c'),
        profitFill: v('--profit-fill', '#0ca30c'),
        loss: v('--loss', '#d03b3b'),
        gridline: v('--gridline', '#26272b'),
        baseline: v('--baseline', '#3a3b40'),
        inkMuted: v('--muted', '#a0a0a7'),
        card: v('--panel', '#17181a'),
        border: v('--border', '#2b2c30'),
        foreground: s.color || '#eee',
        font: s.fontFamily || 'system-ui, sans-serif'
    };
}
const luxCompact = v =>
    new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        notation: 'compact',
        maximumFractionDigits: 2
    }).format(v);
const luxSigned = v => (v > 0 ? '+' : v < 0 ? '−' : '') + money(Math.abs(v));
const luxPct = (v, d = 1) => (v == null || !Number.isFinite(v) ? 'N/A' : `${(v * 100).toFixed(d)}%`);
const luxDate = s => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const luxDateLong = s => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
function luxDuration(min) {
    if (!Number.isFinite(min)) return 'N/A';
    min = Math.round(min);
    if (min < 60) return `${min}m`;
    if (min < 1440) return `${Math.floor(min / 60)}h ${min % 60}m`;
    return `${Math.floor(min / 1440)}d ${Math.floor((min % 1440) / 60)}h`;
}
const luxClock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;
const luxWinRate = a => (a.length ? a.filter(t => t.status === 'Win').length / a.length : null);

/* ---------- Chart.js plumbing ---------- */

// Cursor drawn beneath the series: a dashed vertical line for lines, a soft band for bars.
const luxCursor = {
    id: 'luxCursor',
    beforeDatasetsDraw(chart, _args, opts) {
        if (!opts || opts.mode === 'none') return;
        const active = chart.getActiveElements();
        if (!active.length) return;
        const { ctx, chartArea: a } = chart;
        const el = active[0].element;
        ctx.save();
        if (opts.mode === 'band') {
            ctx.fillStyle = opts.color;
            if (chart.options.indexAxis === 'y') {
                const h = (el.height || 16) + 10;
                ctx.fillRect(a.left, el.y - h / 2, a.width, h);
            } else {
                const w = (el.width || 16) + 10;
                ctx.fillRect(el.x - w / 2, a.top, w, a.height);
            }
        } else if (el.x >= a.left && el.x <= a.right) {
            ctx.strokeStyle = opts.color;
            ctx.lineWidth = 1;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(Math.round(el.x) + 0.5, a.top);
            ctx.lineTo(Math.round(el.x) + 0.5, a.bottom);
            ctx.stroke();
        }
        ctx.restore();
    }
};

function luxTooltip(t, callbacks = {}, extra = {}) {
    const family = t.font;
    return {
        backgroundColor: t.card,
        borderColor: t.border,
        borderWidth: 1,
        cornerRadius: 12,
        padding: { x: 14, y: 12 },
        titleColor: t.foreground,
        bodyColor: t.foreground,
        footerColor: t.inkMuted,
        titleFont: { family, size: 13, weight: '600' },
        bodyFont: { family, size: 13 },
        footerFont: { family, size: 12, weight: '400' },
        titleMarginBottom: 6,
        footerMarginTop: 6,
        bodySpacing: 4,
        boxPadding: 6,
        boxWidth: 8,
        boxHeight: 8,
        usePointStyle: true,
        caretSize: 0,
        caretPadding: 10,
        callbacks: {
            // Swatch follows the value's sign for bars, the series colour for lines.
            labelColor: i => {
                const bar = (i.dataset.type || i.chart.config.type) === 'bar';
                const v = i.chart.options.indexAxis === 'y' ? i.parsed.x : i.parsed.y;
                const line = typeof i.dataset.borderColor === 'string' ? i.dataset.borderColor : v < 0 ? t.loss : t.brand;
                const fill = i.dataset.backgroundColor;
                const c = bar ? (typeof fill === 'string' ? fill : v < 0 ? t.loss : t.profitFill) : line;
                return { borderColor: c, backgroundColor: c };
            },
            ...callbacks
        },
        ...extra
    };
}

// Shared Cartesian frame. `money` axis formats compact USD; widths are pinned so stacked panes align.
function luxFrame(t, { cursor = 'line', tooltip = {}, xTicks = {}, yTicks = {}, valueAxis = 'y', horizontal = false, yWidth = null } = {}) {
    const font = { family: t.font, size: 11 };
    const category = {
        grid: { display: false },
        border: { color: t.baseline },
        ticks: { color: t.inkMuted, font, maxRotation: 0, autoSkip: true, autoSkipPadding: 36, padding: 4, ...xTicks }
    };
    const value = {
        grid: { color: c => (c.tick.value === 0 && c.scale.min < 0 && c.scale.max > 0 ? t.baseline : 'transparent'), drawTicks: false },
        border: { display: false },
        grace: 0,
        ticks: { color: t.inkMuted, font, padding: 8, maxTicksLimit: 7, callback: v => luxCompact(v), ...yTicks }
    };
    // Stacked panes share one measured width so their plots line up; others fit their labels.
    if (!horizontal && yWidth) value.afterFit = scale => (scale.width = yWidth);
    return {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        indexAxis: horizontal ? 'y' : 'x',
        layout: { padding: { top: 6, right: 2, bottom: 0, left: 0 } },
        interaction: { mode: 'index', intersect: false, axis: horizontal ? 'y' : 'x' },
        plugins: {
            legend: { display: false },
            luxCursor: {
                mode: cursor,
                color: cursor === 'band' ? luxAlpha(t.inkMuted, 0.1) : t.inkMuted
            },
            tooltip: luxTooltip(t, tooltip)
        },
        scales: valueAxis === 'y' && !horizontal ? { x: category, y: value } : { x: value, y: category }
    };
}

const luxBarColour = t => c => ((c.raw ?? 0) >= 0 ? t.profitFill : t.loss);
const luxBar = t => ({
    backgroundColor: luxBarColour(t),
    hoverBackgroundColor: luxBarColour(t),
    borderRadius: 4,
    borderSkipped: 'start',
    maxBarThickness: 28,
    categoryPercentage: 0.8,
    barPercentage: 0.9
});
const luxLine = (t, colour = t.brand) => ({
    borderColor: colour,
    borderWidth: 2,
    pointRadius: 0,
    pointHoverRadius: 4,
    pointHoverBorderWidth: 2,
    pointHoverBorderColor: t.card,
    pointHoverBackgroundColor: colour,
    pointHitRadius: 8,
    tension: 0
});

// Clean value range: ticks on round steps, but no empty band when the data
// only just crosses a step (e.g. −$6 no longer forces the axis down to −$1K).
function luxNiceRange(values, count = 5) {
    const v = values.filter(Number.isFinite);
    let lo = Math.min(0, ...v),
        hi = Math.max(0, ...v);
    if (lo === hi) hi = lo + 1;
    const raw = (hi - lo) / count,
        mag = 10 ** Math.floor(Math.log10(raw)),
        f = raw / mag;
    const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag,
        pad = (hi - lo) * 0.05;
    const fl = Math.floor(lo / step - 1e-9) * step,
        ce = Math.ceil(hi / step - 1e-9) * step;
    const loose = gap => gap > 0.35 * step || gap < pad * 0.5;
    const min = lo === 0 ? 0 : loose(lo - fl) ? lo - pad : fl;
    const max = hi === 0 ? 0 : loose(ce - hi) ? hi + pad : ce;
    const ticks = [];
    for (let k = Math.ceil(min / step - 1e-9); k * step <= max + 1e-9; k++) ticks.push(+(k * step).toFixed(10));
    return { min, max, step, ticks };
}
// Clean value range: ticks on round steps, but no empty band when the data
// only just crosses a step (e.g. −$6 no longer forces the axis down to −$1K).
function luxNice(axis, values, count = 5) {
    const r = luxNiceRange(values, count);
    axis.min = r.min;
    axis.max = r.max;
    axis.grace = 0;
    axis.beginAtZero = false;
    axis.ticks = { ...axis.ticks, stepSize: r.step, maxTicksLimit: count + 3 };
    // Build round ticks ourselves: Chart.js would count from an unround minimum.
    axis.afterBuildTicks = sc => {
        sc.ticks = r.ticks.filter(v => v >= sc.min - 1e-9 && v <= sc.max + 1e-9).map(value => ({ value }));
    };
    return r;
}
// Width a value axis needs for its widest label (+ the 8px tick padding).
let luxMeasureCtx;
function luxAxisWidth(t, labels) {
    luxMeasureCtx ??= document.createElement('canvas').getContext('2d');
    luxMeasureCtx.font = `11px ${t.font}`;
    return Math.ceil(Math.max(0, ...labels.map(l => luxMeasureCtx.measureText(String(l)).width))) + 10;
}
// Calendar-aligned ticks for a timestamp axis: months, days or hours depending on span.
function luxTimeTicks(min, max) {
    const hour = 3600000,
        day = 24 * hour,
        span = (max - min) / day,
        ticks = [];
    let fmt;
    if (span > 75) {
        const k = [1, 2, 3, 4, 6, 12].find(k => span / 30.44 / k <= 7) || 12;
        const cur = new Date(min);
        cur.setHours(0, 0, 0, 0);
        cur.setDate(1);
        cur.setMonth(cur.getMonth() + 1);
        while (cur.getMonth() % k) cur.setMonth(cur.getMonth() + 1);
        for (; +cur <= max; cur.setMonth(cur.getMonth() + k)) ticks.push(+cur);
        const multiYear = new Date(min).getFullYear() !== new Date(max).getFullYear();
        fmt = v => {
            const d = new Date(v);
            return d.toLocaleDateString('en-GB', d.getMonth() === 0 && multiYear ? { month: 'short', year: '2-digit' } : { month: 'short' });
        };
    } else if (span > 2) {
        const k = [1, 2, 3, 5, 7, 14, 15].find(k => span / k <= 7) || 30;
        const cur = new Date(min);
        cur.setHours(0, 0, 0, 0);
        cur.setDate(cur.getDate() + 1);
        for (; +cur <= max; cur.setDate(cur.getDate() + k)) ticks.push(+cur);
        fmt = v => luxDate(v);
    } else {
        const k = [1, 2, 3, 4, 6, 12].find(k => span * 24 / k <= 7) || 24;
        const cur = new Date(min);
        cur.setMinutes(0, 0, 0);
        cur.setHours(cur.getHours() + 1);
        while (cur.getHours() % k) cur.setHours(cur.getHours() + 1);
        for (; +cur <= max; cur.setHours(cur.getHours() + k)) ticks.push(+cur);
        fmt = v => luxClock(new Date(v).getHours() * 60);
    }
    // Drop ticks crowding either edge so end labels never clip.
    const edge = (max - min) * 0.03;
    return { ticks: ticks.filter(v => v - min > edge && max - v > edge), fmt };
}
function luxTimeAxis(axis, min, max, showLabels) {
    if (max <= min) max = min + 3600000;
    const { fmt } = luxTimeTicks(min, max);
    Object.assign(axis, {
        type: 'linear',
        min,
        max,
        offset: false,
        grid: { display: false },
        afterBuildTicks: s => {
            s.ticks = luxTimeTicks(s.min, s.max).ticks.map(value => ({ value }));
        }
    });
    axis.ticks = { ...axis.ticks, display: showLabels, autoSkip: false, maxRotation: 0, callback: v => fmt(v) };
}
// Hovering one pane moves the cursor in its sibling panes.
function luxLinked(chart) {
    const panel = chart.canvas.closest('.panel');
    return panel ? [...panel.querySelectorAll('canvas')].map(c => Chart.getChart(c)).filter(c => c && c !== chart) : [];
}
function luxSyncHover(_e, els, chart) {
    const idx = els[0]?.index;
    for (const other of luxLinked(chart)) {
        if (other.getActiveElements()[0]?.index === idx) continue;
        other.setActiveElements(idx == null ? [] : [{ datasetIndex: 0, index: idx }]);
        other.update('none');
    }
}

/* ---------- HTML generators (called from analyticsContent) ---------- */

function luxCanvas(kind, rows, label, cls = '') {
    return `<div class="eq-native-chart ${cls}" data-kind="${kind}" data-series="${esc(JSON.stringify(rows))}"><canvas role="img" aria-label="${esc(label)}"></canvas></div>`;
}
const luxEmpty = (msg = 'No closed trades in this period.') => `<div class="eq-chart-empty">${msg}</div>`;
function luxPanel(title, body, { side = '', cls = '' } = {}) {
    return `<section class="panel lux-panel ${cls}"><div class="lux-heading"><h2>${title}</h2>${side ? `<div class="lux-side">${side}</div>` : ''}</div>${body}</section>`;
}

function luxGauge(value, label, sub) {
    const size = 112,
        r = size / 2 - 7,
        len = Math.PI * r,
        ratio = value == null ? 0 : Math.min(Math.max(value, 0), 1);
    const arc = `M 7 ${size / 2 + 2} A ${r} ${r} 0 0 1 ${size - 7} ${size / 2 + 2}`;
    return `<div class="lux-gauge" role="img" aria-label="${esc(label)}: ${value == null ? 'no data' : luxPct(ratio)}"><svg viewBox="0 0 ${size} ${size / 2 + 8}" aria-hidden="true"><path d="${arc}" fill="none" stroke="var(--gridline)" stroke-width="8" stroke-linecap="round"/>${ratio > 0 ? `<path d="${arc}" fill="none" stroke="var(--accent)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${(len * ratio).toFixed(2)} ${len.toFixed(2)}"/>` : ''}</svg><strong>${value == null ? '–' : luxPct(ratio)}</strong><span>${esc(label)}</span><small>${sub}</small></div>`;
}
function luxGauges(c) {
    const days = dailyStats(c);
    const wl = a =>
        `${a.filter(t => t.status === 'Win').length}W · ${a.filter(t => t.status === 'Loss').length}L`;
    const longs = c.filter(t => t.side === 'Buy'),
        shorts = c.filter(t => t.side === 'Sell');
    return luxPanel('Win Rates', `<div class="lux-gauge-grid">${[
        luxGauge(luxWinRate(c), 'Trade win rate', wl(c)),
        luxGauge(
            days.length ? days.filter(d => d.pnl > 0).length / days.length : null,
            'Day win rate',
            `${days.filter(d => d.pnl > 0).length} up · ${days.filter(d => d.pnl < 0).length} down days`
        ),
        luxGauge(luxWinRate(longs), 'Long win rate', `${longs.length} long trades`),
        luxGauge(luxWinRate(shorts), 'Short win rate', `${shorts.length} short trades`)
    ].join('')}</div>`, { side: `<span>${c.length} closed trades</span>` });
}

function luxEquityPanel(c) {
    if (!c.length) return luxPanel('Equity &amp; Drawdown', luxEmpty());
    let total = 0,
        peak = 0,
        maxDd = 0;
    const firstClose = +new Date(c[0].closed),
        firstOpen = +new Date(c[0].opened);
    const start = Number.isFinite(firstOpen) && firstOpen < firstClose ? firstOpen : firstClose - 3600000;
    const rows = [{ label: 'Start', x: start, cum: 0, dd: 0 }];
    for (const t of c) {
        total = sumMoney([total, t.pnl]);
        peak = Math.max(peak, total);
        maxDd = Math.min(maxDd, total - peak);
        rows.push({ label: t.closed, x: +new Date(t.closed), cum: total, dd: roundMoney(total - peak), symbol: t.symbol, pnl: t.pnl });
    }
    return luxPanel('Equity &amp; Drawdown', luxCanvas('equity', rows, 'Cumulative net P&L and drawdown chart'), {
        side: `<span class="lux-key"><i class="lux-key-dot" style="background:var(--accent)"></i>Equity</span><span class="lux-key"><i class="lux-key-dot" style="background:var(--loss)"></i>Drawdown</span><strong class="${total > 0 ? 'positive' : total < 0 ? 'negative' : ''}">${luxSigned(total)}</strong>`
    });
}
function luxDailyPanel(c) {
    const g = new Map();
    for (const t of c) {
        const k = dateKey(t.closed);
        g.set(k, [...(g.get(k) || []), t]);
    }
    const rows = [...g].map(([day, a]) => ({ label: day, pnl: statSum(a), gross: statSum(a, 'gross'), n: a.length }));
    return luxPanel(
        'Daily Net P&amp;L',
        rows.length ? luxCanvas('daily', rows, 'Daily net P&L bar chart') : luxEmpty(),
        rows.length
            ? {
                  side: `<span>${rows.length} days · <b class="positive">${rows.filter(r => r.pnl > 0).length} up</b> · <b class="negative">${rows.filter(r => r.pnl < 0).length} down</b></span>`
              }
            : {}
    );
}
// Plot from the first full 20-trade window (or from trade 1 when there are fewer than 20).
function luxRolling(c, kind) {
    const first = c.length >= 20 ? 19 : 0;
    const rows = c.slice(first).map((t, k) => {
        const i = k + first;
        const w = c.slice(Math.max(0, i - 19), i + 1);
        return {
            label: t.closed,
            value: kind === 'win' ? (100 * w.filter(x => x.status === 'Win').length) / w.length : sumMoney(w.map(x => x.pnl)) / w.length,
            pnl: t.pnl,
            symbol: t.symbol,
            n: w.length,
            seq: i + 1
        };
    });
    const ref = kind === 'win' ? 100 * (luxWinRate(c) ?? 0) : c.length ? statSum(c) / c.length : 0;
    return { rows, ref };
}
function luxExpectancyPanel(c) {
    const { rows, ref } = luxRolling(c, 'exp');
    return luxPanel(
        'Trading Expectancy',
        c.length ? luxCanvas('expectancy', { rows, ref }, 'Rolling 20-trade expectancy chart') : luxEmpty(),
        c.length ? { side: `<span>Overall ${money(ref)}</span>` } : {}
    );
}
function luxBucketRows(c, keyOf, order) {
    const g = new Map(order.map(k => [k, []]));
    for (const t of c) {
        const k = keyOf(t);
        if (k == null) continue;
        if (!g.has(k)) g.set(k, []);
        g.get(k).push(t);
    }
    return [...g].map(([label, a]) => ({
        label,
        pnl: statSum(a),
        n: a.length,
        win: luxWinRate(a)
    }));
}
function luxHoursPanel(c) {
    const hourOf = t => {
        const d = new Date(t.opened);
        return Number.isFinite(+d) ? d.getHours() : null;
    };
    const hours = c.map(hourOf).filter(h => h != null);
    if (!hours.length) return luxPanel('Time of Day', luxEmpty());
    const lo = Math.min(...hours),
        hi = Math.max(...hours);
    const order = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
    const rows = luxBucketRows(c, hourOf, order).map(r => ({ ...r, label: `${String(r.label).padStart(2, '0')}:00` }));
    const best = rows.reduce((b, r) => (r.n && (!b || r.pnl > b.pnl) ? r : b), null);
    return luxPanel('Time of Day', luxCanvas('hours', rows, 'Net P&L bars and trades opened line by entry hour'), {
        side: `<span class="lux-key"><i class="lux-key-bar" style="background:var(--profit-fill)"></i>Net P&amp;L</span><span class="lux-key"><i class="lux-key-dot" style="background:var(--accent)"></i>Trades</span>`
    });
}
function luxWeekdayPanel(c) {
    const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const dayOf = t => names[(new Date(t.closed).getDay() + 6) % 7];
    const rows = luxBucketRows(c, dayOf, names).filter((r, i) => i < 5 || r.n);
    return luxPanel('P&amp;L by Weekday', c.length ? luxCanvas('weekday', rows, 'Net P&L by weekday bar chart') : luxEmpty(), {
        side: '<span>By closing day</span>'
    });
}
function luxSymbolPanel(c) {
    const rows = luxBucketRows(c, t => t.symbol || 'Unknown', [])
        .sort((a, b) => Math.abs(b.pnl) - Math.abs(a.pnl))
        .slice(0, 12)
        .sort((a, b) => b.pnl - a.pnl);
    const symbols = new Set(c.map(t => t.symbol)).size;
    return luxPanel('P&amp;L by Symbol', c.length ? luxCanvas('symbols', rows, 'Net P&L by symbol horizontal bar chart') : luxEmpty(), {
        side: c.length ? `<span>${symbols > 12 ? 'Top 12 of ' + symbols : symbols + ' symbols'}</span>` : ''
    });
}
function luxScatterPanel(c) {
    const X = luxState.scatterX,
        Y = luxState.scatterY;
    const points = c
        .map(t => {
            const held = (new Date(t.closed) - new Date(t.opened)) / 60000;
            const o = new Date(t.opened);
            const x = X === 'hold' ? held : o.getHours() * 60 + o.getMinutes();
            const y = Y === 'r' ? (Number(t.risk) > 0 ? t.pnl / t.risk : null) : t.pnl;
            return { x, y, id: t.id, symbol: t.symbol, side: t.side === 'Sell' ? 'Short' : 'Long', closed: t.closed, pnl: t.pnl };
        })
        .filter(p => Number.isFinite(p.x) && p.x >= 0 && Number.isFinite(p.y));
    const select = (state, value, options) =>
        `<select aria-label="${state === 'scatterX' ? 'Horizontal axis' : 'Vertical axis'}" onchange="luxState.${state}=this.value;page('Performance')">${options.map(([v, n]) => `<option value="${v}" ${v === value ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
    const side = `${select('scatterY', Y, [
        ['pnl', 'Net P&L'],
        ['r', 'R multiple']
    ])}<span>vs</span>${select('scatterX', X, [
        ['hold', 'Hold time'],
        ['entry', 'Entry time']
    ])}`;
    return luxPanel(
        'Trade Explorer',
        points.length
            ? luxCanvas('scatter', { points, X, Y }, 'Scatter plot of individual trade outcomes. Select a point to open the trade.')
            : luxEmpty(Y === 'r' && c.length ? 'Record initial risk on trades to plot R multiples.' : undefined),
        { side, cls: 'lux-scatter-panel' }
    );
}
function luxPerformanceCharts(c) {
    return `<div class="eq-analysis-charts">${[
        luxEquityPanel(c),
        luxDailyPanel(c),
        luxExpectancyPanel(c),
        luxHoursPanel(c),
        luxWeekdayPanel(c),
        luxSymbolPanel(c),
        luxScatterPanel(c),
        edgeCard(c),
        luxGauges(c)
    ].join('')}</div>`;
}

/* ---------- Chart configs ---------- */

function luxConfig(kind, d, t) {
    const n = Array.isArray(d) ? d.length : 0;
    switch (kind) {
        case 'equity': {
            const o = luxFrame(t, {
                tooltip: {
                    title: i => (i[0].dataIndex ? luxDateLong(d[i[0].dataIndex].label) : 'Period start'),
                    label: i => `${i.dataset.label}: ${i.parsed.y < 0 || i.datasetIndex === 0 ? luxSigned(i.parsed.y) : money(0)}`,
                    footer: i => {
                        const r = d[i[0]?.dataIndex];
                        return r?.symbol ? `${r.symbol} · trade ${luxSigned(r.pnl)}` : '';
                    }
                }
            });
            luxTimeAxis(o.scales.x, d[0].x, d[n - 1].x, true);
            luxNice(o.scales.y, [...d.map(r => r.cum), ...d.map(r => r.dd)], 5);
            const fade = c => {
                const a = c.chart.chartArea;
                if (!a) return luxAlpha(t.brand, 0.15);
                const g = c.chart.ctx.createLinearGradient(0, a.top, 0, a.bottom);
                g.addColorStop(0, luxAlpha(t.brand, 0.3));
                g.addColorStop(1, luxAlpha(t.brand, 0.03));
                return g;
            };
            const last = n - 1;
            return {
                type: 'line',
                data: {
                    datasets: [
                        {
                            ...luxLine(t),
                            label: 'Cumulative P&L',
                            data: d.map(r => ({ x: r.x, y: r.cum })),
                            cubicInterpolationMode: 'monotone',
                            pointRadius: c => (c.dataIndex === last ? 3.5 : n <= 2 ? 3 : 0),
                            pointBackgroundColor: t.brand,
                            pointBorderColor: t.card,
                            pointBorderWidth: 2,
                            fill: 'origin',
                            backgroundColor: fade,
                            order: 0
                        },
                        {
                            ...luxLine(t, t.loss),
                            label: 'Drawdown',
                            data: d.map(r => ({ x: r.x, y: r.dd })),
                            borderWidth: 1.5,
                            cubicInterpolationMode: 'monotone',
                            fill: 'origin',
                            backgroundColor: luxAlpha(t.loss, 0.18),
                            order: 1
                        }
                    ]
                },
                options: o
            };
        }
        case 'daily': {
            const o = luxFrame(t, {
                cursor: 'band',
                tooltip: {
                    title: i => luxDateLong(d[i[0].dataIndex].label + 'T12:00:00'),
                    label: i => `Net P&L: ${luxSigned(i.parsed.y)}`,
                    footer: i => {
                        const r = d[i[0]?.dataIndex];
                        return r ? `Gross ${luxSigned(r.gross)} · ${r.n} trade${r.n === 1 ? '' : 's'}` : '';
                    }
                },
                xTicks: { callback: v => luxDate(d[v].label + 'T12:00:00'), maxTicksLimit: 9, autoSkipPadding: 28 }
            });
            luxNice(o.scales.y, d.map(r => r.pnl), 6);
            return {
                type: 'bar',
                data: { labels: d.map(r => r.label), datasets: [{ ...luxBar(t), label: 'Net P&L', data: d.map(r => r.pnl) }] },
                options: o
            };
        }
        case 'expectancy':
        case 'rollingwin': {
            const { rows, ref } = d,
                rate = kind === 'rollingwin';
            const fmt = v => (rate ? `${v.toFixed(1)}%` : luxSigned(v));
            const o = luxFrame(t, {
                tooltip: {
                    title: i => `Trade #${rows[i[0].dataIndex].seq} · ${luxDateLong(rows[i[0].dataIndex].label)}`,
                    label: i => `${i.dataset.label}: ${fmt(i.parsed.y)}`,
                    footer: i => {
                        const r = rows[i[0]?.dataIndex];
                        return r ? `${r.symbol || ''} · window of ${r.n} trade${r.n === 1 ? '' : 's'}` : '';
                    }
                },
                xTicks: { callback: v => `#${rows[v].seq}` },
                yTicks: rate ? { callback: v => `${v}%`, stepSize: 25 } : {}
            });
            o.plugins.tooltip.filter = i => i.dataset.label !== 'Overall';
            if (rate) {
                o.scales.y.min = 0;
                o.scales.y.max = 100;
                o.scales.y.grace = 0;
            } else luxNice(o.scales.y, rows.map(r => r.value), 5);
            const datasets = [{ ...luxLine(t), label: rate ? 'Win rate' : 'Expectancy', data: rows.map(r => r.value), order: 0 }];
            return { type: 'line', data: { labels: rows.map(r => r.seq), datasets }, options: o };
        }
        case 'hours':
        case 'weekday':
        case 'monthly': {
            const label =
                kind === 'monthly'
                    ? v => new Date(d[v].label + '-15').toLocaleDateString('en-GB', { month: 'short', year: '2-digit' })
                    : v => d[v].label;
            const title =
                kind === 'monthly'
                    ? i => new Date(d[i[0].dataIndex].label + '-15').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
                    : kind === 'hours'
                      ? i => `${d[i[0].dataIndex].label} – ${d[i[0].dataIndex].label.slice(0, 2)}:59`
                      : i => d[i[0].dataIndex].label;
            const o = luxFrame(t, {
                cursor: 'band',
                tooltip: {
                    title,
                    label: i => `Net P&L: ${luxSigned(i.parsed.y)}`,
                    footer: i => {
                        const r = d[i[0]?.dataIndex];
                        return r ? (r.n ? `${r.n} trade${r.n === 1 ? '' : 's'} · ${luxPct(r.win)} win rate` : 'No trades') : '';
                    }
                },
                xTicks: { callback: label }
            });
            luxNice(o.scales.y, d.map(r => r.pnl), 5);
            const datasets = [{ ...luxBar(t), label: 'Net P&L', data: d.map(r => r.pnl), maxBarThickness: 26, order: 1 }];
            if (kind === 'hours') {
                // Trade count shares the plot, on its own small scale at the right.
                datasets.push({
                    ...luxLine(t),
                    type: 'line',
                    label: 'Trades',
                    data: d.map(r => r.n),
                    yAxisID: 'y1',
                    pointRadius: 3,
                    pointBackgroundColor: t.brand,
                    pointBorderColor: t.card,
                    pointBorderWidth: 1.5,
                    order: 0
                });
                o.scales.y1 = {
                    position: 'right',
                    beginAtZero: true,
                    grid: { display: false },
                    border: { display: false },
                    ticks: { color: t.inkMuted, font: { family: t.font, size: 11 }, padding: 8, precision: 0, maxTicksLimit: 5 }
                };
                o.plugins.tooltip.callbacks.label = i =>
                    i.dataset.label === 'Trades' ? `Trades: ${i.parsed.y}` : `Net P&L: ${luxSigned(i.parsed.y)}`;
                o.plugins.tooltip.callbacks.footer = i => {
                    const r = d[i[0]?.dataIndex];
                    return r?.n ? `${luxPct(r.win)} win rate` : '';
                };
            }
            return { type: 'bar', data: { labels: d.map(r => r.label), datasets }, options: o };
        }
        case 'symbols': {
            const o = luxFrame(t, {
                cursor: 'band',
                horizontal: true,
                tooltip: {
                    title: i => d[i[0].dataIndex].label,
                    label: i => `Net P&L: ${luxSigned(i.parsed.x)}`,
                    footer: i => {
                        const r = d[i[0]?.dataIndex];
                        return r ? `${r.n} trade${r.n === 1 ? '' : 's'} · ${luxPct(r.win)} win rate` : '';
                    }
                }
            });
            o.scales.y.ticks.autoSkip = false;
            luxNice(o.scales.x, d.map(r => r.pnl), 5);
            return {
                type: 'bar',
                data: { labels: d.map(r => r.label), datasets: [{ ...luxBar(t), label: 'Net P&L', data: d.map(r => r.pnl), maxBarThickness: 18 }] },
                options: o
            };
        }
        case 'scatter': {
            const { points, X, Y } = d;
            const xFmt = v => (X === 'hold' ? luxDuration(v) : luxClock(v));
            const yFmt = v => (Y === 'r' ? `${v.toFixed(2)}R` : luxSigned(v));
            const groups = [
                ['Positive', points.filter(p => p.y > 0), t.profitFill, t.profit],
                ['Negative', points.filter(p => p.y < 0), t.loss, t.loss],
                ['Flat', points.filter(p => p.y === 0), t.inkMuted, t.inkMuted]
            ];
            const o = luxFrame(t, {
                cursor: 'none',
                tooltip: {
                    title: i => `${i[0].raw.symbol} · ${i[0].raw.side}`,
                    label: i => [
                        `Closed ${new Date(i.raw.closed).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}`,
                        X === 'hold' ? `Held ${xFmt(i.raw.x)}` : `Entry ${xFmt(i.raw.x)}`,
                        `${Y === 'r' ? 'Realised R' : 'Net P&L'}: ${yFmt(i.raw.y)}`
                    ],
                    footer: () => 'Select to open this trade'
                },
                xTicks: { callback: v => xFmt(v), maxTicksLimit: 7 },
                yTicks: Y === 'r' ? { callback: v => `${v}R` } : {}
            });
            o.plugins.tooltip.usePointStyle = false;
            o.plugins.tooltip.displayColors = false;
            o.interaction = { mode: 'nearest', intersect: true };
            o.scales.x.type = 'linear';
            o.scales.x.grid = { display: false };
            o.scales.x.min = 0;
            if (X === 'entry') {
                o.scales.x.max = 1440;
                o.scales.x.ticks.stepSize = 240;
            }

            luxNice(o.scales.y, points.map(p => p.y), 5);
            o.onClick = (_e, hit, chart) => {
                const p = hit[0] && chart.data.datasets[hit[0].datasetIndex].data[hit[0].index];
                if (p?.id && typeof tradeDetail === 'function') tradeDetail(p.id);
            };
            o.onHover = (e, hit) => (e.native.target.style.cursor = hit.length ? 'pointer' : 'default');
            return {
                type: 'scatter',
                data: {
                    datasets: groups.map(([label, data, fill, stroke]) => ({
                        label,
                        data,
                        backgroundColor: luxAlpha(fill, 0.7),
                        borderColor: stroke,
                        borderWidth: 1,
                        pointRadius: 4.5,
                        pointHoverRadius: 6,
                        pointHoverBorderWidth: 2,
                        pointHoverBorderColor: t.card
                    }))
                },
                options: o
            };
        }
        case 'edge': {
            // Score bars on a 0–100 track; the score is printed in a column on the right.
            const o = luxFrame(t, {
                cursor: 'none',
                horizontal: true,
                tooltip: { label: i => `Score: ${Math.round(i.parsed.x)} / 100` }
            });
            o.plugins.tooltip.filter = i => i.datasetIndex === 1;
            o.plugins.tooltip.displayColors = false;
            o.interaction = { mode: 'index', intersect: false, axis: 'y' };
            o.layout.padding.right = 34;
            o.scales.x = {
                min: 0,
                max: 100,
                grid: { display: false },
                border: { display: false },
                ticks: { color: t.inkMuted, font: { family: t.font, size: 11 }, stepSize: 25, padding: 4 }
            };
            o.scales.y.ticks.autoSkip = false;
            o.scales.y.ticks.font = { family: t.font, size: 12 };
            o.scales.y.ticks.color = t.foreground;
            o.scales.y.border = { display: false };
            const bar = { borderRadius: 6, borderSkipped: false, maxBarThickness: 20, categoryPercentage: 0.72, barPercentage: 1, grouped: false };
            return {
                type: 'bar',
                plugins: [
                    {
                        id: 'luxScoreLabels',
                        afterDatasetsDraw(chart) {
                            const { ctx, chartArea: a } = chart;
                            ctx.save();
                            ctx.font = `600 12px ${t.font}`;
                            ctx.fillStyle = t.foreground;
                            ctx.textAlign = 'left';
                            ctx.textBaseline = 'middle';
                            chart.getDatasetMeta(1).data.forEach((el, i) => ctx.fillText(String(Math.round(d[i].value)), a.right + 10, el.y));
                            ctx.restore();
                        }
                    }
                ],
                data: {
                    labels: d.map(r => r.label),
                    datasets: [
                        { ...bar, label: 'Track', data: d.map(() => 100), backgroundColor: luxAlpha(t.inkMuted, 0.13), hoverBackgroundColor: luxAlpha(t.inkMuted, 0.13), order: 2 },
                        { ...bar, label: 'Score', data: d.map(r => r.value), backgroundColor: t.brand, hoverBackgroundColor: t.brand, order: 1 }
                    ]
                },
                options: o
            };
        }
    }
    return null;
}

// Chart.js owns layout, scaling, rendering and tooltip hit testing.
function mountAnalyticsCharts(root) {
    for (const el of root.querySelectorAll('.eq-native-chart')) {
        if (!window.Chart) {
            el.textContent = 'Chart library unavailable. Check your internet connection.';
            continue;
        }
        let config;
        try {
            config = luxConfig(el.dataset.kind, JSON.parse(el.dataset.series), luxTokens(el));
        } catch (e) {
            console.error(e);
        }
        if (!config) continue;
        config.plugins = [luxCursor, ...(config.plugins || [])];
        const chart = new Chart(el.querySelector('canvas'), config);
        const canvas = el.querySelector('canvas');
        canvas.addEventListener('mouseleave', () => {
            chart.update('none');
            for (const other of luxLinked(chart)) {
                other.setActiveElements([]);
                other.update('none');
            }
        });
        const observer = new MutationObserver(() => {
            if (!el.isConnected) {
                chart.destroy();
                observer.disconnect();
            }
        });
        observer.observe(root, { childList: true });
    }
}

/* Trade Journal design attribution and MIT licence
MIT License

Copyright (c) 2026 LuxAlgo Global, LLC

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
