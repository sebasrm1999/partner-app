import { contrastRatio } from './contrast';

describe('contrastRatio', () => {
  it('is 21 for black on white', () => {
    expect(contrastRatio('0 0 0', '255 255 255')).toBeCloseTo(21, 1);
  });

  it('is 1 for the same color', () => {
    expect(contrastRatio('120 80 200', '120 80 200')).toBeCloseTo(1, 5);
  });

  it('does not depend on the order of the colors', () => {
    expect(contrastRatio('255 255 255', '0 0 0')).toBeCloseTo(21, 1);
  });

  it('matches the WCAG value for a mid gray on white', () => {
    // #767676 on white is the classic 4.54:1 example.
    expect(contrastRatio('118 118 118', '255 255 255')).toBeCloseTo(4.54, 2);
  });
});
