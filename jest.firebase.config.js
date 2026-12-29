// Tests that need the Firebase emulators. Run them with `npm run test:firebase`.
const base = {
  testEnvironment: 'node',
  transform: {
    '\\.[jt]sx?$': ['babel-jest', { presets: ['babel-preset-expo'], configFile: false }],
  },
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
};

module.exports = {
  // Every file shares the emulators and clears their data between tests.
  maxWorkers: 1,
  projects: [
    {
      ...base,
      displayName: 'rules',
      testMatch: ['<rootDir>/firebase/tests/**/*.rules.test.ts'],
    },
    {
      ...base,
      displayName: 'auth',
      testMatch: ['<rootDir>/firebase/tests/**/*.auth.test.ts'],
      setupFiles: ['<rootDir>/firebase/tests/auth-setup.ts'],
      moduleNameMapper: {
        ...base.moduleNameMapper,
        // Use the React Native build of Firebase Auth, the one the app uses.
        '^@?firebase/auth$': '<rootDir>/node_modules/@firebase/auth/dist/rn/index.js',
      },
      transformIgnorePatterns: ['node_modules/(?!expo/)'],
    },
  ],
};
