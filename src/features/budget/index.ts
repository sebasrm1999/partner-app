// Public API of the budget feature. Other code imports only from '@/features/budget'.
export { BudgetSummary } from './components/budget-summary';
export { ExpenseRepositoryProvider } from './data/expense-repository-context';
export type { ExpenseRepository } from './data/expense-repository';
export { createFirestoreExpenseRepository } from './data/firestore-expense-repository';
export type { Expense, NewExpense } from './domain/budget';
export { type BudgetSummaryState, useBudgetSummary } from './hooks/use-budget-summary';
export { useAddExpense, useExpenses } from './hooks/use-expenses';
