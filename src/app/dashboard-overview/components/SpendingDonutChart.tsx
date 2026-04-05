'use client';
import React, { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer,  } from 'recharts';
import type { Transaction, CategoryName } from '@/store/fintrackStore';
import { CATEGORY_CHART_COLORS } from '@/components/ui/CategoryBadge';

interface Props {
  transactions: Transaction[];
  currentMonth: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; payload: { pct: number } }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="card shadow-lg px-3 py-2 text-xs min-w-[140px]">
      <p className="font-medium text-foreground">{item.name}</p>
      <p className="font-mono font-semibold text-foreground mt-0.5">
        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.value)}
      </p>
      <p className="text-muted-foreground">{item.payload.pct.toFixed(1)}% of total</p>
    </div>
  );
}

export default function SpendingDonutChart({ transactions, currentMonth }: Props) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const data = useMemo(() => {
    const expenses = transactions.filter(
      (t) => t.date.startsWith(currentMonth) && t.type === 'expense'
    );
    const totals: Partial<Record<CategoryName, number>> = {};
    for (const t of expenses) {
      totals[t.category] = (totals[t.category] || 0) + t.amount;
    }
    const total = Object.values(totals).reduce((s, v) => s + (v || 0), 0);
    return Object.entries(totals)
      .map(([cat, amt]) => ({
        name: cat,
        value: amt || 0,
        pct: total > 0 ? ((amt || 0) / total) * 100 : 0,
        color: CATEGORY_CHART_COLORS[cat as CategoryName] || '#64748b',
      }))
      .sort((a, b) => b.value - a.value);
  }, [transactions, currentMonth]);

  return (
    <div className="card h-full" role="region" aria-label="Monthly spending breakdown by category">
      <div className="mb-4">
        <h2 className="font-semibold text-sm text-foreground">Spending Breakdown</h2>
        <p className="text-xs text-muted-foreground">April 2026 by category</p>
      </div>
      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={70}
              paddingAngle={2}
              dataKey="value"
              onMouseEnter={(_, index) => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${entry.name}`}
                  fill={entry.color}
                  opacity={activeIndex === null || activeIndex === index ? 1 : 0.5}
                  stroke="none"
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-1.5 mt-2">
        {data.slice(0, 5).map((item) => (
          <div key={`legend-${item.name}`} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} aria-hidden="true" />
              <span className="text-muted-foreground truncate max-w-[100px]">{item.name}</span>
            </div>
            <span className="font-mono font-medium tabular-nums text-foreground">
              ${item.value.toFixed(0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}