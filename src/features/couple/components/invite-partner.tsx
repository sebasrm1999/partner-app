import { ActivityIndicator, Share, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { FormError } from '@/shared/ui/form-error';

import { useInvite } from '../hooks/use-invite';

/** Shows the code of the user and lets them share it. */
export function InvitePartner() {
  const invite = useInvite();

  if (invite.status === 'error') {
    return (
      <View className="gap-4">
        <FormError message="No se pudo crear el código. Revisa tu conexión" />
        <Button onPress={invite.retry} title="Reintentar" />
      </View>
    );
  }

  const isReady = invite.status === 'ready';
  return (
    <View className="gap-6">
      <Card className="min-h-[116px] items-center justify-center gap-1">
        {isReady ? (
          <>
            <AppText
              adjustsFontSizeToFit
              className="tracking-[2px]"
              numberOfLines={1}
              selectable
              variant="display"
            >
              {invite.code}
            </AppText>
            <AppText tone="muted" variant="caption">
              {invite.expiry}
            </AppText>
          </>
        ) : (
          <ActivityIndicator accessibilityLabel="Creando tu código" className="text-text" />
        )}
      </Card>
      <Button
        disabled={!isReady}
        onPress={() => {
          if (isReady) {
            void Share.share({ message: invite.message });
          }
        }}
        title="Compartir código"
      />
    </View>
  );
}
