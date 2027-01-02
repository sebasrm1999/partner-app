import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

import { nextDueDate, type Repeat } from './repeat';

export type Priority = 'low' | 'medium' | 'high';

/** From the most urgent. */
export const PRIORITIES: Priority[] = ['high', 'medium', 'low'];

export const PRIORITY_LABELS: Record<Priority, string> = {
  high: 'Alta',
  medium: 'Media',
  low: 'Baja',
};

export type Todo = {
  id: string;
  title: string;
  /** User ids: one of the two, or both. */
  assignees: string[];
  /** YYYY-MM-DD, or null without a date. */
  dueDate: string | null;
  /** HH:mm, only with a date. Null when any time of the day is fine. */
  dueTime: string | null;
  description: string;
  priority: Priority;
  /** Can include tags that no longer exist. */
  tagIds: string[];
  /** Only with a date. Null when it happens once. */
  repeat: Repeat | null;
  /** The repetition created when this one was done. It may have been deleted. */
  nextId: string | null;
  done: boolean;
  createdAt: Date;
};

export type NewTodo = Pick<Todo, 'title' | 'assignees' | 'dueDate' | 'dueTime'> & {
  repeat?: Repeat | null;
};

/** What the detail screen edits. */
export type TodoDetails = Omit<Todo, 'id' | 'nextId' | 'done' | 'createdAt'>;

/** A repetition that is about to be created. */
export type NextTodo = TodoDetails & { id: string };

/** The security rules reject longer ones. */
export const MAX_TITLE_LENGTH = 200;
export const MAX_DESCRIPTION_LENGTH = 2000;

const DAYS_IN_WEEK = 7;

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const DONE = 'Hechos';

export type SortBy = 'due' | 'priority' | 'newest';

const daysUntil = (dueDate: string, today: string) =>
  differenceInCalendarDays(parseISO(dueDate), parseISO(today));

const weekday = (date: string) => capitalize(format(parseISO(date), 'EEEE', { locale: es }));

function dueGroupOf({ dueDate, done }: Todo, today: string): string {
  const days = dueDate ? daysUntil(dueDate, today) : null;
  if (done && (days === null || days < 0)) {
    return DONE;
  }
  if (days === null) {
    return 'Sin fecha';
  }
  if (days < 0) {
    return 'Atrasados';
  }
  if (days === 0) {
    return 'Hoy';
  }
  return days < DAYS_IN_WEEK ? 'Esta semana' : 'Más adelante';
}

/** Within a day, the ones without a time go last. */
const dueKey = ({ dueDate, dueTime }: Todo) => `${dueDate ?? ''} ${dueTime ?? '99:99'}`;

export const byDueAndAge = (a: Todo, b: Todo) =>
  dueKey(a).localeCompare(dueKey(b)) || a.createdAt.getTime() - b.createdAt.getTime();

function byDueWithDatesFirst(a: Todo, b: Todo) {
  return Number(!a.dueDate) - Number(!b.dueDate) || byDueAndAge(a, b);
}

const byNewest = (a: Todo, b: Todo) => b.createdAt.getTime() - a.createdAt.getTime();

const titleOf = (priority: Priority) => `Prioridad ${PRIORITY_LABELS[priority].toLowerCase()}`;

type Sorting = {
  /** Titles in the order they show. */
  groups: string[];
  groupOf: (todo: Todo, today: string) => string;
  compare: (a: Todo, b: Todo) => number;
};

const SORTINGS: Record<SortBy, Sorting> = {
  due: {
    groups: ['Atrasados', 'Hoy', 'Esta semana', 'Más adelante', 'Sin fecha', DONE],
    groupOf: dueGroupOf,
    compare: byDueAndAge,
  },
  priority: {
    groups: [...PRIORITIES.map(titleOf), DONE],
    groupOf: ({ done, priority }) => (done ? DONE : titleOf(priority)),
    compare: byDueWithDatesFirst,
  },
  newest: {
    groups: ['Por hacer', DONE],
    groupOf: ({ done }) => (done ? DONE : 'Por hacer'),
    compare: byNewest,
  },
};

