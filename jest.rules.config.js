// Tests that need the Firestore emulator. Run them with `npm run test:rules`.
module.exports = {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/firebase/tests/**/*.test.ts'],
  transform: {
    '\\.[jt]sx?$': ['babel-jest', { presets: ['babel-preset-expo'], configFile: false }],
  },
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
  // Every file shares one emulator and clears its data between tests.
  maxWorkers: 1,
};
