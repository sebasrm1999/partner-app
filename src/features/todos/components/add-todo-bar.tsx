import { useState } from 'react';
import { View } from 'react-native';

import { AddField } from '@/shared/ui/add-field';
import { Choices } from '@/shared/ui/choices';
import { TimeField } from '@/shared/ui/time-field';

import type { Person } from '../domain/person';
import { dueOptions, MAX_TITLE_LENGTH, type NewTodo } from '../domain/todo';
import { assigneesOf, WhoChoices } from './who-choices';

type Props = {
  today: string;
  /** Me first, and my partner if linked. */
  people: Person[];
  onAdd: (todo: NewTodo) => void;
};

/** While typing, also asks for whom and for when. */
export function AddTodoBar({ today, people, onAdd }: Readonly<Props>) {
  const [me, partner] = people;
  const [title, setTitle] = useState('');
  const [who, setWho] = useState(me.id);
  const [dueDate, setDueDate] = useState<string | null>(today);
  const [dueTime, setDueTime] = useState<string | null>(null);

  const submit = () => {
    if (title.trim()) {
      onAdd({
        title: title.trim(),
        assignees: assigneesOf(who, people),
        dueDate,
        dueTime: dueDate ? dueTime : null,
      });
      setTitle('');
      setDueTime(null);
    }
  };

  return (
    <View className="gap-3 bg-background pb-3 pt-2">
      {title ? (
        <>
          {partner ? (
            <WhoChoices me={me} onChange={setWho} partner={partner} value={who} variant="chips" />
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
      <View className="px-5">
        <AddField
          action="Agregar"
          label="Agregar un pendiente"
          maxLength={MAX_TITLE_LENGTH}
          onChangeText={setTitle}
          onSubmit={submit}
          value={title}
        />
      </View>
    </View>
  );
}
