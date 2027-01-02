import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { IconButton } from '@/shared/ui/icon-button';
import { TextField } from '@/shared/ui/text-field';
import { TextLink } from '@/shared/ui/text-link';

import { MAX_TAG_LENGTH, type Tag, validateTagName } from '../domain/tag';
import { useTags } from '../hooks/use-tags';
import { alertNotSaved, confirmDelete } from './alerts';
import { NewTagField } from './new-tag-field';

/** Creates, renames and deletes the tags of the couple. */
export function TagManager({ coupleId }: Readonly<{ coupleId: string }>) {
  const { isLoading, tags, add, rename, remove } = useTags(coupleId, alertNotSaved);
  const [editingId, setEditingId] = useState<string | null>(null);

  if (isLoading) {
    return <ActivityIndicator accessibilityLabel="Cargando" className="text-text" />;
  }
  if (!tags) {
    return <AppText tone="muted">No hay conexión. Aparecerán en cuanto vuelva.</AppText>;
  }
  return (
    <View className="gap-4">
      <NewTagField onCreate={add} tags={tags} />
      {tags.length ? null : (
        <AppText tone="muted">
          Todavía no hay etiquetas. Sirven para agrupar pendientes, como Casa o Coche.
        </AppText>
      )}
      <View>
        {tags.map((tag) =>
          tag.id === editingId ? (
            <RenameForm
              key={tag.id}
              onClose={() => setEditingId(null)}
              onRename={(name) => rename(tag.id, name)}
              tag={tag}
              tags={tags}
            />
          ) : (
            <View className="min-h-[56px] flex-row items-center" key={tag.id}>
              <AppText className="flex-1">{tag.name}</AppText>
              <IconButton
                android="edit"
                ios="pencil"
                label={`Editar ${tag.name}`}
                onPress={() => setEditingId(tag.id)}
                size={22}
              />
              <IconButton
                android="delete"
                ios="trash"
                label={`Eliminar ${tag.name}`}
                onPress={() =>
                  confirmDelete(
                    `¿Eliminar "${tag.name}"?`,
                    'Se quitará de los pendientes que la tengan. Los pendientes no se borran.',
                    () => remove(tag.id),
                  )
                }
                size={22}
              />
            </View>
          ),
        )}
      </View>
    </View>
  );
}

type RenameProps = {
  tag: Tag;
  tags: Tag[];
  onRename: (name: string) => void;
  onClose: () => void;
};

function RenameForm({ tag, tags, onRename, onClose }: Readonly<RenameProps>) {
  const [name, setName] = useState(tag.name);
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    const problem = validateTagName(name, tags, tag.id);
    setError(problem);
    if (!problem) {
      onRename(name);
      onClose();
    }
  };

  return (
    <View className="gap-3 py-3">
      <TextField
        autoFocus
        error={error}
        label="Nombre"
        maxLength={MAX_TAG_LENGTH}
        onChangeText={(value) => {
          setName(value);
          setError(null);
        }}
        onSubmitEditing={submit}
        value={name}
      />
      <Button onPress={submit} title="Guardar" />
      <TextLink onPress={onClose} title="Cancelar" />
    </View>
  );
}
