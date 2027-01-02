import { SymbolView } from 'expo-symbols';

import { useTheme } from '@/shared/hooks/use-theme';

import type { Priority } from '../domain/todo';

/** Only the color tells the priority: say it in words too for screen readers. */
export function PriorityFlag({ priority }: Readonly<{ priority: Priority }>) {
  const { priorityHigh, priorityMedium, priorityLow } = useTheme();
  const colors = { high: priorityHigh, medium: priorityMedium, low: priorityLow };
  return (
    <SymbolView
      name={{ ios: 'flag.fill', android: 'flag', web: 'flag' }}
      size={20}
      tintColor={colors[priority]}
    />
  );
}
