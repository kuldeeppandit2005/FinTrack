'use client';
import React, { useMemo, useState } from 'react';
import { useFintrackStore } from '@/store/fintrackStore';
import type { Transaction, CategoryName } from '@/store/fintrackStore';
import { Target, AlertTriangle, CheckCircle, Edit2, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import ConfirmModal from '@/components/ui/ConfirmModal';

interface Props {
  transactions: Transaction[];
  currentMonth: string;
}

function BudgetProgressBar({ spent, limit }: { spent: number; limit: number }) {
  const pct = Math.min((spent / limit) * 100, 100);
  const isExceeded = spent > limit;
  const isWarning = pct >= 80 && !isExceeded;

  return (
    <div className="w-full bg-secondary rounded-full h-1.5" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div
        className={`h-1.5 rounded-full transition-all duration-500 ${
          isExceeded ? 'bg-red-500' : isWarning ? 'bg-amber-500' : 'bg-primary'
        }`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

const ALL_EXPENSE_CATEGORIES: CategoryName[] = [
  'Housing', 'Food & Dining', 'Transportation', 'Entertainment',
  'Healthcare', 'Shopping', 'Utilities', 'Education', 'Other',
];

export default function BudgetGoalsSection({ transactions, currentMonth }: Props) {
  const { budgetGoals, setBudgetGoal, deleteBudgetGoal, role } = useFintrackStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLimit, setEditLimit] = useState('');
  const [addingNew, setAddingNew] = useState(false);
  const [newCat, setNewCat] = useState<CategoryName>('Food & Dining');
  const [newLimit, setNewLimit] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const spentByCategory = useMemo(() => {
    const map: Partial<Record<CategoryName, number>> = {};
    transactions
      .filter((t) => t.date.startsWith(currentMonth) && t.type === 'expense')
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return map;
  }, [transactions, currentMonth]);

  const handleSaveEdit = (id: string, category: CategoryName) => {
    const val = parseFloat(editLimit);
    if (isNaN(val) || val <= 0) {
      toast.error('Enter a valid budget amount');
      return;
    }
    setBudgetGoal({ id, category, monthlyLimit: val });
    setEditingId(null);
    toast.success(`Budget for ${category} updated`);
  };

  const handleAddNew = () => {
    const val = parseFloat(newLimit);
    if (isNaN(val) || val <= 0) {
      toast.error('Enter a valid budget limit');
      return;
    }
    const exists = budgetGoals.find((g) => g.category === newCat);
    if (exists) {
      toast.error(`Budget for ${newCat} already exists`);
      return;
    }
    setBudgetGoal({ id: `goal-${Date.now()}`, category: newCat, monthlyLimit: val });
    setAddingNew(false);
    setNewLimit('');
    toast.success(`Budget goal set for ${newCat}`);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const goal = budgetGoals.find((g) => g.id === deleteTarget);
    deleteBudgetGoal(deleteTarget);
    setDeleteTarget(null);
    toast.success(`Budget goal for ${goal?.category} removed`);
  };

  return (
    <div className="card" role="region" aria-label="Budget goals">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-semibold text-sm text-foreground">Budget Goals</h2>
          <p className="text-xs text-muted-foreground">April 2026 progress</p>
        </div>
        {role === 'admin' && (
          <button
            onClick={() => setAddingNew(true)}
            className="btn-secondary text-xs px-2.5 py-1.5"
            aria-label="Add new budget goal"
          >
            <Plus size={13} aria-hidden="true" />
            Add Goal
          </button>
        )}
      </div>

      {/* Add new form */}
      {addingNew && role === 'admin' && (
        <div className="mb-3 p-3 rounded-lg border border-primary/30 bg-primary/5 space-y-2 animate-slide-up">
          <div className="flex gap-2">
            <select
              value={newCat}
              onChange={(e) => setNewCat(e.target.value as CategoryName)}
              className="input-base text-xs flex-1"
              aria-label="Select category for new budget"
            >
              {ALL_EXPENSE_CATEGORIES.map((c) => (
                <option key={`newcat-${c}`} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="number"
              value={newLimit}
              onChange={(e) => setNewLimit(e.target.value)}
              placeholder="Limit ($)"
              className="input-base text-xs w-28"
              aria-label="Monthly budget limit"
            />
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setAddingNew(false)} className="btn-secondary text-xs px-2.5 py-1">Cancel</button>
            <button onClick={handleAddNew} className="btn-primary text-xs px-2.5 py-1">Save Goal</button>
          </div>
        </div>
      )}

      {budgetGoals.length === 0 ? (
        <div className="flex flex-col items-center py-8 text-center">
          <Target size={28} className="text-muted-foreground mb-2" aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">No budget goals set</p>
          <p className="text-xs text-muted-foreground mt-1">Set monthly limits to track spending by category</p>
        </div>
      ) : (
        <ul className="space-y-3" aria-label="Budget goals list">
          {budgetGoals.map((goal) => {
            const spent = spentByCategory[goal.category] || 0;
            const pct = (spent / goal.monthlyLimit) * 100;
            const isExceeded = spent > goal.monthlyLimit;
            const isWarning = pct >= 80 && !isExceeded;

            return (
              <li key={`goal-${goal.id}`} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {isExceeded ? (
                      <AlertTriangle size={12} className="text-red-500" aria-hidden="true" />
                    ) : isWarning ? (
                      <AlertTriangle size={12} className="text-amber-500" aria-hidden="true" />
                    ) : (
                      <CheckCircle size={12} className="text-emerald-500" aria-hidden="true" />
                    )}
                    <span className="text-xs font-medium text-foreground">{goal.category}</span>
                    {isExceeded && (
                      <span className="badge bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 text-xs">Over</span>
                    )}
                    {isWarning && (
                      <span className="badge bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400 text-xs">Warning</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {editingId === goal.id ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          value={editLimit}
                          onChange={(e) => setEditLimit(e.target.value)}
                          className="input-base text-xs w-20 py-0.5"
                          aria-label={`Edit budget limit for ${goal.category}`}
                          autoFocus
                        />
                        <button
                          onClick={() => handleSaveEdit(goal.id, goal.category)}
                          className="text-xs text-primary font-medium hover:underline"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-xs text-muted-foreground hover:underline"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <span className="font-mono text-xs tabular-nums text-muted-foreground">
                        ${spent.toFixed(0)} / ${goal.monthlyLimit.toFixed(0)}
                      </span>
                    )}
                    {role === 'admin' && editingId !== goal.id && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => { setEditingId(goal.id); setEditLimit(String(goal.monthlyLimit)); }}
                          className="p-1 rounded hover:bg-secondary transition-colors"
                          aria-label={`Edit budget for ${goal.category}`}
                        >
                          <Edit2 size={11} className="text-muted-foreground" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(goal.id)}
                          className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          aria-label={`Delete budget goal for ${goal.category}`}
                        >
                          <Trash2 size={11} className="text-muted-foreground hover:text-red-500" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <BudgetProgressBar spent={spent} limit={goal.monthlyLimit} />
                <p className="text-xs text-muted-foreground">
                  {pct.toFixed(0)}% used
                  {isExceeded && ` — $${(spent - goal.monthlyLimit).toFixed(0)} over limit`}
                  {isWarning && ` — $${(goal.monthlyLimit - spent).toFixed(0)} remaining`}
                </p>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmModal
        open={deleteTarget !== null}
        title="Delete Budget Goal"
        description="This will remove the budget goal for this category. You can add it back anytime."
        confirmLabel="Delete Goal"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        destructive
      />
    </div>
  );
}