/** Sections of the list, in order and without empty ones. */
export function groupTodos(
  todos: Todo[],
  today: string,
  sortBy: SortBy = 'due',
): { title: string; todos: Todo[] }[] {
  const { groups, groupOf, compare } = SORTINGS[sortBy];
  const sorted = [...todos].sort(compare);
  return groups
    .map((title) => ({ title, todos: sorted.filter((todo) => groupOf(todo, today) === title) }))
    .filter((group) => group.todos.length > 0);
}

/** Null in a field shows everything. */
export type TodoFilter = {
  /** What this person has to do, including what is for both. */
  personId: string | null;
  priority: Priority | null;
  tagId: string | null;
};

export const filterTodos = (todos: Todo[], { personId, priority, tagId }: TodoFilter): Todo[] =>
  todos.filter(
    (todo) =>
      (!personId || todo.assignees.includes(personId)) &&
      (!priority || todo.priority === priority) &&
      (!tagId || todo.tagIds.includes(tagId)),
  );

export function describeDue(
  { dueDate, dueTime }: Pick<Todo, 'dueDate' | 'dueTime'>,
  today: string,
): string {
  if (!dueDate) {
    return '';
  }
  const day = describeDay(dueDate, today);
  return dueTime ? `${day} · ${dueTime}` : day;
}

function describeDay(dueDate: string, today: string): string {
  const days = daysUntil(dueDate, today);
  const longDate = format(parseISO(dueDate), "d 'de' MMMM", { locale: es });
  if (days < 0) {
    return days === -1 ? 'Venció ayer' : `Venció el ${longDate}`;
  }
  if (days < 2) {
    return days === 0 ? 'Vence hoy' : 'Mañana';
  }
  return days < DAYS_IN_WEEK ? weekday(dueDate) : longDate;
}

/** `picked`: a date that has to be there too, even if it is further away. */
export function dueOptions(
  today: string,
  picked: string | null = null,
): { value: string | null; label: string }[] {
  const days = Array.from({ length: DAYS_IN_WEEK }, (_, index) => {
    const value = format(addDays(parseISO(today), index), 'yyyy-MM-dd');
    return { value, label: ['Hoy', 'Mañana'][index] ?? weekday(value) };
  });
  const isMissing = picked && !days.some(({ value }) => value === picked);
  const extra = isMissing ? [{ value: picked, label: describeDate(picked, today) }] : [];
  return [...extra, ...days, { value: null, label: 'Sin fecha' }];
}

/** Name of a day, for example in the date field. */
export function describeDate(date: string, today: string): string {
  const days = daysUntil(date, today);
  if (days === 0 || days === 1) {
    return days === 0 ? 'Hoy' : 'Mañana';
  }
  const isThisYear = date.slice(0, 4) === today.slice(0, 4);
  return format(parseISO(date), isThisYear ? "d 'de' MMMM" : "d 'de' MMMM 'de' yyyy", {
    locale: es,
  });
}

/** Only the fields that changed, or null. The rest may have been edited by the partner. */
export function todoChanges(saved: TodoDetails, edited: TodoDetails): Partial<TodoDetails> | null {
  const keys = [
    'title',
    'description',
    'assignees',
    'dueDate',
    'dueTime',
    'priority',
    'tagIds',
    'repeat',
  ] as const;
  const changed = keys.filter((key) => JSON.stringify(saved[key]) !== JSON.stringify(edited[key]));
  return changed.length ? Object.fromEntries(changed.map((key) => [key, edited[key]])) : null;
}

/**
 * The repetition to create when this one is done. Its id is this one's plus a count, so
 * it is the same one if both mark it as done at the same time.
 */
export function nextTodo(todo: Todo, today: string): NextTodo | null {
  if (!todo.repeat || !todo.dueDate || todo.nextId) {
    return null;
  }
  const dueDate = nextDueDate(todo.dueDate, todo.repeat, today);
  const [firstId, count = '0'] = todo.id.split('_');
  const { title, assignees, dueTime, description, priority, tagIds, repeat } = todo;
  return {
    id: `${firstId}_${Number(count) + 1}`,
    title,
    assignees,
    dueDate,
    dueTime,
    description,
    priority,
    tagIds,
    repeat,
  };
}

/** False for the ones already done that have a next one: that one goes on repeating. */
export const keepsRepeating = ({ repeat, nextId }: Todo) => Boolean(repeat && !nextId);
