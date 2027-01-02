import type { TodoRepository } from '../data/todo-repository';
import { useTodoRepository } from '../data/todo-repository-context';
import { type NewTodo, nextTodo, type Todo, type TodoDetails } from '../domain/todo';
import { useLiveList } from './use-live-list';

const listen = (repository: TodoRepository, ...args: Parameters<TodoRepository['onTodosChange']>) =>
  repository.onTodosChange(...args);

/**
 * The todos of the couple in real time, and how to change them. The list shows each change
 * right away: `onNotSaved` runs later, if the server rejects it.
 */
export function useTodos(coupleId: string, onNotSaved: () => void) {
  const repository = useTodoRepository();
  const { isLoading, items } = useLiveList<Todo>(coupleId, listen);
  const save = (change: Promise<void>) => {
    change.catch(onNotSaved);
  };

  return {
    isLoading,
    todos: items,
    add: (todo: NewTodo) => save(repository.add(coupleId, todo)),
    update: (todoId: string, changes: Partial<TodoDetails>) =>
      save(repository.update(coupleId, todoId, changes)),
    /** Doing one that repeats creates the next one, and undoing it removes it. */
    toggle: (todo: Todo, today: string) => {
      const next = todo.done ? null : nextTodo(todo, today);
      const created = todo.done ? items?.find(({ id }) => id === todo.nextId) : null;
      if (next) {
        save(repository.completeAndRepeat(coupleId, todo.id, next));
      } else if (created && !created.done) {
        save(repository.reopenAndRemoveNext(coupleId, todo.id, created.id));
      } else {
        save(repository.setDone(coupleId, todo.id, !todo.done));
      }
    },
    remove: (todoId: string) => save(repository.remove(coupleId, todoId)),
  };
}
