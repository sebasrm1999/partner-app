import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';

import { useSignIn } from '../hooks/use-sign-in';

/** PAC-10 adds sign-up and password recovery. */
export function SignInForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { signIn, isPending, errorMessage } = useSignIn();
  const submit = () => signIn(email, password);

  return (
    <View className="gap-4">
      <TextField
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        label="Correo"
        onChangeText={setEmail}
        value={email}
      />
      <TextField
        autoCapitalize="none"
        autoComplete="current-password"
        label="Contraseña"
        onChangeText={setPassword}
        onSubmitEditing={submit}
        password
        value={password}
      />
      {/* The error is about both fields, so it does not go inside one of them. */}
      {errorMessage ? (
        <AppText accessibilityRole="alert" tone="strong" variant="label">
          {errorMessage}
        </AppText>
      ) : null}
      <Button loading={isPending} onPress={submit} title={isPending ? 'Entrando…' : 'Entrar'} />
    </View>
  );
}
