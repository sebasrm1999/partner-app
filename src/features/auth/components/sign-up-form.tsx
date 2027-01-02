import { View } from 'react-native';

import { Button } from '@/shared/ui/button';
import { FormError } from '@/shared/ui/form-error';
import { TextField } from '@/shared/ui/text-field';

import { MIN_PASSWORD_LENGTH } from '../domain/sign-up';
import { useSignUp } from '../hooks/use-sign-up';

export function SignUpForm() {
  const { values, setValue, leaveField, submit, isPending, fieldErrors, errorMessage } =
    useSignUp();

  return (
    <View className="gap-5">
      <TextField
        autoComplete="given-name"
        error={fieldErrors.name}
        hint="Así te verá tu pareja."
        label="Tu nombre"
        onBlur={() => leaveField('name')}
        onChangeText={(text) => setValue('name', text)}
        value={values.name}
      />
      <TextField
        autoCapitalize="none"
        autoComplete="email"
        error={fieldErrors.email}
        keyboardType="email-address"
        label="Correo"
        onBlur={() => leaveField('email')}
        onChangeText={(text) => setValue('email', text)}
        value={values.email}
      />
      <TextField
        autoCapitalize="none"
        autoComplete="new-password"
        error={fieldErrors.password}
        hint={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres.`}
        label="Contraseña"
        onBlur={() => leaveField('password')}
        onChangeText={(text) => setValue('password', text)}
        onSubmitEditing={submit}
        password
        value={values.password}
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
