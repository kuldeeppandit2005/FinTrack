'use client';
import React, { useState } from 'react';
import { Lightbulb, ChevronLeft, ChevronRight, TrendingUp, ShieldCheck, PiggyBank, BarChart2, Wallet } from 'lucide-react';
import Icon from '@/components/ui/AppIcon';


const tips = [
  {
    icon: PiggyBank,
    color: 'text-emerald-500',
    bg: 'bg-emerald-100 dark:bg-emerald-900/30',
    title: 'Follow the 50/30/20 Rule',
    body: 'Allocate 50% of income to needs, 30% to wants, and 20% to savings & debt repayment for a balanced budget.',
  },
  {
    icon: ShieldCheck,
    color: 'text-blue-500',
    bg: 'bg-blue-100 dark:bg-blue-900/30',
    title: 'Build an Emergency Fund',
    body: 'Aim to save 3–6 months of living expenses in a liquid account to protect against unexpected events.',
  },
  {
    icon: TrendingUp,
    color: 'text-violet-500',
    bg: 'bg-violet-100 dark:bg-violet-900/30',
    title: 'Invest Early & Consistently',
    body: 'Starting early lets compound interest work in your favour. Even small, regular contributions grow significantly over time.',
  },
  {
    icon: BarChart2,
    color: 'text-amber-500',
    bg: 'bg-amber-100 dark:bg-amber-900/30',
    title: 'Review Subscriptions Monthly',
    body: 'Cancel unused subscriptions. Small recurring charges add up — a monthly audit can free up surprising amounts of cash.',
  },
  {
    icon: Wallet,
    color: 'text-rose-500',
    bg: 'bg-rose-100 dark:bg-rose-900/30',
    title: 'Pay Yourself First',
    body: 'Automate savings transfers on payday before spending. Treating savings as a non-negotiable expense builds wealth faster.',
  },
];

export default function FinancialTipsWidget() {
  const [index, setIndex] = useState(0);
  const tip = tips?.[index];
  const Icon = tip?.icon;

  return (
    <div className="card flex flex-col gap-3" role="region" aria-label="Financial tip of the day">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Lightbulb size={15} className="text-amber-500" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Financial Tip</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIndex((i) => (i - 1 + tips?.length) % tips?.length)}
            className="p-1 rounded-md hover:bg-secondary transition-colors"
            aria-label="Previous tip"
          >
            <ChevronLeft size={14} className="text-muted-foreground" />
          </button>
          <span className="text-xs text-muted-foreground tabular-nums">{index + 1}/{tips?.length}</span>
          <button
            onClick={() => setIndex((i) => (i + 1) % tips?.length)}
            className="p-1 rounded-md hover:bg-secondary transition-colors"
            aria-label="Next tip"
          >
            <ChevronRight size={14} className="text-muted-foreground" />
          </button>
        </div>
      </div>
      <div className="flex items-start gap-3">
        <div className={`p-2.5 rounded-xl flex-shrink-0 ${tip?.bg}`}>
          <Icon size={20} className={tip?.color} aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">{tip?.title}</p>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{tip?.body}</p>
        </div>
      </div>
      {/* Dot indicators */}
      <div className="flex items-center gap-1.5 mt-1" aria-hidden="true">
        {tips?.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === index ? 'w-4 bg-primary' : 'w-1.5 bg-secondary'
            }`}
            aria-label={`Go to tip ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
