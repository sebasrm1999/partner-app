import type { NewTodo, Todo } from '../domain/todo';

/**
 * What the todos feature needs from storage. Tests use the in-memory version.
 * Changes are reported right away, also without connection. The promises resolve
 * when the server has them, so the screen must not wait for them.
 */
export interface TodoRepository {
  /**
   * Reports the todos of the couple, and again on every change by either of them.
   * Calls `onUnavailable` when it can't find out. Returns how to stop listening.
   */
  onTodosChange(
    coupleId: string,
    onChange: (todos: Todo[]) => void,
    onUnavailable: () => void,
  ): () => void;
  add(coupleId: string, todo: NewTodo): Promise<void>;
  setDone(coupleId: string, todoId: string, done: boolean): Promise<void>;
  remove(coupleId: string, todoId: string): Promise<void>;
}
