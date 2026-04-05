'use client';
import React, { useMemo } from 'react';
import { TrendingUp, TrendingDown, DollarSign, PiggyBank, AlertTriangle } from 'lucide-react';
import type { Transaction } from '@/store/fintrackStore';

interface KpiGridProps {
  totalIncome: number;
  totalExpenses: number;
  transactions: Transaction[];
  currentMonth: string;
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(n);
}

export default function KpiGrid({ totalIncome, totalExpenses, transactions, currentMonth }: KpiGridProps) {
  const prevMonth = '2026-03';

  const prevIncome = useMemo(
    () => transactions.filter((t) => t.date.startsWith(prevMonth) && t.type === 'income').reduce((s, t) => s + t.amount, 0),
    [transactions]
  );
  const prevExpenses = useMemo(
    () => transactions.filter((t) => t.date.startsWith(prevMonth) && t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    [transactions]
  );

  const netBalance = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

  const incomeChange = prevIncome > 0 ? ((totalIncome - prevIncome) / prevIncome) * 100 : 0;
  const expenseChange = prevExpenses > 0 ? ((totalExpenses - prevExpenses) / prevExpenses) * 100 : 0;
  const balancePrev = prevIncome - prevExpenses;
  const balanceChange = balancePrev !== 0 ? ((netBalance - balancePrev) / Math.abs(balancePrev)) * 100 : 0;

  const isOverspending = totalExpenses > totalIncome;

  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-4 gap-4"
      role="region"
      aria-label="Key financial metrics"
    >
      {/* Hero: Net Balance */}
      <div
        className={`card sm:col-span-2 xl:col-span-2 2xl:col-span-2 relative overflow-hidden ${
          isOverspending ? 'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/20' : ''
        }`}
        aria-label={`Net balance: ${fmt(netBalance)}`}
      >
        {isOverspending && (
          <div className="absolute top-3 right-3 flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400">
            <AlertTriangle size={14} aria-hidden="true" />
            Overspending
          </div>
        )}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Net Balance</p>
            <p className="font-mono text-3xl font-bold tabular-nums mt-1" style={{ color: netBalance >= 0 ? 'rgb(16 185 129)' : 'rgb(239 68 68)' }}>
              {fmt(netBalance)}
            </p>
            <div className="flex items-center gap-1 mt-2">
              {balanceChange >= 0 ? (
                <TrendingUp size={14} className="text-emerald-500" aria-hidden="true" />
              ) : (
                <TrendingDown size={14} className="text-red-500" aria-hidden="true" />
              )}
              <span className={`text-xs font-medium ${balanceChange >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                {balanceChange >= 0 ? '+' : ''}{balanceChange.toFixed(1)}% vs last month
              </span>
            </div>
          </div>
          <div className="p-3 rounded-xl" style={{ backgroundColor: 'rgba(var(--primary), 0.12)' }}>
            <DollarSign size={22} style={{ color: 'rgb(var(--primary))' }} aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Income */}
      <div className="card" aria-label={`Monthly income: ${fmt(totalIncome)}`}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Monthly Income</p>
            <p className="font-mono text-2xl font-bold tabular-nums mt-1 text-emerald-600 dark:text-emerald-400">
              {fmt(totalIncome)}
            </p>
            <div className="flex items-center gap-1 mt-2">
              {incomeChange >= 0 ? (
                <TrendingUp size={13} className="text-emerald-500" aria-hidden="true" />
              ) : (
                <TrendingDown size={13} className="text-red-500" aria-hidden="true" />
              )}
              <span className={`text-xs font-medium ${incomeChange >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                {incomeChange >= 0 ? '+' : ''}{incomeChange.toFixed(1)}% vs Mar
              </span>
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-900/30">
            <TrendingUp size={18} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Expenses */}
      <div className="card" aria-label={`Monthly expenses: ${fmt(totalExpenses)}`}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Monthly Expenses</p>
            <p className="font-mono text-2xl font-bold tabular-nums mt-1 text-red-600 dark:text-red-400">
              {fmt(totalExpenses)}
            </p>
            <div className="flex items-center gap-1 mt-2">
              {expenseChange <= 0 ? (
                <TrendingDown size={13} className="text-emerald-500" aria-hidden="true" />
              ) : (
                <TrendingUp size={13} className="text-red-500" aria-hidden="true" />
              )}
              <span className={`text-xs font-medium ${expenseChange <= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                {expenseChange >= 0 ? '+' : ''}{expenseChange.toFixed(1)}% vs Mar
              </span>
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-red-100 dark:bg-red-900/30">
            <TrendingDown size={18} className="text-red-600 dark:text-red-400" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Savings Rate */}
      <div className="card" aria-label={`Savings rate: ${savingsRate.toFixed(1)}%`}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Savings Rate</p>
            <p className={`font-mono text-2xl font-bold tabular-nums mt-1 ${savingsRate >= 20 ? 'text-primary' : savingsRate >= 10 ? 'text-amber-500' : 'text-red-500'}`}>
              {savingsRate.toFixed(1)}%
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              {savingsRate >= 20 ? 'Excellent savings pace' : savingsRate >= 10 ? 'Below 20% target' : 'Low — consider reducing expenses'}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-900/30">
            <PiggyBank size={18} className="text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}