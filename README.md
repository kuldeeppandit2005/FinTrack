# FinTrack — Personal Finance Dashboard

A modern, fully-featured personal finance tracking dashboard built with **Next.js 15**, **TypeScript**, and **Tailwind CSS**. FinTrack gives users a clear, real-time picture of their financial health through intuitive visualizations, smart insights, and a clean, accessible interface.


---

## ✨ Features

### 📊 Dashboard Overview
- **KPI Summary Cards** — Total Balance, Total Income, Total Expenses, and Savings Rate at a glance with trend indicators
- **Balance Trend Chart** — Smooth line chart showing balance movement over time (powered by Recharts)
- **Spending Donut Chart** — Categorical breakdown of where money is going with interactive legend
- **Quick Stats Banner** — Live contextual stats: Largest Expense, Top Category, Days Left in Month, Income Sources
- **Recent Transactions** — Snapshot of the latest activity directly on the dashboard
- **Financial Tips Widget** — Rotating personal finance tips with dot indicators and prev/next navigation controls
- **Budget Goals Section** — Visual progress bars showing real-time budget consumption per category

### 💳 Transactions
- Full transaction list with **Date, Amount, Category, and Type** (income / expense)
- **Search** by description or category
- **Filter** by type, category, and date range
- **Sort** by date, amount, or category
- **Add / Edit / Delete** transactions (Admin role only)
- **Export** to CSV or JSON with one click via the Export Menu

### 🔍 Insights
- **Insight Cards** — Highest spending category, savings rate, monthly delta, and net savings with progress indicators
- **Monthly Comparison Chart** — Side-by-side bar chart of income vs. expenses by month
- **Category Trend Chart** — Stacked area chart showing category spend over time with color-coded pills
- **Budget vs. Actual Chart** — Visual gap analysis per category
- **Monthly Summary Table** — Tabular breakdown with badge-style savings rates and circular transaction count badges

### 🎯 Budget Goals
- Set monthly spending limits per category
- **Progress bars** showing real-time budget consumption
- **Visual warnings** when approaching (80%) or exceeding (100%) limits
- Admin can create and edit goals; Viewer gets a read-only progress view

### 👥 Role-Based UI
- **Admin** — Full CRUD on transactions and budget goals
- **Viewer** — Read-only access across all sections
- Switch roles instantly via the top-bar role selector (frontend simulation)

### ♿ Accessibility
- WCAG 2.1 AA compliant throughout
- Full **keyboard navigation** support
- **Screen reader** support with ARIA labels, roles, and live regions
- **High contrast mode** toggle
- Skip-to-content navigation link
- Accessible form controls with descriptive error messages
- Focus indicators on all interactive elements

### 🌙 Additional
- **Dark mode** — System-aware with manual override via Topbar toggle
- **localStorage persistence** — All state survives page refreshes via Zustand `persist` middleware
- **Mock API layer** — Simulated async data fetching with loading states
- **Smooth animations** — Page transitions and micro-interactions throughout
- **Responsive design** — Optimised for mobile, tablet, and desktop

---

<!-- SCREENSHOT SUGGESTION: Transactions page showing the filter bar, search input,
and the full transaction table with category badges and status indicators -->

![Transactions]()

---

<!-- SCREENSHOT SUGGESTION: Insights page showing the Monthly Comparison chart,
Category Trend chart, and Insight Cards side by side -->

![Insights]()

---

<!-- SCREENSHOT SUGGESTION: Budget Goals section showing progress bars —
one near the warning threshold (amber) and one exceeded (red) -->

![Budget Goals]()

---

<!-- SCREENSHOT SUGGESTION: Side-by-side comparison of light mode vs dark mode
on the Dashboard Overview -->

![Dark Mode]()

---

## 🏗️ Project Structure

