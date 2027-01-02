import { SymbolView } from 'expo-symbols';
import { View } from 'react-native';

import { useTheme } from '@/shared/hooks/use-theme';
import { Avatar } from '@/shared/ui/avatar';
import { CheckRow } from '@/shared/ui/check-row';
import { SwipeToDelete } from '@/shared/ui/swipe-to-delete';

import { PRIORITY_LABELS } from '../domain/todo';
import type { TodoItem } from '../hooks/use-todo-list';
import { confirmDeleteTodo } from './alerts';
import { PriorityFlag } from './priority-flag';

type Props = {
  item: TodoItem;
  /** My id, for the color of the avatar. */
  myId: string;
  onOpen: () => void;
  onRemove: () => void;
};

export function TodoRow({ item, myId, onOpen, onRemove }: Readonly<Props>) {
  const { textSecondary } = useTheme();
  const confirmRemove = () => confirmDeleteTodo(item.title, item.keepsRepeating, onRemove);

  const row = (
    <CheckRow
      accessibilityDetail={[
        `Prioridad ${PRIORITY_LABELS[item.priority].toLowerCase()}`,
        item.repeat,
        item.people.map(({ name }) => name).join(' y '),
      ]
        .filter(Boolean)
        .join(', ')}
      checked={item.done}
      note={item.note}
      onOpen={onOpen}
      onRemove={item.isPlanned ? undefined : confirmRemove}
      onToggle={item.isPlanned ? undefined : item.toggle}
      title={item.title}
      trailing={
        <>
          {item.repeat ? (
            <SymbolView
              name={{ ios: 'repeat', android: 'repeat', web: 'repeat' }}
              size={18}
              tintColor={textSecondary}
            />
          ) : null}
          <PriorityFlag priority={item.priority} />
          <View className="flex-row -space-x-1">
            {item.people.map(({ id, name }) => (
              <Avatar isMe={id === myId} key={id} name={name} />
            ))}
          </View>
        </>
      }
    />
  );
  return item.isPlanned ? row : <SwipeToDelete onDelete={confirmRemove}>{row}</SwipeToDelete>;
}
