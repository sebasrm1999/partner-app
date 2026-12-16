import { remainingBudget, totalSpent } from '../domain/budget';
import { useExpenses } from './use-expenses';

export type BudgetSummaryState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; limit: number; spent: number; left: number; exceeded: boolean };

export function useBudgetSummary(coupleId: string, monthlyLimit: number): BudgetSummaryState {
  const { data: expenses, isError } = useExpenses(coupleId);

  if (isError) {
    return { status: 'error' };
  }
  if (!expenses) {
    return { status: 'loading' };
  }

  const left = remainingBudget(monthlyLimit, expenses);
  return {
    status: 'ready',
    limit: monthlyLimit,
    spent: totalSpent(expenses),
    left,
    exceeded: left < 0,
  };
}
