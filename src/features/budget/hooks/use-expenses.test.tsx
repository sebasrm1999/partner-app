import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { createTestQueryClient } from '@/shared/test-utils/create-test-query-client';

import { ExpenseRepositoryProvider } from '../data/expense-repository-context';
import { createInMemoryExpenseRepository } from '../data/in-memory-expense-repository';
import { useAddExpense, useExpenses } from './use-expenses';

function setup() {
  const repository = createInMemoryExpenseRepository({
    pareja1: [{ id: '1', amount: 200, category: 'súper', paidBy: 'ana', date: '2026-12-01' }],
  });
  const queryClient = createTestQueryClient();
  const wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={queryClient}>
      <ExpenseRepositoryProvider repository={repository}>{children}</ExpenseRepositoryProvider>
    </QueryClientProvider>
  );
  return { wrapper };
}

describe('useExpenses', () => {
  it('loads the expenses of the couple', async () => {
    const { wrapper } = setup();
    const { result } = await renderHook(() => useExpenses('pareja1'), { wrapper });
    await waitFor(() => expect(result.current.data).toHaveLength(1));
  });
});

describe('useAddExpense', () => {
  it('adds an expense and refreshes the list', async () => {
    const { wrapper } = setup();
    const { result } = await renderHook(
      () => ({ list: useExpenses('pareja1'), add: useAddExpense('pareja1') }),
      { wrapper },
    );

    await act(() =>
      result.current.add.mutateAsync({
        amount: 80,
        category: 'servicios',
        paidBy: 'beto',
        date: '2026-12-10',
      }),
    );

    await waitFor(() => expect(result.current.list.data).toHaveLength(2));
  });

  it('rejects an invalid expense without saving it', async () => {
    const { wrapper } = setup();
    const { result } = await renderHook(
      () => ({ list: useExpenses('pareja1'), add: useAddExpense('pareja1') }),
      { wrapper },
    );

    await expect(
      act(() =>
        result.current.add.mutateAsync({ amount: 0, category: 'x', paidBy: 'ana', date: '' }),
      ),
    ).rejects.toThrow('mayor a 0');
    await waitFor(() => expect(result.current.list.data).toHaveLength(1));
  });
});
