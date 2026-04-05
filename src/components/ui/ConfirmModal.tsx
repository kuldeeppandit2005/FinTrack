'use client';
import React, { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
}

export default function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  onConfirm,
  onCancel,
  destructive = false,
}: ConfirmModalProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      cancelRef.current?.focus();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onCancel();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-desc"
    >
      <div className="absolute inset-0 bg-black/50 animate-fade-in" onClick={onCancel} aria-hidden="true" />
      <div className="relative card max-w-sm w-full animate-scale-in shadow-xl">
        <div className="flex items-start gap-3 mb-4">
          <div className={`p-2 rounded-lg ${destructive ? 'bg-red-100 dark:bg-red-900/30' : 'bg-amber-100 dark:bg-amber-900/30'}`}>
            <AlertTriangle size={18} className={destructive ? 'text-red-600' : 'text-amber-600'} aria-hidden="true" />
          </div>
          <div className="flex-1">
            <h2 id="confirm-title" className="font-semibold text-sm text-foreground">{title}</h2>
            <p id="confirm-desc" className="text-xs text-muted-foreground mt-1">{description}</p>
          </div>
          <button onClick={onCancel} className="p-1 rounded hover:bg-secondary" aria-label="Close dialog">
            <X size={16} />
          </button>
        </div>
        <div className="flex gap-2 justify-end">
          <button ref={cancelRef} onClick={onCancel} className="btn-secondary text-xs px-3 py-1.5">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-95 ${
              destructive
                ? 'bg-red-600 hover:bg-red-700 text-white' :'btn-primary'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}