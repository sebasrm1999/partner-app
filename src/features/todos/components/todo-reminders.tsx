import { useReminders } from '../hooks/use-reminders';

type Props = { coupleId: string; userId: string; onOpen: (todoId: string) => void };

/** Draws nothing. While mounted, this phone notifies what this person has to do. */
export function TodoReminders({ coupleId, userId, onOpen }: Readonly<Props>) {
  useReminders(coupleId, userId, onOpen);
  return null;
}
