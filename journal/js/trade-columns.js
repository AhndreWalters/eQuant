// Trades table columns: what each one shows, how many fit, and the chooser dialog.
// Larger screens get equal columns. Phones get a two-line row with its own choices.
const tradeColumns = {
    symbol: { label: 'Symbol', note: 'Always shown', cell: t => symbolCell(t) },
    account: { label: 'Account', note: 'Name and type', cell: t => accountCell(t) },
    id: { label: 'Position ID', note: 'Broker reference', cell: t => fitText(String(t.positionId ?? '').trim() || 'N/A', 'quiet') },
    date: { label: 'Date', note: 'Day opened', cell: t => fitText(tradeDay(t.fills[0].at), 'quiet') },
    time: { label: 'Time', note: 'Time opened', cell: t => fitText(tradeClock(t.fills[0].at), 'quiet') },
    closed: { label: 'Closed', note: 'Day closed', cell: (t, c) => fitText(c.open ? 'Open' : tradeDay(c.closed), 'quiet') },
    side: { label: 'Side', note: 'Long or short', cell: t => `<span class="tag ${t.side === 'Buy' ? 'long' : 'negative'}">${t.side === 'Buy' ? 'LONG' : 'SHORT'}</span>` },
    status: { label: 'Status', note: 'Open, win, loss or breakeven', cell: (t, c) => statusCell(c) },
    quantity: { label: 'Quantity', note: 'Position size', cell: (t, c) => fitText(num(c.q), 'figure') },
    entry: { label: 'Entry', note: 'Entry price', cell: (t, c) => fitText(plainPrice(c.entry), 'figure') },
    exit: { label: 'Exit', note: 'Average exit price', cell: (t, c) => fitText(plainPrice(c.exit), 'figure') },
    stop: { label: 'Stop loss', note: 'Stop loss price', cell: t => fitText(plainPrice(t.sl || null), 'figure') },
    target: { label: 'Take profit', note: 'Take profit price', cell: t => fitText(plainPrice(t.tp || null), 'figure') },
    duration: { label: 'Duration', note: 'Time in the trade', cell: (t, c) => fitText(tradeDuration(t, c), 'figure') },
    commission: { label: 'Commission', note: 'Trading fees', cell: (t, c) => fitText(money(c.fees), 'figure quiet') },
    risk: { label: 'Risk', note: 'Amount risked', cell: t => fitText(t.risk > 0 ? money(t.risk) : 'N/A', 'figure') },
    r: { label: 'R multiple', note: 'P&amp;L divided by risk', cell: (t, c) => fitText(!c.open && t.risk > 0 ? `${(c.pnl / t.risk).toFixed(2)}R` : 'N/A', 'figure') },
    strategy: { label: 'Strategy', note: 'Your setup', cell: t => fitWords(t.strategy || 'N/A', 'quiet') },
    pnl: { label: 'P&amp;L', note: 'Result, with Close on open trades', cell: (t, c) => pnlCell(t, c) }
};
const defaultColumns = ['symbol', 'account', 'id', 'date', 'time', 'side', 'status', 'quantity', 'entry', 'exit', 'duration', 'commission', 'pnl'];
// When a window is too narrow for the saved layout, the last of these go first.
const columnPriority = ['symbol', 'pnl', 'side', 'status', 'date', 'entry', 'exit', 'quantity', 'duration', 'account', 'time', 'commission', 'r', 'strategy', 'closed', 'stop', 'target', 'risk', 'id'];
const narrowestColumn = 92;
// Share of the table width each column gets, so spacing follows what the column holds.
const columnWeight = { symbol: 1.22, account: 1.32, id: 0.95, date: 0.98, time: 0.9, closed: 0.98, side: 0.82, status: 1.08, quantity: 0.8, entry: 0.92, exit: 0.92, stop: 0.92, target: 0.95, duration: 1.12, commission: 0.98, risk: 0.95, r: 0.95, strategy: 1.25, pnl: 1.2 };

