import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';

/** A notification that this phone shows by itself, also without connection. */
export type LocalNotification = { id: string; title: string; body: string; at: Date };

const CHANNEL = 'reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Android groups notifications in channels, so they can be changed in the settings. */
async function hasChannel(): Promise<boolean> {
  try {
    const channel = await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Recordatorios',
      // eslint-disable-next-line import/namespace -- it exists, but the rule does not find it
      importance: Notifications.AndroidImportance.HIGH,
    });
    return Boolean(channel);
  } catch {
    // Expo Go can't create channels. The library uses its own one.
    return false;
  }
}

let hasAsked = false;

async function canNotify(): Promise<boolean> {
  const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
  if (granted || !canAskAgain || hasAsked) {
    return granted;
  }
  hasAsked = true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

/** True when they can only be turned on in the settings of the phone. */
export async function areNotificationsBlocked(): Promise<boolean> {
  const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
  return !granted && !canAskAgain;
}

const signatureOf = ({ title, body, at }: LocalNotification) =>
  JSON.stringify([title, body, at.getTime()]);

async function applySync(group: string, notifications: LocalNotification[]) {
  const prefix = `${group}:`;
  const scheduled = (await Notifications.getAllScheduledNotificationsAsync()).filter(
    ({ identifier }) => identifier.startsWith(prefix),
  );
  const current = new Map(
    scheduled.map(({ identifier, content }) => [identifier, content.data?.signature]),
  );
  // The ones that stay as they are include those that the phone is delivering late.
  const isCurrent = (item: LocalNotification) =>
    current.get(prefix + item.id) === signatureOf(item);
  const pending = notifications.filter((item) => !isCurrent(item) && item.at > new Date());

  const kept = new Set(notifications.filter(isCurrent).map(({ id }) => prefix + id));
  for (const identifier of current.keys()) {
    if (!kept.has(identifier)) {
      await Notifications.cancelScheduledNotificationAsync(identifier);
    }
  }
  if (!pending.length) {
    return;
  }

  // First the channel: Android does not ask for permission without one.
  const channel = (await hasChannel()) ? { channelId: CHANNEL } : {};
  if (!(await canNotify())) {
    return;
  }
  for (const item of pending) {
    await Notifications.scheduleNotificationAsync({
      identifier: prefix + item.id,
      content: {
        title: item.title,
        body: item.body,
        sound: true,
        data: { signature: signatureOf(item) },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: item.at,
        ...channel,
      },
    });
  }
}

let lastSync: Promise<void> = Promise.resolve();

/**
 * Leaves scheduled only these ones of the group. One sync waits for the one before, so the
 * last call wins.
 */
export function syncNotifications(
  group: string,
  notifications: LocalNotification[],
): Promise<void> {
  lastSync = lastSync
    .then(() => applySync(group, notifications))
    .catch((error: unknown) => console.warn('Could not schedule the notifications', error));
  return lastSync;
}

/** Runs when a notification of the group is pressed, also if that opened the app. */
export function useOpenedNotification(group: string, onOpen: (id: string) => void) {
  useEffect(() => {
    const prefix = `${group}:`;
    const open = (response: Notifications.NotificationResponse | null) => {
      const identifier = response?.notification.request.identifier;
      if (identifier?.startsWith(prefix)) {
        Notifications.clearLastNotificationResponse();
        onOpen(identifier.slice(prefix.length));
      }
    };
    open(Notifications.getLastNotificationResponse());
    const subscription = Notifications.addNotificationResponseReceivedListener(open);
    return () => subscription.remove();
  }, [group, onOpen]);
}
