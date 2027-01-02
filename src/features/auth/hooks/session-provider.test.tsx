import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { createTestQueryClient } from '@/shared/test-utils/create-test-query-client';

import type { AuthRepository } from '../data/auth-repository';
import { AuthRepositoryProvider } from '../data/auth-repository-context';
import { createInMemoryAuthRepository } from '../data/in-memory-auth-repository';
import { SessionProvider, useSession } from './session-provider';

const ana = { id: 'ana', email: 'ana@example.com', name: 'Ana', emailVerified: true };

function renderSession(repository: AuthRepository, queryClient: QueryClient) {
  function Wrapper({ children }: Readonly<PropsWithChildren>) {
    return (
      <QueryClientProvider client={queryClient}>
        <AuthRepositoryProvider repository={repository}>
          <SessionProvider>{children}</SessionProvider>
        </AuthRepositoryProvider>
      </QueryClientProvider>
    );
  }
  return renderHook(() => useSession(), { wrapper: Wrapper });
}

describe('useSession', () => {
  it('is loading until the saved session is checked', async () => {
    const neverAnswers: AuthRepository = {
      ...createInMemoryAuthRepository(),
      onUserChange: () => () => {},
    };
    const { result } = await renderSession(neverAnswers, createTestQueryClient());
    expect(result.current).toEqual({ status: 'loading' });
  });

  it('is signed out when there is no saved session', async () => {
    const { result } = await renderSession(createInMemoryAuthRepository(), createTestQueryClient());
    await waitFor(() => expect(result.current).toEqual({ status: 'signedOut' }));
  });

  it('is signed in when there is a saved session', async () => {
    const repository = createInMemoryAuthRepository({ user: ana });
    const { result } = await renderSession(repository, createTestQueryClient());
    await waitFor(() => expect(result.current).toEqual({ status: 'signedIn', user: ana }));
  });

  it('forgets the couple data from memory when signing out', async () => {
    const repository = createInMemoryAuthRepository({ user: ana });
    const queryClient = createTestQueryClient();
    const { result } = await renderSession(repository, queryClient);
    await waitFor(() => expect(result.current.status).toBe('signedIn'));
    queryClient.setQueryData(['expenses'], ['private']);

    await act(() => repository.signOut());

    expect(result.current).toEqual({ status: 'signedOut' });
    expect(queryClient.getQueryData(['expenses'])).toBeUndefined();
  });

  it('stops listening when it is unmounted', async () => {
    const unsubscribe = jest.fn();
    const repository = { ...createInMemoryAuthRepository(), onUserChange: () => unsubscribe };
    const { unmount } = await renderSession(repository, createTestQueryClient());
    await unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });
});
