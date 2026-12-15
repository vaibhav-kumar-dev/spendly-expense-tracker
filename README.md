# Spendly — Personal Expense & Income Tracker

A fast, private money tracker with animated dashboards, category budgets and CSV export — all in the browser, no sign-up.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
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

- **Dashboard** — balance, income, expenses and savings rate cards with count-up numbers and trend chips (month-to-date vs the same days last month).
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

## Tech stack

- **React 19 + TypeScript** — component model plus strict typing keeps money logic safe.
- **Vite** — instant dev server and a small static build that drops straight onto GitHub Pages.
- **Tailwind CSS v4** — utility-first styling with a class-based dark mode and a tiny custom `glass` utility.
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
│   ├── dashboard/          # StatCard, CashFlowChart, CategoryDonut, RecentTransactions, BudgetSnapshot
│   ├── layout/             # Sidebar, MobileHeader, MobileTabBar, PageHeader, ThemeToggle, CurrencySwitch
│   ├── transactions/       # TransactionForm, TransactionRow
│   └── ui/                 # Card, Modal, Segmented, MonthSelect, Skeleton, CategoryIcon
├── data/                   # categories and demo data
├── hooks/                  # useHashRoute, useCountUp, useMediaQuery, useAppActions, useDeleteWithUndo
├── lib/                    # dates, money formatting, stats, budgets, CSV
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
