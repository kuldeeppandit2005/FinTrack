'use client';
import React, { useMemo } from 'react';
import type { Transaction, CategoryName } from '@/store/fintrackStore';
import { TrendingUp, TrendingDown, AlertTriangle, Award, Zap, PiggyBank } from 'lucide-react';
import { CATEGORY_CHART_COLORS } from '@/components/ui/CategoryBadge';

interface Props {
  transactions: Transaction[];
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

export default function InsightCards({ transactions }: Props) {
  const currentMonth = '2026-04';
  const prevMonth = '2026-03';

  const stats = useMemo(() => {
    const curExpenses = transactions.filter((t) => t.date.startsWith(currentMonth) && t.type === 'expense');
    const prevExpenses = transactions.filter((t) => t.date.startsWith(prevMonth) && t.type === 'expense');

    const catTotals: Partial<Record<CategoryName, number>> = {};
    curExpenses.forEach((t) => { catTotals[t.category] = (catTotals[t.category] || 0) + t.amount; });

    const topCat = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0];

    const curTotal = curExpenses.reduce((s, t) => s + t.amount, 0);
    const prevTotal = prevExpenses.reduce((s, t) => s + t.amount, 0);
    const spendingChange = prevTotal > 0 ? ((curTotal - prevTotal) / prevTotal) * 100 : 0;

    const curIncome = transactions.filter((t) => t.date.startsWith(currentMonth) && t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const savingsRate = curIncome > 0 ? ((curIncome - curTotal) / curIncome) * 100 : 0;
    const savedAmount = curIncome - curTotal;

    const avg = curExpenses.length > 0 ? curTotal / curExpenses.length : 0;
    const unusual = curExpenses.filter((t) => t.amount > avg * 2.5).sort((a, b) => b.amount - a.amount)[0];

    return { topCat, spendingChange, savingsRate, savedAmount, unusual, curTotal, prevTotal, curIncome };
  }, [transactions]);

  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      role="region"
      aria-label="Key spending insights"
    >
      {/* Top spending category */}
      <div className="card relative overflow-hidden group hover:shadow-md transition-shadow duration-200" aria-label={`Highest spending category: ${stats.topCat?.[0]}`}>
        <div className="absolute top-0 right-0 w-20 h-20 rounded-full bg-amber-500/5 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="flex items-start justify-between mb-3">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Top Category</p>
          <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-900/30 group-hover:scale-110 transition-transform duration-200">
            <Award size={15} className="text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </div>
        </div>
        {stats.topCat ? (
          <>
            <div className="flex items-center gap-2 mb-1">
              <span
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: CATEGORY_CHART_COLORS[stats.topCat[0] as CategoryName] || '#64748b' }}
                aria-hidden="true"
              />
              <p className="font-semibold text-sm text-foreground truncate">{stats.topCat[0]}</p>
            </div>
            <p className="font-mono text-2xl font-bold tabular-nums text-foreground">{fmt(stats.topCat[1])}</p>
            <div className="mt-2">
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>Share of total</span>
                <span className="font-semibold text-amber-600 dark:text-amber-400">
                  {stats.curTotal > 0 ? ((stats.topCat[1] / stats.curTotal) * 100).toFixed(0) : 0}%
                </span>
              </div>
              <div className="h-1 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full"
                  style={{ width: `${stats.curTotal > 0 ? Math.min(100, (stats.topCat[1] / stats.curTotal) * 100) : 0}%` }}
                />
              </div>
            </div>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">No expense data for this month</p>
        )}
      </div>

      {/* Month-over-month spending */}
      <div
        className={`card relative overflow-hidden group hover:shadow-md transition-shadow duration-200 ${stats.spendingChange > 15 ? 'border-red-300 dark:border-red-800 bg-red-50/50 dark:bg-red-950/20' : ''}`}
        aria-label={`Month over month spending change: ${stats.spendingChange.toFixed(1)}%`}
      >
        <div className={`absolute top-0 right-0 w-20 h-20 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none ${stats.spendingChange > 0 ? 'bg-red-500/5' : 'bg-emerald-500/5'}`} />
        <div className="flex items-start justify-between mb-3">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">vs Last Month</p>
          <div className={`p-2 rounded-xl group-hover:scale-110 transition-transform duration-200 ${stats.spendingChange > 0 ? 'bg-red-100 dark:bg-red-900/30' : 'bg-emerald-100 dark:bg-emerald-900/30'}`}>
            {stats.spendingChange > 0
              ? <TrendingUp size={15} className="text-red-600 dark:text-red-400" aria-hidden="true" />
              : <TrendingDown size={15} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />}
          </div>
        </div>
        <p className={`font-mono text-2xl font-bold tabular-nums ${stats.spendingChange > 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
          {stats.spendingChange >= 0 ? '+' : ''}{stats.spendingChange.toFixed(1)}%
        </p>
        <div className="flex items-center gap-3 mt-2 p-2 rounded-lg bg-muted/40">
          <div className="flex-1 text-center">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide">April</p>
            <p className="font-mono text-xs font-bold tabular-nums text-foreground">{fmt(stats.curTotal)}</p>
          </div>
          <div className="text-muted-foreground text-xs font-medium">→</div>
          <div className="flex-1 text-center">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide">March</p>
            <p className="font-mono text-xs font-bold tabular-nums text-foreground">{fmt(stats.prevTotal)}</p>
          </div>
        </div>
        {stats.spendingChange > 15 && (
          <div className="flex items-center gap-1 mt-2 text-xs text-red-600 dark:text-red-400 font-medium">
            <AlertTriangle size={12} aria-hidden="true" />
            Spending spike detected
          </div>
        )}
      </div>

      {/* Savings card */}
      <div className="card relative overflow-hidden group hover:shadow-md transition-shadow duration-200" aria-label={`Savings rate: ${stats.savingsRate.toFixed(1)}%`}>
        <div className="absolute top-0 right-0 w-20 h-20 rounded-full bg-primary/5 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="flex items-start justify-between mb-3">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Savings Rate</p>
          <div className="p-2 rounded-xl bg-primary/10 group-hover:scale-110 transition-transform duration-200">
            <PiggyBank size={15} className="text-primary" aria-hidden="true" />
          </div>
        </div>
        <p className={`font-mono text-2xl font-bold tabular-nums ${stats.savingsRate >= 20 ? 'text-emerald-600 dark:text-emerald-400' : stats.savingsRate >= 10 ? 'text-amber-500' : 'text-red-500'}`}>
          {stats.savingsRate.toFixed(1)}%
        </p>
        <p className="font-mono text-xs text-muted-foreground mt-0.5 tabular-nums">
          {fmt(Math.max(0, stats.savedAmount))} saved this month
        </p>
        <div className="mt-2">
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${stats.savingsRate >= 20 ? 'bg-emerald-500' : stats.savingsRate >= 10 ? 'bg-amber-500' : 'bg-red-500'}`}
              style={{ width: `${Math.min(100, Math.max(0, stats.savingsRate))}%` }}
            />
          </div>
          <p className="text-[10px] text-muted-foreground mt-1">
            {stats.savingsRate >= 20 ? '🎉 Great savings!' : stats.savingsRate >= 10 ? 'Getting there' : 'Below target'}
          </p>
        </div>
      </div>

      {/* Unusual transaction */}
      <div className="card relative overflow-hidden group hover:shadow-md transition-shadow duration-200" aria-label="Unusual transaction alert">
        <div className="absolute top-0 right-0 w-20 h-20 rounded-full bg-purple-500/5 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="flex items-start justify-between mb-3">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Notable Spend</p>
          <div className="p-2 rounded-xl bg-purple-100 dark:bg-purple-900/30 group-hover:scale-110 transition-transform duration-200">
            <Zap size={15} className="text-purple-600 dark:text-purple-400" aria-hidden="true" />
          </div>
        </div>
        {stats.unusual ? (
          <>
            <p className="font-semibold text-sm text-foreground truncate">{stats.unusual.description}</p>
            <p className="font-mono text-2xl font-bold tabular-nums text-red-600 dark:text-red-400 mt-1">
              {fmt(stats.unusual.amount)}
            </p>
            <div className="mt-2 flex items-center gap-1.5 flex-wrap">
              <span className="px-1.5 py-0.5 rounded-md bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-[10px] font-medium">
                {stats.unusual.category}
              </span>
              <span className="px-1.5 py-0.5 rounded-md bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-[10px] font-medium">
                2.5× avg
              </span>
              <span className="text-[10px] text-muted-foreground">
                {new Date(stats.unusual.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            </div>
          </>
        ) : (
          <>
            <p className="font-semibold text-sm text-foreground">All normal ✓</p>
            <p className="text-xs text-muted-foreground mt-1">No unusually large transactions detected this month</p>
          </>
        )}
      </div>
    </div>
  );
}