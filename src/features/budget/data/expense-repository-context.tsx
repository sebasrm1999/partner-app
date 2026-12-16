import { createContext, type PropsWithChildren, useContext } from 'react';

import type { ExpenseRepository } from './expense-repository';

const ExpenseRepositoryContext = createContext<ExpenseRepository | null>(null);

export function ExpenseRepositoryProvider({
  repository,
  children,
}: PropsWithChildren<{ repository: ExpenseRepository }>) {
  return (
    <ExpenseRepositoryContext.Provider value={repository}>
      {children}
    </ExpenseRepositoryContext.Provider>
  );
}

export function useExpenseRepository(): ExpenseRepository {
  const repository = useContext(ExpenseRepositoryContext);
  if (!repository) {
    throw new Error('Wrap the app in <ExpenseRepositoryProvider>');
  }
  return repository;
}
