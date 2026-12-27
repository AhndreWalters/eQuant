// Settings dialog: sidebar, grouped rows, live preview and a footer.
// Preferences save as soon as they change; there is no Apply button.
const settingsTabs = [
    { name: 'Trading Accounts', icon: 'wallet', note: 'Balances, deposits and withdrawals' },
    { name: 'Local Profile', icon: 'user', note: 'How you appear in this journal' },
    { name: 'Appearance', icon: 'palette', note: 'Theme, colour and dashboard' },
    { name: 'Data & Backups', icon: 'database', note: 'Export, restore and erase' }
];
const accentPresets = [
    ['#4da3ff', 'Blue'],
    ['#8b5cf6', 'Violet'],
    ['#ec4899', 'Pink'],
    ['#f59e0b', 'Amber'],
    ['#14b8a6', 'Teal'],
    ['#6366f1', 'Indigo'],
    ['#ef4444', 'Red']
];
const settingsIcons = {
    gear: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M15.5 14.5h2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c1.2-3.6 4-5.2 7.5-5.2s6.3 1.6 7.5 5.2"/>',
    palette: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M12 8h7.9M12 12.5h9M12 17h7.4"/>',
    database:
        '<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20l1-4L16 5l3 3L8 19l-4 1z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l.8 13h9.4l.8-13M10 11v5M14 11v5"/>'
};
const settingsIcon = name => `<svg class="set-icon" viewBox="0 0 24 24" aria-hidden="true">${settingsIcons[name]}</svg>`;

let activeSettingsTab = 'Trading Accounts';
// Saves run one after another, so quick changes in a row are never dropped.
let settingsSaves = Promise.resolve();
function saveSetting(update) {
    settingsSaves = settingsSaves.then(async () => {
        const saved = await change(update);
        settingsStatus(saved ? 'Saved' : 'Not saved');
        return saved;
    });
    return settingsSaves;
}
function settingsStatus(text) {
    const status = $('settings-status');
    if (!status) return;
    status.textContent = text;
    status.classList.toggle('saved', text === 'Saved');
}
async function closeSettings() {
    const context = modalContext;
    // Leaving a text field commits it, so finish that save before closing.
    if ($('modal').contains(document.activeElement)) document.activeElement.blur();
    await settingsSaves;
    if (modalContext === context) $('modal').close();
}

const settingsRow = (label, note, control, attrs = '') =>
    `<div class="set-row" ${attrs}><div class="set-label"><span>${label}</span>${note ? `<small>${note}</small>` : ''}</div><div class="set-control">${control}</div></div>`;
const settingsGroup = (title, rows, action = '') =>
    `<section class="set-group"><div class="set-group-head"><h4>${title}</h4>${action}</div><div class="set-card">${rows}</div></section>`;

function settings(tab = 'Trading Accounts') {
    const open = $('modal').open;
    // Remember which control had the focus, because the dialog is drawn again.
    const focusKey = open && modalContext === 'Settings' ? document.activeElement?.dataset?.key : 'tab';
    if (!open || tab !== activeSettingsTab) modalScroll = 0;
    const changedTab = open && modalContext === 'Settings' && tab !== activeSettingsTab;
    activeSettingsTab = tab;
    const current = settingsTabs.find(t => t.name === tab);
    const panel = {
        'Trading Accounts': accountsPanel,
        'Local Profile': profilePanel,
        Appearance: appearancePanel,
        'Data & Backups': dataPanel
    }[tab];
    const appearance = tab === 'Appearance';
    modal(
        'Settings',
        `<div class="set-shell">
            <div class="set-rail" role="tablist" aria-label="Settings category" onkeydown="settingsKeys(event)">
                <div class="set-rail-label" aria-hidden="true">Preferences</div>
                ${settingsTabs
                    .map(
                        t =>
                            `<button type="button" role="tab" class="set-tab" aria-selected="${t === current}" ${t === current ? 'data-key="tab"' : 'tabindex="-1"'} onclick="settings('${t.name}')">${settingsIcon(t.icon)}<span>${t.name}</span></button>`
                    )
                    .join('')}
            </div>
            <div class="set-pane" role="tabpanel" aria-label="${esc(tab)}">
                <div class="set-title"><h3>${tab}</h3><small>${current.note}</small></div>
                ${panel()}
                <p class="set-disclaimer">For informational purposes only. Not financial advice. Trading involves risk, and past performance does not guarantee future results.</p>
            </div>
            ${appearance ? appearancePreview() : ''}
        </div>
        <div class="set-foot">
            ${appearance ? '<button type="button" data-key="reset" onclick="resetAppearance()">Reset defaults</button>' : ''}
            <span id="settings-status" class="set-status" role="status">${tab === 'Data & Backups' || tab === 'Trading Accounts' ? 'Stored in this browser' : 'Changes apply instantly'}</span>
            <button type="button" class="primary" onclick="dismissModal()">Done</button>
        </div>`
    );
    if (changedTab) modalScroller().scrollTop = 0;
    const key = changedTab ? 'tab' : focusKey;
    if (key) $('modal').querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
    if (matchMedia('(max-width: 760px)').matches) {
        const active = $('modal').querySelector('.set-tab[aria-selected="true"]');
        active.parentElement.scrollLeft = active.offsetLeft - 12;
    }
}
function settingsKeys(event) {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = settingsTabs.findIndex(t => t.name === activeSettingsTab);
    settings(settingsTabs[(index + step + settingsTabs.length) % settingsTabs.length].name);
}

