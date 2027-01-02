import { addDays, addMonths, format, isValid, parse, parseISO } from 'date-fns';

import { type Frequency, MAX_EVERY, type RepeatUnit } from './repeat';
import { capitalize } from './todo';

/** What was understood. Null in a field that was not mentioned. */
export type ParsedTodo = {
  /** Without the words about when. */
  title: string;
  dueDate: string | null;
  dueTime: string | null;
  repeat: Frequency | null;
};

type Found = Partial<Omit<ParsedTodo, 'title'>>;

/** `read` gives null when the words do not make sense, like "31 de febrero". */
type Rule = { pattern: RegExp; read: (groups: string[], today: string) => Found | null };

const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];
// Same order as `getDay`.
const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const NUMBERS = [
  'cero',
  'un',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
  'diez',
  'once',
  'doce',
];

const NUMBER = String.raw`(\d{1,2}|una?|${NUMBERS.slice(2).join('|')})`;
const UNIT = '(dia|semana|mes|ano)(?:s|es)?';
const WEEKDAY = `(${WEEKDAYS.join('|')})s?`;
const MONTH = `(${MONTHS.join('|')})`;

const toIso = (date: Date) => format(date, 'yyyy-MM-dd');

function toNumber(text: string): number {
  if (/^\d/.test(text)) {
    return Number(text);
  }
  return NUMBERS.indexOf(text === 'una' ? 'un' : text);
}

const toUnit = (text: string): RepeatUnit =>
  ({ dia: 'day', semana: 'week', mes: 'month', ano: 'year' })[text] as RepeatUnit;

const everyOne = (unit: RepeatUnit): Frequency => ({ every: 1, unit });

/** The next one. Today counts only if `fromToday`. */
function nextWeekday(name: string, today: string, fromToday: boolean): string {
  const date = parseISO(today);
  const days = (WEEKDAYS.indexOf(name) - date.getDay() + 7) % 7;
  return toIso(addDays(date, days || (fromToday ? 0 : 7)));
}

function nextDayOfMonth(day: number, today: string): string | null {
  // A month without that day is skipped. No one is shorter than 28 twice in a row.
  for (let count = 0; count < 3; count += 1) {
    const month = format(addMonths(parseISO(`${today.slice(0, 7)}-01`), count), 'yyyy-MM');
    const date = parseISO(`${month}-${String(day).padStart(2, '0')}`);
    if (isValid(date) && toIso(date) >= today) {
      return toIso(date);
    }
  }
  return null;
}

/** Without a year, the next time that it happens. */
function dateOf(day: string, month: number, year: string | undefined, today: string) {
  const read = (fullYear: number) => parse(`${day}/${month}/${fullYear}`, 'd/M/yyyy', new Date());
  const date = read(Number(year ?? today.slice(0, 4)));
  if (!isValid(date)) {
    return null;
  }
  return !year && toIso(date) < today ? toIso(read(Number(today.slice(0, 4)) + 1)) : toIso(date);
}

function timeOf(hourText: string, minutes = '00', period = ''): string | null {
  const hour = Number(hourText);
  const isHalfDay = period !== '';
  if (hour > 23 || Number(minutes) > 59 || (isHalfDay && (hour < 1 || hour > 12))) {
    return null;
  }
  const isAfternoon = /^p|(?:tarde|noche)$/.test(period);
  const noon = isAfternoon ? 12 : 0;
  const hour24 = isHalfDay ? (hour % 12) + noon : hour;
  return `${String(hour24).padStart(2, '0')}:${minutes}`;
}

const foundTime = ([hour, minutes, period]: string[]): Found | null => {
  const dueTime = timeOf(hour, minutes, period);
  return dueTime ? { dueTime } : null;
};
const foundDate = (dueDate: string | null): Found | null => (dueDate ? { dueDate } : null);

const PERIOD = String.raw`\s*([ap]\.?m\b\.?|de la (?:manana|tarde|noche))`;

/**
 * In each group the first rule that matches wins. The times go before the dates, so "7 de
 * la mañana" is not tomorrow.
 */
