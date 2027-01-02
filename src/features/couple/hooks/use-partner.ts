import { useEffect, useState } from 'react';

import { useCoupleRepository } from '../data/couple-repository-context';
import { useCouple } from './couple-provider';

/** Null until they are linked. The name stays null until their phone has saved it. */
export function usePartner(): { id: string; name: string | null } | null {
  const repository = useCoupleRepository();
  const couple = useCouple();
  const [name, setName] = useState<string | null>(null);

  const coupleId = couple.status === 'linked' ? couple.couple.id : null;
  const partnerId =
    couple.status === 'linked' ? couple.couple.members.find((id) => id !== couple.userId) : null;

  useEffect(() => {
    if (!coupleId || !partnerId) {
      return undefined;
    }
    return repository.onNameChange(coupleId, partnerId, setName);
  }, [repository, coupleId, partnerId]);

  return partnerId ? { id: partnerId, name } : null;
}
