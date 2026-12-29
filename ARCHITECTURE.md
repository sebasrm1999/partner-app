# Arquitectura

**Por feature, con capas ligeras de Clean Architecture dentro de cada feature.**

## Por qué

| Requerimiento                    | Qué pide de la arquitectura                                         |
| -------------------------------- | ------------------------------------------------------------------- |
| TDD                              | Reglas de negocio en funciones puras, testeables sin Firebase ni UI |
| Firebase                         | Aislado detrás de repositorios: fácil de mockear y de cambiar       |
| Módulos independientes           | Una carpeta por feature; cada sprint toca una sola carpeta          |
| APIs nativas (GPS, batería, red) | Envueltas en adaptadores dentro de `shared/device/`                 |
| Tiempo real entre la pareja      | Un solo lugar por feature (`data/`) habla con Firestore             |

## Estructura

```
src/
├── app/                  # Rutas (Expo Router). Pantallas delgadas que componen features
├── providers/            # Composition root: elige implementaciones concretas (Firestore)
├── features/
│   └── <feature>/
│       ├── domain/       # Tipos y reglas puras. Sin React, Expo ni Firebase
│       ├── data/         # Interfaz del repositorio + implementación Firestore + fake en memoria
│       ├── hooks/        # TanStack Query + repositorio
│       ├── components/   # UI del feature
│       └── index.ts      # API pública: lo único que otros pueden importar
└── shared/               # Capa base, no conoce features
    ├── ui/               # Design system y componentes genéricos
    ├── hooks/            # Hooks genéricos (tema, color scheme)
    ├── theme/            # Tokens de diseño
    ├── lib/              # Clientes: Firebase (lazy), QueryClient
    ├── device/           # Adaptadores de APIs nativas (cuando se necesiten)
    └── test-utils/       # Helpers de test
```

`src/features/budget/` es el slice de referencia con todas las capas.

## Equivalencia con MVVM

Cada feature usa MVVM por dentro:

| MVVM      | Carpeta                                    | Ejemplo en `budget`                                                          |
| --------- | ------------------------------------------ | ---------------------------------------------------------------------------- |
| View      | `components/` y pantallas de `src/app/`    | `BudgetSummary`: solo pinta                                                  |
| ViewModel | `hooks/`                                   | `useBudgetSummary`: devuelve `loading`, `error` o `ready` con todo calculado |
| Model     | `domain/` (reglas) + `data/` (repositorio) | `remainingBudget`, `ExpenseRepository`                                       |

La View no calcula nada. Si una vista necesita un dato derivado, ese dato sale del ViewModel.

## Reglas de dependencia

```
app ──► providers ──► features (index.ts) ──► shared
                         │
        components ─► hooks ─► data ─► domain
```

1. `domain/` no importa nada externo. Es TypeScript puro.
2. `data/` implementa la interfaz del repositorio. Firebase solo aparece aquí y en `shared/lib/`.
3. `hooks/` une datos y UI; `components/` solo usa hooks y `shared/ui`.
4. Fuera de un feature, solo se importa su `index.ts` (`@/features/budget`). Dentro, imports relativos.
5. `shared/` no importa features, `app/` ni `providers/`.
6. `app/` solo compone. Si una pantalla tiene lógica, va en un feature.

ESLint hace cumplir las reglas 1, 4 y 5 (`no-restricted-imports` en `eslint.config.js`).

## Cuánta capa usar

No todos los features necesitan todo:

- **CRUD simple** (lista de compras): `data/`, `hooks/`, `components/`.
- **Con reglas de negocio** (presupuestos, GPS, viajes): agrega `domain/`.

## Cómo testear cada capa

| Capa                | Tipo de test                            | Herramientas                           |
| ------------------- | --------------------------------------- | -------------------------------------- |
| `domain/`           | Unitario, sin mocks                     | Jest                                   |
| `hooks/`            | Hook con repositorio en memoria         | `renderHook` + `createTestQueryClient` |
| `components/`       | Componente con repositorio en memoria   | React Testing Library                  |
| `data/` (Firestore) | Integración con el emulador de Firebase | `npm run test:firebase`                |
| Reglas de Firestore | Quién puede leer y escribir             | `npm run test:firebase`                |

