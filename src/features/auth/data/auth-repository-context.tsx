import { createContext, type PropsWithChildren, useContext } from 'react';

import type { AuthRepository } from './auth-repository';

const AuthRepositoryContext = createContext<AuthRepository | null>(null);

export function AuthRepositoryProvider({
  repository,
  children,
}: Readonly<PropsWithChildren<{ repository: AuthRepository }>>) {
  return (
    <AuthRepositoryContext.Provider value={repository}>{children}</AuthRepositoryContext.Provider>
  );
}

export function useAuthRepository(): AuthRepository {
  const repository = useContext(AuthRepositoryContext);
  if (!repository) {
    throw new Error('Wrap the app in <AuthRepositoryProvider>');
  }
  return repository;
}
