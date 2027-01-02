import { useQuery } from '@tanstack/react-query';

import { useCoupleRepository } from '../data/couple-repository-context';
import { describeExpiry, formatInviteCode, type Invite } from '../domain/invite';
import { useCouple } from './couple-provider';

type InviteState =
  | { status: 'loading' }
  | { status: 'error'; retry: () => void }
  | { status: 'ready'; code: string; expiry: string; message: string };

/** The code to share. Keeps the same one until it expires or the app is closed. */
export function useInvite(): InviteState {
  const repository = useCoupleRepository();
  const couple = useCouple();
  const { userId } = couple;

  const { data, isError, isFetching, refetch } = useQuery<Invite>({
    queryKey: ['couple', 'invite', userId],
    queryFn: () => {
      if (!userId) {
        throw new Error('Only a signed-in user can invite');
      }
      return repository.createInvite(userId, 'couple' in couple ? couple.couple.id : null);
    },
    // In any other state we could create a second couple by mistake.
    enabled: couple.status === 'none' || couple.status === 'waiting',
    staleTime: ({ state }) =>
      state.data ? Math.max(0, state.data.expiresAt.getTime() - state.dataUpdatedAt) : 0,
    gcTime: Infinity,
    // Fail right away without connection, and never create two codes by itself.
    networkMode: 'always',
    retry: false,
  });

  if (isFetching || (!data && !isError)) {
    return { status: 'loading' };
  }
  if (!data) {
    return { status: 'error', retry: () => void refetch() };
  }
  const code = formatInviteCode(data.code);
  const expiry = describeExpiry(data.expiresAt, new Date());
  return {
    status: 'ready',
    code,
    expiry,
    message: `Únete a mí en Partner App con este código: ${code}. ${expiry}.`,
  };
}
