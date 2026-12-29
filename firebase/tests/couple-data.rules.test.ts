import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore';

import { createFirestoreExpenseRepository } from '@/features/budget/data/firestore-expense-repository';

import {
  ANA,
  BETO,
  COUPLE,
  createTestEnv,
  dbAs,
  dbSignedOut,
  EVA,
  seed,
  seedLinkedCouple,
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

const SHARED = ['budgets', 'todos', 'shoppingItems', 'meals', 'events', 'trips'];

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
