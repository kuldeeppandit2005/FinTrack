'use client';
import React from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import type { Transaction, CategoryName } from '@/store/fintrackStore';
import type { FilterState } from './TransactionsClient';

interface Props {
  filters: FilterState;
  transactions: Transaction[];
  onChange: (f: Partial<FilterState>) => void;
  onReset: () => void;
}

const CATEGORIES: CategoryName[] = [
  'Housing', 'Food & Dining', 'Transportation', 'Entertainment',
  'Healthcare', 'Shopping', 'Utilities', 'Education',
  'Salary', 'Freelance', 'Investments', 'Other',
];

export default function TransactionFilters({ filters, onChange, onReset }: Props) {
  const hasActive =
    filters.search || filters.type !== 'all' || filters.category !== 'all' ||
    filters.status !== 'all' || filters.dateFrom || filters.dateTo;

  return (
    <div className="card" role="search" aria-label="Transaction filters">
      <div className="flex items-center gap-2 mb-3">
        <SlidersHorizontal size={15} className="text-muted-foreground" aria-hidden="true" />
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Filters</span>
        {hasActive && (
          <button
            onClick={onReset}
            className="ml-auto flex items-center gap-1 text-xs text-primary hover:underline"
            aria-label="Reset all filters"
          >
            <X size={12} aria-hidden="true" />
            Reset
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 2xl:grid-cols-6 gap-3">
        {/* Search */}
        <div className="relative xl:col-span-2 2xl:col-span-2">
          <label htmlFor="txn-search" className="sr-only">Search transactions</label>
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            id="txn-search"
            type="search"
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="Search description or category..."
            className="input-base pl-9 text-sm"
            aria-label="Search transactions by description or category"
          />
        </div>

        {/* Type */}
        <div>
          <label htmlFor="txn-type" className="sr-only">Filter by type</label>
          <select
            id="txn-type"
            value={filters.type}
            onChange={(e) => onChange({ type: e.target.value as FilterState['type'] })}
            className="input-base text-sm"
            aria-label="Filter by transaction type"
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        {/* Category */}
        <div>
          <label htmlFor="txn-category" className="sr-only">Filter by category</label>
          <select
            id="txn-category"
            value={filters.category}
            onChange={(e) => onChange({ category: e.target.value })}
            className="input-base text-sm"
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={`cat-filter-${c}`} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Status */}
        <div>
          <label htmlFor="txn-status" className="sr-only">Filter by status</label>
          <select
            id="txn-status"
            value={filters.status}
            onChange={(e) => onChange({ status: e.target.value as FilterState['status'] })}
            className="input-base text-sm"
            aria-label="Filter by transaction status"
          >
            <option value="all">All Statuses</option>
            <option value="cleared">Cleared</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        {/* Date range */}
        <div className="flex gap-2 sm:col-span-2 xl:col-span-1 2xl:col-span-1">
          <div className="flex-1">
            <label htmlFor="txn-date-from" className="sr-only">From date</label>
            <input
              id="txn-date-from"
              type="date"
              value={filters.dateFrom}
              onChange={(e) => onChange({ dateFrom: e.target.value })}
              className="input-base text-sm"
              aria-label="Filter from date"
            />
          </div>
          <div className="flex-1">
            <label htmlFor="txn-date-to" className="sr-only">To date</label>
            <input
              id="txn-date-to"
              type="date"
              value={filters.dateTo}
              onChange={(e) => onChange({ dateTo: e.target.value })}
              className="input-base text-sm"
              aria-label="Filter to date"
            />
          </div>
        </div>
      </div>
    </div>
  );
}