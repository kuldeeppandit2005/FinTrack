import React from 'react';
import AppLayout from '@/components/AppLayout';
import TransactionsClient from './components/TransactionsClient';

export default function TransactionsPage() {
  return (
    <AppLayout>
      <TransactionsClient />
    </AppLayout>
  );
}