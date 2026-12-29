import { View } from 'react-native';

type Props = {
  /** Diameter of each circle. */
  size: number;
};

/**
 * The two circles of the design: rose is you, lavender is your partner and the
 * place where they meet belongs to both. Decorative, so screen readers skip it.
 */
export function CoupleMark({ size }: Readonly<Props>) {
  const offset = size * 0.6;
  const circle = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={{ width: size + offset, height: size }}
    >
      <View className="absolute bg-secondary" style={[circle, { left: offset }]} />
      {/* The rose circle clips a copy of the other one: what is left is the overlap. */}
      <View className="absolute overflow-hidden bg-primary" style={circle}>
        <View className="absolute bg-primary-strong" style={[circle, { left: offset }]} />
      </View>
    </View>
  );
}
