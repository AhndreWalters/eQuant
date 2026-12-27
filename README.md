<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/images/logo.svg">
  <img src="assets/images/logo-dark.svg" alt="eQuant logo" width="96" height="96">
</picture>

# eQuant

**Every trade, reviewed properly.**

A free, open-source trade journal that runs entirely in your browser,<br>
plus free forex education for beginners.

</div>

## Contents

<table align="center">
  <tr>
    <th width="250" align="center">Overview</th>
    <th width="250" align="center">Get started</th>
    <th width="250" align="center">Reference</th>
    <th width="250" align="center">About</th>
  </tr>
  <tr>
    <td align="center"><a href="#overview">What's in this repository</a></td>
    <td align="center"><a href="#get-the-journal">Get the journal</a></td>
    <td align="center"><a href="#your-data">Your data</a></td>
    <td align="center"><a href="#credits">Credits</a></td>
  </tr>
  <tr>
    <td align="center"><a href="#features">Features</a></td>
    <td align="center"><a href="#run-locally">Run locally</a></td>
    <td align="center"><a href="#licence">Licence</a></td>
    <td align="center"><a href="#contributing">Contributing</a></td>
  </tr>
  <tr>
    <td align="center"></td>
    <td align="center"><a href="#deploy">Deploy</a></td>
    <td align="center"><a href="#host-your-own-copy">Host your own copy</a></td>
    <td align="center"><a href="#risk-warning">Risk warning</a></td>
  </tr>
</table>

## Overview

<table align="center">
  <tr>
    <th width="250" align="center">Path</th>
    <th width="750" align="center">Description</th>
  </tr>
  <tr>
    <td align="center"><code>/</code></td>
    <td align="center">The eQuant homepage: the Trade Journal, the tools we use and free education.</td>
  </tr>
  <tr>
    <td align="center"><code>/journal/app.html</code></td>
    <td align="center">The Trade Journal.</td>
  </tr>
  <tr>
    <td align="center"><code>/journal/</code></td>
    <td align="center">Everything the journal needs. This folder is the open-source part.</td>
  </tr>
</table>

eQuant is a plain static site built with HTML, CSS and JavaScript. There is no build step, no server and no tracking. All paths are relative, so it runs on any static host, at the root of a domain or in a subfolder.

## Features

<table align="center">
  <tr>
    <th width="250" align="center">Feature</th>
    <th width="750" align="center">What it does</th>
  </tr>
  <tr>
    <td align="center"><strong>Dashboard</strong></td>
    <td align="center">Net P&amp;L, win rate, profit factor and average win/loss, with a monthly P&amp;L calendar and a year heatmap.</td>
  </tr>
  <tr>
    <td align="center"><strong>Trade log</strong></td>
    <td align="center">Entries, partial exits, fees, TP/SL, risk, strategy, rating, notes and chart screenshots.</td>
  </tr>
  <tr>
    <td align="center"><strong>Performance</strong></td>
    <td align="center">Equity and drawdown, daily P&amp;L, expectancy, time of day, weekday, symbol, Trade Explorer, Edge Score and win rates.</td>
  </tr>
  <tr>
    <td align="center"><strong>Accounts</strong></td>
    <td align="center">Live, demo and prop firm accounts with starting balances, deposits and withdrawals.</td>
  </tr>
  <tr>
    <td align="center"><strong>Import and export</strong></td>
    <td align="center">CSV, Excel and TradingView imports, CSV exports, and full JSON backup and restore.</td>
  </tr>
  <tr>
    <td align="center"><strong>Privacy</strong></td>
    <td align="center">No account and no server. Your journal never leaves your browser.</td>
  </tr>
</table>

## Get the journal

The journal is MIT licensed and lives in the `journal/` folder. All images (logo, favicons and screenshots) are shared from `assets/images/`.

```bash
npx degit AhndreWalters/eQuant/journal eQuant-Trade-Journal
```

Without Node.js, choose **Code > Download ZIP**, unzip it and keep only the `journal` folder. The rest of the repository is all rights reserved.

## Run locally

Serve the files from a local server. Browsers restrict storage on pages opened directly from disk.

```bash
python -m http.server 8000
```

Open <http://localhost:8000>. Run the command in the repository folder; the journal is at <http://localhost:8000/journal/app.html>. `npx serve .` and the VS Code **Live Server** extension also work.

## Deploy

