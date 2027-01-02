import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { useState } from 'react';
import { View } from 'react-native';

import { AddField } from '@/shared/ui/add-field';
import { AppText } from '@/shared/ui/app-text';
import { Choices } from '@/shared/ui/choices';
import { IconButton } from '@/shared/ui/icon-button';
import { TimeField } from '@/shared/ui/time-field';

import { type ParsedTodo, parseTodo } from '../domain/parse-todo';
import type { Person } from '../domain/person';
import { describeRepeat } from '../domain/repeat';
import { describeDate, dueOptions, MAX_TITLE_LENGTH, type NewTodo } from '../domain/todo';
import { assigneesOf, WhoChoices } from './who-choices';

type Props = {
  today: string;
  /** Where it goes if nothing else is said. */
  day: string;
  /** Me first, and my partner if linked. */
  people: Person[];
  onAdd: (todo: NewTodo) => void;
};

/** Undefined when it was not picked by hand. */
type Picked = { dueDate?: string | null; dueTime?: string | null };

/** While typing, also asks for whom and for when, unless the text already says it. */
export function AddTodoBar({ today, day, people, onAdd }: Readonly<Props>) {
  const [me, partner] = people;
  const [text, setText] = useState('');
  const [who, setWho] = useState(me.id);
  const [picked, setPicked] = useState<Picked>({});
  const [usesText, setUsesText] = useState(true);

  const parsed = usesText ? parseTodo(text, today) : null;
  const chosenDate = picked.dueDate === undefined ? day : picked.dueDate;
  // A repetition needs a date.
  const dueDate = parsed?.dueDate ?? (parsed?.repeat ? (chosenDate ?? day) : chosenDate);
  const dueTime = dueDate ? (parsed?.dueTime ?? picked.dueTime ?? null) : null;

  // What is picked by hand wins over the text, and then its words stay in the title.
  const pickDate = (date: string | null) => {
    setPicked({ dueTime, dueDate: date });
    setUsesText(usesText && !parsed?.dueDate && !(parsed?.repeat && !date));
  };
  const pickTime = (time: string | null) => {
    setPicked({ dueDate, dueTime: time });
    setUsesText(usesText && !parsed?.dueTime);
  };

  const submit = () => {
    const title = (parsed?.title ?? text).trim();
    if (title) {
      const repeat = parsed?.repeat && dueDate ? { ...parsed.repeat, from: dueDate } : null;
      onAdd({ title, assignees: assigneesOf(who, people), dueDate, dueTime, repeat });
      setText('');
      setPicked({});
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
          <Choices
            label="¿Para cuándo?"
            onChange={pickDate}
            options={dueOptions(today, dueDate)}
            value={dueDate}
            variant="chips"
          />
          {dueDate ? (
            <View className="px-5">
              <TimeField onChange={pickTime} value={dueTime} />
            </View>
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
