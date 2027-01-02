import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import type { CoupleRepository } from '../data/couple-repository';
import { CoupleRepositoryProvider } from '../data/couple-repository-context';
import { createInMemoryCoupleRepository } from '../data/in-memory-couple-repository';
import { CoupleProvider, useCouple } from './couple-provider';

let user: { id: string; name: string } | null;

function renderCouple(repository: CoupleRepository) {
  function Wrapper({ children }: Readonly<PropsWithChildren>) {
    return (
      <CoupleRepositoryProvider repository={repository}>
        <CoupleProvider user={user}>{children}</CoupleProvider>
      </CoupleRepositoryProvider>
    );
  }
  return renderHook(() => useCouple(), { wrapper: Wrapper });
}

beforeEach(() => {
  user = { id: 'ana', name: 'Ana' };
});

describe('useCouple', () => {
  it('goes from no couple, to waiting for the partner, to linked', async () => {
    const repository = createInMemoryCoupleRepository();
    const { result } = await renderCouple(repository);
    await waitFor(() => expect(result.current.status).toBe('none'));

    const { code } = await act(() => repository.createInvite('ana', null));
    expect(result.current).toMatchObject({ status: 'waiting', couple: { members: ['ana'] } });

    await act(() => repository.join('beto', code));
    expect(result.current).toMatchObject({
      status: 'linked',
      couple: { members: ['ana', 'beto'] },
    });
  });

  it('is loading without a user, and never shows the couple of the previous one', async () => {
    const repository = createInMemoryCoupleRepository();
    await repository.createInvite('ana', null);
    const { result, rerender } = await renderCouple(repository);
    await waitFor(() => expect(result.current.status).toBe('waiting'));

    user = null;
    await rerender(undefined);
    expect(result.current.status).toBe('loading');

    user = { id: 'beto', name: 'Beto' };
    await rerender(undefined);
    await waitFor(() => expect(result.current.status).toBe('none'));
  });

  it('does not confuse a failure with having no couple, and can try again', async () => {
    const working = createInMemoryCoupleRepository();
    let isOnline = false;
    const { result } = await renderCouple({
      ...working,
      onCouplesChange(userId, onChange, onUnavailable) {
        if (isOnline) {
          return working.onCouplesChange(userId, onChange, onUnavailable);
        }
        onUnavailable();
        return () => {};
      },
    });
    await waitFor(() => expect(result.current.status).toBe('unavailable'));

    isOnline = true;
    await act(() => result.current.retry());
    await waitFor(() => expect(result.current.status).toBe('none'));
  });
});
