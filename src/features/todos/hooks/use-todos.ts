import type { TodoRepository } from '../data/todo-repository';
import { useTodoRepository } from '../data/todo-repository-context';
import type { NewTodo, Todo, TodoDetails } from '../domain/todo';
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
    setDone: (todoId: string, done: boolean) => save(repository.setDone(coupleId, todoId, done)),
    remove: (todoId: string) => save(repository.remove(coupleId, todoId)),
  };
}
