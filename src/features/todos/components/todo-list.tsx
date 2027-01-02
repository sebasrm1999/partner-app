import { SymbolView } from 'expo-symbols';
import { ActivityIndicator, Platform, SectionList, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/shared/hooks/use-theme';
import { BottomTabInset } from '@/shared/theme/theme';
import { AppText } from '@/shared/ui/app-text';
import { Avatar } from '@/shared/ui/avatar';
import { CheckRow } from '@/shared/ui/check-row';
import { Choices } from '@/shared/ui/choices';
import { SwipeToDelete } from '@/shared/ui/swipe-to-delete';

import { type Partner, peopleOf, type Person } from '../domain/person';
import { useTodoList } from '../hooks/use-todo-list';
import { AddTodoBar } from './add-todo-bar';
import { alertNotSaved, confirmDeleteTodo } from './alerts';

type Props = {
  coupleId: string;
  me: Person;
  partner: Partner;
  onOpen: (todoId: string) => void;
};

export function TodoList({ coupleId, me, partner, onOpen }: Readonly<Props>) {
  const { bottom } = useSafeAreaInsets();
  const { primaryStrong } = useTheme();
  const people = peopleOf(me, partner);
  const list = useTodoList(coupleId, people, alertNotSaved);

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
          <SwipeToDelete onDelete={() => confirmDeleteTodo(item.title, () => list.remove(item.id))}>
            <CheckRow
              accessibilityDetail={[
                item.isImportant ? 'Prioridad alta' : '',
                item.people.map(({ name }) => name).join(' y '),
              ]
                .filter(Boolean)
                .join(', ')}
              checked={item.done}
              note={item.note}
              onRemove={() => confirmDeleteTodo(item.title, () => list.remove(item.id))}
              onOpen={() => onOpen(item.id)}
              onToggle={() => list.setDone(item.id, !item.done)}
              title={item.title}
              trailing={
                <>
                  {item.isImportant ? (
                    <SymbolView
                      name={{ ios: 'flag', android: 'flag', web: 'flag' }}
                      size={20}
                      tintColor={primaryStrong}
                    />
                  ) : null}
                  <View className="flex-row -space-x-1">
                    {item.people.map(({ id, name }) => (
                      <Avatar isMe={id === me.id} key={id} name={name} />
                    ))}
                  </View>
                </>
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
