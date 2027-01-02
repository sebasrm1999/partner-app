import { format, parseISO, subHours } from 'date-fns';

import type { Person } from './person';
import type { Todo } from './todo';

export type Reminder = { id: string; title: string; body: string; at: Date };
type When = Pick<Todo, 'dueDate' | 'dueTime' | 'remind'>;

/** For the reminders without a time. */
const DEFAULT_TIME = '09:00';
/** iOS keeps only 64 waiting, for the whole app. */
const MAX_REMINDERS = 50;
/** A phone that is asleep may deliver them late, and until then they must not be cancelled. */
const LATE_HOURS = 2;

/** With a time it always notifies. Without one, only if it is marked as a reminder. */
function reminderDate({ dueDate, dueTime, remind }: When): Date | null {
  if (!dueDate || (!dueTime && !remind)) {
    return null;
  }
  return parseISO(`${dueDate}T${dueTime ?? DEFAULT_TIME}`);
}

/** What this phone has to notify, from the soonest. */
export function remindersFor(todos: Todo[], userId: string, now: Date): Reminder[] {
  const oldest = subHours(now, LATE_HOURS);
  return todos
    .filter(({ done, assignees }) => !done && assignees.includes(userId))
    .flatMap((todo) => {
      const at = reminderDate(todo);
      const body = todo.dueTime ? `A las ${todo.dueTime}` : 'Es para hoy';
      return at && at > oldest ? [{ id: todo.id, title: todo.title, body, at }] : [];
    })
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, MAX_REMINDERS);
}

/** Who will be notified, and when. `people`: me first. */
export function describeReminder(
  todo: When & Pick<Todo, 'assignees'>,
  people: Person[],
  now: Date,
): string {
  const at = reminderDate(todo);
  if (!at) {
    return 'Sin aviso';
  }
  if (at <= now) {
    return todo.dueTime ? 'Sin aviso: esa hora ya pasó' : 'Sin aviso: ya pasaron las 9:00';
  }
  const [me, partner] = people;
  const isMine = todo.assignees.includes(me.id);
  const toOne = isMine ? 'Te avisamos' : `Avisamos a ${partner?.name ?? 'tu pareja'}`;
  const who = todo.assignees.length > 1 ? 'Les avisamos a los dos' : toOne;
  return `${who} a las ${format(at, 'H:mm')}${todo.dueTime ? '' : ' de ese día'}`;
}
