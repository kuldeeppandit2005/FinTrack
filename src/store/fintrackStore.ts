'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type TransactionType = 'income' | 'expense';
export type TransactionStatus = 'cleared' | 'pending';
export type UserRole = 'admin' | 'viewer';
export type CategoryName =
  | 'Housing' |'Food & Dining' |'Transportation' |'Entertainment' |'Healthcare' |'Shopping' |'Utilities' |'Education' |'Salary' |'Freelance' |'Investments' |'Other';

export interface Transaction {
  id: string;
  date: string; // ISO string
  description: string;
  amount: number;
  category: CategoryName;
  type: TransactionType;
  status: TransactionStatus;
  notes?: string;
}

export interface BudgetGoal {
  id: string;
  category: CategoryName;
  monthlyLimit: number;
}

export interface FintrackState {
  transactions: Transaction[];
  budgetGoals: BudgetGoal[];
  role: UserRole;
  darkMode: boolean;
  highContrast: boolean;
  setRole: (role: UserRole) => void;
  setDarkMode: (val: boolean) => void;
  setHighContrast: (val: boolean) => void;
  addTransaction: (t: Transaction) => void;
  updateTransaction: (t: Transaction) => void;
  deleteTransaction: (id: string) => void;
  setBudgetGoal: (goal: BudgetGoal) => void;
  deleteBudgetGoal: (id: string) => void;
}

const SEED_TRANSACTIONS: Transaction[] = [
  { id: 'txn-001', date: '2026-04-01', description: 'Monthly Salary', amount: 6800, category: 'Salary', type: 'income', status: 'cleared' },
  { id: 'txn-002', date: '2026-04-01', description: 'Apartment Rent', amount: 1850, category: 'Housing', type: 'expense', status: 'cleared' },
  { id: 'txn-003', date: '2026-04-02', description: 'Whole Foods Market', amount: 124.5, category: 'Food & Dining', type: 'expense', status: 'cleared' },
  { id: 'txn-004', date: '2026-04-02', description: 'Freelance Design Project', amount: 950, category: 'Freelance', type: 'income', status: 'cleared' },
  { id: 'txn-005', date: '2026-04-03', description: 'Netflix Subscription', amount: 17.99, category: 'Entertainment', type: 'expense', status: 'cleared' },
  { id: 'txn-006', date: '2026-04-03', description: 'Uber Ride', amount: 23.4, category: 'Transportation', type: 'expense', status: 'cleared' },
  { id: 'txn-007', date: '2026-04-04', description: 'Electricity Bill', amount: 98.2, category: 'Utilities', type: 'expense', status: 'cleared' },
  { id: 'txn-008', date: '2026-04-04', description: 'Amazon Purchase', amount: 67.99, category: 'Shopping', type: 'expense', status: 'pending' },
  { id: 'txn-009', date: '2026-04-04', description: 'Doctor Visit Copay', amount: 45, category: 'Healthcare', type: 'expense', status: 'cleared' },
  { id: 'txn-010', date: '2026-04-05', description: 'Dividend Income', amount: 312.5, category: 'Investments', type: 'income', status: 'cleared' },
  { id: 'txn-011', date: '2026-04-05', description: 'Chipotle', amount: 14.75, category: 'Food & Dining', type: 'expense', status: 'cleared' },
  { id: 'txn-012', date: '2026-03-28', description: 'Online Course', amount: 89, category: 'Education', type: 'expense', status: 'cleared' },
  { id: 'txn-013', date: '2026-03-27', description: 'Gas Station', amount: 52.3, category: 'Transportation', type: 'expense', status: 'cleared' },
  { id: 'txn-014', date: '2026-03-25', description: 'Spotify Premium', amount: 10.99, category: 'Entertainment', type: 'expense', status: 'cleared' },
  { id: 'txn-015', date: '2026-03-24', description: 'Freelance Consulting', amount: 1200, category: 'Freelance', type: 'income', status: 'cleared' },
  { id: 'txn-016', date: '2026-03-22', description: 'H&M Clothing', amount: 134.5, category: 'Shopping', type: 'expense', status: 'cleared' },
  { id: 'txn-017', date: '2026-03-20', description: 'Internet Bill', amount: 79.99, category: 'Utilities', type: 'expense', status: 'cleared' },
  { id: 'txn-018', date: '2026-03-18', description: 'Gym Membership', amount: 45, category: 'Healthcare', type: 'expense', status: 'cleared' },
  { id: 'txn-019', date: '2026-03-15', description: 'Monthly Salary', amount: 6800, category: 'Salary', type: 'income', status: 'cleared' },
  { id: 'txn-020', date: '2026-03-14', description: 'Whole Foods Market', amount: 108.3, category: 'Food & Dining', type: 'expense', status: 'cleared' },
  { id: 'txn-021', date: '2026-03-12', description: 'Apartment Rent', amount: 1850, category: 'Housing', type: 'expense', status: 'cleared' },
  { id: 'txn-022', date: '2026-03-10', description: 'Restaurant Dinner', amount: 87.4, category: 'Food & Dining', type: 'expense', status: 'cleared' },
  { id: 'txn-023', date: '2026-03-08', description: 'Bus Pass', amount: 35, category: 'Transportation', type: 'expense', status: 'cleared' },
  { id: 'txn-024', date: '2026-03-05', description: 'Book Purchase', amount: 28.5, category: 'Education', type: 'expense', status: 'cleared' },
  { id: 'txn-025', date: '2026-02-28', description: 'Monthly Salary', amount: 6800, category: 'Salary', type: 'income', status: 'cleared' },
  { id: 'txn-026', date: '2026-02-26', description: 'Apartment Rent', amount: 1850, category: 'Housing', type: 'expense', status: 'cleared' },
  { id: 'txn-027', date: '2026-02-22', description: 'Freelance Project', amount: 750, category: 'Freelance', type: 'income', status: 'cleared' },
  { id: 'txn-028', date: '2026-02-20', description: 'Whole Foods Market', amount: 97.6, category: 'Food & Dining', type: 'expense', status: 'cleared' },
  { id: 'txn-029', date: '2026-02-18', description: 'Car Insurance', amount: 145, category: 'Transportation', type: 'expense', status: 'cleared' },
  { id: 'txn-030', date: '2026-02-15', description: 'Concert Tickets', amount: 120, category: 'Entertainment', type: 'expense', status: 'cleared' },
];

