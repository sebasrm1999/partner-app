# auth

Sesión del usuario. Sigue la estructura de `src/features/budget/` y las reglas de `ARCHITECTURE.md`.

- `useSession()` devuelve `loading`, `signedOut` o `signedIn` con el usuario.
- La sesión se guarda en el teléfono (`getFirebaseAuth` en `src/shared/lib/firebase.ts`).
- `src/app/_layout.tsx` decide qué rutas se ven según la sesión.
- Al salir se borran de memoria los datos de la pareja.
