import {
  describeDate,
  describeDue,
  dueOptions,
  filterTodos,
  groupTodos,
  type Todo,
  todoChanges,
} from './todo';

// A Tuesday.
const TODAY = '2026-12-29';

const todo = (id: string, changes: Partial<Todo> = {}): Todo => ({
  id,
  title: id,
  assignees: ['ana'],
  dueDate: null,
  dueTime: null,
  description: '',
  priority: 'medium',
  tagIds: [],
  done: false,
  createdAt: new Date(2026, 11, 1),
  ...changes,
});

const summary = (todos: Todo[]) =>
  groupTodos(todos, TODAY).map(({ title, todos: items }) => [title, items.map(({ id }) => id)]);

describe('groupTodos', () => {
  it('groups by when they are due, without empty groups', () => {
    expect(
      summary([
        todo('someday'),
        todo('next-month', { dueDate: '2027-01-20' }),
        todo('tomorrow', { dueDate: '2026-12-30' }),
        todo('today', { dueDate: TODAY }),
        todo('late', { dueDate: '2026-12-28' }),
      ]),
    ).toEqual([
      ['Atrasados', ['late']],
      ['Hoy', ['today']],
      ['Esta semana', ['tomorrow']],
      ['Más adelante', ['next-month']],
      ['Sin fecha', ['someday']],
    ]);
  });

  it('ends the week 6 days from now', () => {
    expect(
      summary([todo('a', { dueDate: '2027-01-04' }), todo('b', { dueDate: '2027-01-05' })]),
    ).toEqual([
      ['Esta semana', ['a']],
      ['Más adelante', ['b']],
    ]);
  });

  it('keeps what was done today in its place, and moves the old ones to the end', () => {
    expect(
      summary([
        todo('old', { dueDate: '2026-12-01', done: true }),
        todo('undated', { done: true }),
        todo('today', { dueDate: TODAY, done: true }),
      ]),
    ).toEqual([
      ['Hoy', ['today']],
      ['Hechos', ['undated', 'old']],
    ]);
  });

  it('sorts by date, and then by the order they were added', () => {
    expect(
      summary([
        todo('third', { dueDate: '2027-01-02' }),
        todo('second', { dueDate: '2026-12-30', createdAt: new Date(2026, 11, 2) }),
        todo('first', { dueDate: '2026-12-30', createdAt: new Date(2026, 11, 1) }),
      ]),
    ).toEqual([['Esta semana', ['first', 'second', 'third']]]);
  });

  it('sorts each day by time, with the ones without time at the end', () => {
    expect(
      summary([
        todo('whenever', { dueDate: TODAY }),
        todo('night', { dueDate: TODAY, dueTime: '21:30' }),
        todo('morning', { dueDate: TODAY, dueTime: '09:00' }),
      ]),
    ).toEqual([['Hoy', ['morning', 'night', 'whenever']]]);
  });
});

describe('filterTodos', () => {
  const todos = [
    todo('mine'),
    todo('theirs', { assignees: ['beto'] }),
    todo('both', { assignees: ['ana', 'beto'] }),
  ];

  it('shows everything without a person, and the shared ones to both', () => {
    expect(filterTodos(todos, null)).toHaveLength(3);
    expect(filterTodos(todos, 'ana').map(({ id }) => id)).toEqual(['mine', 'both']);
    expect(filterTodos(todos, 'beto').map(({ id }) => id)).toEqual(['theirs', 'both']);
  });
});

describe('describeDue', () => {
  it.each([
    [null, ''],
    ['2026-12-28', 'Venció ayer'],
    ['2026-12-01', 'Venció el 1 de diciembre'],
    [TODAY, 'Vence hoy'],
    ['2026-12-30', 'Mañana'],
    ['2027-01-02', 'Sábado'],
    ['2027-01-20', '20 de enero'],
  ])('describes %p as %p', (dueDate, text) => {
    expect(describeDue({ dueDate, dueTime: null }, TODAY)).toBe(text);
  });

  it('adds the time', () => {
    expect(describeDue({ dueDate: TODAY, dueTime: '19:00' }, TODAY)).toBe('Vence hoy · 19:00');
  });
});

it('offers the next 7 days, or no date', () => {
  expect(dueOptions(TODAY)).toEqual([
    { value: TODAY, label: 'Hoy' },
    { value: '2026-12-30', label: 'Mañana' },
    { value: '2026-12-31', label: 'Jueves' },
    { value: '2027-01-01', label: 'Viernes' },
    { value: '2027-01-02', label: 'Sábado' },
    { value: '2027-01-03', label: 'Domingo' },
    { value: '2027-01-04', label: 'Lunes' },
    { value: null, label: 'Sin fecha' },
  ]);
});

it.each([
  [TODAY, 'Hoy'],
  ['2026-12-30', 'Mañana'],
  ['2026-12-28', '28 de diciembre'],
  ['2027-01-20', '20 de enero de 2027'],
])('names the day %p as %p', (date, text) => {
  expect(describeDate(date, TODAY)).toBe(text);
});

describe('todoChanges', () => {
  const saved = todo('1', { title: 'Cenar', dueDate: TODAY, tagIds: ['a'] });

  it('has only what changed, so it does not undo what the partner edits meanwhile', () => {
    expect(todoChanges(saved, { ...saved, title: 'Cenar fuera', tagIds: ['a', 'b'] })).toEqual({
      title: 'Cenar fuera',
      tagIds: ['a', 'b'],
    });
  });

  it('is null without changes', () => {
    expect(todoChanges(saved, { ...saved, tagIds: ['a'] })).toBeNull();
  });
});
