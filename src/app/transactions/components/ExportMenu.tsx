'use client';
import React, { useState, useRef, useEffect } from 'react';
import { Download, FileText, FileJson, ChevronDown } from 'lucide-react';
import type { Transaction } from '@/store/fintrackStore';
import { toast } from 'sonner';

interface Props {
  transactions: Transaction[];
}

export default function ExportMenu({ transactions }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const exportCSV = () => {
    const headers = ['Date', 'Description', 'Category', 'Type', 'Amount', 'Status', 'Notes'];
    const rows = transactions.map((t) => [
      t.date, t.description, t.category, t.type, t.amount.toFixed(2), t.status, t.notes || '',
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fintrack-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setOpen(false);
    toast.success(`Exported ${transactions.length} transactions as CSV`);
  };

  const exportJSON = () => {
    const json = JSON.stringify(transactions, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fintrack-transactions-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setOpen(false);
    toast.success(`Exported ${transactions.length} transactions as JSON`);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="btn-secondary text-sm"
        aria-label="Export transactions"
        aria-haspopup="true"
        aria-expanded={open}
      >
        <Download size={15} aria-hidden="true" />
        Export
        <ChevronDown size={13} aria-hidden="true" className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-1.5 w-44 card shadow-xl z-10 p-1.5 animate-scale-in"
          role="menu"
          aria-label="Export options"
        >
          <button
            onClick={exportCSV}
            className="flex items-center gap-2.5 w-full px-3 py-2 text-xs font-medium rounded-lg hover:bg-secondary transition-colors text-left"
            role="menuitem"
            aria-label="Export as CSV file"
          >
            <FileText size={14} className="text-emerald-500" aria-hidden="true" />
            Export as CSV
          </button>
          <button
            onClick={exportJSON}
            className="flex items-center gap-2.5 w-full px-3 py-2 text-xs font-medium rounded-lg hover:bg-secondary transition-colors text-left"
            role="menuitem"
            aria-label="Export as JSON file"
          >
            <FileJson size={14} className="text-blue-500" aria-hidden="true" />
            Export as JSON
          </button>
        </div>
      )}
    </div>
  );
}