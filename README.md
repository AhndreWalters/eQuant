<div align="center">

<img src="assets/images/logo.png" alt="eQuant logo" width="96" height="96">

### eQuant

**Start trading with knowledge.**

A free forex resource hub for beginners, with the eQuant Trade Journal, an open-source trading journal, built in. Charting tools, broker setup guides, education, a getting-started checklist and a private journal to track every trade.

[Source code](https://github.com/AhndreWalters/eQuant) · [Report an issue](https://github.com/AhndreWalters/eQuant/issues) · [MIT licence](LICENSE)

</div>

### Contents

- [What's inside](#whats-inside)
- [Features](#features)
- [Get the code](#get-the-code)
- [Get only the Trade Journal](#get-only-the-trade-journal)
- [Run it locally](#run-it-locally)
- [Deploy](#deploy)
- [Make the journal your own](#make-the-journal-your-own)
- [Project structure](#project-structure)
- [Journal data and privacy](#journal-data-and-privacy)
- [Browser support](#browser-support)
- [Built with](#built-with)
- [Contributing](#contributing)
- [Credits](#credits)
- [Licence](#licence)
- [Disclosure and risk warning](#disclosure-and-risk-warning)
- [Author](#author)

### What's inside

| Address | Page |
|---|---|
| `/` | **eQuant**: the forex resource hub |
| `/journal/` | **eQuant Trade Journal homepage**: features, screenshots, privacy and FAQ |
| `/journal/app` | **The journal itself**: log trades and review your performance. On hosts without clean URLs, and on most local servers, this is `/journal/app.html`. |

The hub and the journal live in one repository. The journal is self-contained in the [`journal/`](journal) folder, so you can also download and host it on its own.

### Features

#### eQuant hub

- **Live market chart**: an interactive GBPJPY chart powered by TradingView.
- **Trading tools**: TradingView, Blueberry Markets, Forex Factory and the eQuant Trade Journal, each with a short explanation of what it's for.
- **Setup guides**: step-by-step help for creating a free TradingView account, opening a Blueberry Markets account and connecting Blueberry to TradingView.
- **Education**: the Candlestick Trading Bible and a candlestick patterns cheat sheet you can view and download.
- **Getting-started checklist**: nine steps from learning the basics to tracking your trades, with progress saved in your browser.
- **FAQ**: quick answers to common beginner questions.
- **Built for mobile**: responsive layout, an animated menu and large tap targets.

#### eQuant Trade Journal

- **Dashboard**: net P&L, win rate, profit factor and average win/loss, with a monthly P&L calendar, weekly totals and a full-year trading activity heatmap.
- **Trades**: log entries and partial exits, fees, TP/SL, initial risk, strategy, rating, notes and screenshots. Filter by status, side, symbol and account.
- **Performance**: detailed stats, cumulative performance and drawdown, daily P&L, rolling expectancy, Edge Score, and breakdowns by symbol, strategy, account, side, month or weekday. Export reports to CSV.
- **Trading accounts**: live, demo and prop firm accounts with starting balances, deposits and withdrawals.
- **Imports and exports**: import trades from CSV, Excel or TradingView exports; export trades, transactions and executions to CSV; full JSON backup and restore.
- **Sample data**: generate fictional trades to explore the journal, then remove them in one click.
- **Appearance**: dark and light themes, accent colours and a custom dashboard quote.
- **Private by design**: no account, no server and no tracking. Your journal stays in your browser.

### Get the code

**With Git:**

```bash
git clone https://github.com/AhndreWalters/eQuant.git
cd eQuant
```

**Without Git:** on the [repository page](https://github.com/AhndreWalters/eQuant), click **Code → Download ZIP**, then unzip it.

There is nothing to install and no build step. Every page is plain HTML, CSS and JavaScript.

### Get only the Trade Journal

Everything the journal needs (its pages, styles, scripts, logo and screenshots) is inside the `journal/` folder. Pick whichever way suits you.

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

Click **Code → Download ZIP** on the repository page, unzip it and keep only the `journal` folder.

Inside the folder, `index.html` is the journal's homepage and `app.html` is the journal itself. If you only want the journal, you can link straight to `app.html`.

### Run it locally

Use a small local server rather than double-clicking the files. Browsers limit some features, such as saving your journal, on pages opened straight from disk.

**The whole site** (from the repository folder):

```bash
npx serve .
```

Then open http://localhost:3000 for the hub, http://localhost:3000/journal/ for the journal's homepage, or http://localhost:3000/journal/app.html for the journal.

You can also use Python (`python -m http.server 8000`, then http://localhost:8000) or the **Live Server** extension in VS Code. All links inside the site work on any of these.

> **Getting `Cannot GET /journal/app`?** Simple local servers don't turn `/journal/app` into `/journal/app.html` for you. Open `/journal/app.html` instead, or click **Open the journal** on the journal's homepage. On Vercel and Cloudflare Pages, both addresses work.

**Only the journal** (from inside the `journal` folder):

```bash
python -m http.server 8000
```

On Windows, use `py -m http.server 8000`. Then open http://localhost:8000 for the journal's homepage, or http://localhost:8000/app.html for the journal.

### Deploy

#### The whole site

**Vercel**

1. Import [AhndreWalters/eQuant](https://github.com/AhndreWalters/eQuant) into Vercel. No build settings are needed.
2. `vercel.json` turns on clean URLs, so the journal opens at `/journal/app` instead of `/journal/app.html`, and sends `/journal` to `/journal/`.
3. To use your own domain, open **Settings → Domains** in the Vercel project and add it. If your domain is on Cloudflare, set its DNS records to **DNS only** (grey cloud).

**Cloudflare Pages**

1. In the Cloudflare dashboard, go to **Workers & Pages → Create → Pages**, then connect the repository or upload the folder.
2. Leave the build command empty and set the output directory to `/`.
3. Cloudflare Pages serves `journal/app.html` at `/journal/app` automatically.

#### Only the journal

Upload the **contents** of the `journal` folder, so `index.html` and `app.html` sit at the top level of the site. It works on any static host:

- **Vercel or Netlify:** create a new project from the folder (drag and drop on Netlify Drop, or import a repository that contains it). No build settings are needed.
- **Cloudflare Pages:** **Workers & Pages → Create → Pages → Upload assets**, then upload the folder.
- **GitHub Pages:** put the folder's contents in a repository, then go to **Settings → Pages**, choose **Deploy from a branch**, and select `main` and `/ (root)`.

### Make the journal your own

If you host your own copy of the journal, you'll probably want to change a few things:

- **Logo:** replace `journal/assets/images/logo.png` with your own square PNG. It's used for the browser tab icon, the header, the footer and the loading screen.
- **Name and text:** the journal's name appears in `journal/index.html` (homepage) and `journal/app.html` (page title, loading screen and footer).
- **Links:** in `journal/index.html`, update the GitHub links and the "eQuant resource hub" link in the footer to point to your own pages, or remove them.
- **Screenshots:** the homepage screenshots are in `journal/assets/images/`. They show fictional sample data.
- **After editing CSS or JavaScript:** bump the `?v=` number on the `<link>` and `<script>` tags in `journal/index.html` and `journal/app.html`, so visitors get the new files instead of cached ones.

Keep the MIT licence notice and the credits below in your copy.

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

The hub saves your checklist progress in your browser too. It has no tracking scripts.

### Browser support

Works in current versions of Chrome, Edge, Firefox and Safari, on desktop and mobile. JavaScript must be turned on, and the journal needs browser storage (IndexedDB), which private or incognito windows may clear when they close.

### Built with

- Plain HTML, CSS and JavaScript. No frameworks, no build step and no tracking scripts.
- [Poppins](https://fonts.google.com/specimen/Poppins) from Google Fonts and the [TradingView](https://www.tradingview.com/widget/) advanced chart widget on the hub.
- [Chart.js](https://www.chartjs.org) for charts and [SheetJS](https://sheetjs.com) for spreadsheet imports in the journal.

### Contributing

Bug reports and ideas are welcome. [Open an issue](https://github.com/AhndreWalters/eQuant/issues) describing what happened, what you expected, and your browser and device.

Pull requests are welcome too. Please keep changes in the same style: plain HTML, CSS and JavaScript with no build step, and nothing that sends a user's journal off their device.

### Credits

The Edge Score calculation is adapted from code by LuxAlgo Global, LLC, used under the MIT License. Its copyright notice is kept in `journal/js/app.js`.

Report icons use [Lucide](https://lucide.dev) icon geometry (ISC License).

### Licence

Original project code is MIT licensed, subject to any applicable upstream licences; see [`LICENSE`](LICENSE). Third-party libraries, logos and trademarks (including TradingView, Blueberry Markets and Forex Factory) remain subject to their own terms. Chart.js is MIT licensed and SheetJS Community Edition is Apache-2.0 licensed.

### Disclosure and risk warning

Some links on the hub are referral links. If you sign up through them, eQuant may earn a reward at no extra cost to you, and new TradingView users get $15 off their first paid plan. eQuant is independently operated and is not a broker or financial adviser.

Trading forex and CFDs carries a high level of risk and may not be suitable for everyone. You can lose more than your initial deposit. Everything here is for educational purposes only and is not financial advice. Calculated journal performance may differ from broker statements, and past performance does not guarantee future results.

### Author

Made by **Ahndre Walters**. [GitHub](https://github.com/AhndreWalters) · [LinkedIn](https://www.linkedin.com/in/ahndre-walters/)
