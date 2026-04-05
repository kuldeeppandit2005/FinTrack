'use client';
import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { Transaction } from '@/store/fintrackStore';
import { BarChart2 } from 'lucide-react';

interface Props {
  transactions: Transaction[];
}

const MONTHS = [
  { key: '2026-02', label: 'Feb' },
  { key: '2026-03', label: 'Mar' },
  { key: '2026-04', label: 'Apr' },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="card shadow-lg px-3 py-2 text-xs min-w-[140px]">
      <p className="font-medium text-foreground mb-1.5">{label}</p>
      {payload.map((p) => (
        <div key={`tt-${p.name}`} className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} aria-hidden="true" />
            <span className="text-muted-foreground">{p.name}</span>
          </div>
          <span className="font-mono font-semibold tabular-nums text-foreground">
            ${p.value.toFixed(0)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function MonthlyComparisonChart({ transactions }: Props) {
  const data = useMemo(() => {
    return MONTHS.map(({ key, label }) => {
      const income = transactions
        .filter((t) => t.date.startsWith(key) && t.type === 'income')
        .reduce((s, t) => s + t.amount, 0);
      const expenses = transactions
        .filter((t) => t.date.startsWith(key) && t.type === 'expense')
        .reduce((s, t) => s + t.amount, 0);
      return { month: label, Income: Math.round(income), Expenses: Math.round(expenses) };
    });
  }, [transactions]);

  return (
    <div className="card hover:shadow-md transition-shadow duration-200" role="region" aria-label="Monthly income vs expenses comparison chart">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <div className="p-1.5 rounded-lg bg-primary/10">
              <BarChart2 size={13} className="text-primary" />
            </div>
            <h2 className="font-semibold text-sm text-foreground">Income vs Expenses</h2>
          </div>
          <p className="text-xs text-muted-foreground pl-7">Month-over-month comparison</p>
        </div>
        <div className="flex gap-1.5">
          {data.map(d => (
            <div key={d.month} className="text-center">
              <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${d.Income > d.Expenses ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'}`}>
                {d.month}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="h-60">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.15)" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 12, fill: 'rgb(100 116 139)' }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: 'rgb(100 116 139)' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              width={40}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }}
              iconType="circle"
              iconSize={8}
            />
            <Bar dataKey="Income" fill="rgb(16 185 129)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Expenses" fill="rgb(239 68 68)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}