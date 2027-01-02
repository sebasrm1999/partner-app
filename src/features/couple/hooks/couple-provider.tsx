import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useCoupleRepository } from '../data/couple-repository-context';
import { type Couple, type CoupleState, isLinked, pickCouple } from '../domain/couple';

type CoupleContextValue = CoupleState & {
  userId: string | null;
  /** Asks again after being `unavailable`. */
  retry: () => void;
};

const CoupleContext = createContext<CoupleContextValue | null>(null);

function toState(couples: Couple[]): CoupleState {
  const couple = pickCouple(couples);
  if (!couple) {
    return { status: 'none' };
  }
  return { status: isLinked(couple) ? 'linked' : 'waiting', couple };
}

type Props = PropsWithChildren<{
  /** Null while nobody is signed in. */
  user: { id: string; name: string } | null;
}>;

/** Listens to the couple of the user once and shares it with the whole app. */
export function CoupleProvider({ user, children }: Readonly<Props>) {
  const userId = user?.id ?? null;
  const name = user?.name;
  const repository = useCoupleRepository();
  const [attempt, setAttempt] = useState(0);
  // Remembers whose couple it is, so it is never shown to the next user.
  const [known, setKnown] = useState<{ userId: string; state: CoupleState } | null>(null);

  useEffect(() => {
    if (!userId) {
      return undefined;
    }
    return repository.onCouplesChange(
      userId,
      (couples) => setKnown({ userId, state: toState(couples) }),
      () => setKnown({ userId, state: { status: 'unavailable' } }),
    );
  }, [repository, userId, attempt]);

  const state: CoupleState | null = known && known.userId === userId ? known.state : null;
  const linkedId = state?.status === 'linked' ? state.couple.id : null;

  useEffect(() => {
    if (linkedId && userId && name) {
      // Not worth bothering the user if it fails: it is saved again next time.
      repository.saveName(linkedId, userId, name).catch(() => {});
    }
  }, [repository, linkedId, userId, name]);

  const retry = useCallback(() => {
    setKnown(null);
    setAttempt((current) => current + 1);
  }, []);

  const value = useMemo<CoupleContextValue>(
    () => ({ ...(state ?? { status: 'loading' }), userId, retry }),
    [state, userId, retry],
  );

  return <CoupleContext.Provider value={value}>{children}</CoupleContext.Provider>;
}

export function useCouple(): CoupleContextValue {
  const couple = useContext(CoupleContext);
  if (!couple) {
    throw new Error('Wrap the app in <CoupleProvider>');
  }
  return couple;
}
