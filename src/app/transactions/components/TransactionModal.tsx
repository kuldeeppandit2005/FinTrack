'use client';
import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useFintrackStore } from '@/store/fintrackStore';
import type { Transaction, CategoryName, TransactionType, TransactionStatus } from '@/store/fintrackStore';
import { X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
  open: boolean;
  onClose: () => void;
  editTarget: Transaction | null;
}

interface FormData {
  date: string;
  description: string;
  amount: string;
  category: CategoryName;
  type: TransactionType;
  status: TransactionStatus;
  notes: string;
}

const CATEGORIES: CategoryName[] = [
  'Housing', 'Food & Dining', 'Transportation', 'Entertainment',
  'Healthcare', 'Shopping', 'Utilities', 'Education',
  'Salary', 'Freelance', 'Investments', 'Other',
];

export default function TransactionModal({ open, onClose, editTarget }: Props) {
  const { addTransaction, updateTransaction } = useFintrackStore();
  const firstRef = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const {
    register, handleSubmit, reset, formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      date: new Date().toISOString().slice(0, 10),
      description: '',
      amount: '',
      category: 'Food & Dining',
      type: 'expense',
      status: 'cleared',
      notes: '',
    },
  });

  useEffect(() => {
    if (open) {
      if (editTarget) {
        reset({
          date: editTarget.date,
          description: editTarget.description,
          amount: String(editTarget.amount),
          category: editTarget.category,
          type: editTarget.type,
          status: editTarget.status,
          notes: editTarget.notes || '',
        });
      } else {
        reset({
          date: new Date().toISOString().slice(0, 10),
          description: '',
          amount: '',
          category: 'Food & Dining',
          type: 'expense',
          status: 'cleared',
          notes: '',
        });
      }
      document.body.style.overflow = 'hidden';
      setTimeout(() => firstRef.current?.focus(), 50);
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open, editTarget, reset]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    // TODO: Connect to backend API — POST /api/transactions or PUT /api/transactions/:id
    await new Promise((r) => setTimeout(r, 600)); // Simulated API delay
    const txn: Transaction = {
      id: editTarget ? editTarget.id : `txn-${Date.now()}`,
      date: data.date,
      description: data.description.trim(),
      amount: parseFloat(data.amount),
      category: data.category,
      type: data.type,
      status: data.status,
      notes: data.notes.trim() || undefined,
    };
    if (editTarget) {
      updateTransaction(txn);
      toast.success('Transaction updated successfully');
    } else {
      addTransaction(txn);
      toast.success('Transaction added successfully');
    }
    setSubmitting(false);
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="txn-modal-title"
    >
      <div className="absolute inset-0 bg-black/50 animate-fade-in" onClick={onClose} aria-hidden="true" />
      <div className="relative card max-w-lg w-full animate-scale-in shadow-2xl max-h-[90vh] overflow-y-auto scrollbar-thin">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 id="txn-modal-title" className="font-semibold text-base text-foreground">
            {editTarget ? 'Edit Transaction' : 'Add Transaction'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-secondary transition-colors"
            aria-label="Close modal"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate aria-label="Transaction form">
          <div className="space-y-4">
            {/* Date + Type row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="txn-date" className="block text-xs font-medium text-foreground mb-1">
                  Date <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <input
                  id="txn-date"
                  type="date"
                  {...register('date', { required: 'Date is required' })}
                  ref={(e) => {
                    register('date').ref(e);
                    (firstRef as React.MutableRefObject<HTMLInputElement | null>).current = e;
                  }}
                  className={`input-base text-sm ${errors.date ? 'border-red-500' : ''}`}
                  aria-required="true"
                  aria-describedby={errors.date ? 'txn-date-error' : undefined}
                />
                {errors.date && (
                  <p id="txn-date-error" className="text-xs text-red-500 mt-1" role="alert">{errors.date.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="txn-type" className="block text-xs font-medium text-foreground mb-1">
                  Type <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <select
                  id="txn-type"
                  {...register('type', { required: true })}
                  className="input-base text-sm"
                  aria-required="true"
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="txn-desc" className="block text-xs font-medium text-foreground mb-1">
                Description <span className="text-red-500" aria-hidden="true">*</span>
              </label>
              <p className="text-xs text-muted-foreground mb-1">What was this transaction for?</p>
              <input
                id="txn-desc"
                type="text"
                {...register('description', {
                  required: 'Description is required',
                  minLength: { value: 2, message: 'At least 2 characters required' },
                })}
                placeholder="e.g. Whole Foods Market, Monthly Salary"
                className={`input-base text-sm ${errors.description ? 'border-red-500' : ''}`}
                aria-required="true"
                aria-describedby={errors.description ? 'txn-desc-error' : undefined}
              />
              {errors.description && (
                <p id="txn-desc-error" className="text-xs text-red-500 mt-1" role="alert">{errors.description.message}</p>
              )}
            </div>

            {/* Amount + Category row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="txn-amount" className="block text-xs font-medium text-foreground mb-1">
                  Amount (USD) <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <input
                  id="txn-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  {...register('amount', {
                    required: 'Amount is required',
                    min: { value: 0.01, message: 'Must be greater than $0' },
                    validate: (v) => !isNaN(parseFloat(v)) || 'Enter a valid number',
                  })}
                  placeholder="0.00"
                  className={`input-base text-sm font-mono ${errors.amount ? 'border-red-500' : ''}`}
                  aria-required="true"
                  aria-describedby={errors.amount ? 'txn-amount-error' : undefined}
                />
                {errors.amount && (
                  <p id="txn-amount-error" className="text-xs text-red-500 mt-1" role="alert">{errors.amount.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="txn-category" className="block text-xs font-medium text-foreground mb-1">
                  Category <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <select
                  id="txn-category"
                  {...register('category', { required: true })}
                  className="input-base text-sm"
                  aria-required="true"
                >
                  {CATEGORIES.map((c) => (
                    <option key={`modal-cat-${c}`} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Status */}
            <div>
              <label htmlFor="txn-status" className="block text-xs font-medium text-foreground mb-1">Status</label>
              <p className="text-xs text-muted-foreground mb-1">Cleared transactions are confirmed; pending are awaiting settlement</p>
              <select
                id="txn-status"
                {...register('status')}
                className="input-base text-sm"
              >
                <option value="cleared">Cleared</option>
                <option value="pending">Pending</option>
              </select>
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="txn-notes" className="block text-xs font-medium text-foreground mb-1">Notes</label>
              <textarea
                id="txn-notes"
                {...register('notes')}
                rows={2}
                placeholder="Optional notes or memo..."
                className="input-base text-sm resize-none"
              />
            </div>

            {/* Required legend */}
            <p className="text-xs text-muted-foreground">
              <span className="text-red-500">*</span> Required fields
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-2 justify-end mt-5 pt-4 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary text-sm"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary text-sm min-w-[120px] justify-center"
              aria-label={editTarget ? 'Save changes' : 'Add transaction'}
            >
              {submitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                  Saving...
                </>
              ) : editTarget ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}