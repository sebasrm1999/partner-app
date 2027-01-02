import type { PropsWithChildren } from 'react';
import { View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Choices } from '@/shared/ui/choices';
import { TextLink } from '@/shared/ui/text-link';

import type { Tag } from '../domain/tag';
import { PRIORITIES, PRIORITY_LABELS, type SortBy } from '../domain/todo';
import type { TodoView } from '../hooks/use-todo-list';

const SORTINGS: { value: SortBy; label: string }[] = [
  { value: 'due', label: 'Vencimiento' },
  { value: 'priority', label: 'Prioridad' },
  { value: 'newest', label: 'Recién agregados' },
];

type Props = {
  /** The calendar is always by date. */
  canSort: boolean;
  view: TodoView;
  tags: Tag[];
  onChange: (changes: Partial<TodoView>) => void;
  /** Null when there is nothing to reset. */
  onReset: (() => void) | null;
};

/** How to sort the list, and what to show. */
export function ViewOptions({ canSort, view, tags, onChange, onReset }: Readonly<Props>) {
  return (
    <View className="gap-3 pb-1 pt-2">
      {canSort ? (
        <Option title="Ordenar por">
          <Choices
            label="Ordenar por"
            onChange={(sortBy) => onChange({ sortBy })}
            options={SORTINGS}
            value={view.sortBy}
            variant="chips"
          />
        </Option>
      ) : null}
      <Option title="Prioridad">
        <Choices
          label="Prioridad"
          onChange={(priority) => onChange({ priority })}
          options={[
            { value: null, label: 'Cualquiera' },
            ...PRIORITIES.map((value) => ({ value, label: PRIORITY_LABELS[value] })),
          ]}
          value={view.priority}
          variant="chips"
        />
      </Option>
      {tags.length ? (
        <Option title="Etiqueta">
          <Choices
            label="Etiqueta"
            onChange={(tagId) => onChange({ tagId })}
            options={[
              { value: null, label: 'Todas' },
              ...tags.map(({ id, name }) => ({ value: id, label: name })),
            ]}
            value={view.tagId}
            variant="chips"
          />
        </Option>
      ) : null}
      {onReset ? (
        <View className="px-5">
          <TextLink align="start" onPress={onReset} title="Restablecer" />
        </View>
      ) : null}
    </View>
  );
}

function Option({ title, children }: Readonly<PropsWithChildren<{ title: string }>>) {
  return (
    <View className="gap-2">
      <AppText className="px-5" tone="muted" variant="caption">
        {title}
      </AppText>
      {children}
    </View>
  );
}