const columnDevice = () => (matchMedia('(max-width: 650px)').matches ? 'phone' : 'desktop');
function columnLimit() {
    const style = getComputedStyle($('main'));
    const width = $('main').clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 2;
    return Math.min(Object.keys(tradeColumns).length, Math.max(3, Math.floor(width / narrowestColumn)));
}
function visibleColumns() {
    const saved = data.preferences.tradeColumns?.desktop;
    const list = [...new Set(Array.isArray(saved) ? saved : defaultColumns)].filter(
        key => Object.hasOwn(tradeColumns, key) && key !== 'symbol'
    );
    const kept = ['symbol', ...list].sort((a, b) => columnPriority.indexOf(a) - columnPriority.indexOf(b)).slice(0, columnLimit());
    return ['symbol', ...list].filter(key => kept.includes(key));
}

// ---- Phone rows ----
// Line one: symbol and up to two details. Line two: side, quantity, entry, exit and P&L.
const phoneTopLimit = 2;
const phoneTop = {
    opened: { label: 'Date and time', note: 'When the trade opened', text: t => mobileTradeTime(t.fills[0].at) },
    duration: { label: 'Duration', note: 'Time in the trade', text: (t, c) => tradeDuration(t, c) },
    account: { label: 'Account', note: 'Account name', text: t => t.account },
    status: { label: 'Status', note: 'Open, win, loss or breakeven', text: (t, c) => (c.breakeven ? 'Breakeven' : c.status) },
    strategy: { label: 'Strategy', note: 'Your setup', text: t => t.strategy || '' },
    r: { label: 'R multiple', note: 'P&amp;L divided by risk', text: (t, c) => (!c.open && t.risk > 0 ? `${(c.pnl / t.risk).toFixed(2)}R` : '') },
    commission: { label: 'Commission', note: 'Trading fees', text: (t, c) => `Fees ${money(c.fees)}` },
    stop: { label: 'Stop loss', note: 'Stop loss price', text: t => (t.sl ? `SL ${plainPrice(t.sl)}` : '') },
    target: { label: 'Take profit', note: 'Take profit price', text: t => (t.tp ? `TP ${plainPrice(t.tp)}` : '') },
    id: { label: 'Position ID', note: 'Broker reference', text: t => String(t.positionId ?? '').trim() }
};
const phoneBottom = {
    side: { label: 'Side', note: 'Long or short' },
    quantity: { label: 'Quantity', note: 'Position size in lots' },
    entry: { label: 'Entry', note: 'Entry price' },
    exit: { label: 'Exit', note: 'Average exit price' },
    pnl: { label: 'P&amp;L', note: 'Result, with Close on open trades' }
};
const defaultPhoneDetails = ['opened', 'duration', 'side', 'quantity', 'entry', 'exit', 'pnl'];
function phoneDetails() {
    const saved = data.preferences.tradeColumns?.phoneDetails;
    const list = [...new Set(Array.isArray(saved) ? saved : defaultPhoneDetails)];
    return [
        ...list.filter(key => Object.hasOwn(phoneTop, key)).slice(0, phoneTopLimit),
        ...list.filter(key => Object.hasOwn(phoneBottom, key))
    ];
}
function mobileTradeTime(at) {
    const d = new Date(at);
    if (Number.isNaN(d.getTime())) return '';
    const day = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
    return `${day} ${time}`;
}
function phoneCells(shown, t, c) {
    const has = key => shown.includes(key);
    const cell = (name, content) => `<td class="line-${name}">${content}</td>`;
    const details = shown
        .filter(key => Object.hasOwn(phoneTop, key))
        .map(key => phoneTop[key].text(t, c))
        .filter(Boolean)
        .map(text => `<small>${esc(text)}</small>`)
        .join('');
    const tone = c.open && !c.out ? '' : c.pnl >= 0 ? 'positive' : 'negative';
    return [
        cell('logo', pairLogo(t.symbol)),
        cell('head', `<strong>${esc(t.symbol).replace(/([_./:-])/g, '$1<wbr>')}</strong>${details}`),
        has('side') ? cell('side', tradeColumns.side.cell(t, c)) : '',
        has('quantity') ? cell('quantity', num(c.q)) + cell('unit', c.q > 1 ? 'Lots' : 'Lot') : '',
        has('entry') ? cell('entry', plainPrice(c.entry)) : '',
        has('entry') && has('exit') ? cell('arrow', '<span aria-hidden="true">→</span><span class="visually-hidden">to</span>') : '',
        has('exit') ? cell('exit', c.exit === null ? 'Open' : plainPrice(c.exit)) : '',
        has('pnl') ? cell(`pnl ${tone}`, `${tone ? `<span>${money(c.pnl)}</span>` : ''}${c.open ? closeButton(t) : ''}`) : ''
    ].join('');
}
// Tighten the gaps, then the text, only when a row is wider than the phone.
function fitPhoneRows() {
    const table = document.querySelector('.trades-panel table');
    table.classList.remove('snug');
    table.style.removeProperty('--squeeze');
    if (columnDevice() !== 'phone') return;
    const tooWide = () => table.scrollWidth > table.clientWidth;
    if (tooWide()) table.classList.add('snug');
    for (let size = 0.97; tooWide() && size >= 0.7; size -= 0.03) table.style.setProperty('--squeeze', size.toFixed(2));
}

