import { agenda, describeLongDay, occurrencesOn } from './calendar';
import type { Todo } from './todo';

const TODAY = '2027-01-02';

const todo = (id: string, changes: Partial<Todo> = {}): Todo => ({
  id,
  title: id,
  assignees: ['ana'],
  dueDate: TODAY,
  dueTime: null,
  description: '',
  priority: 'medium',
  tagIds: [],
  repeat: null,
  remind: false,
  nextId: null,
  done: false,
  createdAt: new Date(2026, 11, 1),
  ...changes,
});

const weekly = { every: 1, unit: 'week', from: TODAY } as const;
const on = (todos: Todo[], date: string) =>
  occurrencesOn(todos, date).map((item) => [item.todo.id, item.isPlanned]);

describe('occurrencesOn', () => {
  it('has the todos of the day by time, and the repetitions that do not exist yet', () => {
    const todos = [
      todo('plants', { repeat: weekly }),
      todo('dentist', { dueDate: '2027-01-09', dueTime: '10:30' }),
      todo('undated', { dueDate: null }),
    ];
    expect(on(todos, TODAY)).toEqual([['plants', false]]);
    expect(on(todos, '2027-01-09')).toEqual([
      ['dentist', false],
      ['plants', true],
    ]);
    expect(on(todos, '2027-01-10')).toEqual([]);
  });

  it('plans from the last one only, not from the ones already done', () => {
    const todos = [
      todo('old', { repeat: weekly, done: true, nextId: 'new' }),
      todo('new', { repeat: weekly, dueDate: '2027-01-09' }),
    ];
    expect(on(todos, '2027-01-16')).toEqual([['new', true]]);
  });
});

it('shows the day, also when empty, and then the next ones with something', () => {
  const todos = [todo('a', { dueDate: '2027-01-06' }), todo('b', { dueDate: '2027-01-08' })];
  expect(agenda(todos, '2027-01-05').map(({ date, items }) => [date, items.length])).toEqual([
    ['2027-01-05', 0],
    ['2027-01-06', 1],
    ['2027-01-08', 1],
  ]);
});

it.each([
  [TODAY, 'Hoy · sábado 2 de enero'],
  ['2027-01-03', 'Mañana · domingo 3 de enero'],
  ['2027-01-06', 'Miércoles 6 de enero'],
  ['2028-01-06', 'Jueves 6 de enero de 2028'],
])('names %p as %p', (date, text) => {
  expect(describeLongDay(date, TODAY)).toBe(text);
});
