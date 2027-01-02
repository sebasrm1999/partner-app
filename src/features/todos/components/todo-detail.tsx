import { type ReactNode, useState } from 'react';
import { ActivityIndicator, Linking, TextInput, View } from 'react-native';

import { useToday } from '@/shared/hooks/use-today';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Choices } from '@/shared/ui/choices';
import { FormError } from '@/shared/ui/form-error';
import { FormScrollView } from '@/shared/ui/form-scroll-view';
import { IconButton } from '@/shared/ui/icon-button';
import { PickerRow } from '@/shared/ui/picker-row';
import { TextLink } from '@/shared/ui/text-link';

import { type Partner, peopleOf, type Person } from '../domain/person';
import { describeReminder } from '../domain/reminder';
import {
  describeDate,
  keepsRepeating,
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
  PRIORITIES,
  PRIORITY_LABELS,
  type Todo,
  todoChanges,
  type TodoDetails,
} from '../domain/todo';
import { useNotificationsBlocked } from '../hooks/use-notifications-blocked';
import { useTags } from '../hooks/use-tags';
import { useTodos } from '../hooks/use-todos';
import { alertNotSaved, confirmDeleteTodo } from './alerts';
import { ReminderRow } from './reminder-row';
import { RepeatRow } from './repeat-row';
import { TagPicker } from './tag-picker';
import { assigneesOf, WhoChoices, whoOf } from './who-choices';

type Props = {
  coupleId: string;
  todoId: string;
  me: Person;
  partner: Partner;
  /** Button to go back, at the top. */
  back: ReactNode;
  onClose: () => void;
  onManageTags: () => void;
};

export function TodoDetail({ todoId, back, onClose, ...rest }: Readonly<Props>) {
  const { isLoading, todos, update, remove } = useTodos(rest.coupleId, alertNotSaved);
  const todo = todos?.find(({ id }) => id === todoId);

  return (
    <View className="flex-1">
      <View className="h-14 flex-row items-center justify-between px-5">
        <View>{back}</View>
        {todo ? (
          <View className="-mr-2.5">
            <IconButton
              android="delete"
              ios="trash"
              label="Eliminar pendiente"
              onPress={() =>
                confirmDeleteTodo(todo.title, keepsRepeating(todo), () => {
                  onClose();
                  remove(todo.id);
                })
              }
            />
          </View>
        ) : null}
      </View>
      {todo ? (
        <TodoForm
          onSave={(changes) => {
            if (changes) {
              update(todo.id, changes);
            }
            onClose();
          }}
          todo={todo}
          {...rest}
        />
      ) : (
        <Missing isLoading={isLoading} isUnavailable={!todos} />
      )}
    </View>
  );
}

function Missing({
  isLoading,
  isUnavailable,
}: Readonly<{ isLoading: boolean; isUnavailable: boolean }>) {
  if (isLoading) {
    return <ActivityIndicator accessibilityLabel="Cargando" className="mt-10 text-text" />;
  }
  return (
    <AppText className="mt-10 px-5" tone="muted">
      {isUnavailable
        ? 'No hay conexión. El pendiente aparecerá en cuanto vuelva.'
        : 'Este pendiente ya no existe'}
    </AppText>
  );
}

type FormProps = Pick<Props, 'coupleId' | 'me' | 'partner' | 'onManageTags'> & {
  todo: Todo;
  /** Null without changes. */
  onSave: (changes: Partial<TodoDetails> | null) => void;
};