// ---- Trading Accounts ----
function accountsPanel() {
    const accounts = data.settings.accounts;
    const add = `<button type="button" class="set-add" onclick="addAccount()">${settingsIcon('plus')}Add account</button>`;
    const filtered = activeAccount
        ? `<div class="set-notice"><span>Showing ${esc(activeAccount)} only.</span><button type="button" onclick="selectTradingAccount('');settings('Trading Accounts')">Show all accounts</button></div>`
        : '';
    const cards = accounts.map((a, i) => (!activeAccount || a === activeAccount ? accountCard(a, i) : '')).join('');
    const empty = `<div class="set-card set-empty"><strong>No trading accounts yet</strong><p>Add the account you trade with to start logging trades.</p></div>`;
    return `<section class="set-group"><div class="set-group-head"><h4>Accounts</h4>${add}</div>${filtered}${accounts.length ? cards : empty}<p class="set-hint">Balances exclude unrealised P&amp;L.</p></section>`;
}
function accountTypeLabel(account) {
    const type = data.settings.accountTypes?.[account];
    return accountTypes.includes(type) ? `<span class="set-badge">${type}</span>` : '';
}
function accountCard(a, i) {
    const flows = (data.settings.cashflows || []).filter(f => f.account === a);
    const deposits = sumMoney(flows.filter(f => f.type === 'Deposit').map(f => f.amount));
    const withdrawals = sumMoney(flows.filter(f => f.type === 'Withdrawal').map(f => f.amount));
    const pnl = sumMoney(data.trades.filter(t => t.account === a).map(t => calc(t).pnl));
    const broker = accountDetails(a)?.broker;
    const stat = (label, value, tone = '') => `<div><small>${label}</small><b class="${tone}">${money(value)}</b></div>`;
    const rows = sortedCashflows(flows)
        .map(f => {
            const index = data.settings.cashflows.indexOf(f);
            return `<div class="set-row set-flow"><div class="set-label"><span>${esc(f.type)}</span><small>${esc(f.date)}</small></div><div class="set-control"><b>${f.type === 'Withdrawal' ? '-' : '+'}${money(f.amount)}</b><button type="button" class="set-icon-button" aria-label="Edit transaction" title="Edit transaction" onclick="editFlow(${index})">${settingsIcon('edit')}</button><button type="button" class="set-icon-button danger" aria-label="Delete transaction" title="Delete transaction" onclick="removeFlowAt(${index})">${settingsIcon('trash')}</button></div></div>`;
        })
        .join('');
    return `<article class="set-card set-account">
        <div class="set-account-head">
            <div class="set-account-name"><div><strong>${esc(a)}</strong>${accountTypeLabel(a)}</div><small>${esc(broker || 'No broker set')}</small></div>
            <div class="set-account-balance"><small>Balance</small><strong>${money(sumMoney([startingBalance(a), deposits, -withdrawals, pnl]))}</strong></div>
        </div>
        <div class="set-stats">${stat('Starting balance', startingBalance(a))}${stat('Deposits', deposits)}${stat('Withdrawals', withdrawals)}${stat('Net deposits', sumMoney([deposits, -withdrawals]))}${stat('Trading P&amp;L', pnl, pnl > 0 ? 'positive' : pnl < 0 ? 'negative' : '')}</div>
        ${rows}
        <div class="set-account-actions"><button type="button" onclick="cashflow(${i})">${settingsIcon('plus')}Transaction</button><button type="button" onclick="changeAccountType(${i})">${settingsIcon('edit')}Edit account</button><button type="button" class="negative" onclick="deleteTradingAccount(${i})">${settingsIcon('trash')}Delete</button></div>
    </article>`;
}
function addAccount() {
    modal(
        'Add account',
        `<form>${field('Account name or number', 'account', 'text', '', 'required')}${accountTypeField()}${accountDetailsFields()}${actions('Add account')}</form>`,
        async f => {
            if (
                await change(d => {
                    const a = f.account.trim();
                    if (!a || d.settings.accounts.includes(a)) throw Error('Enter a unique account.');
                    d.settings.accounts.push(a);
                    setAccountType(d, a, f.accountType);
                    setAccountDetails(d, a, f);
                })
            ) {
                if (activeAccount) selectTradingAccount('');
                settings('Trading Accounts');
            }
        },
        () => settings('Trading Accounts')
    );
}

