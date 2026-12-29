# Partner App

[![CI](https://github.com/sebasrm1999/partner-app/actions/workflows/ci.yml/badge.svg)](https://github.com/sebasrm1999/partner-app/actions/workflows/ci.yml)

App para parejas: presupuestos, calendario compartido, lista de compras, ubicación de la pareja, viajes, vault de documentos, TODOs, menú semanal y widgets.

## Stack

- Expo SDK 58 + Expo Router (TypeScript), React Native 0.88
- NativeWind v4 (Tailwind CSS) con paleta pastel para modo claro y oscuro
- Firebase (Auth, Firestore, Storage) con el SDK de JS
- TanStack Query (datos del servidor), Zustand (estado local), React Hook Form + Zod (formularios)
- expo-location, expo-battery, expo-network, expo-task-manager (módulo GPS)
- expo-secure-store, expo-local-authentication, expo-document-picker (vault)
- react-native-calendars, date-fns, react-native-maps, @shopify/react-native-skia (dibujos)
- react-native-webrtc (llamadas y tiempo real)
- Jest (jest-expo) + React Testing Library, ESLint + Prettier

## Inicio

```bash
npm install
cp .env.example .env.local   # llena los valores de Firebase
npx expo run:android         # development build (WebRTC, Skia y Maps requieren código nativo; no corren en Expo Go)
```

## Scripts

| Script                            | Qué hace    |
| --------------------------------- | ----------- |
| `npm start`                       | Dev server  |
| `npm test` / `npm run test:watch` | Tests (TDD) |
| `npm run typecheck`               | TypeScript  |
| `npm run lint`                    | ESLint      |
| `npm run format`                  | Prettier    |

## Arquitectura

Por feature con capas ligeras (domain, data, hooks, components). Detalles y reglas en [ARCHITECTURE.md](ARCHITECTURE.md).
