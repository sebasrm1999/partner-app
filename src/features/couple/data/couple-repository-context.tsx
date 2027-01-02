import { createContext, type PropsWithChildren, useContext } from 'react';

import type { CoupleRepository } from './couple-repository';

const CoupleRepositoryContext = createContext<CoupleRepository | null>(null);

export function CoupleRepositoryProvider({
  repository,
  children,
}: Readonly<PropsWithChildren<{ repository: CoupleRepository }>>) {
  return (
    <CoupleRepositoryContext.Provider value={repository}>
      {children}
    </CoupleRepositoryContext.Provider>
  );
}

export function useCoupleRepository(): CoupleRepository {
  const repository = useContext(CoupleRepositoryContext);
  if (!repository) {
    throw new Error('Wrap the app in <CoupleRepositoryProvider>');
  }
  return repository;
}
