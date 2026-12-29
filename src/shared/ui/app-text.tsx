import { Text, type TextProps } from 'react-native';

type Variant = 'display' | 'title' | 'heading' | 'body' | 'label' | 'caption';
type Tone = 'default' | 'muted' | 'strong' | 'onPrimary';

export type AppTextProps = TextProps & { variant?: Variant; tone?: Tone };

const variantClasses: Record<Variant, string> = {
  display: 'text-display font-bold',
  title: 'text-title font-bold',
  heading: 'text-heading font-bold',
  body: 'text-body font-normal',
  label: 'text-label font-semibold',
  caption: 'text-caption font-medium',
};

const toneClasses: Record<Tone, string> = {
  default: 'text-text',
  muted: 'text-text-muted',
  strong: 'text-primary-strong',
  onPrimary: 'text-on-primary',
};

/**
 * Text with the type scale of the design. Pick the size with `variant`: a `text-*` or
 * `font-*` class in `className` may lose against the one of the variant.
 */
export function AppText({
  variant = 'body',
  tone = 'default',
  className,
  ...rest
}: Readonly<AppTextProps>) {
  const isHeader = variant === 'title' || variant === 'heading';
  return (
    <Text
      accessibilityRole={isHeader ? 'header' : undefined}
      className={['font-sans', variantClasses[variant], toneClasses[tone], className]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    />
  );
}
