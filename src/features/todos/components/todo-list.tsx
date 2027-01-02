import { useRef, useState } from 'react';
import { ActivityIndicator, Platform, SectionList, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset } from '@/shared/theme/theme';
import { AppText } from '@/shared/ui/app-text';
import { Choices } from '@/shared/ui/choices';
import { IconButton } from '@/shared/ui/icon-button';
import { MonthCalendar } from '@/shared/ui/month-calendar';

import { type Partner, peopleOf, type Person } from '../domain/person';
import { type TodoItem, useTodoList } from '../hooks/use-todo-list';
import { AddTodoBar } from './add-todo-bar';
import { alertNotSaved } from './alerts';
import { ModeSwitch } from './mode-switch';
import { TodoRow } from './todo-row';
import { ViewOptions } from './view-options';

type Props = {
  coupleId: string;
  me: Person;
  partner: Partner;
  onOpen: (todoId: string) => void;
};

export function TodoList({ coupleId, me, partner, onOpen }: Readonly<Props>) {
  const { bottom } = useSafeAreaInsets();
  const [showOptions, setShowOptions] = useState(false);
  // Null follows the day that is picked.
  const [month, setMonth] = useState<string | null>(null);
  const scroll = useRef<SectionList<TodoItem>>(null);
  const people = peopleOf(me, partner);
  const list = useTodoList(coupleId, people, alertNotSaved);
  const isCalendar = list.mode === 'calendar';
  const selectDay = (day: string) => {
    list.setDay(day);
    setMonth(null);
  };

  return (
    <KeyboardAvoidingView
      automaticOffset
      behavior="padding"
      // On iOS the tab bar floats over the content. Android already leaves room for it.
      style={{ flex: 1, marginBottom: Platform.OS === 'ios' ? BottomTabInset + bottom : 0 }}
    >
      <View className="flex-row items-center justify-between px-5 pb-4 pt-4">
        <AppText variant="title">Pendientes</AppText>
        <ModeSwitch mode={list.mode} onChange={list.setMode} />
      </View>
      <View className="min-h-[52px] flex-row items-center gap-2 px-5 pb-2">
        <View className="flex-1">
          {partner ? (
            <Choices
              label="Filtrar"
              onChange={(personId) => list.changeView({ personId })}
              options={[
                { value: null, label: 'Todos' },
                { value: me.id, label: 'Míos' },
                { value: partner.id, label: `De ${people[1].name}` },
              ]}
              value={list.view.personId}
            />
          ) : null}
        </View>
        <IconButton
          android="tune"
          ios="slider.horizontal.3"
          isActive={list.activeOptions > 0}
          isExpanded={showOptions}
          label={['Ordenar y filtrar', list.activeOptions && `${list.activeOptions} activos`]
            .filter(Boolean)
            .join(', ')}
          onPress={() => {
            setShowOptions(!showOptions);
            // The options open at the top of the list.
            scroll.current?.getScrollResponder()?.scrollTo({ y: 0 });
          }}
        />
      </View>
      <SectionList
        ref={scroll}
        // NativeWind has no classes for SectionList.
        contentContainerStyle={{ paddingBottom: 16 }}
        initialNumToRender={20}
        keyboardShouldPersistTaps="handled"
        keyExtractor={({ key }) => key}
        ListEmptyComponent={
          <ListMessage
            isEmpty={list.isEmpty}
            isLoading={list.isLoading}
            isUnavailable={list.isUnavailable}
          />
        }
        ListHeaderComponent={
          <>
            {showOptions ? (
              <ViewOptions
                canSort={!isCalendar}
                onChange={list.changeView}
                onReset={list.activeOptions ? list.resetView : null}
                tags={list.tags}
                view={list.view}
              />
            ) : null}
            {isCalendar ? (
              <MonthCalendar
                countOf={list.countOn}
                month={month ?? list.day.slice(0, 7)}
                onChangeMonth={setMonth}
                onSelect={selectDay}
                selected={list.day}
                today={list.today}
              />
            ) : null}
          </>
        }
        renderItem={({ item }) => (
          <TodoRow
            item={item}
            myId={me.id}
            onOpen={() => onOpen(item.id)}
            onRemove={() => list.remove(item.id)}
          />
        )}
        renderSectionFooter={({ section }) =>
          section.data.length ? null : (
            <AppText className="px-5 py-2" tone="muted" variant="label">
              Nada para este día.
            </AppText>
          )
        }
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
      <AddTodoBar
        day={isCalendar ? list.day : list.today}
        onAdd={list.add}
        people={people}
        today={list.today}
      />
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
