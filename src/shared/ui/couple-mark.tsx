import { View } from 'react-native';

import { AppText } from './app-text';

type Props = {
  /** Diameter of each circle. */
  size: number;
  /** Your name. Shows its initial. */
  you?: string;
  /** The partner has not joined yet: their circle is only an outline. */
  pending?: boolean;
};

const OFFSET = 0.6;

type LetterProps = {
  value: string;
  size: number;
  side: 'left' | 'right';
  tone: 'onPrimary' | 'muted';
};

function Letter({ value, size, side, tone }: Readonly<LetterProps>) {
  // Centered in the part of the circle that does not overlap.
  return (
    <View
      className="absolute top-0 h-full items-center justify-center"
      style={{ width: size * OFFSET, [side]: 0 }}
    >
      <AppText
        maxFontSizeMultiplier={1}
        style={{ fontSize: size * 0.28, lineHeight: size * 0.36 }}
        tone={tone}
        variant="display"
      >
        {value}
      </AppText>
    </View>
  );
}

/**
 * The two circles of the design: rose is you, lavender is your partner and the
 * place where they meet belongs to both. Decorative, so screen readers skip it.
 */
export function CoupleMark({ size, you, pending = false }: Readonly<Props>) {
  const offset = size * OFFSET;
  const circle = { width: size, height: size, borderRadius: size / 2 };
  const initial = you?.trim().charAt(0).toUpperCase();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={{ width: size + offset, height: size }}
    >
      {pending ? null : (
        <View className="absolute bg-secondary" style={[circle, { left: offset }]} />
      )}
      {/* The rose circle clips a copy of the other one: what is left is the overlap. */}
      <View className="absolute overflow-hidden bg-primary" style={circle}>
        {pending ? null : (
          <View className="absolute bg-primary-strong" style={[circle, { left: offset }]} />
        )}
        {initial ? <Letter side="left" size={size} tone="onPrimary" value={initial} /> : null}
      </View>
      {pending ? (
        <View
          className="absolute border-2 border-dashed border-border"
          style={[circle, { left: offset }]}
        >
          <Letter side="right" size={size} tone="muted" value="?" />
        </View>
      ) : null}
    </View>
  );
}
