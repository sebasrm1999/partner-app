import {
  type Expense,
  remainingBudget,
  totalSpent,
  spentByCategory,
  validateNewExpense,
} from './budget';

const expense = (overrides: Partial<Expense>): Expense => ({
  id: '1',
  amount: 100,
  category: 'súper',
  paidBy: 'ana',
  date: '2026-12-15',
  ...overrides,
});

describe('totalSpent', () => {
  it('adds up every expense', () => {
    expect(totalSpent([expense({ amount: 250 }), expense({ id: '2', amount: 100 })])).toBe(350);
  });

  it('is 0 with no expenses', () => {
    expect(totalSpent([])).toBe(0);
  });
});

describe('remainingBudget', () => {
  it('returns the full limit when there are no expenses', () => {
    expect(remainingBudget(1000, [])).toBe(1000);
  });

  it('subtracts every expense from the limit', () => {
    const expenses = [expense({ amount: 250 }), expense({ id: '2', amount: 100 })];
    expect(remainingBudget(1000, expenses)).toBe(650);
  });

  it('goes negative when the budget is exceeded', () => {
    expect(remainingBudget(100, [expense({ amount: 150 })])).toBe(-50);
  });
});

describe('spentByCategory', () => {
  it('adds up the expenses of each category', () => {
    const expenses = [
      expense({ amount: 200, category: 'súper' }),
      expense({ id: '2', amount: 50, category: 'súper' }),
      expense({ id: '3', amount: 300, category: 'renta' }),
    ];
    expect(spentByCategory(expenses)).toEqual({ súper: 250, renta: 300 });
  });
});

describe('validateNewExpense', () => {
  const valid = { amount: 10, category: 'súper', paidBy: 'ana', date: '2026-12-15' };

  it('accepts a valid expense', () => {
    expect(() => validateNewExpense(valid)).not.toThrow();
  });

  it('rejects a zero or negative amount', () => {
    expect(() => validateNewExpense({ ...valid, amount: 0 })).toThrow('mayor a 0');
  });

  it('rejects an amount that is not a number', () => {
    expect(() => validateNewExpense({ ...valid, amount: Number.NaN })).toThrow('mayor a 0');
  });

  it('rejects an empty category', () => {
    expect(() => validateNewExpense({ ...valid, category: '  ' })).toThrow('obligatoria');
  });
});
