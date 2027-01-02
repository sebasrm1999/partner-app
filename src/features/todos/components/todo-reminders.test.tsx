import { act, render } from '@testing-library/react-native';

import { syncNotifications, useOpenedNotification } from '@/shared/device/notifications';

import { createInMemoryTodoRepository } from '../data/in-memory-todo-repository';
import { TodoRepositoryProvider } from '../data/todo-repository-context';
import { TodoReminders } from './todo-reminders';

const COUPLE = 'couple-1';
const sync = jest.mocked(syncNotifications);

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 29, 10), advanceTimers: true });
  sync.mockClear();
});
afterEach(() => jest.useRealTimers());

const open = (repository = createInMemoryTodoRepository(), onOpen = jest.fn()) =>
  render(
    <TodoRepositoryProvider repository={repository}>
      <TodoReminders coupleId={COUPLE} onOpen={onOpen} userId="ana" />
    </TodoRepositoryProvider>,
  );

it('follows the changes of both, and stops when the user signs out', async () => {
  const repository = createInMemoryTodoRepository();
  const { unmount } = await open(repository);
  await act(() =>
    repository.add(COUPLE, {
      title: 'Cenar',
      assignees: ['ana'],
      dueDate: '2026-12-29',
      dueTime: '19:00',
    }),
  );
  expect(sync).toHaveBeenLastCalledWith('todos', [
    expect.objectContaining({ id: 'mem-1', title: 'Cenar', at: new Date(2026, 11, 29, 19) }),
  ]);

  await act(() => repository.setDone(COUPLE, 'mem-1', true));
  expect(sync).toHaveBeenLastCalledWith('todos', []);

  sync.mockClear();
  await unmount();
  expect(sync).toHaveBeenCalledWith('todos', []);
});

it('cancels nothing while the list is unknown', async () => {
  await open({
    ...createInMemoryTodoRepository(),
    onTodosChange: (_coupleId, _onChange, onUnavailable) => {
      onUnavailable();
      return () => {};
    },
  });
  expect(sync).not.toHaveBeenCalled();
});

it('opens the todo of the notification', async () => {
  const onOpen = jest.fn();
  await open(undefined, onOpen);
  expect(useOpenedNotification).toHaveBeenCalledWith('todos', onOpen);
});
