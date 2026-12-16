import type { Expense } from '../domain/budget';
import type { ExpenseRepository } from './expense-repository';

/** Fake repository for tests and Storybook-like previews. */
export function createInMemoryExpenseRepository(
  initial: Record<string, Expense[]> = {},
): ExpenseRepository {
  const store = new Map(Object.entries(initial).map(([id, list]) => [id, [...list]]));
  let nextId = 1;

  return {
    async list(coupleId) {
      return [...(store.get(coupleId) ?? [])];
    },
    async add(coupleId, expense) {
      const saved = { id: `mem-${nextId++}`, ...expense };
      store.set(coupleId, [...(store.get(coupleId) ?? []), saved]);
      return saved;
    },
  };
}
