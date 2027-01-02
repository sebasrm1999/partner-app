# todos

Pendientes de la pareja, en tiempo real. Sigue la estructura de `src/features/budget/` y las reglas de `ARCHITECTURE.md`.

- `domain/todo.ts` agrupa por fecha, filtra por persona y describe cuándo vence cada uno.
- `useTodos` escucha y guarda; `useTodoList` (ViewModel) prepara lo que pinta `TodoList`.
- La pantalla le pasa quién eres y quién es tu pareja: `todos` no importa `auth` ni `couple`.

## Decisiones

- **La fecha es un día (`YYYY-MM-DD`), no un instante.** "Hoy" es el mismo día para los dos aunque estén en zonas horarias distintas.
- **La lista no espera al servidor.** Firestore muestra el cambio al momento, también sin conexión; solo avisa si el servidor lo rechaza.
- **La hora es opcional y es la del reloj de cada quien.** Un pendiente de hoy sigue en "Hoy" aunque ya pasara su hora.
- **Se eligen los próximos 7 días o sin fecha.** El selector de cualquier fecha llega con los recordatorios.
- **Lo hecho de días pasados se junta al final**, en "Hechos". Se borra deslizando a la izquierda, con confirmación.
- **Límite conocido:** si alguien crea pendientes solo y después se une con el código de su pareja, esos pendientes se quedan en su pareja anterior y ya no los ve.
