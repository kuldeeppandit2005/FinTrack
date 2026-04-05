import React from 'react';
import type { TransactionStatus } from '@/store/fintrackStore';

interface StatusBadgeProps {
  status: TransactionStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  if (status === 'cleared') {
    return (
      <span className="badge bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" aria-label="Status: Cleared">
        Cleared
      </span>
    );
  }
  return (
    <span className="badge bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" aria-label="Status: Pending">
      Pending
    </span>
  );
}