function TodoForm({ todo, coupleId, me, partner, onManageTags, onSave }: Readonly<FormProps>) {
  const today = useToday();
  const isBlocked = useNotificationsBlocked();
  const people = peopleOf(me, partner);
  const { tags, add: createTag } = useTags(coupleId, alertNotSaved);
  // What was on screen when it opened: later changes from the partner are not ours.
  const [original] = useState<TodoDetails>(todo);
  const [draft, setDraft] = useState<TodoDetails>(todo);
  const [hasNoTitle, setHasNoTitle] = useState(false);
  const edit = (changes: Partial<TodoDetails>) =>
    setDraft((current) => ({ ...current, ...changes }));

  // Tags deleted meanwhile are dropped.
  const tagIds = tags
    ? draft.tagIds.filter((id) => tags.some((tag) => tag.id === id))
    : draft.tagIds;

  const reminder = describeReminder(draft, people, new Date());
  const notifiesMe = draft.assignees.includes(me.id) && (draft.dueTime || draft.remind);

  const submit = () => {
    const title = draft.title.trim();
    if (!title) {
      setHasNoTitle(true);
      return;
    }
    const description = draft.description.trim();
    onSave(todoChanges(original, { ...draft, title, description, tagIds }));
  };

  return (
    <FormScrollView>
      <View className="gap-5 px-5 pb-6">
        <View className="gap-1">
          <TextInput
            accessibilityLabel="Título"
            className="font-sans text-title font-bold text-text placeholder:text-text-muted web:outline-none"
            maxLength={MAX_TITLE_LENGTH}
            multiline
            onChangeText={(title) => {
              edit({ title });
              setHasNoTitle(false);
            }}
            placeholder="Título"
            submitBehavior="blurAndSubmit"
            value={draft.title}
          />
          <FormError message={hasNoTitle ? 'Escribe un título' : null} />
          <TextInput
            accessibilityLabel="Descripción"
            className="min-h-[56px] font-sans text-body text-text placeholder:text-text-muted web:outline-none"
            maxLength={MAX_DESCRIPTION_LENGTH}
            multiline
            onChangeText={(description) => edit({ description })}
            placeholder="Agregar una descripción"
            textAlignVertical="top"
            value={draft.description}
          />
        </View>
        {people[1] ? (
          <View className="gap-2">
            <AppText variant="label">¿Para quién?</AppText>
            <WhoChoices
              me={me}
              onChange={(who) => edit({ assignees: assigneesOf(who, people) })}
              partner={people[1]}
              value={whoOf(draft.assignees)}
            />
          </View>
        ) : null}
        <View className="rounded-card bg-surface">
          <PickerRow
            clearLabel="Quitar fecha"
            icon={{ ios: 'calendar', android: 'calendar_today' }}
            label="Fecha"
            mode="date"
            onChange={(dueDate) =>
              edit(
                dueDate
                  ? { dueDate, repeat: draft.repeat && { ...draft.repeat, from: dueDate } }
                  : { dueDate, dueTime: null, repeat: null, remind: false },
              )
            }
            text={draft.dueDate ? describeDate(draft.dueDate, today) : ''}
            value={draft.dueDate}
          />
          {draft.dueDate ? (
            <View className="border-t border-surface-selected">
              <PickerRow
                clearLabel="Quitar hora"
                icon={{ ios: 'clock', android: 'schedule' }}
                label="Hora"
                mode="time"
                onChange={(dueTime) => edit({ dueTime })}
                text={draft.dueTime ?? ''}
                value={draft.dueTime}
              />
              {draft.dueTime ? (
                <AppText className="-mt-2 pb-3 pl-[50px] pr-4" tone="muted" variant="caption">
                  {reminder}
                </AppText>
              ) : null}
            </View>
          ) : null}
          {draft.dueDate && !draft.dueTime ? (
            <View className="border-t border-surface-selected">
              <ReminderRow
                note={reminder}
                onChange={(remind) => edit({ remind })}
                value={draft.remind}
              />
            </View>
          ) : null}
          {draft.dueDate ? (
            <View className="border-t border-surface-selected">
              <RepeatRow
                dueDate={draft.dueDate}
                onChange={(repeat) => edit({ repeat })}
                today={today}
                value={draft.repeat}
              />
            </View>
          ) : null}
        </View>
        {isBlocked && draft.dueDate && notifiesMe ? (
          <View className="gap-1">
            <AppText tone="muted" variant="label">
              Los avisos están apagados en este teléfono.
            </AppText>
            <TextLink
              align="start"
              onPress={() => Linking.openSettings()}
              title="Activar avisos en Ajustes"
            />
          </View>
        ) : null}
        <View className="gap-2">
          <AppText variant="label">Prioridad</AppText>
          <Choices
            label="Prioridad"
            onChange={(priority) => edit({ priority })}
            options={[...PRIORITIES]
              .reverse()
              .map((value) => ({ value, label: PRIORITY_LABELS[value] }))}
            value={draft.priority}
          />
        </View>
        {tags ? (
          <TagPicker
            onChange={(ids) => edit({ tagIds: ids })}
            onCreate={createTag}
            onManage={onManageTags}
            selectedIds={tagIds}
            tags={tags}
          />
        ) : null}
      </View>
      <View className="px-5 pb-6">
        <Button onPress={submit} title="Guardar" />
      </View>
    </FormScrollView>
  );
}
