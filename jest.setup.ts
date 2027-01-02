// Matchers like toBeOnTheScreen() come built into @testing-library/react-native.

// The real AsyncStorage needs native code, which does not exist in Jest.
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Same for the keyboard library, which ships its own mock.
jest.mock('react-native-keyboard-controller', () =>
  jest.requireActual('react-native-keyboard-controller/jest'),
);

// The time picker is native too. Tests only need its props.
jest.mock('@react-native-community/datetimepicker', () => {
  const { View } = jest.requireActual('react-native');
  return { __esModule: true, default: View };
});

// A swipe depends on the measured width of the row, and nothing is measured in Jest.
// Tests fire `swipeableWillOpen` instead.
jest.mock('react-native-gesture-handler/ReanimatedSwipeable', () => {
  const { createElement, useImperativeHandle } = jest.requireActual('react');
  const { View } = jest.requireActual('react-native');
  const Swipeable = ({ ref, ...props }: { ref?: unknown }) => {
    useImperativeHandle(ref, () => ({ close: jest.fn() }));
    return createElement(View, props);
  };
  return { __esModule: true, default: Swipeable };
});

// The notifications of the phone. Tests check what is asked to it.
jest.mock('@/shared/device/notifications', () => ({
  syncNotifications: jest.fn(async () => {}),
  areNotificationsBlocked: jest.fn(async () => false),
  useOpenedNotification: jest.fn(),
}));
