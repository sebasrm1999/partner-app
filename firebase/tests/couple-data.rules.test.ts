import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';

import { createFirestoreExpenseRepository } from '@/features/budget/data/firestore-expense-repository';
import { createFirestoreTodoRepository } from '@/features/todos/data/firestore-todo-repository';

import {
  ANA,
  BETO,
  COUPLE,
  createTestEnv,
  dbAs,
  dbSignedOut,
  EVA,
  hoursFromNow,
  seed,
  seedLinkedCouple,
  waitUntil,
} from './test-env';

const path = (rest: string) => `couples/${COUPLE}/${rest}`;

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await createTestEnv();
});
beforeEach(async () => {
  await env.clearFirestore();
  await seedLinkedCouple(env);
});
afterAll(() => env.cleanup());

const SHARED = ['budgets', 'shoppingItems', 'meals', 'events', 'trips'];

describe.each(SHARED)('shared collection: %s', (name) => {
  it('lets both members read and write', async () => {
    await assertSucceeds(setDoc(doc(dbAs(env, ANA), path(`${name}/1`)), { title: 'x' }));
    await assertSucceeds(getDocs(collection(dbAs(env, BETO), path(name))));
    await assertSucceeds(updateDoc(doc(dbAs(env, BETO), path(`${name}/1`)), { title: 'y' }));
    await assertSucceeds(deleteDoc(doc(dbAs(env, BETO), path(`${name}/1`))));
  });

  it('rejects anyone outside the couple', async () => {
    await seed(env, { [path(`${name}/1`)]: { title: 'x' } });
    await assertFails(getDoc(doc(dbAs(env, EVA), path(`${name}/1`))));
    await assertFails(setDoc(doc(dbAs(env, EVA), path(`${name}/2`)), { title: 'x' }));
    await assertFails(deleteDoc(doc(dbAs(env, EVA), path(`${name}/1`))));
    await assertFails(getDoc(doc(dbSignedOut(env), path(`${name}/1`))));
  });
});

describe('expenses', () => {
  const expense = { amount: 250, category: 'Comida', paidBy: ANA, date: '2026-12-28' };
  const save = (uid: string, data: object) => setDoc(doc(dbAs(env, uid), path('expenses/1')), data);

  it('lets a member save an expense paid by either of them', async () => {
    await assertSucceeds(save(ANA, expense));
    await assertSucceeds(save(ANA, { ...expense, paidBy: BETO }));
  });

  it('works with the repository the app uses', async () => {
    const repository = createFirestoreExpenseRepository(() => dbAs(env, ANA));
    const saved = await repository.add(COUPLE, expense);
    await expect(repository.list(COUPLE)).resolves.toEqual([saved]);
  });

  it('rejects people outside the couple', async () => {
    await seed(env, { [path('expenses/1')]: expense });
    await assertFails(save(EVA, expense));
    await assertFails(getDocs(collection(dbAs(env, EVA), path('expenses'))));
    await assertFails(deleteDoc(doc(dbAs(env, EVA), path('expenses/1'))));
  });

  it.each([
    ['zero amount', { amount: 0 }],
    ['NaN amount', { amount: Number.NaN }],
    ['text amount', { amount: '250' }],
    ['blank category', { category: '   ' }],
    ['payer outside the couple', { paidBy: EVA }],
    ['date in another format', { date: '28/12/2026' }],
    ['unknown field', { hacked: true }],
  ])('rejects an expense with %s', async (_name, change) => {
    await assertFails(save(ANA, { ...expense, ...change }));
  });
});

const WEEKLY = { every: 1, unit: 'week', from: '2026-12-29' };

