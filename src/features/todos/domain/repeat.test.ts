import { describeRepeat, nextDueDate, occursOn, type Repeat } from './repeat';

const repeat = (every: number, unit: Repeat['unit'], from: string): Repeat => ({
  every,
  unit,
  from,
});

describe('nextDueDate', () => {
  it.each([
    [repeat(1, 'day', '2027-01-02'), '2027-01-03'],
    [repeat(2, 'week', '2027-01-02'), '2027-01-16'],
    [repeat(1, 'month', '2027-01-02'), '2027-02-02'],
    [repeat(1, 'year', '2027-01-02'), '2028-01-02'],
  ])('follows %p', (rule, next) => {
    expect(nextDueDate('2027-01-02', rule, '2027-01-02')).toBe(next);
  });

  it('skips the dates that already passed when it is done late, but not today', () => {
    const weekly = repeat(1, 'week', '2027-01-01');
    expect(nextDueDate('2027-01-01', weekly, '2027-01-20')).toBe('2027-01-22');
    expect(nextDueDate('2027-01-01', weekly, '2027-01-22')).toBe('2027-01-22');
  });

  it('goes after its own date when it is done early', () => {
    expect(nextDueDate('2027-01-08', repeat(1, 'week', '2027-01-01'), '2027-01-02')).toBe(
      '2027-01-15',
    );
  });

  it('returns to day 31 after a shorter month', () => {
    const monthly = repeat(1, 'month', '2027-01-31');
    expect(nextDueDate('2027-01-31', monthly, '2027-01-31')).toBe('2027-02-28');
    expect(nextDueDate('2027-02-28', monthly, '2027-02-28')).toBe('2027-03-31');
  });
});

it.each([
  [repeat(2, 'week', '2027-01-02'), '2027-01-16', true],
  [repeat(2, 'week', '2027-01-02'), '2027-01-09', false],
  [repeat(1, 'month', '2027-01-31'), '2027-02-28', true],
  [repeat(2, 'month', '2027-01-15'), '2027-02-15', false],
  [repeat(1, 'year', '2027-01-02'), '2029-01-02', true],
  [repeat(1, 'day', '2027-01-02'), '2027-01-01', false],
])('%p on %p: %p', (rule, date, expected) => {
  expect(occursOn(rule, date)).toBe(expected);
});

it.each([
  [1, 'day', 'Cada día'],
  [1, 'year', 'Cada año'],
  [2, 'week', 'Cada 2 semanas'],
  [3, 'month', 'Cada 3 meses'],
] as const)('describes every %p %p as %p', (every, unit, text) => {
  expect(describeRepeat({ every, unit })).toBe(text);
});
