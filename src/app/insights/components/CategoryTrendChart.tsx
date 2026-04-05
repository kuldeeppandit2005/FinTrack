'use client';
import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { Transaction, CategoryName } from '@/store/fintrackStore';
import { CATEGORY_CHART_COLORS } from '@/components/ui/CategoryBadge';
import { TrendingUp } from 'lucide-react';

interface Props {
  transactions: Transaction[];
}

const MONTHS = [
  { key: '2026-02', label: 'Feb' },
  { key: '2026-03', label: 'Mar' },
  { key: '2026-04', label: 'Apr' },
];

const TOP_CATEGORIES: CategoryName[] = ['Food & Dining', 'Housing', 'Transportation', 'Entertainment', 'Shopping'];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="card shadow-lg px-3 py-2 text-xs min-w-[160px]">
      <p className="font-medium text-foreground mb-1.5">{label}</p>
      {payload.map((p) => (
        <div key={`cattt-${p.name}`} className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} aria-hidden="true" />
            <span className="text-muted-foreground truncate max-w-[90px]">{p.name}</span>
          </div>
          <span className="font-mono font-semibold tabular-nums text-foreground">${p.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function CategoryTrendChart({ transactions }: Props) {
  const data = useMemo(() => {
    return MONTHS.map(({ key, label }) => {
      const row: Record<string, string | number> = { month: label };
      TOP_CATEGORIES.forEach((cat) => {
        row[cat] = Math.round(
          transactions
            .filter((t) => t.date.startsWith(key) && t.type === 'expense' && t.category === cat)
            .reduce((s, t) => s + t.amount, 0)
        );
      });
      return row;
    });
  }, [transactions]);

  return (
    <div className="card hover:shadow-md transition-shadow duration-200" role="region" aria-label="Category spending trend chart">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <div className="p-1.5 rounded-lg bg-purple-500/10">
              <TrendingUp size={13} className="text-purple-600 dark:text-purple-400" />
            </div>
            <h2 className="font-semibold text-sm text-foreground">Category Trends</h2>
          </div>
          <p className="text-xs text-muted-foreground pl-7">Top 5 expense categories over 3 months</p>
        </div>
        <div className="flex flex-wrap gap-1 max-w-[140px] justify-end">
          {TOP_CATEGORIES.map(cat => (
            <span
              key={cat}
              className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full border"
              style={{
                borderColor: `${CATEGORY_CHART_COLORS[cat]}40`,
                backgroundColor: `${CATEGORY_CHART_COLORS[cat]}15`,
                color: CATEGORY_CHART_COLORS[cat],
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: CATEGORY_CHART_COLORS[cat] }} />
              {cat.split(' ')[0]}
            </span>
          ))}
        </div>
      </div>
      <div className="h-60">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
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
              tickFormatter={(v) => `$${v}`}
              width={42}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
              iconType="circle"
              iconSize={7}
            />
            {TOP_CATEGORIES.map((cat) => (
              <Line
                key={`line-${cat}`}
                type="monotone"
                dataKey={cat}
                stroke={CATEGORY_CHART_COLORS[cat]}
                strokeWidth={2.5}
                dot={{ r: 4, fill: CATEGORY_CHART_COLORS[cat], stroke: 'white', strokeWidth: 2 }}
                activeDot={{ r: 6, strokeWidth: 2 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}