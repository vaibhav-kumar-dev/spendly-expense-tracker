# Spendly — Personal Expense & Income Tracker

Money you can touch: a private expense tracker with a 3D coin-stack hero, a bento dashboard, category budgets and CSV export — all in the browser, no sign-up.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-r187-000000?logo=threedotjs&logoColor=white)
![React Three Fiber](https://img.shields.io/badge/React_Three_Fiber-9-1f2937)
![Motion](https://img.shields.io/badge/Motion-Framer-FF0055?logo=framer&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-3-22B5BF)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

**Live demo:** https://vaibhav-kumar-dev.github.io/spendly-expense-tracker/
**Repo:** https://github.com/vaibhav-kumar-dev/spendly-expense-tracker

> Demo data only. Spendly is a portfolio project, not financial advice.

## Screenshots

| Desktop — light | Desktop — dark |
| --- | --- |
| ![Spendly dashboard, light theme](docs/screenshots/home-desktop-light.png) | ![Spendly dashboard, dark theme](docs/screenshots/home-desktop-dark.png) |

<p align="center">
  <img src="docs/screenshots/home-mobile-light.png" alt="Spendly overview on a phone, light theme" width="280" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/transactions-mobile-dark.png" alt="Spendly transactions on a phone, dark theme" width="280" />
</p>

## Features

- **3D hero** — a floating stack of glossy coins and a tilted metal debit card, built procedurally with three.js; coins flip and drop into place on load, the scene tilts toward your pointer, and a coin pops off the stack whenever you add a transaction.
- **Bento dashboard** — a colour-blocked balance hero with an activity ticker, plus income, expense and savings-rate tiles with count-up display numbers, sparklines and trend chips (month-to-date vs the same days last month).
- **Cash-flow chart** — income vs expenses for the last 6 months, with gradient areas and a rich tooltip.
- **Spending by category** — animated donut with hover focus, switchable between this month and 6 months, plus an animated legend.
- **Transactions** — search, month selector, income/expense toggle and category chips; grouped by day with daily net totals and smooth layout animations.
- **Quick delete with undo** — hover actions on desktop, swipe-left on touch screens, and an undo toast either way.
- **Add / edit modal** — centered dialog on desktop, draggable bottom sheet on phones; amount, type toggle, icon category picker, date and note with inline validation.
- **Budgets** — per-category monthly limits with progress bars that turn amber at 80% and red when over; edit limits inline; see any of the last 6 months.
- **Currency display** — switch between INR ₹, USD $ and EUR € (formatting only, amounts are not converted).
- **CSV export** — export everything, or just the filtered list.
- **Light & dark themes** — follows your system by default, remembers your choice.
- **Local-first** — ~63 realistic demo transactions over 6 months, saved in `localStorage`, with a one-click “Reset demo data” (undoable).
- **Accessible** — keyboard friendly (Esc closes dialogs, focus trap, arrow keys on segmented controls, `N` adds a transaction), visible focus rings, labelled icon buttons, and `prefers-reduced-motion` support.

## 3D & motion

- **The scene** — everything is generated in code: coins are lathed profiles with a raised rim, a canvas-drawn “S” emblem and a reeded edge (bump maps); the card is a rounded box with a clearcoat finish and a canvas-printed face. Reflections come from drei `<Environment>` built only from `<Lightformer>`s, so nothing is downloaded from a CDN.
- **Animation** — coins fall with gravity, flip one and a half turns and bounce once as they land; three loose coins orbit the stack; the whole rig sways, bobs and tilts toward the mouse. Adding a transaction fires a tiny `EventTarget` event that makes the top coin jump, spin and glow with a ring flash. Toasts for new entries show a CSS 3D spinning coin, and empty states use a small spinning WebGL coin.
- **Performance** — three.js, React Three Fiber and drei sit in a lazily loaded chunk, so the dashboard paints first behind an SVG illustration that cross-fades to the canvas. Pixel ratio is capped (1.5 desktop, 1.25 phone), rendering pauses when the canvas is off-screen (IntersectionObserver) or the tab is hidden, coins share geometry and materials (~15k triangles in total), and the environment map renders once.
- **Accessibility & fallbacks** — with `prefers-reduced-motion` the scene renders one settled still frame and the ticker stops; without WebGL (or if the scene throws) the static SVG illustration stays in place.
- **Design language** — Bricolage Grotesque display numbers, DM Sans body, emerald/mint and deep forest with a lime pop, film grain, a pointer-following spotlight on tiles, magnetic buttons and a floating dock on phones.

## Tech stack

- **React 19 + TypeScript** — component model plus strict typing keeps money logic safe.
- **Vite** — instant dev server and a small static build that drops straight onto GitHub Pages.
- **Tailwind CSS v4** — utility-first styling with a class-based dark mode, brand colour tokens in `@theme` and small custom utilities (tile surface, grain, display numbers).
- **three.js + React Three Fiber + drei** — declarative, procedural 3D for the coin-stack hero and spinning coins, kept out of the main bundle.
- **Fontsource (Bricolage Grotesque, DM Sans)** — self-hosted variable fonts, no third-party font requests.
- **Motion (Framer Motion)** — springy layout animations, shared-layout pills, sheets, toasts and count-ups.
- **Recharts** — composable SVG charts for the cash-flow area chart and category donut.
- **lucide-react** — a clean, consistent icon set for categories and UI.

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check and build to dist/
```

## Project structure

```
src/
├── App.tsx                 # providers, layout shell, hash routing
├── components/
│   ├── budgets/            # BudgetCard, BudgetBar
│   ├── dashboard/          # BalanceHero, StatCard, CashFlowChart, CategoryDonut, RecentTransactions, BudgetSnapshot
│   ├── layout/             # Sidebar, MobileHeader, MobileTabBar (dock), PageHeader, ThemeToggle, CurrencySwitch
│   ├── three/              # Hero3D + MiniCoin (lazy wrappers), MoneyScene, MiniCoinScene, coinKit, SVG fallback
│   ├── transactions/       # TransactionForm, TransactionRow
│   └── ui/                 # Card, Modal, Segmented, MagneticButton, CssCoin, ErrorBoundary, Skeleton, …
├── data/                   # categories and demo data
├── hooks/                  # useHashRoute, useCountUp, useMediaQuery, useSpotlight, useInView, useAppActions, …
├── lib/                    # dates, money formatting, stats, budgets, CSV, coin events, WebGL probe
├── state/                  # store, theme, toast and editor providers
└── views/                  # Dashboard, Transactions, Budgets
```

## Deploy

Spendly is a static single-page app with hash routes (`#/transactions`, `#/budgets`) and `base: './'`, so it works under any sub-path.

```bash
npm run build
# publish the dist/ folder to the gh-pages branch, for example:
npx gh-pages -d dist
```

Then enable GitHub Pages for the `gh-pages` branch in the repo settings.

## Author

Built by [Vaibhav Kumar](https://github.com/vaibhav-kumar-dev), freelance full-stack developer.

## License

[MIT](LICENSE) © 2026 Vaibhav Kumar
