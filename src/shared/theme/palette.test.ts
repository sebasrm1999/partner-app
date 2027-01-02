import { contrastRatio } from './contrast';
import { palette } from './palette';

const WCAG_AA = 4.5;
// Outlines that identify a control (fields, checkboxes): WCAG 1.4.11.
const WCAG_NON_TEXT = 3;
const schemes = ['light', 'dark'] as const;

describe('palette', () => {
  it('defines the same tokens in light and dark mode', () => {
    const byName = (a: string, b: string) => a.localeCompare(b);
    expect(Object.keys(palette.dark).sort(byName)).toEqual(Object.keys(palette.light).sort(byName));
  });

  it.each(schemes)('uses "R G B" channels from 0 to 255 in %s mode', (scheme) => {
    for (const value of Object.values(palette[scheme])) {
      const channels = value.split(' ').map(Number);
      expect(channels).toHaveLength(3);
      expect(channels.every((c) => Number.isInteger(c) && c >= 0 && c <= 255)).toBe(true);
    }
  });

  // Text pairs that must be readable (WCAG AA for normal text).
  const readablePairs = [
    ['text', 'background'],
    ['text', 'surface'],
    ['text-muted', 'background'],
    ['primary-strong', 'background'],
    ['on-primary', 'primary'],
    ['on-primary', 'secondary'],
    ['on-primary', 'accent'],
    ['text', 'surface-selected'],
    ['text-muted', 'surface'],
    ['primary-strong', 'surface'],
  ] as const;

  describe.each(schemes)('in %s mode', (scheme) => {
    it.each(readablePairs)('%s on %s meets WCAG AA contrast', (fg, bg) => {
      expect(contrastRatio(palette[scheme][fg], palette[scheme][bg])).toBeGreaterThanOrEqual(
        WCAG_AA,
      );
    });

    it.each(['priority-high', 'priority-medium', 'priority-low'] as const)(
      '%s is visible on the list',
      (flag) => {
        expect(
          contrastRatio(palette[scheme][flag], palette[scheme].background),
        ).toBeGreaterThanOrEqual(WCAG_NON_TEXT);
      },
    );

    it.each(['background', 'surface'] as const)('border is visible on %s', (bg) => {
      expect(contrastRatio(palette[scheme].border, palette[scheme][bg])).toBeGreaterThanOrEqual(
        WCAG_NON_TEXT,
      );
    });
  });
});