// ---- Local Profile ----
function profilePanel() {
    const hasPicture = Boolean(data.preferences.avatar);
    return (
        settingsGroup(
            'Profile',
            settingsRow(
                'Picture',
                'PNG, JPG or WebP, up to 10 MB',
                `<span class="set-avatar" aria-hidden="true">${$('header-avatar').innerHTML}</span><button type="button" data-key="avatar" onclick="chooseAvatar()">Upload</button>${hasPicture ? '<button type="button" onclick="removeAvatar()">Remove</button>' : ''}`
            ) +
                settingsRow(
                    '<label for="set-username">Display name</label>',
                    'Used for your initials in the header',
                    `<input id="set-username" type="text" maxlength="100" placeholder="Local User" value="${esc(data.preferences.username || '')}" onchange="saveUsername(this.value)" onkeydown="if (event.key === 'Enter') this.blur()">`
                )
        ) +
        settingsGroup(
            'Privacy',
            settingsRow(
                '<label for="set-hide-balance">Hide header balance</label>',
                'Masks your balance and realised P&amp;L in the header',
                `<input id="set-hide-balance" type="checkbox" role="switch" class="set-switch" ${data.preferences.balanceHidden === true ? 'checked' : ''} onchange="saveBalanceHidden(this.checked)">`
            )
        )
    );
}
async function saveUsername(value) {
    await saveSetting(d => (d.preferences.username = value.trim()));
    const avatar = $('modal').querySelector('.set-avatar');
    if (avatar) avatar.innerHTML = $('header-avatar').innerHTML;
}
function saveBalanceHidden(hidden) {
    saveSetting(d => (d.preferences.balanceHidden = hidden));
}

