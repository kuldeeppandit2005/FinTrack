'use client';

import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import type { Transaction } from '@/store/fintrackStore';

interface Props {
  transactions: Transaction[];
}

function buildDailyData(transactions: Transaction[]) {
  const days: { date: string; label: string; balance: number }[] = [];
  const sorted = [...transactions].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  const start = new Date('2026-03-07');
  let running = 4200;

  for (let i = 0; i < 30; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);

    const iso = d.toISOString().slice(0, 10);
    const dayTxns = sorted.filter((t) => t.date === iso);

    for (const t of dayTxns) {
      running += t.type === 'income' ? t.amount : -t.amount;
    }

    days.push({
      date: iso,
      label: `${d.toLocaleString('en-US', { month: 'short' })} ${d.getDate()}`,
      balance: Math.round(running * 100) / 100,
    });
  }

  return days;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;

  const val = Number(payload[0].value);

  return (
    <div className="card shadow-lg px-3 py-2 text-xs min-w-[120px]">
      <p className="text-muted-foreground mb-1">{label}</p>
      <p
        className={`font-mono font-semibold tabular-nums ${
          val >= 0 ? 'text-emerald-600' : 'text-red-500'
        }`}
      >
        {new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
        }).format(val)}
      </p>
    </div>
  );
}

export default function BalanceTrendChart({ transactions }: Props) {
  const data = useMemo(() => buildDailyData(transactions), [transactions]);

  return (
    <div
      className="card h-full"
      role="region"
      aria-label="30-day balance trend chart"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-semibold text-sm text-foreground">
            Balance Trend
          </h2>
          <p className="text-xs text-muted-foreground">Last 30 days</p>
        </div>
      </div>

      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 4, right: 8, left: 8, bottom: 0 }}
          >
            {/* SVG gradient (no import needed) */}
            <defs>
              <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="rgb(13 148 136)"
                  stopOpacity={0.25}
                />
                <stop
                  offset="95%"
                  stopColor="rgb(13 148 136)"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(100,116,139,0.15)"
              vertical={false}
            />

            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: 'rgb(100 116 139)' }}
              tickLine={false}
              axisLine={false}
              interval={4}
            />

            <YAxis
              tick={{ fontSize: 10, fill: 'rgb(100 116 139)' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              width={40}
            />

            <Tooltip content={<CustomTooltip />} />

            <ReferenceLine
              y={0}
              stroke="rgb(239 68 68)"
              strokeDasharray="4 2"
              strokeWidth={1}
            />

            <Area
              type="monotone"
              dataKey="balance"
              stroke="rgb(13 148 136)"
              strokeWidth={2}
              fill="url(#balanceGrad)"
              dot={false}
              activeDot={{
                r: 4,
                fill: 'rgb(13 148 136)',
                stroke: 'white',
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}