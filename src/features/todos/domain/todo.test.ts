import {
  describeDate,
  describeDue,
  dueOptions,
  filterTodos,
  groupTodos,
  nextTodo,
  type SortBy,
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
  repeat: null,
  nextId: null,
  done: false,
  createdAt: new Date(2026, 11, 1),
  ...changes,
});

const summary = (todos: Todo[], sortBy: SortBy = 'due') =>
  groupTodos(todos, TODAY, sortBy).map(({ title, todos: items }) => [
    title,
    items.map(({ id }) => id),
  ]);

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

  it('by priority, sorts each one by date and leaves what is done for the end', () => {
    expect(
      summary(
        [
          todo('low', { priority: 'low' }),
          todo('undated', { priority: 'high' }),
          todo('soon', { priority: 'high', dueDate: TODAY }),
          todo('done', { priority: 'high', dueDate: TODAY, done: true }),
        ],
        'priority',
      ),
    ).toEqual([
      ['Prioridad alta', ['soon', 'undated']],
      ['Prioridad baja', ['low']],
      ['Hechos', ['done']],
    ]);
  });

  it('by newest, starts with the last one added', () => {
    expect(
      summary(
        [
          todo('old', { createdAt: new Date(2026, 11, 1) }),
          todo('new', { createdAt: new Date(2026, 11, 2) }),
          todo('done', { createdAt: new Date(2026, 11, 3), done: true }),
        ],
        'newest',
      ),
    ).toEqual([
      ['Por hacer', ['new', 'old']],
      ['Hechos', ['done']],
    ]);
  });
});

describe('filterTodos', () => {
  const todos = [
    todo('mine', { priority: 'high', tagIds: ['home'] }),
    todo('theirs', { assignees: ['beto'], tagIds: ['home', 'car'] }),
    todo('both', { assignees: ['ana', 'beto'], priority: 'high' }),
  ];
  const none = { personId: null, priority: null, tagId: null };

  it.each([
    ['nothing', {}, ['mine', 'theirs', 'both']],
    ['one person, with what is for both', { personId: 'ana' }, ['mine', 'both']],
    ['the priority', { priority: 'high' as const }, ['mine', 'both']],
    ['the tag', { tagId: 'home' }, ['mine', 'theirs']],
    ['everything at once', { personId: 'beto', priority: 'high' as const }, ['both']],
  ])('filters by %s', (_name, filter, ids) => {
    expect(filterTodos(todos, { ...none, ...filter }).map(({ id }) => id)).toEqual(ids);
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

describe('nextTodo', () => {
  const weekly = { every: 1, unit: 'week', from: '2026-12-28' } as const;
  const saved = todo('plants', { dueDate: '2026-12-28', dueTime: '19:00', repeat: weekly });

  it('is the same one on its next date', () => {
    expect(nextTodo(saved, TODAY)).toMatchObject({
      id: 'plants_1',
      title: 'plants',
      dueDate: '2027-01-04',
      dueTime: '19:00',
      repeat: weekly,
    });
  });

  it('does not make the id longer each time', () => {
    expect(nextTodo({ ...saved, id: 'plants_9' }, TODAY)?.id).toBe('plants_10');
  });

  it('is null without a repetition, or when it was already created', () => {
    expect(nextTodo({ ...saved, repeat: null }, TODAY)).toBeNull();
    expect(nextTodo({ ...saved, nextId: 'plants_1' }, TODAY)).toBeNull();
  });
});

it('notices a change in the repetition', () => {
  const saved = todo('1', { dueDate: TODAY, repeat: { every: 1, unit: 'week', from: TODAY } });
  const repeat = { every: 2, unit: 'week', from: TODAY } as const;
  expect(todoChanges(saved, { ...saved, repeat })).toEqual({ repeat });
});
