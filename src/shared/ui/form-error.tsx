import { AppText } from './app-text';

/** Announces what went wrong. For a single field, use the `error` of TextField. */
export function FormError({ message }: Readonly<{ message: string | null }>) {
  if (!message) {
    return null;
  }
  return (
    <AppText
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      tone="strong"
      variant="label"
    >
      {message}
    </AppText>
  );
}
