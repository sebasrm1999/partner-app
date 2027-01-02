import type { Tag } from '../domain/tag';
import type { Todo } from '../domain/todo';
import type { TodoRepository } from './todo-repository';

/** Keeps a list per couple and reports every change. */
function createCollection<Item extends { id: string }>() {
  const store = new Map<string, Item[]>();
  const listeners = new Set<() => void>();
  const read = (coupleId: string) => store.get(coupleId) ?? [];
  const save = (coupleId: string, items: Item[]) => {
    store.set(coupleId, items);
    listeners.forEach((notify) => notify());
  };

  return {
    listen(coupleId: string, onChange: (items: Item[]) => void) {
      const notify = () => onChange(read(coupleId));
      listeners.add(notify);
      notify();
      return () => {
        listeners.delete(notify);
      };
    },
    add: (coupleId: string, item: Item) => save(coupleId, [...read(coupleId), item]),
    update: (coupleId: string, itemId: string, changes: Partial<Item>) =>
      save(
        coupleId,
        read(coupleId).map((item) => (item.id === itemId ? { ...item, ...changes } : item)),
      ),
    remove: (coupleId: string, itemId: string) =>
      save(
        coupleId,
        read(coupleId).filter(({ id }) => id !== itemId),
      ),
  };
}

/** Fake repository for tests. Both members use the same instance. */
export function createInMemoryTodoRepository(): TodoRepository {
  const todos = createCollection<Todo>();
  const tags = createCollection<Tag>();
  let nextId = 1;
  const newId = () => `mem-${nextId++}`;

  return {
    onTodosChange: todos.listen,
    async add(coupleId, todo) {
      todos.add(coupleId, {
        repeat: null,
        remind: false,
        nextId: null,
        ...todo,
        id: newId(),
        description: '',
        priority: 'medium',
        tagIds: [],
        done: false,
        createdAt: new Date(),
      });
    },
    update: async (coupleId, todoId, changes) => todos.update(coupleId, todoId, changes),
    setDone: async (coupleId, todoId, done) => todos.update(coupleId, todoId, { done }),
    async completeAndRepeat(coupleId, todoId, next) {
      todos.update(coupleId, todoId, { done: true, nextId: next.id });
      todos.add(coupleId, { ...next, nextId: null, done: false, createdAt: new Date() });
    },
    async reopenAndRemoveNext(coupleId, todoId, nextId) {
      todos.update(coupleId, todoId, { done: false, nextId: null });
      todos.remove(coupleId, nextId);
    },
    remove: async (coupleId, todoId) => todos.remove(coupleId, todoId),

    onTagsChange: tags.listen,
    addTag(coupleId, name) {
      const id = newId();
      tags.add(coupleId, { id, name });
      return { id, saved: Promise.resolve() };
    },
    renameTag: async (coupleId, tagId, name) => tags.update(coupleId, tagId, { name }),
    removeTag: async (coupleId, tagId) => tags.remove(coupleId, tagId),
  };
}
