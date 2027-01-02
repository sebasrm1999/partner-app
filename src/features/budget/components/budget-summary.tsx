import { View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';

import { useBudgetSummary } from '../hooks/use-budget-summary';

type Props = { coupleId: string; monthlyLimit: number };

/** View: only renders the state prepared by useBudgetSummary (the ViewModel). */
export function BudgetSummary({ coupleId, monthlyLimit }: Readonly<Props>) {
  const summary = useBudgetSummary(coupleId, monthlyLimit);

  if (summary.status === 'loading') {
    return <AppText>Cargando presupuesto…</AppText>;
  }
  if (summary.status === 'error') {
    return <AppText>No se pudo cargar el presupuesto</AppText>;
  }

  return (
    <View>
      <AppText>
        Te quedan ${summary.left} de ${summary.limit}
      </AppText>
      {summary.exceeded && <AppText>Se pasaron del presupuesto</AppText>}
    </View>
  );
}
