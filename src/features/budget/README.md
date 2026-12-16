# budget

Slice de referencia: así debe verse un feature con reglas de negocio.

- `domain/` reglas puras (`totalSpent`, `remainingBudget`, `spentByCategory`, `validateNewExpense`)
- `data/` interfaz `ExpenseRepository`, versión Firestore y versión en memoria para tests
- `hooks/` ViewModels: `useBudgetSummary`, `useExpenses` y `useAddExpense` (TanStack Query)
- `components/` Views: `BudgetSummary` (solo pinta)
- `index.ts` API pública
