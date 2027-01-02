import * as Notifications from 'expo-notifications';

import { areNotificationsBlocked, syncNotifications } from './notifications';

jest.unmock('./notifications');
jest.mock('expo-notifications', () => ({
  AndroidImportance: { HIGH: 6 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getAllScheduledNotificationsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
}));

const phone = jest.mocked(Notifications);
const schedule = phone.scheduleNotificationAsync;
const cancel = phone.cancelScheduledNotificationAsync;

/** What is waiting in the phone. */
let waiting: Notifications.NotificationRequestInput[];

const allow = (granted: boolean, canAskAgain = true) => {
  const answer = { granted, canAskAgain } as Notifications.NotificationPermissionsStatus;
  phone.getPermissionsAsync.mockResolvedValue(answer);
  phone.requestPermissionsAsync.mockResolvedValue(answer);
};

beforeEach(() => {
  jest.resetAllMocks();
  waiting = [];
  allow(true);
  phone.getAllScheduledNotificationsAsync.mockImplementation(
    async () => waiting as Notifications.NotificationRequest[],
  );
  schedule.mockImplementation(async (request) => {
    waiting = [...waiting.filter(({ identifier }) => identifier !== request.identifier), request];
    return request.identifier ?? '';
  });
  cancel.mockImplementation(async (id) => {
    waiting = waiting.filter(({ identifier }) => identifier !== id);
  });
});

const inHours = (hours: number) => new Date(Date.now() + hours * 3_600_000);
const dinner = { id: '1', title: 'Cenar', body: 'A las 19:00', at: inHours(2) };

it('schedules each one only once', async () => {
  await syncNotifications('todos', [dinner]);
  await syncNotifications('todos', [dinner]);
  expect(schedule).toHaveBeenCalledTimes(1);
  expect(schedule).toHaveBeenCalledWith(
    expect.objectContaining({
      identifier: 'todos:1',
      content: expect.objectContaining({ title: 'Cenar', body: 'A las 19:00' }),
      trigger: expect.objectContaining({ type: 'date', date: dinner.at }),
    }),
  );
});

it('replaces the ones that changed and cancels the ones that are gone', async () => {
  await syncNotifications('todos', [dinner, { ...dinner, id: '2' }]);
  await syncNotifications('todos', [{ ...dinner, at: inHours(3) }]);
  expect(waiting).toHaveLength(1);
  expect(waiting[0].trigger).toMatchObject({ date: expect.any(Date) });
  expect(schedule).toHaveBeenCalledTimes(3);
  expect(cancel).toHaveBeenCalledWith('todos:2');
});

it('leaves the ones of other groups alone', async () => {
  await syncNotifications('events', [dinner]);
  await syncNotifications('todos', []);
  expect(waiting).toHaveLength(1);
});

it('leaves one that is late, but does not schedule one in the past', async () => {
  const late = { ...dinner, at: inHours(-0.1) };
  await syncNotifications('todos', [late]);
  expect(schedule).not.toHaveBeenCalled();

  await syncNotifications('todos', [dinner]);
  const [request] = waiting;
  jest.useFakeTimers({ now: inHours(2.1) });
  await syncNotifications('todos', [dinner]);
  jest.useRealTimers();
  expect(waiting).toEqual([request]);
});

it('asks for permission only when there is something to notify', async () => {
  allow(false);
  await syncNotifications('todos', []);
  expect(phone.requestPermissionsAsync).not.toHaveBeenCalled();
  await syncNotifications('todos', [dinner]);
  await syncNotifications('todos', [dinner]);
  // Insisting each time something changes would be annoying.
  expect(phone.requestPermissionsAsync).toHaveBeenCalledTimes(1);
  expect(schedule).not.toHaveBeenCalled();
});

it('still works where channels do not, like Expo Go', async () => {
  phone.setNotificationChannelAsync.mockRejectedValue(new Error('NullPointerException'));
  await syncNotifications('todos', [dinner]);
  expect(schedule).toHaveBeenCalledWith(
    expect.objectContaining({ trigger: { type: 'date', date: dinner.at } }),
  );
});

it('is blocked only when the phone will not ask again', async () => {
  allow(false, true);
  expect(await areNotificationsBlocked()).toBe(false);
  allow(false, false);
  expect(await areNotificationsBlocked()).toBe(true);
});
