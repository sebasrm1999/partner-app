import { type Couple, pickCouple } from './couple';

const couple = (id: string, members: string[], day: number): Couple => ({
  id,
  members,
  createdAt: new Date(2026, 11, day),
});

describe('pickCouple', () => {
  it('is null without couples', () => {
    expect(pickCouple([])).toBeNull();
  });

  it('prefers the linked couple over the one the user started alone', () => {
    const alone = couple('alone', ['beto'], 1);
    const linked = couple('linked', ['ana', 'beto'], 2);
    expect(pickCouple([alone, linked])).toBe(linked);
  });

  it('picks the oldest when both joined each other, so both see the same one', () => {
    const first = couple('first', ['ana', 'beto'], 1);
    const second = couple('second', ['beto', 'ana'], 2);
    expect(pickCouple([second, first])).toBe(first);
    expect(pickCouple([first, second])).toBe(first);
  });
});
