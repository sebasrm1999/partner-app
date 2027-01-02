import { Pressable, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { TextLink } from '@/shared/ui/text-link';

import { MAX_TAGS, type Tag } from '../domain/tag';
import { NewTagField } from './new-tag-field';

type Props = {
  tags: Tag[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  /** Creates a tag and returns its id. */
  onCreate: (name: string) => string;
  onManage: () => void;
};

/** Picks from the tags of the couple, or creates one. */
export function TagPicker({ tags, selectedIds, onChange, onCreate, onManage }: Readonly<Props>) {
  const isFull = selectedIds.length >= MAX_TAGS;
  const toggle = (id: string) =>
    onChange(
      selectedIds.includes(id) ? selectedIds.filter((other) => other !== id) : [...selectedIds, id],
    );

  return (
    <View className="gap-3">
      <View className="flex-row items-center justify-between">
        <AppText variant="label">Etiquetas</AppText>
        {tags.length ? (
          <TextLink align="start" onPress={onManage} title="Editar etiquetas" />
        ) : null}
      </View>
      {tags.length ? (
        <View className="flex-row flex-wrap gap-2">
          {tags.map(({ id, name }) => {
            const isSelected = selectedIds.includes(id);
            const isBlocked = isFull && !isSelected;
            return (
              <Pressable
                accessibilityLabel={name}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isSelected, disabled: isBlocked }}
                className={`h-11 justify-center rounded-2xl px-4 active:opacity-70 ${isSelected ? 'bg-primary' : 'bg-surface-selected'} ${isBlocked ? 'opacity-50' : ''}`}
                disabled={isBlocked}
                key={id}
                onPress={() => toggle(id)}
              >
                <AppText tone={isSelected ? 'onPrimary' : 'default'} variant="label">
                  {name}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      {isFull ? (
        <AppText tone="muted" variant="caption">
          Un pendiente puede tener hasta {MAX_TAGS} etiquetas.
        </AppText>
      ) : (
        <NewTagField onCreate={(name) => onChange([...selectedIds, onCreate(name)])} tags={tags} />
      )}
    </View>
  );
}
