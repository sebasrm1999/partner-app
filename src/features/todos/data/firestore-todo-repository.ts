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
  writeBatch,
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
    // Always in the same order, to compare it with what is edited.
    repeat: data.repeat
      ? { every: data.repeat.every, unit: data.repeat.unit, from: data.repeat.from }
      : null,
    remind: data.remind ?? false,
    nextId: data.nextId ?? null,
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
    async add(coupleId, { title, assignees, dueDate, dueTime, repeat = null }) {
      await addDoc(todos(coupleId), {
        title,
        assignees,
        dueDate,
        dueTime,
        description: '',
        priority: 'medium',
        tagIds: [],
        repeat,
        remind: false,
        nextId: null,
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
    async completeAndRepeat(coupleId, todoId, { id, ...next }) {
      const batch = writeBatch(getDb());
      batch.update(doc(todos(coupleId), todoId), { done: true, nextId: id });
      batch.set(doc(todos(coupleId), id), {
        ...next,
        nextId: null,
        done: false,
        createdAt: serverTimestamp(),
      });
      await batch.commit();
    },
    async reopenAndRemoveNext(coupleId, todoId, nextId) {
      const batch = writeBatch(getDb());
      batch.update(doc(todos(coupleId), todoId), { done: false, nextId: null });
      batch.delete(doc(todos(coupleId), nextId));
      await batch.commit();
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
