import { type ReactNode, useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/shared/ui/button';
import { FormError } from '@/shared/ui/form-error';
import { TextField } from '@/shared/ui/text-field';

import { useSignIn } from '../hooks/use-sign-in';

type Props = {
  /** Link shown under the password. The screen decides where it goes. */
  forgotPassword?: ReactNode;
};

export function SignInForm({ forgotPassword }: Readonly<Props>) {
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
      {forgotPassword}
      <FormError message={errorMessage} />
      <Button loading={isPending} onPress={submit} title={isPending ? 'Entrando…' : 'Entrar'} />
    </View>
  );
}
