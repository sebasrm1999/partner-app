export type Expense = {
  id: string;
  amount: number;
  category: string;
  /** Id of the partner who paid. */
  paidBy: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
};

export type NewExpense = Omit<Expense, 'id'>;

/** Adds up the amount of every expense. */
export function totalSpent(expenses: Expense[]): number {
  return expenses.reduce((total, expense) => total + expense.amount, 0);
}

/** Returns how much of the monthly budget is left after the given expenses. */
export function remainingBudget(limit: number, expenses: Expense[]): number {
  return limit - totalSpent(expenses);
}

/** Sums the expenses of each category. */
export function spentByCategory(expenses: Expense[]): Record<string, number> {
  return expenses.reduce<Record<string, number>>((totals, expense) => {
    totals[expense.category] = (totals[expense.category] ?? 0) + expense.amount;
    return totals;
  }, {});
}

/** Throws if the expense can't be saved. */
export function validateNewExpense(expense: NewExpense): void {
  if (Number.isNaN(expense.amount) || expense.amount <= 0) {
    throw new Error('El monto debe ser mayor a 0');
  }
  if (!expense.category.trim()) {
    throw new Error('La categoría es obligatoria');
  }
}