describe('todos', () => {
  const todo = {
    title: 'Pagar la luz',
    assignees: [ANA],
    dueDate: '2026-12-29',
    dueTime: '19:00',
    done: false,
  };
  const ref = (uid: string) => doc(dbAs(env, uid), path('todos/1'));
  const create = (uid: string, change: object = {}) =>
    setDoc(ref(uid), { ...todo, createdAt: serverTimestamp(), ...change });

  it('works with the repository the app uses, for both', async () => {
    const ana = createFirestoreTodoRepository(() => dbAs(env, ANA));
    const betoDb = dbAs(env, BETO);
    const beto = createFirestoreTodoRepository(() => betoDb);
    const seenByBeto = jest.fn();
    const stop = beto.onTodosChange(COUPLE, seenByBeto, jest.fn());

    await ana.add(COUPLE, {
      title: 'Limpiar',
      assignees: [ANA, BETO],
      dueDate: '2026-12-30',
      dueTime: '09:30',
    });
    await waitUntil(() => seenByBeto.mock.lastCall?.[0].length === 1);
    const [saved] = seenByBeto.mock.lastCall?.[0] ?? [];
    expect(saved).toEqual({
      id: expect.any(String),
      title: 'Limpiar',
      assignees: [ANA, BETO],
      dueDate: '2026-12-30',
      dueTime: '09:30',
      done: false,
      description: '',
      priority: 'medium',
      tagIds: [],
      repeat: null,
      remind: false,
      nextId: null,
      createdAt: expect.any(Date),
    });

    const { id: tagId, saved: tagSaved } = ana.addTag(COUPLE, 'Casa');
    await tagSaved;
    await beto.update(COUPLE, saved.id, {
      description: 'Con agua',
      priority: 'high',
      tagIds: [tagId],
    });
    await waitUntil(() => seenByBeto.mock.lastCall?.[0][0].priority === 'high');
    const tagsSeen = jest.fn();
    const stopTags = beto.onTagsChange(COUPLE, tagsSeen, jest.fn());
    await beto.renameTag(COUPLE, tagId, 'Hogar');
    await waitUntil(() => tagsSeen.mock.lastCall?.[0][0].name === 'Hogar');
    await ana.removeTag(COUPLE, tagId);
    await waitUntil(() => tagsSeen.mock.lastCall?.[0].length === 0);
    stopTags();

    await beto.setDone(COUPLE, saved.id, true);
    await waitUntil(() => seenByBeto.mock.lastCall?.[0][0].done);
    await ana.remove(COUPLE, saved.id);
    await waitUntil(() => seenByBeto.mock.lastCall?.[0].length === 0);
    stop();
  });

  it('creates the next one of a repetition when done, and removes it when undone', async () => {
    const db = dbAs(env, ANA);
    const repository = createFirestoreTodoRepository(() => db);
    const seen = jest.fn();
    const stop = repository.onTodosChange(COUPLE, seen, jest.fn());
    const repeat = { every: 1, unit: 'week', from: '2026-12-29' } as const;
    const base = { title: 'Regar', assignees: [ANA], dueTime: null, repeat };
    await repository.add(COUPLE, { ...base, dueDate: '2026-12-29' });
    await waitUntil(() => seen.mock.lastCall?.[0].length === 1);
    const { id } = seen.mock.lastCall?.[0][0];
    const next = {
      ...base,
      id: `${id}_1`,
      dueDate: '2027-01-05',
      description: '',
      priority: 'low' as const,
      tagIds: [],
      remind: true,
    };

    await repository.completeAndRepeat(COUPLE, id, next);
    await waitUntil(() => seen.mock.lastCall?.[0].length === 2);
    expect(seen.mock.lastCall?.[0]).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id, done: true, nextId: next.id }),
        expect.objectContaining({ ...next, done: false, nextId: null }),
      ]),
    );

    await repository.reopenAndRemoveNext(COUPLE, id, next.id);
    await waitUntil(() => seen.mock.lastCall?.[0].length === 1);
    expect(seen.mock.lastCall?.[0][0]).toMatchObject({ id, done: false, nextId: null });
    stop();
  });

  it('rejects people outside the couple', async () => {
    await assertSucceeds(create(ANA));
    await assertFails(getDoc(ref(EVA)));
    await assertFails(updateDoc(ref(EVA), { done: true }));
    await assertFails(deleteDoc(ref(EVA)));
    await assertFails(getDoc(doc(dbSignedOut(env), path('todos/1'))));
  });

  it.each([
    ['a blank title', { title: '   ' }],
    ['a title that is too long', { title: 'x'.repeat(201) }],
    ['nobody to do it', { assignees: [] }],
    ['someone outside the couple', { assignees: [ANA, EVA] }],
    ['the same person twice', { assignees: [ANA, ANA] }],
    ['a date in another format', { dueDate: '29/12/2026' }],
    ['a time in another format', { dueTime: '7:00 pm' }],
    ['an impossible time', { dueTime: '25:00' }],
    ['a time without a date', { dueDate: null }],
    ['a description that is too long', { description: 'x'.repeat(2001) }],
    ['an unknown priority', { priority: 'urgent' }],
    ['tags that are not a list', { tagIds: 'Casa' }],
    ['too many tags', { tagIds: Array.from({ length: 11 }, String) }],
    ['a repetition without a date', { dueDate: null, dueTime: null, repeat: WEEKLY }],
    ['a repetition every 0 weeks', { repeat: { ...WEEKLY, every: 0 } }],
    ['a repetition with an unknown unit', { repeat: { ...WEEKLY, unit: 'century' } }],
    ['a repetition with an unknown field', { repeat: { ...WEEKLY, hacked: true } }],
    ['a reminder without a date', { dueDate: null, dueTime: null, remind: true }],
    ['a reminder that is not a boolean', { remind: 'yes' }],
    ['a done that is not a boolean', { done: 'yes' }],
    ['a made-up creation date', { createdAt: hoursFromNow(-5) }],
    ['an unknown field', { hacked: true }],
  ])('rejects a todo with %s', async (_name, change) => {
    await assertFails(create(ANA, change));
  });

  it('reads and changes the ones saved before they had a time', async () => {
    const { dueTime: _, ...old } = todo;
    await assertSucceeds(setDoc(ref(ANA), { ...old, createdAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(ref(ANA), { done: true }));
    const onChange = jest.fn();
    const db = dbAs(env, ANA);
    const stop = createFirestoreTodoRepository(() => db).onTodosChange(COUPLE, onChange, jest.fn());
    await waitUntil(() => onChange.mock.lastCall?.[0].length === 1);
    expect(onChange.mock.lastCall?.[0][0].dueTime).toBeNull();
    stop();
  });

  it('validates the changes too, and keeps the creation date', async () => {
    await assertSucceeds(create(ANA));
    await assertSucceeds(updateDoc(ref(BETO), { done: true }));
    await assertFails(updateDoc(ref(BETO), { title: '' }));
    await assertFails(updateDoc(ref(BETO), { createdAt: serverTimestamp() }));
  });
});

