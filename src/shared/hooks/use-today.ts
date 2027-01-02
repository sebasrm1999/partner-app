import { format } from 'date-fns';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

const currentDay = () => format(new Date(), 'yyyy-MM-dd');

/** Today as YYYY-MM-DD in the time zone of the phone. Updated when the app comes back. */
export function useToday(): string {
  const [today, setToday] = useState(currentDay);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setToday(currentDay());
      }
    });
    return () => subscription.remove();
  }, []);

  return today;
}