Upload the **contents** of the folder so that `index.html` sits at the top level. There is nothing to build or configure.

<table align="center">
  <tr>
    <th width="250" align="center">Host</th>
    <th width="750" align="center">Steps</th>
  </tr>
  <tr>
    <td align="center"><strong>GitHub Pages</strong></td>
    <td align="center">Settings &gt; Pages &gt; Deploy from a branch &gt; <code>main</code> and <code>/ (root)</code></td>
  </tr>
  <tr>
    <td align="center"><strong>Vercel</strong></td>
    <td align="center">Import the repository, framework preset <strong>Other</strong>, no build command</td>
  </tr>
  <tr>
    <td align="center"><strong>Cloudflare Pages</strong></td>
    <td align="center">Connect the repository or upload the folder, no build command, output <code>/</code></td>
  </tr>
  <tr>
    <td align="center"><strong>InfinityFree / FTP</strong></td>
    <td align="center">Upload into the public folder (<code>htdocs</code>), keeping the folder structure</td>
  </tr>
</table>

## Host your own copy

1. **Use your own name and logo.** The MIT License does not cover the eQuant name or logo. Replace the logo files in `assets/images/` (`logo.svg`, `logo-dark.svg`, `favicon.svg`, `favicon-32.png`, `favicon-32-white.png` and `apple-touch-icon.png`) and keep that folder next to `journal/`, and the name in `journal/index.html` and `journal/app.html`.
2. **The journal has no homepage of its own.** In a folder named `journal`, `journal/index.html` sends visitors to the main homepage one level up; anywhere else it opens the journal (`app.html`).
3. **Bump the `?v=` number** on the `<link>` and `<script>` tags after editing CSS or JavaScript, so visitors receive the new files.
4. **Keep `journal/LICENSE`** and the [credits](#credits).

## Your data

Trades, screenshots and settings are stored in your browser using IndexedDB. There is no account, and nothing is sent to a journal server.

- Your journal belongs to one browser on one device. Clearing site data or using private browsing can delete it, so export a JSON backup regularly from **Settings > Data & Backups**.
- To move to another device, export a backup and import it there. Importing replaces the journal in that browser.
- The journal loads Chart.js and SheetJS from jsDelivr, symbol logos from TradingView and exchange rates from Frankfurter. None of these receive your journal.

Supported in current versions of Chrome, Edge, Firefox and Safari, on desktop and mobile.

## Licence

<table align="center">
  <tr>
    <th width="250" align="center">Part</th>
    <th width="750" align="center">Licence</th>
  </tr>
  <tr>
    <td align="center"><strong>eQuant Trade Journal</strong> (<code>journal/</code>)</td>
    <td align="center"><a href="journal/LICENSE">MIT</a>. Use, modify, host and share it freely, keeping the notice.</td>
  </tr>
  <tr>
    <td align="center"><strong>Everything else</strong></td>
    <td align="center"><a href="LICENSE">All rights reserved</a>. View only.</td>
  </tr>
</table>

© 2026 Ahndre Walters. TradingView, Blueberry Markets and Forex Factory are trademarks of their respective owners. Chart.js is MIT licensed and SheetJS Community Edition is Apache-2.0 licensed.

## Credits

- The Edge Score calculation and Performance chart designs are adapted from LuxAlgo's open-source [Trade Journal](https://github.com/LuxAlgo/trade-journal) under the MIT License. eQuant is not affiliated with or endorsed by LuxAlgo. The notices are kept in `journal/js/app.js` and `journal/js/perf-charts.js`.
- Icons from [Lucide](https://lucide.dev) (ISC License).

## Contributing

Bug reports and ideas are welcome. [Open an issue](https://github.com/AhndreWalters/eQuant/issues) and include your browser and device.

Pull requests should keep to plain HTML, CSS and JavaScript, with no build step and nothing that sends a user's journal off their device.

## Risk warning

Some links on the homepage are referral links, and eQuant may earn a reward at no extra cost to you. eQuant is not a broker or financial adviser, and nothing here is financial advice.

Trading forex and CFDs carries a high level of risk, and you can lose more than your deposit. Journal figures may differ from broker statements, and past performance does not guarantee future results. Screenshots show fictional demo data.

<div align="center">

Made by **Ahndre Walters** · [GitHub](https://github.com/AhndreWalters) · [LinkedIn](https://www.linkedin.com/in/ahndre-walters/)

</div>
