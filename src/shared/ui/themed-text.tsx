import { Platform, Text, type TextProps, type TextStyle } from 'react-native';

import { Fonts, type ThemeColor } from '@/shared/theme/theme';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
};

const typeClasses: Record<NonNullable<ThemedTextProps['type']>, string> = {
  default: 'text-base leading-6 font-medium',
  title: 'text-5xl leading-[52px] font-semibold',
  subtitle: 'text-[32px] leading-[44px] font-semibold',
  small: 'text-sm leading-5 font-medium',
  smallBold: 'text-sm leading-5 font-bold',
  link: 'text-sm leading-[30px]',
  linkPrimary: 'text-sm leading-[30px] text-primary-strong',
  code: 'text-xs',
};

const colorClasses: Record<ThemeColor, string> = {
  text: 'text-text',
  textSecondary: 'text-text-muted',
  background: 'text-background',
  backgroundElement: 'text-surface',
  backgroundSelected: 'text-surface-selected',
};

const codeStyle: TextStyle = {
  fontFamily: Fonts.mono,
  fontWeight: Platform.select<TextStyle['fontWeight']>({ android: '700', default: '500' }),
};

export function ThemedText({
  type = 'default',
  themeColor = 'text',
  className,
  style,
  ...rest
}: Readonly<ThemedTextProps>) {
  // linkPrimary brings its own color; the type classes go last so they win.
  const color = type === 'linkPrimary' ? '' : colorClasses[themeColor];
  return (
    <Text
      className={[color, typeClasses[type], className].filter(Boolean).join(' ')}
      style={type === 'code' ? [codeStyle, style] : style}
      {...rest}
    />
  );
}
