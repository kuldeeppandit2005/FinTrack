import React from 'react';
import AppLayout from '@/components/AppLayout';
import DashboardClient from './components/DashboardClient';

export default function DashboardOverviewPage() {
  return (
    <AppLayout>
      <DashboardClient />
    </AppLayout>
  );
}