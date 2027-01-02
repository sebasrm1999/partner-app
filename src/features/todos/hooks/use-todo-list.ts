import { useState } from 'react';

import { useToday } from '@/shared/hooks/use-today';

import { agenda, describeLongDay, occurrencesOn } from '../domain/calendar';
import type { Person } from '../domain/person';
import { describeRepeat } from '../domain/repeat';
import {
  describeDue,
  filterTodos,
  groupTodos,
  keepsRepeating,
  type Priority,
  type SortBy,
  type Todo,
  type TodoFilter,
} from '../domain/todo';
import { useTags } from './use-tags';
import { useTodos } from './use-todos';

export type TodoItem = {
  /** The repetitions of a todo share its id. */
  key: string;
  id: string;
  title: string;
  note: string;
  done: boolean;
  priority: Priority;
  /** "Cada semana", or null. */
  repeat: string | null;
  /** Deleting it stops the repetition. */
  keepsRepeating: boolean;
  /** A repetition that does not exist yet, so it can't be done or deleted. */
  isPlanned: boolean;
  people: Person[];
  toggle: () => void;
};

type Mode = 'list' | 'calendar';
export type TodoView = TodoFilter & { sortBy: SortBy };

const DEFAULT_VIEW: TodoView = { personId: null, priority: null, tagId: null, sortBy: 'due' };

/** Everything the list shows, ready to draw. `people`: me first, and my partner if linked. */
export function useTodoList(coupleId: string, people: Person[], onNotSaved: () => void) {
  const today = useToday();
  const [mode, setMode] = useState<Mode>('list');
  const [chosen, setChosen] = useState(DEFAULT_VIEW);
  const [pickedDay, setPickedDay] = useState<string | null>(null);
  const { todos, toggle, ...rest } = useTodos(coupleId, onNotSaved);
  const { tags } = useTags(coupleId, onNotSaved);

  const isCalendar = mode === 'calendar';
  const day = pickedDay ?? today;
  // A tag that was deleted does not filter anymore.
  const tagId = tags?.some(({ id }) => id === chosen.tagId) ? chosen.tagId : null;
  const view: TodoView = { ...chosen, tagId };
  const visible = filterTodos(todos ?? [], view);

  const toItem = (todo: Todo, when: string | null, isPlanned = false): TodoItem => ({
    key: todo.id,
    id: todo.id,
    title: todo.title,
    note: [
      when,
      ...(tags ?? []).filter(({ id }) => todo.tagIds.includes(id)).map(({ name }) => name),
    ]
      .filter(Boolean)
      .join(' · '),
    done: todo.done,
    priority: todo.priority,
    repeat: todo.repeat && describeRepeat(todo.repeat),
    keepsRepeating: keepsRepeating(todo),
    isPlanned,
    people: people.filter(({ id }) => todo.assignees.includes(id)),
    toggle: () => toggle(todo, today),
  });

  const listSections = () =>
    groupTodos(visible, today, view.sortBy).map((group) => ({
      title: group.title,
      data: group.todos.map((todo) => toItem(todo, describeDue(todo, today))),
    }));
  const calendarSections = () =>
    agenda(visible, day).map(({ date, items }) => ({
      title: describeLongDay(date, today),
      data: items.map(({ todo, isPlanned }) => ({
        ...toItem(todo, todo.dueTime, isPlanned),
        key: `${todo.id} ${date}`,
      })),
    }));
  const sections = isCalendar ? calendarSections : listSections;

  return {
    ...rest,
    today,
    isUnavailable: !rest.isLoading && !todos,
    isEmpty: todos?.length === 0,
    sections: todos ? sections() : [],
    tags: tags ?? [],
    mode,
    setMode,
    /** The one picked in the calendar. */
    day,
    setDay: setPickedDay,
    countOn: (date: string) => occurrencesOn(visible, date).length,
    view,
    changeView: (changes: Partial<TodoView>) => setChosen({ ...view, ...changes }),
    /** Keeps the person, which is always in view. */
    resetView: () => setChosen({ ...DEFAULT_VIEW, personId: view.personId }),
    /** How many options of the panel are not the default. The calendar has its own order. */
    activeOptions: [!isCalendar && view.sortBy !== 'due', view.priority, view.tagId].filter(Boolean)
      .length,
  };
}