```
fintrack/
├── public/
│   └── assets/images/              # Static assets and app logo
│
├── src/
│   ├── app/                        # Next.js App Router pages
│   │   ├── layout.tsx              # Root layout (fonts, theme, providers)
│   │   ├── page.tsx                # Entry redirect → /dashboard-overview
│   │   ├── not-found.tsx           # Custom 404 page
│   │   │
│   │   ├── dashboard-overview/     # Dashboard route
│   │   │   ├── page.tsx
│   │   │   └── components/
│   │   │       ├── DashboardClient.tsx       # Store-connected orchestrator
│   │   │       ├── KpiGrid.tsx               # KPI summary cards
│   │   │       ├── BalanceTrendChart.tsx      # Line chart — balance over time
│   │   │       ├── SpendingDonutChart.tsx     # Donut chart — spend by category
│   │   │       ├── QuickStatsBanner.tsx       # Live contextual stat cards
│   │   │       ├── RecentTransactions.tsx     # Latest transactions snapshot
│   │   │       ├── BudgetGoalsSection.tsx     # Budget progress bars
│   │   │       └── FinancialTipsWidget.tsx    # Rotating tips carousel
│   │   │
│   │   ├── transactions/           # Transactions route
│   │   │   ├── page.tsx
│   │   │   └── components/
│   │   │       ├── TransactionsClient.tsx     # Store-connected orchestrator
│   │   │       ├── TransactionTable.tsx       # Sortable, paginated table
│   │   │       ├── TransactionFilters.tsx     # Search + filter controls
│   │   │       ├── TransactionModal.tsx       # Add / Edit modal form
│   │   │       └── ExportMenu.tsx             # CSV / JSON export
│   │   │
│   │   └── insights/               # Insights route
│   │       ├── page.tsx
│   │       └── components/
│   │           ├── InsightsClient.tsx         # Store-connected orchestrator
│   │           ├── InsightCards.tsx           # KPI insight cards
│   │           ├── MonthlyComparisonChart.tsx # Grouped bar chart
│   │           ├── CategoryTrendChart.tsx     # Stacked area chart
│   │           ├── BudgetVsActualChart.tsx    # Gap analysis chart
│   │           └── MonthlySummaryTable.tsx    # Tabular monthly breakdown
│   │
│   ├── components/                 # Shared layout & UI components
│   │   ├── AppLayout.tsx           # Shell: sidebar + topbar + content area
│   │   ├── Sidebar.tsx             # Navigation sidebar with route links
│   │   ├── Topbar.tsx              # Role switcher, dark mode, contrast toggle
│   │   └── ui/                     # Reusable atomic primitives
│   │       ├── AppImage.tsx
│   │       ├── AppIcon.tsx
│   │       ├── AppLogo.tsx
│   │       ├── CategoryBadge.tsx
│   │       ├── StatusBadge.tsx
│   │       └── ConfirmModal.tsx
│   │
│   ├── store/
│   │   └── fintrackStore.ts        # Zustand global store + localStorage sync
│   │
│   └── styles/
│       ├── index.css               # Global base styles
│       └── tailwind.css            # Tailwind directives & CSS variables
│
├── next.config.mjs                 # Next.js configuration
├── tailwind.config.js              # Tailwind theme & plugin config
├── tsconfig.json                   # TypeScript configuration
└── package.json
```

---

## 🧠 Architecture & State Management

FinTrack uses a **single Zustand store** (`fintrackStore.ts`) as the sole source of truth. All state — transactions, filters, role, dark mode, high contrast, and budget goals — lives here and is automatically persisted to `localStorage` via Zustand's `persist` middleware.

```
┌──────────────────────────────────────────────┐
│               Zustand Store                  │
│  transactions │ filters  │ role              │
│  budgetGoals  │ darkMode │ highContrast      │
└──────────────────┬───────────────────────────┘
                   │  subscribed by
       ┌───────────┴──────────────────────┐
       │          Page Clients            │
       │  DashboardClient                 │
       │  TransactionsClient              │
       │  InsightsClient                  │
       └───────────┬──────────────────────┘
                   │  render
       ┌───────────┴──────────────────────┐
       │      Presentational Components   │
       │  Charts │ Tables │ Cards │ Forms │
       └──────────────────────────────────┘
```

**Data flow:**
- Pages are **server components** that render thin client wrappers
- Client wrappers connect to the Zustand store and pass slices as props
- UI components are **stateless and purely presentational**
- A mock API layer simulates async loading before hydrating the store

---

<!-- SCREENSHOT SUGGESTION: Mobile view of the dashboard (375px width) showing
responsive stacked cards and the collapsed sidebar / hamburger menu -->

![Mobile Responsive]()

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+
- **npm** or **yarn**

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/fintrack.git
cd fintrack

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v3 |
| Charts | Recharts |
| State Management | Zustand + persist middleware |
| Icons | Heroicons |

---

## ♿ Accessibility

FinTrack treats accessibility as a **first-class feature**, not an afterthought:

- All interactive elements are reachable and operable via **keyboard alone**
- **ARIA labels**, roles, and live regions are applied throughout
- A dedicated **high contrast mode** meets WCAG 1.4.3 contrast requirements
- A **skip navigation** link lets screen reader users jump straight to content
- Form validation errors are announced to assistive technologies
- All charts include accessible text alternatives

---

## 📸 Screenshots

![Full dashboard in light mode (1440px width](./public/dashboard-light.png)  
![Transactions page with filters active and table visible](./public/transactions.png) 
![nsights page with charts and Insight Cards visible](./public/insights.png) 
![Budget Goals section with warning and exceeded states](./public/budget-goals.png)  
![Dashboard in dark mode](./public/dark-mode.png)  
![Dashboard on a mobile viewport](./public/mobile-mode.png)

---