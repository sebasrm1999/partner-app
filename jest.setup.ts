// Matchers like toBeOnTheScreen() come built into @testing-library/react-native.

// The real AsyncStorage needs native code, which does not exist in Jest.
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
