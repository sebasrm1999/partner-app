import { QueryClientProvider } from '@tanstack/react-query';
import { getRandomBytes } from 'expo-crypto';
import type { PropsWithChildren } from 'react';

import {
  AuthRepositoryProvider,
  createFirebaseAuthRepository,
  SessionProvider,
  useSession,
} from '@/features/auth';
import { createFirestoreExpenseRepository, ExpenseRepositoryProvider } from '@/features/budget';
import {
  CoupleProvider,
  CoupleRepositoryProvider,
  createFirestoreCoupleRepository,
} from '@/features/couple';
import { getDb, getFirebaseAuth } from '@/shared/lib/firebase';
import { queryClient } from '@/shared/lib/query-client';

// Composition root: the only place that picks concrete implementations
// (Firebase) for each feature's repository interface.
const authRepository = createFirebaseAuthRepository(getFirebaseAuth);
const coupleRepository = createFirestoreCoupleRepository(getDb, getRandomBytes);
const expenseRepository = createFirestoreExpenseRepository(getDb);

/** Connects both features here, so `couple` does not depend on `auth`. */
function CurrentCoupleProvider({ children }: Readonly<PropsWithChildren>) {
  const session = useSession();
  return (
    <CoupleProvider user={session.status === 'signedIn' ? session.user : null}>
      {children}
    </CoupleProvider>
  );
}

export function AppProviders({ children }: Readonly<PropsWithChildren>) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthRepositoryProvider repository={authRepository}>
        <SessionProvider>
          <CoupleRepositoryProvider repository={coupleRepository}>
            <CurrentCoupleProvider>
              <ExpenseRepositoryProvider repository={expenseRepository}>
                {children}
              </ExpenseRepositoryProvider>
            </CurrentCoupleProvider>
          </CoupleRepositoryProvider>
        </SessionProvider>
      </AuthRepositoryProvider>
    </QueryClientProvider>
  );
}