const GROUPS: Rule[][] = [
  [
    {
      pattern: words(String.raw`el (?:dia )?(\d{1,2}) de cada mes`),
      read: ([day], today) => {
        const dueDate = nextDayOfMonth(Number(day), today);
        return dueDate ? { dueDate, repeat: everyOne('month') } : null;
      },
    },
    {
      pattern: words(`cada (?:${NUMBER} )?${UNIT}`),
      read: ([number, unit]) => {
        const every = number ? toNumber(number) : 1;
        return every >= 1 && every <= MAX_EVERY ? { repeat: { every, unit: toUnit(unit) } } : null;
      },
    },
    {
      pattern: words(`tod[oa]s l[oa]s ${UNIT}`),
      read: ([unit]) => ({ repeat: everyOne(toUnit(unit)) }),
    },
    {
      pattern: words(`(?:cada|todos los|los) ${WEEKDAY}`),
      read: ([name], today) => ({
        dueDate: nextWeekday(name, today, true),
        repeat: everyOne('week'),
      }),
    },
  ],
  [
    {
      pattern: words(String.raw`(?:a|para) las? (\d{1,2})(?::(\d{2}))?(?:${PERIOD})?`),
      read: foundTime,
    },
    { pattern: words(String.raw`(\d{1,2})(?::(\d{2}))?${PERIOD}`), read: foundTime },
    { pattern: words(String.raw`(\d{1,2}):(\d{2})`), read: foundTime },
    { pattern: words('al mediodia'), read: () => ({ dueTime: '12:00' }) },
  ],
  [
    {
      pattern: words(
        String.raw`(?:el )?(?:(?:${WEEKDAYS.join('|')}) )?(\d{1,2}) de ${MONTH}(?: del? (\d{4}))?`,
      ),
      read: ([day, month, year], today) =>
        foundDate(dateOf(day, MONTHS.indexOf(month) + 1, year, today)),
    },
    {
      pattern: words(String.raw`el (\d{1,2})/(\d{1,2})(?:/(\d{4}))?`),
      read: ([day, month, year], today) => foundDate(dateOf(day, Number(month), year, today)),
    },
    {
      pattern: words('pasado manana'),
      read: (_, today) => foundDate(toIso(addDays(parseISO(today), 2))),
    },
    {
      pattern: words('(?<!la |esta )manana'),
      read: (_, today) => foundDate(toIso(addDays(parseISO(today), 1))),
    },
    { pattern: words('hoy'), read: (_, today) => foundDate(today) },
    {
      pattern: words(`(?:el |este )?(?:proximo )?${WEEKDAY}(?: proximo| que viene)?`),
      read: ([name], today) => foundDate(nextWeekday(name, today, false)),
    },
    {
      pattern: words(`(?:en|dentro de) ${NUMBER} ${UNIT}`),
      read: ([number, unit], today) => {
        const count = toNumber(number);
        const isInDays = unit === 'dia' || unit === 'semana';
        const add = isInDays ? addDays : addMonths;
        const size = { dia: 1, semana: 7, mes: 1, ano: 12 }[unit] ?? 1;
        return foundDate(toIso(add(parseISO(today), count * size)));
      },
    },
    {
      // Only at the end: "el 10 por ciento" is not a date.
      pattern: words(String.raw`el (?:dia )?(\d{1,2})(?=[\s,.]*$)`),
      read: ([day], today) => foundDate(nextDayOfMonth(Number(day), today)),
    },
  ],
];

/** Matches whole words, with the preposition that introduces them. */
function words(pattern: string): RegExp {
  return new RegExp(String.raw`(?<![a-z\d/])(?:(?:para|desde|de) )?${pattern}(?![a-z\d/])`);
}

/** Lower case without accents. Each character stays in its place. */
const simplify = (text: string) =>
  Array.from({ length: text.length }, (_, index) =>
    text[index].normalize('NFD').charAt(0).toLowerCase().charAt(0),
  ).join('');

/**
 * Finds when to do it in what was typed: "Regar el 27 de enero cada 2 semanas". Null when
 * it says nothing about that, or nothing else.
 */
export function parseTodo(input: string, today: string): ParsedTodo | null {
  const text = input.normalize('NFC');
  let pending = simplify(text);
  const found: Found = {};

  for (const rules of GROUPS) {
    for (const { pattern, read } of rules) {
      const match = pattern.exec(pending);
      const value = match && read(match.slice(1), today);
      if (match && value) {
        Object.assign(found, value);
        // Blanks instead of removing it, so the positions still match the text.
        pending =
          pending.slice(0, match.index) +
          ' '.repeat(match[0].length) +
          pending.slice(match.index + match[0].length);
        break;
      }
    }
  }

  const title = Array.from({ length: text.length }, (_, index) =>
    pending[index] === ' ' ? ' ' : text[index],
  )
    .join('')
    .split(',')
    .map((part) => part.split(' ').filter(Boolean).join(' '))
    .filter(Boolean)
    .join(', ');
  if (!title || Object.keys(found).length === 0) {
    return null;
  }
  const isCapitalized = text.trim().charAt(0) !== simplify(text.trim().charAt(0));
  return {
    dueDate: null,
    dueTime: null,
    repeat: null,
    ...found,
    title: isCapitalized ? capitalize(title) : title,
  };
}
