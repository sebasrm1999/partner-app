import { useEffect, useState } from 'react';

import type { TodoRepository } from '../data/todo-repository';
import { useTodoRepository } from '../data/todo-repository-context';

type Listen<Item> = (
  repository: TodoRepository,
  coupleId: string,
  onChange: (items: Item[]) => void,
  onUnavailable: () => void,
) => () => void;

/**
 * A list of the couple in real time. `items` is null while loading, or when it could not
 * be read. Define `listen` outside the component, so it does not change.
 */
export function useLiveList<Item>(coupleId: string, listen: Listen<Item>) {
  const repository = useTodoRepository();
  const [known, setKnown] = useState<{ coupleId: string; items: Item[] | null } | null>(null);

  useEffect(
    () =>
      listen(
        repository,
        coupleId,
        (items) => setKnown({ coupleId, items }),
        () => setKnown({ coupleId, items: null }),
      ),
    [repository, coupleId, listen],
  );

  const current = known?.coupleId === coupleId ? known : null;
  return { isLoading: !current, items: current?.items ?? null };
}
