import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { FormError } from '@/shared/ui/form-error';
import { TextLink } from '@/shared/ui/text-link';

import { useSession } from '../hooks/session-provider';
import { useEmailVerification } from '../hooks/use-email-verification';
import { ChangeEmailForm } from './change-email-form';

/** Asks to confirm the email, without blocking the app. Hidden once confirmed. */
export function EmailNotice() {
  const session = useSession();
  if (session.status !== 'signedIn' || session.user.emailVerified) {
    return null;
  }
  return <PendingEmail email={session.user.email} />;
}

function PendingEmail({ email }: Readonly<{ email: string }>) {
  const [isFixing, setIsFixing] = useState(false);
  const verification = useEmailVerification();

  return (
    <Card className="gap-4">
      <View className="gap-1">
        <AppText variant="heading">Confirma tu correo</AppText>
        <AppText tone="muted">
          {`Falta confirmar ${email}. Abre el enlace que te enviamos o pide uno nuevo. Así te aseguras de poder recuperar tu cuenta.`}
        </AppText>
      </View>
      {isFixing ? (
        <ChangeEmailForm />
      ) : (
        <>
          <FormError message={verification.errorMessage} />
          {verification.isResent ? (
            <AppText accessibilityLiveRegion="polite" variant="label">
              Enlace enviado. Revisa también el correo no deseado.
            </AppText>
          ) : null}
          {verification.isStillPending ? (
            <AppText accessibilityLiveRegion="polite" variant="label">
              Todavía no está confirmado. Abre el enlace e inténtalo de nuevo.
            </AppText>
          ) : null}
          <Button
            loading={verification.isChecking}
            onPress={verification.check}
            title="Ya lo confirmé"
          />
          <Button
            loading={verification.isResending}
            onPress={verification.resend}
            title="Reenviar enlace"
            variant="secondary"
          />
        </>
      )}
      <TextLink
        onPress={() => setIsFixing((current) => !current)}
        title={isFixing ? 'Volver' : 'Corregir correo'}
      />
    </Card>
  );
}
