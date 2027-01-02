import { useState } from 'react';

import { useToday } from '@/shared/hooks/use-today';

import type { Person } from '../domain/person';
import {
  describeDue,
  filterTodos,
  groupTodos,
  type Priority,
  type SortBy,
  type Todo,
  type TodoFilter,
} from '../domain/todo';
import { useTags } from './use-tags';
import { useTodos } from './use-todos';

export type TodoItem = {
  id: string;
  title: string;
  note: string;
  done: boolean;
  priority: Priority;
  people: Person[];
};

export type TodoView = TodoFilter & { sortBy: SortBy };

const DEFAULT_VIEW: TodoView = { personId: null, priority: null, tagId: null, sortBy: 'due' };

/** Everything the list shows, ready to draw. `people`: me first, and my partner if linked. */
export function useTodoList(coupleId: string, people: Person[], onNotSaved: () => void) {
  const today = useToday();
  const [chosen, setChosen] = useState(DEFAULT_VIEW);
  const { todos, ...rest } = useTodos(coupleId, onNotSaved);
  const { tags } = useTags(coupleId, onNotSaved);

  // A tag that was deleted does not filter anymore.
  const tagId = tags?.some(({ id }) => id === chosen.tagId) ? chosen.tagId : null;
  const view: TodoView = { ...chosen, tagId };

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
    priority: todo.priority,
    people: people.filter(({ id }) => todo.assignees.includes(id)),
  });

  const sections = groupTodos(filterTodos(todos ?? [], view), today, view.sortBy).map((group) => ({
    title: group.title,
    data: group.todos.map(toItem),
  }));

  return {
    ...rest,
    today,
    isUnavailable: !rest.isLoading && !todos,
    isEmpty: todos?.length === 0,
    sections,
    tags: tags ?? [],
    view,
    changeView: (changes: Partial<TodoView>) => setChosen({ ...view, ...changes }),
    /** Keeps the person, which is always in view. */
    resetView: () => setChosen({ ...DEFAULT_VIEW, personId: view.personId }),
    /** How many options of the panel are not the default. */
    activeOptions: [view.sortBy !== 'due', view.priority, view.tagId].filter(Boolean).length,
  };
}
