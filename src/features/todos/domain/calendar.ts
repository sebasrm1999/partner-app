import { addDays, format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

import { occursOn } from './repeat';
import { byDueAndAge, capitalize, describeDate, type Todo } from './todo';

/** `isPlanned`: a repetition that does not exist yet. */
export type Occurrence = { todo: Todo; isPlanned: boolean };

/** How far the agenda looks, and how many days it shows. */
const AGENDA_DAYS = 60;
const AGENDA_GROUPS = 8;

const isPlannedOn = ({ repeat, dueDate, done, nextId }: Todo, date: string) =>
  // Once it has a next one, that one is the one that goes on repeating.
  Boolean(repeat && dueDate && !done && !nextId && date > dueDate && occursOn(repeat, date));

export function occurrencesOn(todos: Todo[], date: string): Occurrence[] {
  const onDate = (todo: Todo) => ({ ...todo, dueDate: date });
  return todos
    .filter((todo) => todo.dueDate === date || isPlannedOn(todo, date))
    .sort((a, b) => byDueAndAge(onDate(a), onDate(b)))
    .map((todo) => ({ todo, isPlanned: todo.dueDate !== date }));
}

/** What there is on a day, even if nothing, and then on the next days with something. */
export function agenda(todos: Todo[], day: string): { date: string; items: Occurrence[] }[] {
  return Array.from({ length: AGENDA_DAYS }, (_, index) => {
    const date = format(addDays(parseISO(day), index), 'yyyy-MM-dd');
    return { date, items: occurrencesOn(todos, date) };
  })
    .filter(({ date, items }) => date === day || items.length > 0)
    .slice(0, AGENDA_GROUPS);
}

/** With the weekday, and "Hoy" or "Mañana" when it applies. */
export function describeLongDay(date: string, today: string): string {
  const isThisYear = date.slice(0, 4) === today.slice(0, 4);
  const pattern = isThisYear ? "EEEE d 'de' MMMM" : "EEEE d 'de' MMMM 'de' yyyy";
  const longDate = format(parseISO(date), pattern, { locale: es });
  const name = describeDate(date, today);
  return name === 'Hoy' || name === 'Mañana' ? `${name} · ${longDate}` : capitalize(longDate);
}
