import { describeReminder, remindersFor } from './reminder';
import type { Todo } from './todo';

const NOW = new Date(2027, 0, 2, 12);

const todo = (id: string, changes: Partial<Todo> = {}): Todo => ({
  id,
  title: id,
  assignees: ['ana'],
  dueDate: '2027-01-03',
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
const ids = (todos: Todo[]) => remindersFor(todos, 'ana', NOW).map(({ id }) => id);

describe('remindersFor', () => {
  it('notifies at the time, or at 9:00 when marked as a reminder', () => {
    const todos = [todo('reminder', { remind: true }), todo('dinner', { dueTime: '19:30' })];
    expect(remindersFor(todos, 'ana', NOW)).toEqual([
      { id: 'reminder', title: 'reminder', body: 'Es para hoy', at: new Date(2027, 0, 3, 9) },
      { id: 'dinner', title: 'dinner', body: 'A las 19:30', at: new Date(2027, 0, 3, 19, 30) },
    ]);
  });

  it('does not notify the rest', () => {
    const at = { dueTime: '19:30' };
    expect(
      ids([
        todo('only a date'),
        todo('no date', { dueDate: null, remind: true }),
        todo('done', { ...at, done: true }),
        todo('of the partner', { ...at, assignees: ['beto'] }),
        todo('long ago', { ...at, dueDate: '2027-01-01' }),
      ]),
    ).toEqual([]);
  });

  it('notifies me of what is for both', () => {
    expect(ids([todo('both', { dueTime: '19:30', assignees: ['beto', 'ana'] })])).toEqual(['both']);
  });

  it('keeps the ones from just now, which the phone may deliver late', () => {
    expect(ids([todo('late', { dueDate: '2027-01-02', dueTime: '11:50' })])).toEqual(['late']);
  });

  it('keeps the soonest ones, because phones limit how many can wait', () => {
    const many = Array.from({ length: 60 }, (_, index) =>
      todo(`${index}`, { dueDate: index === 59 ? '2027-01-03' : '2027-02-01', dueTime: '10:00' }),
    );
    expect(ids(many)).toHaveLength(50);
    expect(ids(many)[0]).toBe('59');
  });
});

describe('describeReminder', () => {
  const people = [
    { id: 'ana', name: 'Ana' },
    { id: 'beto', name: 'Beto' },
  ];
  const describeIt = (changes: Partial<Todo>) =>
    describeReminder(todo('1', { remind: true, ...changes }), people, NOW);

  it.each([
    [{}, 'Te avisamos a las 9:00 de ese día'],
    [{ dueTime: '19:00' }, 'Te avisamos a las 19:00'],
    [{ dueTime: '19:00', assignees: ['beto'] }, 'Avisamos a Beto a las 19:00'],
    [{ assignees: ['ana', 'beto'] }, 'Les avisamos a los dos a las 9:00 de ese día'],
    [{ remind: false }, 'Sin aviso'],
    [{ dueDate: '2027-01-02' }, 'Sin aviso: ya pasaron las 9:00'],
    [{ dueDate: '2027-01-02', dueTime: '08:00' }, 'Sin aviso: esa hora ya pasó'],
  ])('%p: %p', (changes, text) => {
    expect(describeIt(changes)).toBe(text);
  });
});
