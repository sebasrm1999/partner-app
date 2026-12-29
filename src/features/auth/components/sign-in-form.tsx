import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { ThemedText } from '@/shared/ui/themed-text';

import { useSignIn } from '../hooks/use-sign-in';

const inputClass = 'rounded-card bg-surface px-4 py-3 text-base text-text';

/** Provisional: PAC-10 adds sign-up and the final design. */
export function SignInForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { signIn, isPending, errorMessage } = useSignIn();
  const submit = () => signIn(email, password);

  return (
    <View className="gap-3">
      <ThemedText type="smallBold">Correo</ThemedText>
      <TextInput
        accessibilityLabel="Correo"
        autoCapitalize="none"
        autoComplete="email"
        className={inputClass}
        keyboardType="email-address"
        onChangeText={setEmail}
        value={email}
      />
      <ThemedText type="smallBold">Contraseña</ThemedText>
      <TextInput
        accessibilityLabel="Contraseña"
        autoCapitalize="none"
        autoComplete="current-password"
        className={inputClass}
        onChangeText={setPassword}
        onSubmitEditing={submit}
        secureTextEntry
        value={password}
      />
      {errorMessage ? <ThemedText accessibilityRole="alert">{errorMessage}</ThemedText> : null}
      <Pressable
        accessibilityRole="button"
        className="mt-2 items-center rounded-card bg-primary px-4 py-3 active:opacity-70"
        disabled={isPending}
        onPress={submit}
      >
        <ThemedText className="text-on-primary">{isPending ? 'Entrando…' : 'Entrar'}</ThemedText>
      </Pressable>
    </View>
  );
}
