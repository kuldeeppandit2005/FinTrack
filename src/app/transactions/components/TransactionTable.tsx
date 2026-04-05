'use client';
import React, { useCallback } from 'react';
import type { Transaction } from '@/store/fintrackStore';
import type { SortField, SortDir } from './TransactionsClient';
import CategoryBadge from '@/components/ui/CategoryBadge';
import StatusBadge from '@/components/ui/StatusBadge';
import { ChevronUp, ChevronDown, ChevronsUpDown, Edit2, Trash2, ArrowUpRight, ArrowDownLeft, ArrowLeftRight } from 'lucide-react';
import { useFintrackStore } from '@/store/fintrackStore';
import { toast } from 'sonner';
import ConfirmModal from '@/components/ui/ConfirmModal';

interface Props {
  transactions: Transaction[];
  allFiltered: Transaction[];
  sortField: SortField;
  sortDir: SortDir;
  onSort: (f: SortField) => void;
  page: number;
  perPage: number;
  totalPages: number;
  totalCount: number;
  onPageChange: (p: number) => void;
  onPerPageChange: (v: number) => void;
  selectedIds: Set<string>;
  onSelectionChange: (ids: Set<string>) => void;
  onEdit: (t: Transaction) => void;
  role: string;
}

function SortIcon({ field, sortField, sortDir }: { field: SortField; sortField: SortField; sortDir: SortDir }) {
  if (sortField !== field) return <ChevronsUpDown size={13} className="text-muted-foreground/40" aria-hidden="true" />;
  return sortDir === 'asc'
    ? <ChevronUp size={13} className="text-primary" aria-hidden="true" />
    : <ChevronDown size={13} className="text-primary" aria-hidden="true" />;
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

export default function TransactionTable({
  transactions, allFiltered, sortField, sortDir, onSort,
  page, perPage, totalPages, totalCount, onPageChange, onPerPageChange,
  selectedIds, onSelectionChange, onEdit, role,
}: Props) {
  const { deleteTransaction } = useFintrackStore();
  const [deleteTarget, setDeleteTarget] = React.useState<string | null>(null);

  const allPageIds = transactions.map((t) => t.id);
  const allSelected = allPageIds.length > 0 && allPageIds.every((id) => selectedIds.has(id));

  const toggleAll = () => {
    if (allSelected) {
      const next = new Set(selectedIds);
      allPageIds.forEach((id) => next.delete(id));
      onSelectionChange(next);
    } else {
      const next = new Set(selectedIds);
      allPageIds.forEach((id) => next.add(id));
      onSelectionChange(next);
    }
  };

  const toggleOne = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelectionChange(next);
  };

  const handleBulkDelete = useCallback(() => {
    const count = selectedIds.size;
    selectedIds.forEach((id) => deleteTransaction(id));
    onSelectionChange(new Set());
    toast.success(`${count} transaction${count > 1 ? 's' : ''} deleted`);
  }, [selectedIds, deleteTransaction, onSelectionChange]);

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteTransaction(deleteTarget);
    setDeleteTarget(null);
    toast.success('Transaction deleted');
  };

  const pageNumbers = Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
    if (totalPages <= 7) return i + 1;
    if (page <= 4) return i + 1;
    if (page >= totalPages - 3) return totalPages - 6 + i;
    return page - 3 + i;
  });

  return (
    <div className="card p-0 overflow-hidden" role="region" aria-label="Transactions table">
      {/* Bulk action bar */}
      {selectedIds.size > 0 && (
        <div
          className="flex items-center gap-3 px-4 py-2.5 border-b border-border bg-primary/5 animate-slide-up"
          role="toolbar"
          aria-label="Bulk actions"
        >
          <span className="text-xs font-medium text-primary">{selectedIds.size} selected</span>
          {role === 'admin' && (
            <button
              onClick={handleBulkDelete}
              className="flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700 px-2.5 py-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              aria-label={`Delete ${selectedIds.size} selected transactions`}
            >
              <Trash2 size={13} aria-hidden="true" />
              Delete selected
            </button>
          )}
          <button
            onClick={() => onSelectionChange(new Set())}
            className="ml-auto text-xs text-muted-foreground hover:text-foreground"
            aria-label="Clear selection"
          >
            Clear
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm" role="grid" aria-label="Transaction list">
          <thead>
            <tr className="border-b border-border" style={{ backgroundColor: 'rgb(var(--secondary))' }}>
              {role === 'admin' && (
                <th className="w-10 px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="rounded accent-primary w-3.5 h-3.5"
                    aria-label="Select all transactions on this page"
                  />
                </th>
              )}
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => onSort('date')}
                  className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Sort by date"
                >
                  Date <SortIcon field="date" sortField={sortField} sortDir={sortDir} />
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => onSort('description')}
                  className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Sort by description"
                >
                  Description <SortIcon field="description" sortField={sortField} sortDir={sortDir} />
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => onSort('category')}
                  className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Sort by category"
                >
                  Category <SortIcon field="category" sortField={sortField} sortDir={sortDir} />
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Type</span>
              </th>
              <th className="px-4 py-3 text-right">
                <button
                  onClick={() => onSort('amount')}
                  className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors ml-auto"
                  aria-label="Sort by amount"
                >
                  Amount <SortIcon field="amount" sortField={sortField} sortDir={sortDir} />
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</span>
              </th>
              {role === 'admin' && (
                <th className="px-4 py-3 text-right">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={role === 'admin' ? 8 : 6} className="px-4 py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <ArrowLeftRight size={28} className="text-muted-foreground" aria-hidden="true" />
                    <p className="text-sm font-medium text-foreground">No transactions match your filters</p>
                    <p className="text-xs text-muted-foreground">Try adjusting or resetting the filter criteria above</p>
                  </div>
                </td>
              </tr>
            ) : (
              transactions.map((t, rowIdx) => (
                <tr
                  key={`row-${t.id}`}
                  className={`border-b border-border last:border-0 transition-colors hover:bg-secondary/50 ${
                    rowIdx % 2 === 0 ? '' : 'bg-muted/30'
                  } ${selectedIds.has(t.id) ? 'bg-primary/5' : ''}`}
                  aria-selected={selectedIds.has(t.id)}
                >
                  {role === 'admin' && (
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(t.id)}
                        onChange={() => toggleOne(t.id)}
                        className="rounded accent-primary w-3.5 h-3.5"
                        aria-label={`Select transaction: ${t.description}`}
                      />
                    </td>
                  )}
                  <td className="px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">
                    {new Date(t.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-medium text-foreground max-w-[200px] block truncate" title={t.description}>
                      {t.description}
                    </span>
                    {t.notes && (
                      <span className="text-xs text-muted-foreground block truncate max-w-[200px]">{t.notes}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <CategoryBadge category={t.category} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {t.type === 'income' ? (
                        <ArrowUpRight size={13} className="text-emerald-500" aria-hidden="true" />
                      ) : (
                        <ArrowDownLeft size={13} className="text-red-500" aria-hidden="true" />
                      )}
                      <span className={`text-xs font-medium capitalize ${t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                        {t.type}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className={`font-mono text-sm font-semibold tabular-nums ${
                        t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={t.status} />
                  </td>
                  {role === 'admin' && (
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => onEdit(t)}
                          className="p-1.5 rounded-lg hover:bg-secondary transition-colors"
                          aria-label={`Edit transaction: ${t.description}`}
                          title="Edit transaction"
                        >
                          <Edit2 size={14} className="text-muted-foreground hover:text-foreground" aria-hidden="true" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(t.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          aria-label={`Delete transaction: ${t.description}`}
                          title="Delete transaction — this cannot be undone"
                        >
                          <Trash2 size={14} className="text-muted-foreground hover:text-red-500" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalCount > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-border">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Rows per page:</span>
            <select
              value={perPage}
              onChange={(e) => onPerPageChange(Number(e.target.value))}
              className="input-base text-xs py-1 px-2 w-16"
              aria-label="Rows per page"
            >
              {[10, 20, 50].map((v) => (
                <option key={`perpage-${v}`} value={v}>{v}</option>
              ))}
            </select>
            <span>
              {(page - 1) * perPage + 1}–{Math.min(page * perPage, totalCount)} of {totalCount}
            </span>
          </div>

          <div className="flex items-center gap-1" role="navigation" aria-label="Pagination">
            <button
              onClick={() => onPageChange(page - 1)}
              disabled={page === 1}
              className="px-2 py-1 text-xs rounded-lg border border-border hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              aria-label="Previous page"
            >
              Prev
            </button>
            {pageNumbers.map((n) => (
              <button
                key={`page-${n}`}
                onClick={() => onPageChange(n)}
                className={`w-7 h-7 text-xs rounded-lg transition-colors ${
                  page === n
                    ? 'bg-primary text-primary-foreground font-semibold'
                    : 'hover:bg-secondary border border-border text-muted-foreground'
                }`}
                aria-label={`Go to page ${n}`}
                aria-current={page === n ? 'page' : undefined}
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => onPageChange(page + 1)}
              disabled={page === totalPages}
              className="px-2 py-1 text-xs rounded-lg border border-border hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              aria-label="Next page"
            >
              Next
            </button>
          </div>
        </div>
      )}

      <ConfirmModal
        open={deleteTarget !== null}
        title="Delete Transaction"
        description="This will permanently remove this transaction from your records. This cannot be undone."
        confirmLabel="Delete Transaction"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        destructive
      />
    </div>
  );
}