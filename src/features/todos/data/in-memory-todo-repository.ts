import type { Todo } from '../domain/todo';
import type { TodoRepository } from './todo-repository';

/** Fake repository for tests. Both members use the same instance. */
export function createInMemoryTodoRepository(): TodoRepository {
  const store = new Map<string, Todo[]>();
  const listeners = new Set<() => void>();
  let nextId = 1;

  const read = (coupleId: string) => store.get(coupleId) ?? [];
  const save = (coupleId: string, todos: Todo[]) => {
    store.set(coupleId, todos);
    listeners.forEach((notify) => notify());
  };

  return {
    onTodosChange(coupleId, onChange) {
      const notify = () => onChange(read(coupleId));
      listeners.add(notify);
      notify();
      return () => listeners.delete(notify);
    },
    async add(coupleId, todo) {
      const saved = { ...todo, id: `mem-${nextId++}`, done: false, createdAt: new Date() };
      save(coupleId, [...read(coupleId), saved]);
    },
    async setDone(coupleId, todoId, done) {
      save(
        coupleId,
        read(coupleId).map((todo) => (todo.id === todoId ? { ...todo, done } : todo)),
      );
    },
    async remove(coupleId, todoId) {
      save(
        coupleId,
        read(coupleId).filter(({ id }) => id !== todoId),
      );
    },
  };
}
