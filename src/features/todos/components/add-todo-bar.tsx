import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { useTheme } from '@/shared/hooks/use-theme';
import { Choices } from '@/shared/ui/choices';
import { TimeField } from '@/shared/ui/time-field';

import { dueOptions, MAX_TITLE_LENGTH, type NewTodo } from '../domain/todo';
import type { Person } from '../hooks/use-todo-list';

const LABEL = 'Agregar un pendiente';

type Props = {
  today: string;
  /** Me first, and my partner if linked. */
  people: Person[];
  onAdd: (todo: NewTodo) => void;
};

/** While typing, also asks for whom and for when. */
export function AddTodoBar({ today, people, onAdd }: Readonly<Props>) {
  const { onPrimary } = useTheme();
  const [me, partner] = people;
  const [title, setTitle] = useState('');
  const [who, setWho] = useState(me.id);
  const [dueDate, setDueDate] = useState<string | null>(today);
  const [dueTime, setDueTime] = useState<string | null>(null);

  const submit = () => {
    if (title.trim()) {
      const assignees = who === 'both' ? people.map(({ id }) => id) : [who];
      onAdd({ title: title.trim(), assignees, dueDate, dueTime: dueDate ? dueTime : null });
      setTitle('');
      setDueTime(null);
    }
  };

  return (
    <View className="gap-3 bg-background pb-3 pt-2">
      {title ? (
        <>
          {partner ? (
            <Choices
              label="¿Para quién?"
              onChange={setWho}
              options={[
                { value: me.id, label: 'Para mí' },
                { value: partner.id, label: `Para ${partner.name}` },
                { value: 'both', label: 'Los dos' },
              ]}
              value={who}
              variant="chips"
            />
          ) : null}
          <Choices
            label="¿Para cuándo?"
            onChange={setDueDate}
            options={dueOptions(today)}
            value={dueDate}
            variant="chips"
          />
          {dueDate ? (
            <View className="px-5">
              <TimeField onChange={setDueTime} value={dueTime} />
            </View>
          ) : null}
        </>
      ) : null}
      <View className="mx-5 h-14 flex-row items-center gap-2 rounded-card border border-border bg-surface pl-4 pr-1.5">
        <TextInput
          accessibilityLabel={LABEL}
          className="h-full flex-1 font-sans text-[17px] text-text placeholder:text-text-muted web:outline-none"
          maxLength={MAX_TITLE_LENGTH}
          onChangeText={setTitle}
          onSubmitEditing={submit}
          placeholder={LABEL}
          submitBehavior="submit"
          value={title}
        />
        <Pressable
          accessibilityLabel="Agregar"
          accessibilityRole="button"
          className="h-11 w-11 items-center justify-center rounded-2xl bg-primary active:opacity-70"
          onPress={submit}
        >
          <SymbolView
            name={{ ios: 'plus', android: 'add', web: 'add' }}
            size={24}
            tintColor={onPrimary}
          />
        </Pressable>
      </View>
    </View>
  );
}
