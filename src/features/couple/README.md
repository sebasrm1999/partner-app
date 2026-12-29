# couple

La pareja del usuario: invitar, unirse con un código y saber si ya están vinculados. Sigue la estructura de `src/features/budget/` y las reglas de `ARCHITECTURE.md`. El modelo de datos está en `firebase/README.md`.

- `useCouple()` devuelve `loading`, `unavailable` (sin conexión), `none`, `waiting` (falta la pareja) o `linked`. Escucha en tiempo real: quien invitó entra solo cuando su pareja se une.
- `src/app/_layout.tsx` decide qué rutas se ven según la sesión y este estado.
- `couple` no importa `auth`: recibe el usuario en `src/providers/app-providers.tsx`.

## Decisiones

- **Un código nuevo cada vez que se abre la app.** Las reglas no permiten listar invitaciones, así que la app solo conoce las que creó desde que se abrió. Los códigos anteriores siguen sirviendo hasta que vencen.
- **23 horas y no 24.** Deja margen para teléfonos con la hora un poco adelantada; las reglas rechazan más de 24.
- **Un usuario puede tener dos parejas.** Pasa si los dos generan código y luego uno usa el del otro. `pickCouple` elige la vinculada y, si hay varias, la más antigua, para que ambos teléfonos vean la misma.
- **Al unirse se anulan los códigos propios**, para que nadie más use la pareja que quedó sola. Límite conocido: los creados antes de cerrar la app no se conocen y siguen sirviendo hasta que vencen.
