'use client';
import React from 'react';
import Link from 'next/link';
import type { Transaction } from '@/store/fintrackStore';
import CategoryBadge from '@/components/ui/CategoryBadge';
import { ArrowUpRight, ArrowDownLeft, ArrowRight } from 'lucide-react';

interface Props {
  transactions: Transaction[];
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

export default function RecentTransactions({ transactions }: Props) {
  const recent = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  return (
    <div className="card" role="region" aria-label="Recent transactions">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-semibold text-sm text-foreground">Recent Transactions</h2>
          <p className="text-xs text-muted-foreground">Latest 6 entries</p>
        </div>
        <Link
          href="/transactions"
          className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          aria-label="View all transactions"
        >
          View all
          <ArrowRight size={12} aria-hidden="true" />
        </Link>
      </div>

      {recent.length === 0 ? (
        <div className="flex flex-col items-center py-8 text-center">
          <p className="text-sm font-medium text-foreground">No transactions yet</p>
          <p className="text-xs text-muted-foreground mt-1">Add your first transaction to start tracking</p>
        </div>
      ) : (
        <ul className="space-y-2" aria-label="Recent transaction list">
          {recent.map((t) => (
            <li
              key={`recent-${t.id}`}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/60 transition-colors"
            >
              <div
                className={`p-1.5 rounded-lg flex-shrink-0 ${
                  t.type === 'income' ?'bg-emerald-100 dark:bg-emerald-900/30' :'bg-red-100 dark:bg-red-900/30'
                }`}
                aria-hidden="true"
              >
                {t.type === 'income' ? (
                  <ArrowUpRight size={14} className="text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <ArrowDownLeft size={14} className="text-red-600 dark:text-red-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-foreground truncate">{t.description}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-xs text-muted-foreground">
                    {new Date(t.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                  <CategoryBadge category={t.category} size="sm" />
                </div>
              </div>
              <span
                className={`font-mono text-xs font-semibold tabular-nums flex-shrink-0 ${
                  t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                }`}
                aria-label={`${t.type === 'income' ? 'Income' : 'Expense'}: ${fmt(t.amount)}`}
              >
                {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}