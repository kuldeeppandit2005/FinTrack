'use client';
import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts';
import type { Transaction, BudgetGoal, CategoryName } from '@/store/fintrackStore';

interface Props {
  transactions: Transaction[];
  budgetGoals: BudgetGoal[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; payload: { limit: number; pct: number; exceeded: boolean } }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="card shadow-lg px-3 py-2 text-xs min-w-[150px]">
      <p className="font-medium text-foreground mb-1">{label}</p>
      <div className="space-y-0.5">
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">Spent</span>
          <span className="font-mono font-semibold tabular-nums text-foreground">${payload[0].value.toFixed(0)}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">Budget</span>
          <span className="font-mono font-semibold tabular-nums text-foreground">${d.limit.toFixed(0)}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">Used</span>
          <span className={`font-mono font-semibold tabular-nums ${d.exceeded ? 'text-red-500' : 'text-emerald-600'}`}>
            {d.pct.toFixed(0)}%
          </span>
        </div>
      </div>
    </div>
  );
}

export default function BudgetVsActualChart({ transactions, budgetGoals }: Props) {
  const currentMonth = '2026-04';

  const data = useMemo(() => {
    const spentMap: Partial<Record<CategoryName, number>> = {};
    transactions
      .filter((t) => t.date.startsWith(currentMonth) && t.type === 'expense')
      .forEach((t) => { spentMap[t.category] = (spentMap[t.category] || 0) + t.amount; });

    return budgetGoals.map((g) => {
      const spent = spentMap[g.category] || 0;
      const pct = (spent / g.monthlyLimit) * 100;
      return {
        category: g.category,
        spent: Math.round(spent),
        limit: g.monthlyLimit,
        pct,
        exceeded: spent > g.monthlyLimit,
      };
    }).sort((a, b) => b.pct - a.pct);
  }, [transactions, budgetGoals]);

  if (data.length === 0) {
    return (
      <div className="card flex flex-col items-center py-12 text-center" role="region" aria-label="Budget vs actual chart">
        <p className="text-sm font-medium text-foreground">No budget goals configured</p>
        <p className="text-xs text-muted-foreground mt-1">Add budget goals on the Dashboard to see comparisons here</p>
      </div>
    );
  }

  return (
    <div className="card" role="region" aria-label="Budget vs actual spending chart">
      <div className="mb-4">
        <h2 className="font-semibold text-sm text-foreground">Budget vs Actual — April 2026</h2>
        <p className="text-xs text-muted-foreground">Amount spent per category against monthly budget limit</p>
      </div>
      <div style={{ height: `${Math.max(220, data.length * 44)}px` }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 60, left: 10, bottom: 0 }}
            barSize={14}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.15)" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fontSize: 10, fill: 'rgb(100 116 139)' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `$${v}`}
            />
            <YAxis
              type="category"
              dataKey="category"
              tick={{ fontSize: 11, fill: 'rgb(100 116 139)' }}
              tickLine={false}
              axisLine={false}
              width={100}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="spent" radius={[0, 4, 4, 0]}>
              {data.map((entry) => (
                <Cell
                  key={`bva-${entry.category}`}
                  fill={entry.exceeded ? 'rgb(239 68 68)' : entry.pct >= 80 ? 'rgb(245 158 11)' : 'rgb(13 148 136)'}
                />
              ))}
            </Bar>
            <ReferenceLine
              x={0}
              stroke="transparent"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-primary" aria-hidden="true" />
          Under budget
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" aria-hidden="true" />
          Warning (≥80%)
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-red-500" aria-hidden="true" />
          Exceeded
        </div>
      </div>
    </div>
  );
}