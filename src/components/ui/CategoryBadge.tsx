import React from 'react';
import type { CategoryName } from '@/store/fintrackStore';

const CATEGORY_COLORS: Record<CategoryName, { bg: string; text: string }> = {
  Housing: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-400' },
  'Food & Dining': { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400' },
  Transportation: { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-400' },
  Entertainment: { bg: 'bg-pink-100 dark:bg-pink-900/30', text: 'text-pink-700 dark:text-pink-400' },
  Healthcare: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400' },
  Shopping: { bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400' },
  Utilities: { bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-700 dark:text-gray-400' },
  Education: { bg: 'bg-indigo-100 dark:bg-indigo-900/30', text: 'text-indigo-700 dark:text-indigo-400' },
  Salary: { bg: 'bg-teal-100 dark:bg-teal-900/30', text: 'text-teal-700 dark:text-teal-400' },
  Freelance: { bg: 'bg-cyan-100 dark:bg-cyan-900/30', text: 'text-cyan-700 dark:text-cyan-400' },
  Investments: { bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-400' },
  Other: { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-700 dark:text-slate-400' },
};

export const CATEGORY_CHART_COLORS: Record<CategoryName, string> = {
  Housing: '#3b82f6',
  'Food & Dining': '#f97316',
  Transportation: '#a855f7',
  Entertainment: '#ec4899',
  Healthcare: '#ef4444',
  Shopping: '#eab308',
  Utilities: '#6b7280',
  Education: '#6366f1',
  Salary: '#14b8a6',
  Freelance: '#06b6d4',
  Investments: '#10b981',
  Other: '#64748b',
};

interface CategoryBadgeProps {
  category: CategoryName;
  size?: 'sm' | 'md';
}

export default function CategoryBadge({ category, size = 'md' }: CategoryBadgeProps) {
  const colors = CATEGORY_COLORS[category] || CATEGORY_COLORS['Other'];
  return (
    <span
      className={`badge ${colors.bg} ${colors.text} ${size === 'sm' ? 'text-xs px-1.5 py-0.5' : 'text-xs px-2 py-0.5'}`}
      aria-label={`Category: ${category}`}
    >
      {category}
    </span>
  );
}