describe('tags', () => {
  const ref = (uid: string) => doc(dbAs(env, uid), path('tags/1'));

  it('are for the couple only', async () => {
    await assertSucceeds(setDoc(ref(ANA), { name: 'Casa' }));
    await assertSucceeds(updateDoc(ref(BETO), { name: 'Hogar' }));
    await assertFails(getDoc(ref(EVA)));
    await assertFails(updateDoc(ref(EVA), { name: 'x' }));
    await assertFails(deleteDoc(ref(EVA)));
  });

  it.each([
    ['a blank name', { name: ' ' }],
    ['a name that is too long', { name: 'x'.repeat(31) }],
    ['an unknown field', { name: 'Casa', hacked: true }],
  ])('rejects a tag with %s', async (_name, tag) => {
    await assertFails(setDoc(ref(ANA), tag));
  });
});

describe.each(['profiles', 'locations'])('personal collection: %s', (name) => {
  it('lets both members read, but each one write only their own', async () => {
    await assertSucceeds(setDoc(doc(dbAs(env, ANA), path(`${name}/${ANA}`)), { value: 1 }));
    await assertSucceeds(getDoc(doc(dbAs(env, BETO), path(`${name}/${ANA}`))));
    await assertFails(setDoc(doc(dbAs(env, BETO), path(`${name}/${ANA}`)), { value: 2 }));
    await assertFails(deleteDoc(doc(dbAs(env, BETO), path(`${name}/${ANA}`))));
  });

  it('rejects anyone outside the couple', async () => {
    await assertFails(getDoc(doc(dbAs(env, EVA), path(`${name}/${ANA}`))));
    await assertFails(setDoc(doc(dbAs(env, EVA), path(`${name}/${EVA}`)), { value: 1 }));
  });
});

describe('everything else', () => {
  it('stays closed, even for members', async () => {
    await assertFails(setDoc(doc(dbAs(env, ANA), path('documents/passport')), { number: 'x' }));
    await assertFails(getDoc(doc(dbAs(env, ANA), 'other/1')));
  });
});
