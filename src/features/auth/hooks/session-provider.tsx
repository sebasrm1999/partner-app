import { useQueryClient } from '@tanstack/react-query';
import { createContext, type PropsWithChildren, useContext, useEffect, useState } from 'react';

import { useAuthRepository } from '../data/auth-repository-context';
import type { Session } from '../domain/session';

const SessionContext = createContext<Session | null>(null);

/** Listens to the session once and shares it with the whole app. */
export function SessionProvider({ children }: Readonly<PropsWithChildren>) {
  const repository = useAuthRepository();
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session>({ status: 'loading' });

  useEffect(
    () =>
      repository.onUserChange((user) => {
        if (!user) {
          // The next person on this phone must not see the previous couple's data.
          queryClient.clear();
        }
        setSession(user ? { status: 'signedIn', user } : { status: 'signedOut' });
      }),
    [repository, queryClient],
  );

  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) {
    throw new Error('Wrap the app in <SessionProvider>');
  }
  return session;
}
