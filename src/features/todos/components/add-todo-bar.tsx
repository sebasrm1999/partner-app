import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { useState } from 'react';
import { View } from 'react-native';

import { AddField } from '@/shared/ui/add-field';
import { AppText } from '@/shared/ui/app-text';
import { IconButton } from '@/shared/ui/icon-button';

import { type ParsedTodo, parseTodo } from '../domain/parse-todo';
import type { Person } from '../domain/person';
import { describeRepeat } from '../domain/repeat';
import { describeDate, MAX_TITLE_LENGTH, type NewTodo } from '../domain/todo';
import { assigneesOf, WhoChoices } from './who-choices';

type Props = {
  today: string;
  /** Where it goes if nothing else is said. */
  day: string;
  /** Me first, and my partner if linked. */
  people: Person[];
  onAdd: (todo: NewTodo) => void;
};

/** While typing, also asks for whom. The date, the time and the repetition go in the text. */
export function AddTodoBar({ today, day, people, onAdd }: Readonly<Props>) {
  const [me, partner] = people;
  const [text, setText] = useState('');
  const [who, setWho] = useState(me.id);
  const [usesText, setUsesText] = useState(true);

  const parsed = usesText ? parseTodo(text, today) : null;
  const dueDate = parsed?.dueDate ?? day;

  const submit = () => {
    const title = (parsed?.title ?? text).trim();
    if (title) {
      onAdd({
        title,
        assignees: assigneesOf(who, people),
        dueDate,
        dueTime: parsed?.dueTime ?? null,
        repeat: parsed?.repeat ? { ...parsed.repeat, from: dueDate } : null,
      });
      setText('');
      setUsesText(true);
    }
  };

  return (
    <View className="gap-3 bg-background pb-3 pt-2">
      {text ? (
        <>
          {parsed ? (
            <Understood onDiscard={() => setUsesText(false)} parsed={parsed} today={today} />
          ) : null}
          {partner ? (
            <WhoChoices me={me} onChange={setWho} partner={partner} value={who} variant="chips" />
          ) : null}
        </>
      ) : null}
      <View className="px-5">
        <AddField
          action="Agregar"
          label={labelFor(day, today)}
          maxLength={MAX_TITLE_LENGTH}
          onChangeText={setText}
          onSubmit={submit}
          value={text}
        />
      </View>
    </View>
  );
}

const labelFor = (day: string, today: string) =>
  day === today
    ? 'Agregar un pendiente'
    : `Agregar para el ${format(parseISO(day), 'EEEE d', { locale: es })}`;

type UnderstoodProps = { parsed: ParsedTodo; today: string; onDiscard: () => void };

/** Shows what was taken from the text, in case it was not meant that way. */
function Understood({ parsed, today, onDiscard }: Readonly<UnderstoodProps>) {
  const { dueDate, dueTime, repeat } = parsed;
  return (
    <View className="mx-5 flex-row items-center rounded-2xl bg-surface-selected pl-4">
      <AppText accessibilityLiveRegion="polite" className="flex-1" tone="strong" variant="label">
        {[dueDate && describeDate(dueDate, today), dueTime, repeat && describeRepeat(repeat)]
          .filter(Boolean)
          .join(' · ')}
      </AppText>
      <IconButton
        android="close"
        ios="xmark"
        label="No usar la fecha del texto"
        onPress={onDiscard}
        size={20}
      />
    </View>
  );
}
