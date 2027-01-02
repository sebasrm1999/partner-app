import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { FormError } from '@/shared/ui/form-error';

import { useJoinCouple } from '../hooks/use-join-couple';

const LABEL = 'Código de invitación';

export function JoinCoupleForm() {
  const [code, setCode] = useState('');
  const { join, isPending, errorMessage } = useJoinCouple();
  const submit = () => join(code);

  return (
    <View className="gap-4">
      <View className="gap-2">
        <AppText variant="label">{LABEL}</AppText>
        <TextInput
          accessibilityLabel={LABEL}
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect={false}
          className="h-[76px] rounded-card border-2 border-primary-strong bg-surface px-4 text-center font-sans text-[32px] font-bold tracking-[2px] text-text web:outline-none"
          onChangeText={setCode}
          onSubmitEditing={submit}
          value={code}
        />
      </View>
      <FormError message={errorMessage} />
      <Button
        loading={isPending}
        onPress={submit}
        title={isPending ? 'Vinculando…' : 'Vincularnos'}
      />
    </View>
  );
}
