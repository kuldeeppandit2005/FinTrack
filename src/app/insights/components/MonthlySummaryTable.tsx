'use client';
import React, { useMemo } from 'react';
import type { Transaction } from '@/store/fintrackStore';
import { TrendingUp, TrendingDown, Calendar } from 'lucide-react';

interface Props {
  transactions: Transaction[];
}

const MONTHS = [
  { key: '2026-02', label: 'February 2026' },
  { key: '2026-03', label: 'March 2026' },
  { key: '2026-04', label: 'April 2026' },
];

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

export default function MonthlySummaryTable({ transactions }: Props) {
  const rows = useMemo(() => {
    return MONTHS.map(({ key, label }) => {
      const income = transactions
        .filter((t) => t.date.startsWith(key) && t.type === 'income')
        .reduce((s, t) => s + t.amount, 0);
      const expenses = transactions
        .filter((t) => t.date.startsWith(key) && t.type === 'expense')
        .reduce((s, t) => s + t.amount, 0);
      const net = income - expenses;
      const savingsRate = income > 0 ? ((net) / income) * 100 : 0;
      const txnCount = transactions.filter((t) => t.date.startsWith(key)).length;
      return { key, label, income, expenses, net, savingsRate, txnCount };
    });
  }, [transactions]);

  return (
    <div className="card p-0 overflow-hidden hover:shadow-md transition-shadow duration-200" role="region" aria-label="Monthly financial summary table">
      <div className="px-5 py-4 border-b border-border flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <div className="p-1.5 rounded-lg bg-primary/10">
              <Calendar size={13} className="text-primary" />
            </div>
            <h2 className="font-semibold text-sm text-foreground">Monthly Summary</h2>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5 pl-7">Income, expenses, and net for the last 3 months</p>
        </div>
        <div className="hidden sm:flex items-center gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Income
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            Expenses
          </div>
        </div>
      </div>
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm" aria-label="Monthly summary">
          <thead>
            <tr className="border-b border-border" style={{ backgroundColor: 'rgb(var(--secondary))' }}>
              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Month</th>
              <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Income</th>
              <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Expenses</th>
              <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Net</th>
              <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Savings Rate</th>
              <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Transactions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={`summary-${row.key}`}
                className={`border-b border-border last:border-0 hover:bg-secondary/60 transition-colors ${i % 2 !== 0 ? 'bg-muted/30' : ''}`}
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className={`w-1 h-8 rounded-full ${row.net >= 0 ? 'bg-emerald-500' : 'bg-red-500'}`} />
                    <span className="font-medium text-sm text-foreground">{row.label}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-right font-mono text-sm tabular-nums text-emerald-600 dark:text-emerald-400 font-medium">
                  {fmt(row.income)}
                </td>
                <td className="px-5 py-3.5 text-right font-mono text-sm tabular-nums text-red-600 dark:text-red-400 font-medium">
                  {fmt(row.expenses)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {row.net >= 0
                      ? <TrendingUp size={13} className="text-emerald-500" aria-hidden="true" />
                      : <TrendingDown size={13} className="text-red-500" aria-hidden="true" />}
                    <span className={`font-mono text-sm tabular-nums font-semibold ${row.net >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {fmt(row.net)}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold tabular-nums ${row.savingsRate >= 20 ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : row.savingsRate >= 10 ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'}`}>
                    {row.savingsRate.toFixed(1)}%
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-muted text-xs font-bold text-muted-foreground">
                    {row.txnCount}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}