import { useState } from 'react';

import { useToday } from '@/shared/hooks/use-today';

import type { Person } from '../domain/person';
import { describeDue, filterTodos, groupTodos, type Todo } from '../domain/todo';
import { useTags } from './use-tags';
import { useTodos } from './use-todos';

export type TodoItem = {
  id: string;
  title: string;
  note: string;
  done: boolean;
  isImportant: boolean;
  people: Person[];
};

/** Everything the list shows, ready to draw. `people`: me first, and my partner if linked. */
export function useTodoList(coupleId: string, people: Person[], onNotSaved: () => void) {
  const today = useToday();
  const [personId, setPersonId] = useState<string | null>(null);
  const { todos, ...rest } = useTodos(coupleId, onNotSaved);
  const { tags } = useTags(coupleId, onNotSaved);

  const toItem = (todo: Todo): TodoItem => ({
    id: todo.id,
    title: todo.title,
    note: [
      describeDue(todo, today),
      ...(tags ?? []).filter(({ id }) => todo.tagIds.includes(id)).map(({ name }) => name),
    ]
      .filter(Boolean)
      .join(' · '),
    done: todo.done,
    isImportant: todo.priority === 'high',
    people: people.filter(({ id }) => todo.assignees.includes(id)),
  });

  const sections = groupTodos(filterTodos(todos ?? [], personId), today).map((group) => ({
    title: group.title,
    data: group.todos.map(toItem),
  }));

  return {
    ...rest,
    today,
    isUnavailable: !rest.isLoading && !todos,
    isEmpty: todos?.length === 0,
    sections,
    personId,
    setPersonId,
  };
}
