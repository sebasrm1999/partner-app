import { createContext, type PropsWithChildren, useContext } from 'react';

import type { TodoRepository } from './todo-repository';

const TodoRepositoryContext = createContext<TodoRepository | null>(null);

export function TodoRepositoryProvider({
  repository,
  children,
}: Readonly<PropsWithChildren<{ repository: TodoRepository }>>) {
  return (
    <TodoRepositoryContext.Provider value={repository}>{children}</TodoRepositoryContext.Provider>
  );
}

export function useTodoRepository(): TodoRepository {
  const repository = useContext(TodoRepositoryContext);
  if (!repository) {
    throw new Error('Wrap the app in <TodoRepositoryProvider>');
  }
  return repository;
}
