import type { Tag } from '../domain/tag';
import type { NewTodo, NextTodo, Todo, TodoDetails } from '../domain/todo';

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
  update(coupleId: string, todoId: string, changes: Partial<TodoDetails>): Promise<void>;
  setDone(coupleId: string, todoId: string, done: boolean): Promise<void>;
  /** Marks it as done and creates its next repetition, both or none. */
  completeAndRepeat(coupleId: string, todoId: string, next: NextTodo): Promise<void>;
  /** The opposite of `completeAndRepeat`. */
  reopenAndRemoveNext(coupleId: string, todoId: string, nextId: string): Promise<void>;
  remove(coupleId: string, todoId: string): Promise<void>;

  /** Same as `onTodosChange`, for the tags of the couple. */
  onTagsChange(
    coupleId: string,
    onChange: (tags: Tag[]) => void,
    onUnavailable: () => void,
  ): () => void;
  /** Gives the id right away, so the new tag can be used before the server has it. */
  addTag(coupleId: string, name: string): { id: string; saved: Promise<void> };
  renameTag(coupleId: string, tagId: string, name: string): Promise<void>;
  /** The todos that had it keep an id that no longer exists. */
  removeTag(coupleId: string, tagId: string): Promise<void>;
}
