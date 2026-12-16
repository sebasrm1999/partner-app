import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react-native';

import { createTestQueryClient } from '@/shared/test-utils/create-test-query-client';

import type { Expense } from '../domain/budget';
import { ExpenseRepositoryProvider } from '../data/expense-repository-context';
import { createInMemoryExpenseRepository } from '../data/in-memory-expense-repository';
import { BudgetSummary } from './budget-summary';

async function renderSummary(expenses: Expense[], monthlyLimit: number) {
  const repository = createInMemoryExpenseRepository({ pareja1: expenses });
  const queryClient = createTestQueryClient();
  await render(
    <QueryClientProvider client={queryClient}>
      <ExpenseRepositoryProvider repository={repository}>
        <BudgetSummary coupleId="pareja1" monthlyLimit={monthlyLimit} />
      </ExpenseRepositoryProvider>
    </QueryClientProvider>,
  );
}

const rent: Expense = {
  id: '1',
  amount: 600,
  category: 'renta',
  paidBy: 'ana',
  date: '2026-12-01',
};

describe('BudgetSummary', () => {
  it('shows how much is left', async () => {
    await renderSummary([rent], 1000);
    expect(await screen.findByText('Te quedan $400 de $1000')).toBeOnTheScreen();
  });

  it('warns when the budget is exceeded', async () => {
    await renderSummary([rent], 500);
    expect(await screen.findByText('Se pasaron del presupuesto')).toBeOnTheScreen();
  });
});
