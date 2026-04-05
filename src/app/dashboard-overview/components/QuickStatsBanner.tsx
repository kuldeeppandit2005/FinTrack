'use client';
import React from 'react';
import { ArrowUpRight, ArrowDownLeft, Flame, CalendarDays } from 'lucide-react';
import type { Transaction } from '@/store/fintrackStore';
import Icon from '@/components/ui/AppIcon';


interface Props {
  transactions: Transaction[];
  currentMonth: string;
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
}

export default function QuickStatsBanner({ transactions, currentMonth }: Props) {
  const monthlyExpenses = transactions.filter(
    (t) => t.date.startsWith(currentMonth) && t.type === 'expense'
  );

  // Largest single expense this month
  const largest = monthlyExpenses.reduce<Transaction | null>(
    (max, t) => (!max || t.amount > max.amount ? t : max),
    null
  );

  // Top spending category
  const catMap: Record<string, number> = {};
  monthlyExpenses.forEach((t) => {
    catMap[t.category] = (catMap[t.category] || 0) + t.amount;
  });
  const topCat = Object.entries(catMap).sort((a, b) => b[1] - a[1])[0];

  // Days left in month
  const today = new Date();
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const daysLeft = lastDay - today.getDate();

  // Income transactions count
  const incomeCount = transactions.filter(
    (t) => t.date.startsWith(currentMonth) && t.type === 'income'
  ).length;

  const stats = [
    {
      icon: ArrowDownLeft,
      iconBg: 'bg-red-100 dark:bg-red-900/30',
      iconColor: 'text-red-500',
      label: 'Largest Expense',
      value: largest ? fmt(largest.amount) : '—',
      sub: largest ? largest.description : 'No expenses yet',
    },
    {
      icon: Flame,
      iconBg: 'bg-amber-100 dark:bg-amber-900/30',
      iconColor: 'text-amber-500',
      label: 'Top Category',
      value: topCat ? topCat[0] : '—',
      sub: topCat ? `${fmt(topCat[1])} spent` : 'No data',
    },
    {
      icon: CalendarDays,
      iconBg: 'bg-blue-100 dark:bg-blue-900/30',
      iconColor: 'text-blue-500',
      label: 'Days Left in Month',
      value: `${daysLeft}d`,
      sub: 'Until month end',
    },
    {
      icon: ArrowUpRight,
      iconBg: 'bg-emerald-100 dark:bg-emerald-900/30',
      iconColor: 'text-emerald-500',
      label: 'Income Sources',
      value: `${incomeCount}`,
      sub: incomeCount === 1 ? 'transaction' : 'transactions',
    },
  ];

  return (
    <div
      className="grid grid-cols-2 lg:grid-cols-4 gap-3"
      role="region"
      aria-label="Quick financial stats"
    >
      {stats.map((s) => {
        const Icon = s.icon;
        return (
          <div
            key={s.label}
            className="card flex items-center gap-3 py-3"
          >
            <div className={`p-2 rounded-lg flex-shrink-0 ${s.iconBg}`}>
              <Icon size={16} className={s.iconColor} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground truncate">{s.label}</p>
              <p className="text-sm font-bold text-foreground truncate">{s.value}</p>
              <p className="text-xs text-muted-foreground truncate">{s.sub}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
