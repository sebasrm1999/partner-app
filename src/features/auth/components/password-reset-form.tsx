import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { FormError } from '@/shared/ui/form-error';
import { TextField } from '@/shared/ui/text-field';

import { usePasswordReset } from '../hooks/use-password-reset';

export function PasswordResetForm() {
  const [email, setEmail] = useState('');
  const { sendLink, isPending, isSent, emailError, errorMessage } = usePasswordReset();
  const submit = () => sendLink(email);

  return (
    <View className="gap-5">
      <TextField
        autoCapitalize="none"
        autoComplete="email"
        error={emailError}
        keyboardType="email-address"
        label="Correo"
        onChangeText={setEmail}
        onSubmitEditing={submit}
        value={email}
      />
      <FormError message={errorMessage} />
      {isSent ? (
        <AppText accessibilityLiveRegion="polite">
          Si hay una cuenta con ese correo, te llegará un enlace para crear otra contraseña. Revisa
          también el correo no deseado.
        </AppText>
      ) : null}
      <Button
        loading={isPending}
        onPress={submit}
        title={isPending ? 'Enviando…' : 'Enviar enlace'}
      />
    </View>
  );
}