En RNTL v14 `render` y `renderHook` son asíncronos: usa `await`.

El modelo de datos y las reglas de seguridad están en `firebase/README.md`.

## TDD

La unidad es el comportamiento, no el archivo. Un test a la vez:

1. Rojo: escribe un test con lo que esperas y confirma que falla.
2. Verde: escribe el mínimo código para que pase.
3. Refactor: limpia con los tests en verde.

Orden recomendado, de adentro hacia afuera: `domain/`, después el ViewModel (`hooks/`) y al final la View. Si al escribir un hook necesitas una regla nueva, haz primero un ciclo en `domain/` (así nació `totalSpent`). Los nombres de los tests salen de los criterios de la tarjeta de Notion. Trabaja con `npm run test:watch`.

## Agregar un feature nuevo

1. Escribe los tests de `domain/` (rojo) y luego la lógica (verde).
2. Define la interfaz en `data/<x>-repository.ts`, la versión en memoria y la de Firestore.
3. Crea un `<X>RepositoryProvider` y regístralo en `src/providers/app-providers.tsx`.
4. Escribe el ViewModel (hooks) y luego la View (componentes), con sus tests usando la versión en memoria.
5. Exporta lo público en `index.ts` y úsalo desde `src/app/`.

## Convenciones de código

ESLint hace cumplir estas convenciones (`npm run lint`):

- **Llaves siempre** en `if`, `else`, `for` y `while`, aunque el cuerpo sea de una línea (`curly: all`).
- **Reglas de SonarQube** (`eslint-plugin-sonarjs`, configuración recomendada, con información de tipos). Son las mismas que marca la extensión SonarQube for IDE en VS Code, así que el editor y el lint coinciden.
- **Props de solo lectura:** `function MyComponent(props: Readonly<Props>)`.

## Design system (NativeWind)

Estilos con [NativeWind v4](https://www.nativewind.dev) (Tailwind CSS 3): `className="bg-surface p-4 rounded-card"`.

- **Paleta pastel:** `src/shared/theme/palette.js` es la única fuente de colores, con modo claro y oscuro. La leen `tailwind.config.js` y TypeScript.
- **Tokens semánticos:** usa `bg-background`, `bg-surface`, `text-text`, `text-text-muted`, `bg-primary`, `text-primary-strong`, `bg-secondary`, `bg-accent`, `bg-warning`, `bg-danger`, `text-on-primary` y `border-border` (contorno de campos y casillas). Nunca pongas colores fijos (`bg-pink-200`, `#F2A7BB`).
- **Diseño:** las pantallas aprobadas están en la tarjeta PAC-6 de Notion. Tipografía Figtree, cargada en `src/app/_layout.tsx`.
- **Componentes base** (`src/shared/ui/`): `AppText` (variantes `title`, `heading`, `body`, `label`, `caption`), `Button`, `Card`, `TextField`, `CoupleMark` y `FormScrollView` (para pantallas con campos: evita que el teclado los tape). Úsalos antes de estilizar un `Text`, `Pressable` o `TextInput` a mano. `ThemedText` y `ThemedView` vienen de la plantilla de Expo y se van con sus pantallas.
- **Modo oscuro:** `PaletteProvider` (en el layout raíz) cambia las variables `--color-*` según el modo del sistema. No hace falta escribir `dark:` en cada clase.
- **Accesibilidad:** `palette.test.ts` exige contraste WCAG AA: 4.5:1 en los pares de texto y 3:1 en los contornos. Si cambias un color y baja el contraste, el test falla.
- **APIs sin `className`** (barras de navegación, tabs nativas): usa `Colors` de `shared/theme/theme.ts`, que también sale de la paleta.
- Tras cambiar `tailwind.config.js` o la paleta, arranca con `npx expo start --clear`.
