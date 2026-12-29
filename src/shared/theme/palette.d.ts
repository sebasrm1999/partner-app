export type ColorToken =
  | 'background'
  | 'surface'
  | 'surface-selected'
  | 'text'
  | 'text-muted'
  | 'primary'
  | 'primary-strong'
  | 'secondary'
  | 'accent'
  | 'warning'
  | 'danger'
  | 'on-primary'
  | 'border';

export const palette: Record<'light' | 'dark', Record<ColorToken, string>>;
