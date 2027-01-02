# auth

Sesión del usuario. Sigue la estructura de `src/features/budget/` y las reglas de `ARCHITECTURE.md`.

- `useSession()` devuelve `loading`, `signedOut` o `signedIn` con el usuario.
- `SignUpForm` crea la cuenta y deja la sesión abierta. `PasswordResetForm` envía el enlace y nunca dice si el correo tiene cuenta.
- Al registrarse se envía un enlace para confirmar el correo. `EmailNotice` lo recuerda en Inicio sin bloquear la app, y permite reenviarlo o corregir la dirección.
- El Vault deberá exigir el correo confirmado en las reglas (`request.auth.token.email_verified`). Ese dato viaja en el token, así que tras confirmar habrá que renovarlo con `getIdToken(true)`.
- Los errores de Firebase se traducen a `AuthError`; los mensajes están en `hooks/auth-error-message.ts`.
- La sesión se guarda en el teléfono (`getFirebaseAuth` en `src/shared/lib/firebase.ts`).
- `src/app/_layout.tsx` decide qué rutas se ven según la sesión.
- Al salir se borran de memoria los datos de la pareja.
