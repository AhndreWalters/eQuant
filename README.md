<div align="center">

<img src="assets/images/logo.png" alt="eQuant logo" width="96" height="96">

### eQuant

**Every trade, reviewed properly.**

The home of the eQuant Trade Journal, a free, open-source trading journal that runs entirely in your browser, with free forex education for beginners: guides, the tools we use and a getting-started checklist.

[Trade Journal source code](https://github.com/AhndreWalters/eQuant/tree/main/journal) · [Report an issue](https://github.com/AhndreWalters/eQuant/issues) · [Licence](LICENSE)

</div>

### Contents

<table>
  <tr>
    <th width="252" align="left">Overview</th>
    <th width="252" align="left">Get started</th>
    <th width="252" align="left">Reference</th>
    <th width="252" align="left">About</th>
  </tr>
  <tr>
    <td><a href="#whats-inside">What's inside</a></td>
    <td><a href="#get-only-the-trade-journal">Get the journal</a></td>
    <td><a href="#project-structure">Project structure</a></td>
    <td><a href="#credits">Credits</a></td>
  </tr>
  <tr>
    <td><a href="#features">Features</a></td>
    <td><a href="#run-it-locally">Run it locally</a></td>
    <td><a href="#journal-data-and-privacy">Data and privacy</a></td>
    <td><a href="#licence">Licence</a></td>
  </tr>
  <tr>
    <td><a href="#licensing-at-a-glance">Licensing</a></td>
    <td><a href="#deploy">Deploy</a></td>
    <td><a href="#browser-support">Browser support</a></td>
    <td><a href="#disclosure-and-risk-warning">Risk warning</a></td>
  </tr>
  <tr>
    <td><a href="#built-with">Built with</a></td>
    <td><a href="#make-the-journal-your-own">Make it your own</a></td>
    <td><a href="#contributing">Contributing</a></td>
    <td><a href="#author">Author</a></td>
  </tr>
</table>

### What's inside

- **`/`**: the eQuant homepage. One page that leads with the Trade Journal, then the tools we use, then free education.
- **`/journal/app.html`**: the journal itself, where you log trades and review your performance.
- **`/journal/`**: on the eQuant site this sends visitors to the homepage. In a copy of the journal hosted on its own, it's the journal's own homepage.

The homepage and the journal live in one repository. The journal is self-contained in the [`journal/`](journal) folder, and it's the open-source part of eQuant: you can download it and host it on your own.

It's a plain static site: no build step, no server code and no host-specific configuration. Every link and file path is relative, so it works at the root of a domain or inside a subfolder (like a GitHub Pages project site), on any host that serves HTML files.

### Features

#### eQuant homepage

One page, in this order:

1. **Intro**: what the journal is, an "Open the journal" button and a live GBPJPY chart from TradingView.
2. **Trade Journal**: a dashboard screenshot (tap to enlarge) and the journal's main features.
3. **Tools**: TradingView, Blueberry Markets and Forex Factory, with partner links labelled.
4. **Learn**: the Candlestick Trading Bible, a candlestick patterns cheat sheet to view or download, and a nine-step getting-started checklist that's saved in your browser.
5. **Privacy** and **FAQ**.

Every section uses the same building blocks (a section heading, cards and list panels), and the layout is built for phones first: cards turn into compact rows, buttons go full width and tap targets are large.

#### eQuant Trade Journal

- **Dashboard**: net P&L, win rate, profit factor and average win/loss, with a monthly P&L calendar, weekly totals and a full-year trading activity heatmap.
- **Trades**: log entries and partial exits, fees, TP/SL, initial risk, strategy, rating, notes and screenshots. Filter by status, side, symbol and account.
- **Performance**: detailed stats, cumulative performance and drawdown, daily P&L, rolling expectancy, Edge Score, and breakdowns by symbol, strategy, account, side, month or weekday. Export reports to CSV.
- **Trading accounts**: live, demo and prop firm accounts with starting balances, deposits and withdrawals.
- **Imports and exports**: import trades from CSV, Excel or TradingView exports; export trades, transactions and executions to CSV; full JSON backup and restore.
- **Sample data**: generate fictional trades to explore the journal, then remove them in one click.
- **Appearance**: dark and light themes, accent colours and a custom dashboard quote.
- **Private by design**: no account, no server and no tracking. Your journal stays in your browser.

### Licensing at a glance

| Part | Licence | What you can do |
|---|---|---|
| **eQuant Trade Journal** (`journal/`) | [MIT](journal/LICENSE) | Use, copy, change, host and share it freely, even commercially. Keep the copyright notice and licence text. |
| **Everything else** (the eQuant homepage: its code, design, text and images) | [All rights reserved](LICENSE) | View it here on GitHub. You can't copy, host or reuse it without written permission. |

The eQuant name and logo aren't covered by the MIT License. If you host your own copy of the journal, give it your own name and logo. See [`LICENSE`](LICENSE) for the full terms.

### Get only the Trade Journal

The journal is free and open source under the MIT License. Everything it needs (its pages, styles, scripts and screenshots) is inside the `journal/` folder. Pick whichever way suits you.

**Option 1: degit (quickest, needs [Node.js](https://nodejs.org))**

Copies just the folder, without any Git history:

```bash
npx degit AhndreWalters/eQuant/journal eQuant-Trade-Journal
```

**Option 2: Git sparse checkout**

Downloads only the `journal/` folder but keeps it linked to this repository, so you can pull updates later with `git pull`:

```bash
git clone --filter=blob:none --sparse https://github.com/AhndreWalters/eQuant.git
cd eQuant
git sparse-checkout set journal
```

The journal is now in `eQuant/journal`.

**Option 3: Download ZIP**

Click **Code → Download ZIP** on the repository page, unzip it and keep only the `journal` folder. The rest of the download is all rights reserved, so delete it.

Inside the folder, `index.html` is the journal's homepage and `app.html` is the journal itself. If you only want the journal, you can link straight to `app.html`.

### Run it locally

Use a small local server rather than double-clicking the files. Browsers limit some features, such as saving your journal, on pages opened straight from disk.

**The whole site** (from the repository folder, for working on eQuant itself), using any of these:

- **Python:** `python -m http.server 8000` (on Windows, `py -m http.server 8000`), then open http://localhost:8000
- **Node.js:** `npx serve .`, then open http://localhost:3000
- **VS Code:** right-click `index.html` and choose **Open with Live Server** (needs the Live Server extension)

From the homepage, click **Open the journal**, or go straight to `/journal/app.html`.

**Only the journal** (from inside the `journal` folder):

```bash
python -m http.server 8000
```

Then open http://localhost:8000 for the journal's homepage, or http://localhost:8000/app.html for the journal.

### Deploy

eQuant works on any static web host. There's nothing to build and no settings to change.

The full eQuant site is all rights reserved, so the steps below are for publishing the official site. **Anyone can host their own copy of the journal**: see [Only the journal](#only-the-journal) and use the same steps with the `journal` folder.

Upload the **contents** of the repository (not the folder that contains them), so `index.html` sits at the top level of the site.

#### GitHub Pages

1. In the repository, go to **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, then select `main` and `/ (root)` and click **Save**.
3. After a minute the site is live at `https://ahndrewalters.github.io/eQuant/`.

#### Vercel

1. In Vercel, click **Add New → Project** and import the repository.
2. Leave the framework preset as **Other** and the build settings empty, then click **Deploy**.

#### Cloudflare Pages

1. In the Cloudflare dashboard, go to **Workers & Pages → Create → Pages**.
2. Connect the repository, or choose **Upload assets** and upload the folder.
3. Leave the build command empty and the output directory as `/`.

#### InfinityFree (or any host with a file manager or FTP)

1. Open the host's **File Manager** (or connect with FTP) and go into the public folder. On InfinityFree this is `htdocs`.
2. Delete any placeholder page the host put there, such as `index2.html`.
3. Upload the contents of the repository into that folder, keeping the `assets`, `css`, `js` and `journal` folders as they are.
4. Check that every file uploaded completely, especially the images. File names are case-sensitive, so keep them lowercase.

#### Your own domain

Every host above lets you connect a domain you own from its dashboard (look for **Custom domain** or **Domains**). Because all paths are relative, nothing in the code needs to change when the address changes.

#### Only the journal

This part is open to everyone. Upload the **contents** of the `journal` folder, so `index.html` and `app.html` sit at the top level of the site. The steps are the same as above, on any of these hosts. Then follow [Make the journal your own](#make-the-journal-your-own).

### Make the journal your own

If you host your own copy of the journal, change these first:

- **Name and logo (required):** the MIT License doesn't cover the eQuant name or logo, so replace them. Swap `journal/assets/images/logo.png` for your own square PNG (it's used for the browser tab icon, the header, the footer and the loading screen), and change the name in `journal/index.html` (homepage) and `journal/app.html` (page title, loading screen and footer).
- **Links:** in `journal/index.html`, update the GitHub links and the "eQuant homepage" link in the footer to point to your own pages, or remove them.
- **Folder name:** if the journal's page is served from a folder named `journal` (for example `yoursite.com/journal/`), `journal/index.html` sends visitors one level up, because that's how the eQuant site uses it. Serve the journal from the top level of its own site, or rename the folder, to keep the journal's homepage.
- **Screenshots:** the homepage screenshots are in `journal/assets/images/`. They show fictional sample data.
- **After editing CSS or JavaScript:** bump the `?v=` number on the `<link>` and `<script>` tags in `journal/index.html` and `journal/app.html`, so visitors get the new files instead of cached ones.

Keep `journal/LICENSE` (the MIT licence notice) and the credits below in your copy.

### Journal data and privacy

Trades, screenshots and settings are stored in your browser using IndexedDB. Nothing is sent to a journal server, and there is no account or login.

- **Your data stays on one device.** It belongs to one browser profile, at one web address. Clearing site data, private browsing, storage eviction or device failure can delete it.
- **Export a JSON backup regularly** from **Settings → Data & Backups**. Backups contain your journal in readable form, so keep them private.
- **Moving to another device, browser or web address?** Export a JSON backup on the old one, then import it on the new one from **Settings → Data & Backups**. This includes moving from an older address of the journal.
- **Several tabs open?** Saving in one tab refreshes the others automatically, so one tab never overwrites another.

The journal loads a few resources from the internet:

- **Chart.js** (jsDelivr) for Performance charts
- **SheetJS** (jsDelivr) for spreadsheet imports
- **Symbol logos** from TradingView
- **Historical exchange rates** from Frankfurter, to convert non-USD P&L

These services may receive ordinary network information and the requested symbols or currency/date parameters. They never receive your journal. If a rate can't be fetched, an indicative rate is used and the trade is marked as estimated.

The homepage saves your checklist progress in your browser too. It has no tracking scripts; the live chart is embedded from TradingView, which may receive ordinary network information.

### Browser support

Works in current versions of Chrome, Edge, Firefox and Safari, on desktop and mobile. JavaScript must be turned on, and the journal needs browser storage (IndexedDB), which private or incognito windows may clear when they close.

### Built with

- Plain HTML, CSS and JavaScript. No frameworks, no build step and no tracking scripts.
- System fonts, and the [TradingView](https://www.tradingview.com/widget/) advanced chart widget for the live GBPJPY chart on the homepage.
- [Chart.js](https://www.chartjs.org) for charts and [SheetJS](https://sheetjs.com) for spreadsheet imports in the journal.

### Contributing

Bug reports and ideas are welcome. [Open an issue](https://github.com/AhndreWalters/eQuant/issues) describing what happened, what you expected, and your browser and device.

Pull requests are welcome too. Please keep changes in the same style: plain HTML, CSS and JavaScript with no build step, and nothing that sends a user's journal off their device. By opening a pull request, you agree that your contribution may be used in eQuant: under the MIT License if it's in `journal/`, and by the copyright holder for anything outside it.

### Credits

The Edge Score calculation is adapted from code by LuxAlgo Global, LLC, used under the MIT License. Its copyright notice is kept in `journal/js/app.js`.

Report icons use [Lucide](https://lucide.dev) icon geometry (ISC License).

### Licence

eQuant is © 2026 Ahndre Walters.

- **eQuant Trade Journal** (everything in [`journal/`](journal)): free and open source under the [MIT License](journal/LICENSE).
- **Everything else** in this repository: all rights reserved. It's published for viewing only and may not be copied, hosted or reused without written permission.

The eQuant name and logo aren't licensed for use in other projects. Third-party libraries, logos and trademarks (including TradingView, Blueberry Markets and Forex Factory) remain subject to their own terms. Chart.js is MIT licensed and SheetJS Community Edition is Apache-2.0 licensed. See [`LICENSE`](LICENSE) for the full terms.

### Disclosure and risk warning

Some links on the homepage are referral links. If you sign up through them, eQuant may earn a reward at no extra cost to you, and new TradingView users get $15 off their first paid plan. eQuant is independently operated and is not a broker or financial adviser.

Trading forex and CFDs carries a high level of risk and may not be suitable for everyone. You can lose more than your initial deposit. Everything here is for educational purposes only and is not financial advice. Calculated journal performance may differ from broker statements, and past performance does not guarantee future results.

### Author

Made by **Ahndre Walters**. [GitHub](https://github.com/AhndreWalters) · [LinkedIn](https://www.linkedin.com/in/ahndre-walters/)