// ---- Cells ----
const plainPrice = value => (value === null || !Number.isFinite(Number(value)) ? 'N/A' : num(value).replace(/,/g, ''));
const tradeDay = at => new Date(at).toLocaleDateString('en-US');
const tradeClock = at => new Date(at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
// --n is the text length; the stylesheet uses it to keep long values on one line.
const fitText = (text, kind = '', length = String(text).length) =>
    `<span class="fit-text ${kind}" style="--n: ${length}">${esc(text)}</span>`;
// Names wrap between words, so only the longest word has to fit.
const fitWords = (text, kind) => fitText(text, kind, Math.max(...String(text).split(/\s+/).map(word => word.length)));
function symbolCell(t) {
    return `<span class="cell-symbol">${pairLogo(t.symbol)}<span class="cell-symbol-name" style="--n: ${t.symbol.length}">${esc(t.symbol).replace(/([_./:-])/g, '$1<wbr>')}</span></span>${t.sample === true ? '<small class="sample-tag">Sample</small>' : ''}`;
}
function accountCell(t) {
    return `<span class="cell-stack"><strong>${esc(t.account)}</strong>${accountTypeLabel(t.account)}</span>`;
}
function statusCell(c) {
    const s = c.status;
    return `<span class="cell-tags"><span class="tag ${s === 'Win' ? 'positive' : s === 'Loss' ? 'negative' : ''}" title="${s}">${s.toUpperCase()}</span>${c.breakeven && s !== 'Breakeven' ? '<span class="tag" title="Breakeven">BE</span>' : ''}</span>`;
}
const closeButton = t =>
    `<button type="button" class="trade-close" aria-label="Close ${esc(t.symbol)} trade" onclick="event.stopPropagation();closeTrade('${t.id}')">Close</button>`;
function pnlCell(t, c) {
    const result = c.open && !c.out ? '' : fitText(money(c.pnl), `figure ${c.pnl >= 0 ? 'positive' : 'negative'}`);
    return `<span class="cell-stack">${result}${c.open ? closeButton(t) : ''}</span>`;
}
const tradeHead = columns => {
    const total = columns.reduce((sum, key) => sum + columnWeight[key], 0);
    return `<tr>${columns.map(key => `<th scope="col" style="width: ${((100 * columnWeight[key]) / total).toFixed(3)}%">${tradeColumns[key].label}</th>`).join('')}</tr>`;
};
const tradeCells = (columns, t, c) =>
    columns.map(key => `<td><div class="cell">${tradeColumns[key].cell(t, c)}</div></td>`).join('');

// Redraw only when the number of columns that fit has changed.
let drawnColumns = '';
const tradeLayout = () => (columnDevice() === 'phone' ? 'phone' : `desktop:${visibleColumns()}`);
let columnResize;
addEventListener('resize', () => {
    clearTimeout(columnResize);
    columnResize = setTimeout(() => {
        if (!ready || current !== 'Trades' || !$('rows')) return;
        if (tradeLayout() !== drawnColumns) rows();
        else fitPhoneRows();
        if ($('modal').open && modalContext === 'Table columns') chooseColumns();
    }, 120);
});

// ---- Chooser ----
function columnIcon(name) {
    const paths = {
        columns: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M9.2 5v14M14.8 5v14"/>',
        up: '<path d="M6 14.5l6-6 6 6"/>',
        down: '<path d="M6 9.5l6 6 6-6"/>',
        grip: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>',
        remove: '<path d="M6 12h12"/>'
    };
    return `<svg class="set-icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
}
const columnFooter = `<div class="set-foot col-foot">
    <button type="button" data-key="reset" onclick="resetColumns()">Reset defaults</button>
    <span id="settings-status" class="set-status" role="status">Changes apply instantly</span>
    <button type="button" class="primary" onclick="dismissModal()">Done</button>
</div>`;
function choosePhoneDetails(shown = phoneDetails()) {
    const focusKey = $('modal').open ? document.activeElement?.dataset?.key : '';
    const top = shown.filter(key => Object.hasOwn(phoneTop, key));
    const limit = 1 + phoneTopLimit + Object.keys(phoneBottom).length;
    const used = 1 + shown.length;
    const full = top.length >= phoneTopLimit;
    const row = ([key, { label, note }], locked) =>
        `<li class="col-row"><label class="col-name" for="detail-${key}">${label}<small>${note}</small></label><input type="checkbox" role="switch" class="set-switch" id="detail-${key}" data-key="detail-${key}" ${shown.includes(key) ? 'checked' : ''} ${locked ? 'disabled' : ''} onchange="togglePhoneDetail('${key}', this.checked)"></li>`;
    modal(
        'Table columns',
        `<div class="col-shell">
            <p class="col-intro">Choose what each trade shows on phones. Computers keep their own layout.</p>
            <div class="col-meter" style="--used: ${(used / limit) * 100}%">
                <div><strong>${used} of ${limit} details</strong><span>${used === limit ? 'Every space is used' : `Room for ${limit - used} more`}</span></div>
                <i aria-hidden="true"></i>
            </div>
            <div class="col-lists">
                <section><h4>Top line, beside the symbol<span>${top.length} of ${phoneTopLimit}</span></h4><ul class="set-card">${Object.entries(phoneTop)
                    .map(entry => row(entry, full && !top.includes(entry[0])))
                    .join('')}</ul>${full ? '<p>Turn one off to choose another.</p>' : ''}</section>
                <section><h4>Bottom line<span>${shown.length - top.length} of ${Object.keys(phoneBottom).length}</span></h4><ul class="set-card">${Object.entries(phoneBottom)
                    .map(entry => row(entry, false))
                    .join('')}</ul></section>
            </div>
        </div>
        ${columnFooter}`
    );
    if (focusKey) $('modal').querySelector(`[data-key="${focusKey}"]`)?.focus({ preventScroll: true });
}
async function togglePhoneDetail(key, on) {
    const checked = [...$('modal').querySelectorAll('.col-row .set-switch:checked')].map(box => box.dataset.key.slice(7));
    // Keep the order in which details were chosen.
    const known = phoneDraft ?? phoneDetails();
    const list = [...known.filter(k => k !== key && checked.includes(k)), ...(on ? [key] : [])];
    phoneDraft = list;
    choosePhoneDetails(list);
    const saved = await saveSetting(d => {
        d.preferences.tradeColumns = { ...d.preferences.tradeColumns, phoneDetails: list };
    });
    if (phoneDraft === list) phoneDraft = null;
    if (!saved && $('modal').open && modalContext === 'Table columns') chooseColumns();
}
let phoneDraft = null;
function chooseColumns(shown) {
    if (columnDevice() === 'phone') return choosePhoneDetails(shown);
    shown ??= visibleColumns();
    const limit = columnLimit();
    const full = shown.length >= limit;
    const free = limit - shown.length;
    const hidden = Object.keys(tradeColumns).filter(key => !shown.includes(key));
    const focusKey = $('modal').open ? document.activeElement?.dataset?.key : '';
    const button = (key, action, icon, label, off = false) =>
        `<button type="button" class="set-icon-button" data-key="${action}-${key}" aria-label="${label}" title="${label}" ${off ? 'disabled' : ''} onclick="${action}Column('${key}')">${columnIcon(icon)}</button>`;
    const shownRow = (key, i) => {
        const { label } = tradeColumns[key];
        const locked = key === 'symbol';
        return `<li class="col-row" data-column="${key}" ${locked ? '' : 'draggable="true"'}>
            <span class="col-grip">${locked ? '' : columnIcon('grip')}</span>
            <span class="col-name">${label}</span>
            ${locked ? '<small>Always shown</small>' : button(key, 'raise', 'up', `Move ${label} earlier`, i === 1) + button(key, 'lower', 'down', `Move ${label} later`, i === shown.length - 1) + button(key, 'remove', 'remove', `Remove ${label}`)}
        </li>`;
    };
    const hiddenRow = key => {
        const { label, note } = tradeColumns[key];
        return `<li class="col-row"><span class="col-name">${label}<small>${note}</small></span><button type="button" class="col-add" data-key="add-${key}" aria-label="Add ${label}" ${full ? 'disabled' : ''} onclick="addColumn('${key}')">Add</button></li>`;
    };
    modal(
        'Table columns',
        `<div class="col-shell">
            <p class="col-intro">Choose what the trades table shows on larger screens. Phones keep their own layout.</p>
            <div class="col-meter" style="--used: ${(shown.length / limit) * 100}%">
                <div><strong>${shown.length} of ${limit} columns</strong><span>${full ? 'Table is full. Remove one to add another.' : `Room for ${free} more on this screen`}</span></div>
                <i aria-hidden="true"></i>
            </div>
            <div class="col-lists">
                <section><h4>Shown</h4><ol class="set-card" ondragstart="columnDrag(event)" ondragover="columnDrag(event)" ondrop="columnDrag(event)" ondragend="columnDrag(event)">${shown.map(shownRow).join('')}</ol></section>
                <section><h4>Available</h4>${hidden.length ? `<ul class="set-card">${hidden.map(hiddenRow).join('')}</ul>` : '<p>Every column is shown.</p>'}</section>
            </div>
        </div>
        ${columnFooter}`
    );
    if (!focusKey) return;
    // A button can disappear or switch off once used, so fall back to its neighbours.
    const [action, column] = focusKey.split('-');
    const next = [focusKey, action === 'raise' ? `lower-${column}` : `raise-${column}`, `add-${column}`, `remove-${column}`, 'reset']
        .map(key => $('modal').querySelector(`[data-key="${key}"]:not(:disabled)`))
        .find(Boolean);
    next?.focus({ preventScroll: true });
}
const shownInDialog = () => [...$('modal').querySelectorAll('[data-column]')].map(row => row.dataset.column);
async function setColumns(list) {
    chooseColumns(list);
    const saved = await saveSetting(d => {
        d.preferences.tradeColumns = { ...d.preferences.tradeColumns, desktop: list };
    });
    if (!saved && $('modal').open && modalContext === 'Table columns') chooseColumns();
}
function moveColumn(key, step) {
    const list = shownInDialog();
    const from = list.indexOf(key);
    const to = from + step;
    if (from < 1 || to < 1 || to >= list.length) return;
    list.splice(to, 0, list.splice(from, 1)[0]);
    setColumns(list);
}
const raiseColumn = key => moveColumn(key, -1);
const lowerColumn = key => moveColumn(key, 1);
const removeColumn = key => setColumns(shownInDialog().filter(k => k !== key));
function addColumn(key) {
    const list = shownInDialog();
    if (list.length >= columnLimit()) return;
    // New columns go before P&L when it is last, so the result stays at the end.
    list.splice(list.at(-1) === 'pnl' ? -1 : list.length, 0, key);
    setColumns(list);
}
async function resetColumns() {
    const layout = columnDevice() === 'phone' ? 'phoneDetails' : 'desktop';
    const saved = await saveSetting(d => {
        d.preferences.tradeColumns = { ...d.preferences.tradeColumns };
        delete d.preferences.tradeColumns[layout];
    });
    if (!saved || !$('modal').open || modalContext !== 'Table columns') return;
    chooseColumns();
    settingsStatus('Saved');
}
let draggedColumn = '';
function columnDrag(event) {
    const row = event.target.closest?.('[data-column]');
    const list = event.currentTarget;
    if (event.type === 'dragstart') {
        draggedColumn = row?.dataset.column || '';
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', draggedColumn);
        row?.classList.add('dragging');
        return;
    }
    if (event.type === 'dragend') {
        draggedColumn = '';
        list.querySelectorAll('.dragging').forEach(r => r.classList.remove('dragging'));
        if (list.isConnected && list.dataset.moved) chooseColumns();
        return;
    }
    if (!draggedColumn) return;
    event.preventDefault();
    if (event.type === 'drop') {
        delete list.dataset.moved;
        draggedColumn = '';
        setColumns(shownInDialog());
        return;
    }
    const moving = list.querySelector('.dragging');
    if (!row || !moving || row === moving || row.dataset.column === 'symbol') return;
    const box = row.getBoundingClientRect();
    row[event.clientY > box.top + box.height / 2 ? 'after' : 'before'](moving);
    list.dataset.moved = 'true';
}
