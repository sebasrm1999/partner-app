import { QueryClientProvider } from '@tanstack/react-query';
import type { PropsWithChildren } from 'react';

import {
  AuthRepositoryProvider,
  createFirebaseAuthRepository,
  SessionProvider,
} from '@/features/auth';
import { createFirestoreExpenseRepository, ExpenseRepositoryProvider } from '@/features/budget';
import { getDb, getFirebaseAuth } from '@/shared/lib/firebase';
import { queryClient } from '@/shared/lib/query-client';

// Composition root: the only place that picks concrete implementations
// (Firebase) for each feature's repository interface.
const authRepository = createFirebaseAuthRepository(getFirebaseAuth);
const expenseRepository = createFirestoreExpenseRepository(getDb);

export function AppProviders({ children }: Readonly<PropsWithChildren>) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthRepositoryProvider repository={authRepository}>
        <SessionProvider>
          <ExpenseRepositoryProvider repository={expenseRepository}>
            {children}
          </ExpenseRepositoryProvider>
        </SessionProvider>
      </AuthRepositoryProvider>
    </QueryClientProvider>
  );
}
