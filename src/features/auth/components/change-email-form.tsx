import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { FormError } from '@/shared/ui/form-error';
import { TextField } from '@/shared/ui/text-field';

import { useChangeEmail } from '../hooks/use-email-verification';

export function ChangeEmailForm() {
  const [email, setEmail] = useState('');
  const { changeEmail, isPending, sentTo, emailError, errorMessage } = useChangeEmail();
  const submit = () => changeEmail(email);

  if (sentTo) {
    return (
      <AppText accessibilityLiveRegion="polite">
        {`Enviamos un enlace a ${sentTo}. Al abrirlo, ese será tu correo y tendrás que entrar de nuevo.`}
      </AppText>
    );
  }
  return (
    <View className="gap-4">
      <TextField
        autoCapitalize="none"
        autoComplete="email"
        error={emailError}
        keyboardType="email-address"
        label="Correo nuevo"
        onChangeText={setEmail}
        onSubmitEditing={submit}
        value={email}
      />
      <FormError message={errorMessage} />
      <Button
        loading={isPending}
        onPress={submit}
        title={isPending ? 'Enviando…' : 'Enviar enlace'}
      />
    </View>
  );
}
