import { useEffect, useState } from 'react';

import { useTodoRepository } from '../data/todo-repository-context';
import type { NewTodo, Todo } from '../domain/todo';

type Known = { coupleId: string; todos: Todo[] | null };

/** The todos of the couple in real time, and how to change them. */
export function useTodos(coupleId: string) {
  const repository = useTodoRepository();
  const [known, setKnown] = useState<Known | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(
    () =>
      repository.onTodosChange(
        coupleId,
        (todos) => setKnown({ coupleId, todos }),
        () => setKnown({ coupleId, todos: null }),
      ),
    [repository, coupleId],
  );

  // The list already shows the change: this only reports if the server rejects it.
  const save = (change: Promise<void>) => {
    setHasFailed(false);
    change.catch(() => setHasFailed(true));
  };

  const current = known?.coupleId === coupleId ? known : null;
  return {
    isLoading: !current,
    /** Null while loading, or when they could not be read. */
    todos: current?.todos ?? null,
    hasFailed,
    add: (todo: NewTodo) => save(repository.add(coupleId, todo)),
    setDone: (todoId: string, done: boolean) => save(repository.setDone(coupleId, todoId, done)),
    remove: (todoId: string) => save(repository.remove(coupleId, todoId)),
  };
}
