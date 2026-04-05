'use client';
import React, { useMemo, useState, useCallback } from 'react';
import { useFintrackStore } from '@/store/fintrackStore';
import TransactionFilters from './TransactionFilters';
import TransactionTable from './TransactionTable';
import TransactionModal from './TransactionModal';
import ExportMenu from './ExportMenu';
import { Plus } from 'lucide-react';
import type { Transaction } from '@/store/fintrackStore';

export type SortField = 'date' | 'amount' | 'description' | 'category';
export type SortDir = 'asc' | 'desc';

export interface FilterState {
  search: string;
  type: 'all' | 'income' | 'expense';
  category: string;
  status: 'all' | 'cleared' | 'pending';
  dateFrom: string;
  dateTo: string;
}

const INITIAL_FILTERS: FilterState = {
  search: '',
  type: 'all',
  category: 'all',
  status: 'all',
  dateFrom: '',
  dateTo: '',
};

export default function TransactionsClient() {
  const { transactions, role } = useFintrackStore();
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Transaction | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    let result = [...transactions];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      );
    }
    if (filters.type !== 'all') result = result.filter((t) => t.type === filters.type);
    if (filters.category !== 'all') result = result.filter((t) => t.category === filters.category);
    if (filters.status !== 'all') result = result.filter((t) => t.status === filters.status);
    if (filters.dateFrom) result = result.filter((t) => t.date >= filters.dateFrom);
    if (filters.dateTo) result = result.filter((t) => t.date <= filters.dateTo);

    result.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'date') cmp = a.date.localeCompare(b.date);
      else if (sortField === 'amount') cmp = a.amount - b.amount;
      else if (sortField === 'description') cmp = a.description.localeCompare(b.description);
      else if (sortField === 'category') cmp = a.category.localeCompare(b.category);
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [transactions, filters, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const handleSort = useCallback((field: SortField) => {
    if (sortField === field) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortField(field); setSortDir('desc'); }
    setPage(1);
  }, [sortField]);

  const handleFilterChange = useCallback((f: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...f }));
    setPage(1);
    setSelectedIds(new Set());
  }, []);

  const handleEdit = useCallback((t: Transaction) => {
    setEditTarget(t);
    setModalOpen(true);
  }, []);

  const handleAddNew = useCallback(() => {
    setEditTarget(null);
    setModalOpen(true);
  }, []);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Transactions</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {filtered.length} of {transactions.length} records
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <ExportMenu transactions={filtered} />
          {role === 'admin' && (
            <button onClick={handleAddNew} className="btn-primary text-sm" aria-label="Add new transaction">
              <Plus size={16} aria-hidden="true" />
              Add Transaction
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <TransactionFilters
        filters={filters}
        transactions={transactions}
        onChange={handleFilterChange}
        onReset={() => handleFilterChange(INITIAL_FILTERS)}
      />

      {/* Table */}
      <TransactionTable
        transactions={paginated}
        allFiltered={filtered}
        sortField={sortField}
        sortDir={sortDir}
        onSort={handleSort}
        page={page}
        perPage={perPage}
        totalPages={totalPages}
        totalCount={filtered.length}
        onPageChange={setPage}
        onPerPageChange={(v) => { setPerPage(v); setPage(1); }}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        onEdit={handleEdit}
        role={role}
      />

      {/* Modal */}
      <TransactionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editTarget={editTarget}
      />
    </div>
  );
}