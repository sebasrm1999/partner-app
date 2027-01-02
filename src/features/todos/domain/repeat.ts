import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  differenceInCalendarMonths,
  format,
  parseISO,
} from 'date-fns';

export type RepeatUnit = 'day' | 'week' | 'month' | 'year';
export type Frequency = { every: number; unit: RepeatUnit };

/**
 * `from`: the YYYY-MM-DD it counts from. Counting from the last one instead would turn a
 * monthly day 31 into a 28 forever after February.
 */
export type Repeat = Frequency & { from: string };

/** The security rules reject more. */
export const MAX_EVERY = 99;

const UNIT_NAMES: Record<RepeatUnit, [one: string, many: string]> = {
  day: ['día', 'días'],
  week: ['semana', 'semanas'],
  month: ['mes', 'meses'],
  year: ['año', 'años'],
};

export const unitOptions = (every: number): { value: RepeatUnit; label: string }[] =>
  (['day', 'week', 'month', 'year'] as const).map((value) => ({
    value,
    label: UNIT_NAMES[value][every === 1 ? 0 : 1],
  }));

export const describeRepeat = ({ every, unit }: Frequency): string =>
  every === 1 ? `Cada ${UNIT_NAMES[unit][0]}` : `Cada ${every} ${UNIT_NAMES[unit][1]}`;

/** The first date after `date`. */
function dateAfter({ every, unit, from }: Repeat, date: string): string {
  const start = parseISO(from);
  const isInDays = unit === 'day' || unit === 'week';
  const step = every * (unit === 'week' ? 7 : 1) * (unit === 'year' ? 12 : 1);
  const at = (count: number) =>
    format((isInDays ? addDays : addMonths)(start, count * step), 'yyyy-MM-dd');

  const difference = isInDays ? differenceInCalendarDays : differenceInCalendarMonths;
  let count = Math.max(0, Math.floor(difference(parseISO(date), start) / step));
  while (at(count) <= date) {
    count += 1;
  }
  return at(count);
}

const dayBefore = (date: string) => format(addDays(parseISO(date), -1), 'yyyy-MM-dd');

export const occursOn = (repeat: Repeat, date: string) =>
  dateAfter(repeat, dayBefore(date)) === date;

/** Skips the dates that already passed, for the ones that are done late. */
export function nextDueDate(dueDate: string, repeat: Repeat, today: string): string {
  const yesterday = dayBefore(today);
  return dateAfter(repeat, dueDate > yesterday ? dueDate : yesterday);
}
