import { palette } from './palette';
import { themeVariables } from './theme-variables';

describe('themeVariables', () => {
  it('maps every palette token to a --color-* variable', () => {
    expect(themeVariables('light')).toMatchObject({
      '--color-background': palette.light.background,
      '--color-primary': palette.light.primary,
    });
    expect(Object.keys(themeVariables('light'))).toHaveLength(Object.keys(palette.light).length);
  });

  it('uses the dark palette in dark mode', () => {
    expect(themeVariables('dark')['--color-background']).toBe(palette.dark.background);
  });

  it('falls back to light when the color scheme is unknown', () => {
    expect(themeVariables(undefined)).toEqual(themeVariables('light'));
  });
});
