import { Platform } from 'react-native';

import { palette } from './palette';

const rgb = (channels: string) => `rgb(${channels.split(' ').join(', ')})`;

/**
 * Colors as plain values, derived from the palette, for APIs that can't take
 * `className` (navigation bars, native tabs). Components should prefer classes.
 */
export const Colors = {
  light: {
    text: rgb(palette.light.text),
    background: rgb(palette.light.background),
    backgroundElement: rgb(palette.light.surface),
    backgroundSelected: rgb(palette.light['surface-selected']),
    textSecondary: rgb(palette.light['text-muted']),
    primaryStrong: rgb(palette.light['primary-strong']),
    onPrimary: rgb(palette.light['on-primary']),
    priorityHigh: rgb(palette.light['priority-high']),
    priorityMedium: rgb(palette.light['priority-medium']),
    priorityLow: rgb(palette.light['priority-low']),
  },
  dark: {
    text: rgb(palette.dark.text),
    background: rgb(palette.dark.background),
    backgroundElement: rgb(palette.dark.surface),
    backgroundSelected: rgb(palette.dark['surface-selected']),
    textSecondary: rgb(palette.dark['text-muted']),
    primaryStrong: rgb(palette.dark['primary-strong']),
    onPrimary: rgb(palette.dark['on-primary']),
    priorityHigh: rgb(palette.dark['priority-high']),
    priorityMedium: rgb(palette.dark['priority-medium']),
    priorityLow: rgb(palette.dark['priority-low']),
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
