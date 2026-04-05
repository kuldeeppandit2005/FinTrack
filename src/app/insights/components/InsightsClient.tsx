'use client';
import React, { useMemo } from 'react';
import { useFintrackStore } from '@/store/fintrackStore';
import InsightCards from './InsightCards';
import MonthlyComparisonChart from './MonthlyComparisonChart';
import CategoryTrendChart from './CategoryTrendChart';
import BudgetVsActualChart from './BudgetVsActualChart';
import MonthlySummaryTable from './MonthlySummaryTable';
import { BarChart2, TrendingUp, TrendingDown, Sparkles, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function InsightsClient() {
  const { transactions, budgetGoals } = useFintrackStore();

  const quickStats = useMemo(() => {
    const currentMonth = '2026-04';
    const prevMonth = '2026-03';
    const curIncome = transactions.filter(t => t.date.startsWith(currentMonth) && t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const curExpenses = transactions.filter(t => t.date.startsWith(currentMonth) && t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const prevExpenses = transactions.filter(t => t.date.startsWith(prevMonth) && t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const net = curIncome - curExpenses;
    const savingsRate = curIncome > 0 ? ((net / curIncome) * 100) : 0;
    const spendingChange = prevExpenses > 0 ? ((curExpenses - prevExpenses) / prevExpenses) * 100 : 0;
    return { curIncome, curExpenses, net, savingsRate, spendingChange };
  }, [transactions]);

  const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Enhanced Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20 px-6 py-5">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-32 h-32 bg-primary/5 rounded-full translate-y-1/2 pointer-events-none" />
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/15 border border-primary/20">
              <BarChart2 size={22} className="text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <h1 className="text-2xl font-bold text-foreground">Financial Insights</h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-primary/15 text-primary border border-primary/20">
                  <Sparkles size={10} />
                  Live
                </span>
              </div>
              <p className="text-sm text-muted-foreground">Spending patterns and financial health — last 3 months</p>
            </div>
          </div>
          {/* Quick stats pills */}
          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <ArrowUpRight size={12} />
              Income {fmt(quickStats.curIncome)}
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-xs font-medium text-red-600 dark:text-red-400">
              <ArrowDownRight size={12} />
              Spent {fmt(quickStats.curExpenses)}
            </div>
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${quickStats.net >= 0 ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400'}`}>
              {quickStats.net >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              Saved {fmt(Math.abs(quickStats.net))}
            </div>
          </div>
        </div>

        {/* Savings rate progress bar */}
        <div className="relative mt-4 pt-4 border-t border-primary/10">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-muted-foreground font-medium">Monthly Savings Rate</span>
            <span className={`text-xs font-bold ${quickStats.savingsRate >= 20 ? 'text-emerald-600 dark:text-emerald-400' : quickStats.savingsRate >= 10 ? 'text-amber-500' : 'text-red-500'}`}>
              {quickStats.savingsRate.toFixed(1)}%
            </span>
          </div>
          <div className="h-1.5 bg-primary/10 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${quickStats.savingsRate >= 20 ? 'bg-emerald-500' : quickStats.savingsRate >= 10 ? 'bg-amber-500' : 'bg-red-500'}`}
              style={{ width: `${Math.min(100, Math.max(0, quickStats.savingsRate))}%` }}
            />
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-[10px] text-muted-foreground">0%</span>
            <span className="text-[10px] text-muted-foreground">Target: 20%</span>
            <span className="text-[10px] text-muted-foreground">100%</span>
          </div>
        </div>
      </div>

      <InsightCards transactions={transactions} />

      <div className="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-2 gap-5">
        <MonthlyComparisonChart transactions={transactions} />
        <CategoryTrendChart transactions={transactions} />
      </div>

      <BudgetVsActualChart transactions={transactions} budgetGoals={budgetGoals} />

      <MonthlySummaryTable transactions={transactions} />
    </div>
  );
}