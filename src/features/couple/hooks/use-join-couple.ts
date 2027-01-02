import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { useCoupleRepository } from '../data/couple-repository-context';
import { JoinError, type JoinErrorReason } from '../domain/couple';
import { INVITE_CODE_LENGTH, parseInviteCode } from '../domain/invite';
import { useCouple } from './couple-provider';

const messages: Record<JoinErrorReason, string> = {
  'not-found': 'No encontramos ese código. Revísalo con tu pareja',
  expired: 'Ese código ya venció. Pídele uno nuevo a tu pareja',
  'own-code': 'Ese es tu código. Escribe el de tu pareja',
  used: 'Ese código ya no sirve: su pareja está completa',
  network: 'No hay conexión. Inténtalo de nuevo',
  unknown: 'Algo salió mal. Inténtalo de nuevo',
};

function messageFor(error: Error | null): string | null {
  if (!error) {
    return null;
  }
  return messages[error instanceof JoinError ? error.reason : 'unknown'];
}

export function useJoinCouple() {
  const repository = useCoupleRepository();
  const { userId } = useCouple();
  const [isIncomplete, setIsIncomplete] = useState(false);
  const { mutate, isPending, error } = useMutation({
    mutationFn: (values: { userId: string; code: string }) =>
      repository.join(values.userId, values.code),
    networkMode: 'always',
  });

  const join = (typed: string) => {
    const code = parseInviteCode(typed);
    setIsIncomplete(!code);
    if (code && userId) {
      mutate({ userId, code });
    }
  };

  const errorMessage = isIncomplete
    ? `El código tiene ${INVITE_CODE_LENGTH} letras y números`
    : messageFor(error);
  return { join, isPending, errorMessage };
}
