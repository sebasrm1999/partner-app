# Firestore: modelo de datos y reglas

Todo lo de una pareja vive dentro de su documento, así una sola regla (`isMember`) protege los datos de los dos.

```
invites/{code}                  # code: 8 caracteres, sin 0, O, 1 ni I
  coupleId, createdBy, expiresAt  # máximo 24 horas

couples/{coupleId}
  members: [uid, uid]           # 1 al crearla, 2 al vincularse
  createdAt
  inviteCode                    # código con el que se unió la pareja

  expenses/{id}                 # amount, category, paidBy, date (YYYY-MM-DD)
  budgets/{id}
  todos/{id}                    # title, assignees (uids), dueDate (YYYY-MM-DD o null), dueTime (HH:mm o null), description,
                                # priority (low, medium, high), tagIds, done, createdAt,
                                # repeat (every, unit, from) o null, remind,
                                # nextId (la repetición que creó) o null
  tags/{id}                     # name: etiquetas de los pendientes
  shoppingItems/{id}
  meals/{id}                    # menú semanal
  events/{id}                   # calendario
  trips/{id}
  profiles/{uid}                # nombre y foto: cada quien edita el suyo
  locations/{uid}               # GPS, batería y señal: cada quien edita la suya
```

Para saber cuál es la pareja del usuario: `where('members', 'array-contains', uid)`.

## Vincular a la pareja

1. Ana crea la pareja con ella sola y su invitación, en un mismo batch.
2. Ana le pasa el código a Beto.
3. Beto lee `invites/{code}` y se agrega con `arrayUnion(uid)`, enviando también `inviteCode`.

Las reglas comprueban que el código exista, sea de esa pareja y no haya vencido. Con dos miembros ya nadie más puede entrar.

## Decisiones

- **Cerrado por defecto:** una colección que no está en las reglas no se puede leer ni escribir.
- **Vault cerrado:** los documentos personales (pasaporte, CURP) se abren en el Sprint 5, cuando se decida cómo cifrarlos.
- **Validación por módulo:** `expenses`, `todos` y `tags` validan sus campos. Las demás solo revisan la membresía; cada módulo agrega su validación (con tests) al construirse.
- **Pendiente:** salir de una pareja o borrarla está bloqueado hasta definir qué pasa con los datos.

## Tests

```
npm run test:firebase
```

Levanta los emuladores de Auth y Firestore (necesita Java 11 o mayor), corre `firebase/tests/` (reglas y sesión) y los apaga. Usa el proyecto ficticio `demo-partner-app`, así que nunca toca los datos reales.
`firebase-tools` está fijado en la versión 14 porque las siguientes piden una versión de Java más nueva que la 17 que usa Android.

## Publicar las reglas

```
npx firebase-tools@14.27.0 login
npx firebase-tools@14.27.0 deploy --only firestore:rules --project <project-id>
```
