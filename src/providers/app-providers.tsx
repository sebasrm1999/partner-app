import { QueryClientProvider } from '@tanstack/react-query';
import type { PropsWithChildren } from 'react';

import { createFirestoreExpenseRepository, ExpenseRepositoryProvider } from '@/features/budget';
import { getDb } from '@/shared/lib/firebase';
import { queryClient } from '@/shared/lib/query-client';

// Composition root: the only place that picks concrete implementations
// (Firestore) for each feature's repository interface.
const expenseRepository = createFirestoreExpenseRepository(getDb);

export function AppProviders({ children }: Readonly<PropsWithChildren>) {
  return (
    <QueryClientProvider client={queryClient}>
      <ExpenseRepositoryProvider repository={expenseRepository}>
        {children}
      </ExpenseRepositoryProvider>
    </QueryClientProvider>
  );
}
