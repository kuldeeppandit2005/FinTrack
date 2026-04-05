'use client';
import React, { useMemo } from 'react';
import { useFintrackStore } from '@/store/fintrackStore';
import KpiGrid from './KpiGrid';
import BalanceTrendChart from './BalanceTrendChart';
import SpendingDonutChart from './SpendingDonutChart';
import RecentTransactions from './RecentTransactions';
import BudgetGoalsSection from './BudgetGoalsSection';
import QuickStatsBanner from './QuickStatsBanner';
import FinancialTipsWidget from './FinancialTipsWidget';
import { Plus, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export default function DashboardClient() {
  const { role, transactions } = useFintrackStore();

  const currentMonth = '2026-04';
  const lastUpdated = 'Apr 5, 2026 at 7:12 AM';

  const monthlyTxns = useMemo(
    () => transactions?.filter((t) => t?.date?.startsWith(currentMonth)),
    [transactions]
  );

  const totalIncome = useMemo(
    () => monthlyTxns?.filter((t) => t?.type === 'income')?.reduce((s, t) => s + t?.amount, 0),
    [monthlyTxns]
  );

  const totalExpenses = useMemo(
    () => monthlyTxns?.filter((t) => t?.type === 'expense')?.reduce((s, t) => s + t?.amount, 0),
    [monthlyTxns]
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            April 2026 overview
            <span className="ml-2 inline-flex items-center gap-1 text-xs">
              <RefreshCw size={11} aria-hidden="true" />
              Updated {lastUpdated}
            </span>
          </p>
        </div>
        {role === 'admin' && (
          <Link
            href="/transactions"
            className="btn-primary text-sm self-start sm:self-auto"
            aria-label="Add a new transaction"
          >
            <Plus size={16} aria-hidden="true" />
            Add Transaction
          </Link>
        )}
      </div>

      {/* KPI bento grid */}
      <KpiGrid
        totalIncome={totalIncome}
        totalExpenses={totalExpenses}
        transactions={transactions}
        currentMonth={currentMonth}
      />

      {/* Quick stats banner */}
      <QuickStatsBanner transactions={transactions} currentMonth={currentMonth} />

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 xl:grid-cols-5 2xl:grid-cols-5 gap-5">
        <div className="lg:col-span-3 xl:col-span-3 2xl:col-span-3">
          <BalanceTrendChart transactions={transactions} />
        </div>
        <div className="lg:col-span-2 xl:col-span-2 2xl:col-span-2">
          <SpendingDonutChart transactions={transactions} currentMonth={currentMonth} />
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 2xl:grid-cols-3 gap-5">
        <RecentTransactions transactions={transactions} />
        <BudgetGoalsSection transactions={transactions} currentMonth={currentMonth} />
        <FinancialTipsWidget />
      </div>
    </div>
  );
}