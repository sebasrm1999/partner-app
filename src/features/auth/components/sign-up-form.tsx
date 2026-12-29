import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/shared/ui/button';
import { FormError } from '@/shared/ui/form-error';
import { TextField } from '@/shared/ui/text-field';

import { MIN_PASSWORD_LENGTH } from '../domain/sign-up';
import { useSignUp } from '../hooks/use-sign-up';

export function SignUpForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { signUp, isPending, fieldErrors, errorMessage } = useSignUp();
  const submit = () => signUp({ name, email, password });

  return (
    <View className="gap-5">
      <TextField
        autoComplete="given-name"
        error={fieldErrors.name}
        hint="Así te verá tu pareja."
        label="Tu nombre"
        onChangeText={setName}
        value={name}
      />
      <TextField
        autoCapitalize="none"
        autoComplete="email"
        error={fieldErrors.email}
        keyboardType="email-address"
        label="Correo"
        onChangeText={setEmail}
        value={email}
      />
      <TextField
        autoCapitalize="none"
        autoComplete="new-password"
        error={fieldErrors.password}
        hint={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres.`}
        label="Contraseña"
        onChangeText={setPassword}
        onSubmitEditing={submit}
        password
        value={password}
      />
      <FormError message={errorMessage} />
      <Button
        loading={isPending}
        onPress={submit}
        title={isPending ? 'Creando cuenta…' : 'Crear cuenta'}
      />
    </View>
  );
}
