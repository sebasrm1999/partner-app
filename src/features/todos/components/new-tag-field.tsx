import { useState } from 'react';
import { View } from 'react-native';

import { AddField } from '@/shared/ui/add-field';
import { FormError } from '@/shared/ui/form-error';

import { MAX_TAG_LENGTH, type Tag, validateTagName } from '../domain/tag';

type Props = { tags: Tag[]; onCreate: (name: string) => void };

export function NewTagField({ tags, onCreate }: Readonly<Props>) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    const problem = validateTagName(name, tags);
    setError(problem);
    if (!problem) {
      onCreate(name);
      setName('');
    }
  };

  return (
    <View className="gap-2">
      <AddField
        action="Crear etiqueta"
        label="Nueva etiqueta"
        maxLength={MAX_TAG_LENGTH}
        onChangeText={(value) => {
          setName(value);
          setError(null);
        }}
        onSubmit={submit}
        value={name}
      />
      <FormError message={error} />
    </View>
  );
}
