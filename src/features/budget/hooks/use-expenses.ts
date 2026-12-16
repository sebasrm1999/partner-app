import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { type NewExpense, validateNewExpense } from '../domain/budget';
import { useExpenseRepository } from '../data/expense-repository-context';

export const expensesKey = (coupleId: string) => ['budget', 'expenses', coupleId] as const;

export function useExpenses(coupleId: string) {
  const repository = useExpenseRepository();
  return useQuery({
    queryKey: expensesKey(coupleId),
    queryFn: () => repository.list(coupleId),
  });
}

export function useAddExpense(coupleId: string) {
  const repository = useExpenseRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (expense: NewExpense) => {
      validateNewExpense(expense);
      return repository.add(coupleId, expense);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: expensesKey(coupleId) }),
  });
}