// ---- Appearance ----
function appearancePanel() {
    const theme = data.preferences.theme === 'light' ? 'light' : 'dark';
    const accent = accentColour(data.preferences.accent).toLowerCase();
    return (
        settingsGroup(
            'Theme',
            settingsRow(
                'Mode',
                '',
                `<div class="set-segment" role="group" aria-label="Theme">${['dark', 'light'].map(t => `<button type="button" data-theme="${t}" aria-pressed="${t === theme}" onclick="saveTheme('${t}')">${t === 'dark' ? 'Dark' : 'Light'}</button>`).join('')}</div>`
            )
        ) +
        settingsGroup(
            'Accent colour',
            settingsRow(
                'Presets',
                '',
                `<div class="set-swatches">${accentPresets.map(([colour, name]) => `<button type="button" class="set-swatch" style="--swatch: ${colour}" data-accent="${colour}" aria-pressed="${colour === accent}" aria-label="${name}" title="${name}" onclick="saveAccent('${colour}')"></button>`).join('')}</div>`
            ) +
                settingsRow(
                    '<label for="set-accent">Custom colour</label>',
                    'Profit and loss colours stay the same',
                    `<code id="set-accent-code">${accent.toUpperCase()}</code><input id="set-accent" class="set-colour" type="color" value="${accent}" oninput="previewAccent(this.value)" onchange="saveAccent(this.value)">`
                )
        ) +
        settingsGroup(
            'Dashboard',
            settingsRow(
                '<label for="set-quote">Quote</label>',
                'Leave blank to hide it',
                `<textarea id="set-quote" rows="3" maxlength="300" placeholder="Enter your custom quote" oninput="previewQuote(this.value)" onchange="saveQuote(this.value)">${esc(data.preferences.dashboardQuote ?? defaultDashboardQuote)}</textarea>`,
                'data-stack'
            )
        )
    );
}
function appearancePreview() {
    const quote = String(data.preferences.dashboardQuote ?? defaultDashboardQuote).trim();
    return `<aside class="set-preview" aria-label="Appearance preview">
        <h4>Appearance preview</h4>
        <div class="set-preview-card" aria-hidden="true">
            <div class="set-preview-head"><span>Sample data</span><b>USD</b></div>
            <strong class="set-preview-balance">$12,480.50</strong>
            <div class="set-preview-nav"><span class="on">Dashboard</span><span>Trades</span><span>Performance</span></div>
            <p id="set-preview-quote" ${quote ? '' : 'hidden'}>${esc(quote)}</p>
            <div class="set-preview-stats"><div><small>Net P&amp;L</small><b class="positive">+$2,480.50</b></div><div><small>Avg loss</small><b class="negative">-$86.20</b></div></div>
            <svg viewBox="0 0 240 90" preserveAspectRatio="none"><path class="area" d="M0 74L24 66L48 70L72 52L96 58L120 41L144 46L168 30L192 35L216 18L240 12V90H0Z"/><path class="line" d="M0 74L24 66L48 70L72 52L96 58L120 41L144 46L168 30L192 35L216 18L240 12"/></svg>
        </div>
        <p>Updates as you change your settings.</p>
    </aside>`;
}
function markPressed(attribute, value) {
    for (const button of $('modal').querySelectorAll(`[data-${attribute}]`))
        button.setAttribute('aria-pressed', String(button.dataset[attribute] === value));
}
function saveTheme(theme) {
    markPressed('theme', theme);
    saveSetting(d => (d.preferences.theme = theme));
}
function previewAccent(value) {
    const colour = accentColour(value).toLowerCase();
    document.body.style.setProperty('--accent', colour);
    $('set-accent').value = colour;
    $('set-accent-code').textContent = colour.toUpperCase();
    markPressed('accent', colour);
}
function saveAccent(value) {
    previewAccent(value);
    saveSetting(d => (d.preferences.accent = accentColour(value)));
}
function previewQuote(value) {
    const quote = $('set-preview-quote');
    quote.textContent = value.trim();
    quote.hidden = !value.trim();
}
function saveQuote(value) {
    saveSetting(d => (d.preferences.dashboardQuote = value.trim().slice(0, 300)));
}
async function resetAppearance() {
    if (!confirm('Reset the theme, accent colour and dashboard quote to their defaults?')) return;
    const saved = await saveSetting(d => {
        d.preferences.theme = 'dark';
        delete d.preferences.accent;
        delete d.preferences.dashboardQuote;
    });
    if (!saved || modalContext !== 'Settings' || !$('modal').open) return;
    settings('Appearance');
    settingsStatus('Saved');
}

// ---- Data & Backups ----
function dataPanel() {
    const button = (label, action, kind = '') => `<button type="button" class="${kind}" onclick="${action}">${label}</button>`;
    return `${settingsGroup(
        'Export',
        settingsRow('Full backup', 'Everything, including screenshots (JSON)', button('Export backup', 'backup()', 'primary')) +
            settingsRow('Trades', 'Spreadsheet-ready, with text notes', button('Export CSV', "exportCSV('trades')")) +
            settingsRow('Transactions', 'Deposits and withdrawals', button('Export CSV', "exportCSV('transactions')")) +
            settingsRow('Executions', 'Every entry and exit', button('Export CSV', "exportCSV('fills')"))
    )}<p class="set-hint">Your journal is saved in this browser only, so export a full backup regularly. CSV files cannot restore a journal.</p>${settingsGroup(
        'Import and reload',
        settingsRow('Restore a backup', 'From a WALT<sup class="st">ST</sup> JSON backup', button('Import JSON', "$('import').click()")) +
            settingsRow('Import trades', 'From CSV, Excel or TradingView', button('Import file', "$('sheet-import').click()")) +
            settingsRow('Reload journal', 'Read the saved journal again', button('Reload', 'reload()'))
    )}${samplePanel()}${settingsGroup(
        'Danger zone',
        settingsRow(
            'Erase journal',
            'Permanently deletes your trades, screenshots, accounts and transactions',
            button('Erase journal', 'eraseJournal()', 'negative')
        )
    )}<input hidden id="import" type="file" accept=".json" onchange="restore(this)"><input hidden id="sheet-import" type="file" accept=".csv,.tsv,.txt,.xlsx,.xls,.ods" onchange="openSheetImport(this)">`;
}
