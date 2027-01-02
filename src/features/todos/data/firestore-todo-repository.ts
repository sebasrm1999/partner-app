import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  type DocumentData,
  type Firestore,
  type QueryDocumentSnapshot,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';

import { onKnownSnapshot } from '@/shared/lib/on-known-snapshot';

import type { Todo } from '../domain/todo';
import type { TodoRepository } from './todo-repository';

function toTodo(snapshot: QueryDocumentSnapshot<DocumentData>): Todo {
  // The server sets the date, so a todo just added has only an estimate.
  const { title, assignees, dueDate, dueTime, done, createdAt } = snapshot.data({
    serverTimestamps: 'estimate',
  });
  return {
    id: snapshot.id,
    title,
    assignees,
    dueDate,
    // The first ones were saved without this field.
    dueTime: dueTime ?? null,
    done,
    createdAt: createdAt.toDate(),
  };
}

export function createFirestoreTodoRepository(getDb: () => Firestore): TodoRepository {
  const todos = (coupleId: string) => collection(getDb(), 'couples', coupleId, 'todos');

  return {
    onTodosChange(coupleId, onChange, onUnavailable) {
      return onKnownSnapshot(
        todos(coupleId),
        (snapshot) => onChange(snapshot.docs.map(toTodo)),
        onUnavailable,
      );
    },
    async add(coupleId, { title, assignees, dueDate, dueTime }) {
      await addDoc(todos(coupleId), {
        title,
        assignees,
        dueDate,
        dueTime,
        done: false,
        createdAt: serverTimestamp(),
      });
    },
    async setDone(coupleId, todoId, done) {
      await updateDoc(doc(todos(coupleId), todoId), { done });
    },
    async remove(coupleId, todoId) {
      await deleteDoc(doc(todos(coupleId), todoId));
    },
  };
}
