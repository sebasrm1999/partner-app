# todos

Pendientes de la pareja, en tiempo real. Sigue la estructura de `src/features/budget/` y las reglas de `ARCHITECTURE.md`.

- `domain/todo.ts` agrupa por fecha, ordena, filtra y describe cuándo vence cada uno.
- `useTodos` escucha y guarda; `useTodoList` (ViewModel) prepara lo que pinta `TodoList`.
- La pantalla le pasa quién eres y quién es tu pareja: `todos` no importa `auth` ni `couple`.

## Decisiones

- **La fecha es un día (`YYYY-MM-DD`), no un instante.** "Hoy" es el mismo día para los dos aunque estén en zonas horarias distintas.
- **La lista no espera al servidor.** Firestore muestra el cambio al momento, también sin conexión; solo avisa si el servidor lo rechaza.
- **La hora es opcional y es la del reloj de cada quien.** Un pendiente de hoy sigue en "Hoy" aunque ya pasara su hora.
- **Al agregar se eligen los próximos 7 días o sin fecha.** Cualquier otro día se pone en el detalle.
- **Lo hecho de días pasados se junta al final**, en "Hechos". Se borra deslizando a la izquierda, con confirmación.
- **El detalle guarda solo lo que cambiaste**, para no deshacer lo que tu pareja edite mientras tanto.
- **Las etiquetas son de la pareja y viven aparte** (`tags`). El pendiente guarda su id: al cambiarle el nombre se actualiza en todos, y al borrarla deja de verse sin tocar los pendientes.
- **Solo al ordenar por vencimiento, lo hecho hoy se queda en su lugar.** Al ordenar por prioridad o por recién agregados, lo hecho pasa al final.
- **El orden y los filtros no se guardan:** son de cada quien y vuelven al inicio al cerrar la app.
- **Repetir crea el siguiente al completar el actual**, en una sola operación. Uno atrasado no acumula copias, y eliminarlo detiene la repetición. Las del calendario que aún no existen se calculan, no se guardan.
- **La repetición cuenta desde `repeat.from`, no desde la última vez**, para que un día 31 no se vuelva 28 después de febrero.
- **Las fechas escritas se leen con reglas propias** (`domain/parse-todo.ts`), sin IA ni conexión. Siempre se muestra lo entendido y se puede descartar.
- **Límite conocido:** si alguien crea pendientes solo y después se une con el código de su pareja, esos pendientes se quedan en su pareja anterior y ya no los ve.
