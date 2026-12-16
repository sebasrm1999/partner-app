import { palette } from './palette';

export type ColorSchemeName = 'light' | 'dark';

/** CSS variables (`--color-<token>`) for the given color scheme. Unknown scheme -> light. */
export function themeVariables(scheme: ColorSchemeName | undefined): Record<string, string> {
  const colors = palette[scheme ?? 'light'];
  return Object.fromEntries(
    Object.entries(colors).map(([token, value]) => [`--color-${token}`, value]),
  );
}
