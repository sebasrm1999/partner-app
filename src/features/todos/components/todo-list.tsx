import { ActivityIndicator, Alert, Platform, SectionList, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset } from '@/shared/theme/theme';
import { AppText } from '@/shared/ui/app-text';
import { Avatar } from '@/shared/ui/avatar';
import { CheckRow } from '@/shared/ui/check-row';
import { Choices } from '@/shared/ui/choices';
import { FormError } from '@/shared/ui/form-error';
import { SwipeToDelete } from '@/shared/ui/swipe-to-delete';

import { type Person, type TodoItem, useTodoList } from '../hooks/use-todo-list';
import { AddTodoBar } from './add-todo-bar';

type Props = {
  coupleId: string;
  me: Person;
  /** Null until they join. The name can arrive a bit later. */
  partner: { id: string; name: string | null } | null;
};

export function TodoList({ coupleId, me, partner }: Readonly<Props>) {
  const { bottom } = useSafeAreaInsets();
  const people = partner ? [me, { id: partner.id, name: partner.name ?? 'tu pareja' }] : [me];
  const list = useTodoList(coupleId, people);

  const confirmRemove = ({ id, title }: TodoItem) =>
    Alert.alert('¿Eliminar este pendiente?', title, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => list.remove(id) },
    ]);

  return (
    <KeyboardAvoidingView
      automaticOffset
      behavior="padding"
      // On iOS the tab bar floats over the content. Android already leaves room for it.
      style={{ flex: 1, marginBottom: Platform.OS === 'ios' ? BottomTabInset + bottom : 0 }}
    >
      {partner ? (
        <View className="px-5 pb-2">
          <Choices
            label="Filtrar"
            onChange={list.setPersonId}
            options={[
              { value: null, label: 'Todos' },
              { value: me.id, label: 'Míos' },
              { value: partner.id, label: `De ${people[1].name}` },
            ]}
            value={list.personId}
          />
        </View>
      ) : null}
      <SectionList
        // NativeWind has no classes for SectionList.
        contentContainerStyle={{ paddingBottom: 16 }}
        initialNumToRender={20}
        keyboardShouldPersistTaps="handled"
        keyExtractor={({ id }) => id}
        ListEmptyComponent={
          <ListMessage
            isEmpty={list.isEmpty}
            isLoading={list.isLoading}
            isUnavailable={list.isUnavailable}
          />
        }
        renderItem={({ item }) => (
          <SwipeToDelete onDelete={() => confirmRemove(item)}>
            <CheckRow
              accessibilityDetail={item.people.map(({ name }) => name).join(' y ')}
              checked={item.done}
              note={item.note}
              onRemove={() => confirmRemove(item)}
              onToggle={() => list.setDone(item.id, !item.done)}
              title={item.title}
              trailing={
                <View className="flex-row -space-x-1">
                  {item.people.map(({ id, name }) => (
                    <Avatar isMe={id === me.id} key={id} name={name} />
                  ))}
                </View>
              }
            />
          </SwipeToDelete>
        )}
        renderSectionHeader={({ section }) => (
          <AppText
            accessibilityRole="header"
            className="px-5 pb-1 pt-4"
            tone="muted"
            variant="label"
          >
            {section.title}
          </AppText>
        )}
        sections={list.sections}
        stickySectionHeadersEnabled={false}
        style={{ flex: 1 }}
      />
      <View className="px-5">
        <FormError
          message={list.hasFailed ? 'No se pudo guardar el cambio. Inténtalo de nuevo' : null}
        />
      </View>
      <AddTodoBar onAdd={list.add} people={people} today={list.today} />
    </KeyboardAvoidingView>
  );
}

type MessageProps = { isLoading: boolean; isUnavailable: boolean; isEmpty: boolean };

function ListMessage({ isLoading, isUnavailable, isEmpty }: Readonly<MessageProps>) {
  if (isLoading) {
    return <ActivityIndicator accessibilityLabel="Cargando" className="mt-10 text-text" />;
  }
  if (isUnavailable) {
    return (
      <AppText className="mt-10 px-5" tone="muted">
        No hay conexión. La lista aparecerá en cuanto vuelva.
      </AppText>
    );
  }
  return (
    <View className="mt-10 gap-1 px-5">
      <AppText variant="heading">{isEmpty ? 'Todo en orden' : 'Nada por aquí'}</AppText>
      <AppText tone="muted">
        {isEmpty ? 'Agrega abajo lo primero que tengan que hacer.' : 'Prueba con otro filtro.'}
      </AppText>
    </View>
  );
}
