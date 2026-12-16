import { QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { createTestQueryClient } from '@/shared/test-utils/create-test-query-client';

import type { Expense } from '../domain/budget';
import type { ExpenseRepository } from '../data/expense-repository';
import { ExpenseRepositoryProvider } from '../data/expense-repository-context';
import { createInMemoryExpenseRepository } from '../data/in-memory-expense-repository';
import { useBudgetSummary } from './use-budget-summary';

function wrapperWith(expenses: Expense[]) {
  return wrapperWithRepository(createInMemoryExpenseRepository({ pareja1: expenses }));
}

function wrapperWithRepository(repository: ExpenseRepository) {
  const queryClient = createTestQueryClient();
  return function Wrapper({ children }: PropsWithChildren) {
    return (
      <QueryClientProvider client={queryClient}>
        <ExpenseRepositoryProvider repository={repository}>{children}</ExpenseRepositoryProvider>
      </QueryClientProvider>
    );
  };
}

describe('useBudgetSummary', () => {
  it('starts in the loading state', async () => {
    const { result } = await renderHook(() => useBudgetSummary('pareja1', 1000), {
      wrapper: wrapperWith([]),
    });
    expect(result.current).toEqual({ status: 'loading' });
  });

  it('reports what was spent and what is left once loaded', async () => {
    const expenses: Expense[] = [
      { id: '1', amount: 600, category: 'renta', paidBy: 'ana', date: '2026-12-01' },
      { id: '2', amount: 150, category: 'súper', paidBy: 'beto', date: '2026-12-05' },
    ];
    const { result } = await renderHook(() => useBudgetSummary('pareja1', 1000), {
      wrapper: wrapperWith(expenses),
    });

    await waitFor(() =>
      expect(result.current).toEqual({
        status: 'ready',
        limit: 1000,
        spent: 750,
        left: 250,
        exceeded: false,
      }),
    );
  });

  it('flags the budget as exceeded when spending goes over the limit', async () => {
    const rent: Expense = {
      id: '1',
      amount: 600,
      category: 'renta',
      paidBy: 'ana',
      date: '2026-12-01',
    };
    const { result } = await renderHook(() => useBudgetSummary('pareja1', 500), {
      wrapper: wrapperWith([rent]),
    });

    await waitFor(() => expect(result.current).toMatchObject({ status: 'ready', exceeded: true }));
  });

  it('reports an error when the expenses cannot be loaded', async () => {
    const failing: ExpenseRepository = {
      list: () => Promise.reject(new Error('sin conexión')),
      add: () => Promise.reject(new Error('sin conexión')),
    };
    const { result } = await renderHook(() => useBudgetSummary('pareja1', 1000), {
      wrapper: wrapperWithRepository(failing),
    });

    await waitFor(() => expect(result.current).toEqual({ status: 'error' }));
  });
});
