import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { syncNotifications, useOpenedNotification } from '@/shared/device/notifications';

import { remindersFor } from '../domain/reminder';
import type { Todo } from '../domain/todo';
import type { TodoRepository } from '../data/todo-repository';
import { useLiveList } from './use-live-list';

const GROUP = 'todos';

const listen = (repository: TodoRepository, ...args: Parameters<TodoRepository['onTodosChange']>) =>
  repository.onTodosChange(...args);

/** Keeps the notifications of this phone up to date with the todos of both. */
export function useReminders(coupleId: string, userId: string, onOpen: (todoId: string) => void) {
  const { items } = useLiveList<Todo>(coupleId, listen);
  const [openings, setOpenings] = useState(0);
  useOpenedNotification(GROUP, onOpen);

  // Coming back may mean that the permission was given in the settings.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setOpenings((count) => count + 1);
      }
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    // While the todos are unknown, the ones already scheduled are still good.
    if (items) {
      syncNotifications(GROUP, remindersFor(items, userId, new Date()));
    }
  }, [items, userId, openings]);

  // Whoever signs in next must not get them.
  useEffect(
    () => () => {
      syncNotifications(GROUP, []);
    },
    [],
  );
}
