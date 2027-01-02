import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { areNotificationsBlocked } from '@/shared/device/notifications';

/** Asked again when coming back, maybe from the settings. */
export function useNotificationsBlocked(): boolean {
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    const check = () => {
      areNotificationsBlocked()
        .then(setIsBlocked)
        .catch(() => setIsBlocked(false));
    };
    check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        check();
      }
    });
    return () => subscription.remove();
  }, []);

  return isBlocked;
}
