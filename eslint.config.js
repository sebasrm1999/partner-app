// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier');
const sonarjs = require('eslint-plugin-sonarjs');

// Architecture rules (see ARCHITECTURE.md).
const noDeepFeatureImports = {
  group: ['@/features/*/*'],
  message: 'Importa solo la API pública del feature: @/features/<feature>',
};

module.exports = defineConfig([
  expoConfig,
  sonarjs.configs.recommended,
  prettierConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // Type information lets the Sonar rules that need it run, like in SonarQube for IDE.
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parserOptions: { projectService: true },
    },
  },
  {
    // Always use braces, even for one-line if/else/for/while.
    rules: {
      curly: ['error', 'all'],
    },
  },
  {
    // Everyone uses a feature through its index.ts, never its internal folders.
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [noDeepFeatureImports] }],
    },
  },
  {
    // shared/ is the base layer: it can't depend on features or on the app.
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features', '@/features/*'],
              message: 'shared/ no puede depender de features',
            },
            {
              group: ['@/app', '@/app/*', '@/providers', '@/providers/*'],
              message: 'shared/ no puede depender de la app',
            },
          ],
        },
      ],
    },
  },
  {
    // domain/ is pure TypeScript: no React, no Expo, no Firebase, no data layer.
    files: ['src/features/*/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            noDeepFeatureImports,
            {
              group: [
                'react',
                'react-native',
                'expo',
                'expo-*',
                'firebase',
                'firebase/*',
                '@tanstack/*',
                '@/*',
                '../data/*',
                '../hooks/*',
                '../components/*',
              ],
              message: 'domain/ solo contiene lógica pura sin dependencias externas',
            },
          ],
        },
      ],
    },
  },
]);
