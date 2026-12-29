import { ActivityIndicator, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { FormError } from '@/shared/ui/form-error';

import { useCouple } from '../hooks/couple-provider';
import { usePartnerName } from '../hooks/use-partner-name';

/** Tells if the partner already joined, and offers to invite them if not. */
export function CoupleCard({ onInvite }: Readonly<{ onInvite: () => void }>) {
  const { status, retry } = useCouple();
  const partnerName = usePartnerName();

  switch (status) {
    case 'loading':
      return <ActivityIndicator accessibilityLabel="Cargando" className="text-text" />;
    case 'unavailable':
      return (
        <View className="gap-4">
          <FormError message="No hay conexión. Inténtalo de nuevo" />
          <Button onPress={retry} title="Reintentar" variant="secondary" />
        </View>
      );
    case 'linked':
      return (
        <Card tone="secondary">
          <AppText tone="onPrimary" variant="heading">
            {`Tú y ${partnerName ?? 'tu pareja'}`}
          </AppText>
          <AppText tone="onPrimary">Ya están vinculados.</AppText>
        </Card>
      );
    default:
      return (
        <Card accessibilityLabel="Invita a tu pareja" onPress={onInvite} tone="secondary">
          <AppText tone="onPrimary" variant="heading">
            Invita a tu pareja
          </AppText>
          <AppText tone="onPrimary">Todavía no se une. Compártele su código.</AppText>
        </Card>
      );
  }
}
