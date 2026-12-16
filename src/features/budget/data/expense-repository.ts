import type { Expense, NewExpense } from '../domain/budget';

/**
 * What the budget feature needs from storage. Hooks depend on this interface,
 * never on Firebase directly, so tests can use the in-memory version.
 */
export interface ExpenseRepository {
  list(coupleId: string): Promise<Expense[]>;
  add(coupleId: string, expense: NewExpense): Promise<Expense>;
}