const SEED_GOALS: BudgetGoal[] = [
  { id: 'goal-001', category: 'Food & Dining', monthlyLimit: 400 },
  { id: 'goal-002', category: 'Transportation', monthlyLimit: 200 },
  { id: 'goal-003', category: 'Entertainment', monthlyLimit: 100 },
  { id: 'goal-004', category: 'Shopping', monthlyLimit: 300 },
  { id: 'goal-005', category: 'Housing', monthlyLimit: 2000 },
  { id: 'goal-006', category: 'Healthcare', monthlyLimit: 150 },
  { id: 'goal-007', category: 'Utilities', monthlyLimit: 200 },
  { id: 'goal-008', category: 'Education', monthlyLimit: 150 },
];

export const useFintrackStore = create<FintrackState>()(
  persist(
    (set) => ({
      transactions: SEED_TRANSACTIONS,
      budgetGoals: SEED_GOALS,
      role: 'admin',
      darkMode: false,
      highContrast: false,
      setRole: (role) => set({ role }),
      setDarkMode: (val) => set({ darkMode: val }),
      setHighContrast: (val) => set({ highContrast: val }),
      addTransaction: (t) =>
        set((s) => ({ transactions: [t, ...s.transactions] })),
      updateTransaction: (t) =>
        set((s) => ({
          transactions: s.transactions.map((x) => (x.id === t.id ? t : x)),
        })),
      deleteTransaction: (id) =>
        set((s) => ({
          transactions: s.transactions.filter((x) => x.id !== id),
        })),
      setBudgetGoal: (goal) =>
        set((s) => {
          const exists = s.budgetGoals.find((g) => g.id === goal.id);
          return {
            budgetGoals: exists
              ? s.budgetGoals.map((g) => (g.id === goal.id ? goal : g))
              : [...s.budgetGoals, goal],
          };
        }),
      deleteBudgetGoal: (id) =>
        set((s) => ({
          budgetGoals: s.budgetGoals.filter((g) => g.id !== id),
        })),
    }),
    { name: 'fintrack-storage' }
  )
);