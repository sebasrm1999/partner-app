import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  type DocumentData,
  type Firestore,
  type QueryDocumentSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';

import { onKnownSnapshot } from '@/shared/lib/on-known-snapshot';

import type { Todo } from '../domain/todo';
import type { TodoRepository } from './todo-repository';

function toTodo(snapshot: QueryDocumentSnapshot<DocumentData>): Todo {
  // The server sets the date, so a todo just added has only an estimate.
  const data = snapshot.data({ serverTimestamps: 'estimate' });
  return {
    id: snapshot.id,
    title: data.title,
    assignees: data.assignees,
    dueDate: data.dueDate,
    done: data.done,
    createdAt: data.createdAt.toDate(),
    // The first ones were saved without these fields.
    dueTime: data.dueTime ?? null,
    description: data.description ?? '',
    priority: data.priority ?? 'medium',
    tagIds: data.tagIds ?? [],
  };
}

export function createFirestoreTodoRepository(getDb: () => Firestore): TodoRepository {
  const todos = (coupleId: string) => collection(getDb(), 'couples', coupleId, 'todos');
  const tags = (coupleId: string) => collection(getDb(), 'couples', coupleId, 'tags');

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
        description: '',
        priority: 'medium',
        tagIds: [],
        done: false,
        createdAt: serverTimestamp(),
      });
    },
    async update(coupleId, todoId, changes) {
      await updateDoc(doc(todos(coupleId), todoId), changes);
    },
    async setDone(coupleId, todoId, done) {
      await updateDoc(doc(todos(coupleId), todoId), { done });
    },
    async remove(coupleId, todoId) {
      await deleteDoc(doc(todos(coupleId), todoId));
    },
    onTagsChange(coupleId, onChange, onUnavailable) {
      return onKnownSnapshot(
        tags(coupleId),
        (snapshot) => onChange(snapshot.docs.map((tag) => ({ id: tag.id, name: tag.data().name }))),
        onUnavailable,
      );
    },
    addTag(coupleId, name) {
      const ref = doc(tags(coupleId));
      return { id: ref.id, saved: setDoc(ref, { name }) };
    },
    async renameTag(coupleId, tagId, name) {
      await updateDoc(doc(tags(coupleId), tagId), { name });
    },
    async removeTag(coupleId, tagId) {
      await deleteDoc(doc(tags(coupleId), tagId));
    },
  };
}
