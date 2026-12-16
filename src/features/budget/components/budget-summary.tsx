import { ThemedText } from '@/shared/ui/themed-text';
import { ThemedView } from '@/shared/ui/themed-view';

import { useBudgetSummary } from '../hooks/use-budget-summary';

type Props = { coupleId: string; monthlyLimit: number };

/** View: only renders the state prepared by useBudgetSummary (the ViewModel). */
export function BudgetSummary({ coupleId, monthlyLimit }: Readonly<Props>) {
  const summary = useBudgetSummary(coupleId, monthlyLimit);

  if (summary.status === 'loading') {
    return <ThemedText>Cargando presupuesto…</ThemedText>;
  }
  if (summary.status === 'error') {
    return <ThemedText>No se pudo cargar el presupuesto</ThemedText>;
  }

  return (
    <ThemedView>
      <ThemedText>
        Te quedan ${summary.left} de ${summary.limit}
      </ThemedText>
      {summary.exceeded && <ThemedText>Se pasaron del presupuesto</ThemedText>}
    </ThemedView>
  );
}
