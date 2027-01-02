import type { RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { randomBytes } from 'node:crypto';

import type { CoupleRepository } from '@/features/couple/data/couple-repository';
import { createFirestoreCoupleRepository } from '@/features/couple/data/firestore-couple-repository';
import type { Couple } from '@/features/couple/domain/couple';

import { ANA, BETO, CODE, COUPLE, createTestEnv, dbAs, EVA, hoursFromNow, seed } from './test-env';

// The real repository against the real rules: what the app does must be allowed.
let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await createTestEnv();
});
beforeEach(() => env.clearFirestore());
afterAll(() => env.cleanup());

function repositoryAs(uid: string): CoupleRepository {
  const db = dbAs(env, uid);
  return createFirestoreCoupleRepository(() => db, randomBytes);
}

const couplesOf = (repository: CoupleRepository, uid: string) =>
  new Promise<Couple[]>((resolve, reject) => {
    const stop = repository.onCouplesChange(
      uid,
      (couples) => {
        resolve(couples);
        setTimeout(() => stop());
      },
      () => reject(new Error('unavailable')),
    );
  });

/** Waits for the server: the first answer can be what the phone remembered. */
const linkedCouple = (repository: CoupleRepository, uid: string) =>
  new Promise<Couple>((resolve) => {
    const stop = repository.onCouplesChange(
      uid,
      (couples) => {
        const linked = couples.find((couple) => couple.members.length === 2);
        if (linked) {
          resolve(linked);
          setTimeout(() => stop());
        }
      },
      () => {},
    );
  });

it('invites, joins, and tells the one who was waiting', async () => {
  const ana = repositoryAs(ANA);
  await expect(couplesOf(ana, ANA)).resolves.toEqual([]);
  const { code } = await ana.createInvite(ANA, null);

  const partnerArrived = linkedCouple(ana, ANA);
  await repositoryAs(BETO).join(BETO, code);

  await expect(partnerArrived).resolves.toMatchObject({
    members: [ANA, BETO],
    createdAt: expect.any(Date),
  });
});

it('makes a new code for the same couple instead of a second couple', async () => {
  const ana = repositoryAs(ANA);
  const first = await ana.createInvite(ANA, null);
  const [couple] = await couplesOf(ana, ANA);
  const second = await ana.createInvite(ANA, couple.id);

  expect(second.code).not.toBe(first.code);
  await expect(couplesOf(ana, ANA)).resolves.toHaveLength(1);
  await repositoryAs(BETO).join(BETO, second.code);
  await expect(linkedCouple(ana, ANA)).resolves.toMatchObject({ members: [ANA, BETO] });
});

it('explains why a code does not work', async () => {
  await seed(env, {
    [`couples/${COUPLE}`]: { members: [ANA], createdAt: hoursFromNow(-30) },
    [`invites/${CODE}`]: { coupleId: COUPLE, createdBy: ANA, expiresAt: hoursFromNow(-1) },
  });
  const { code } = await repositoryAs(ANA).createInvite(ANA, COUPLE);

  await expect(repositoryAs(BETO).join(BETO, 'ZZZZ9999')).rejects.toMatchObject({
    reason: 'not-found',
  });
  await expect(repositoryAs(BETO).join(BETO, CODE)).rejects.toMatchObject({ reason: 'expired' });
  await expect(repositoryAs(ANA).join(ANA, code)).rejects.toMatchObject({ reason: 'own-code' });

  await repositoryAs(BETO).join(BETO, code);
  await expect(repositoryAs(EVA).join(EVA, code)).rejects.toMatchObject({ reason: 'used' });
});

it('cancels the own code of whoever joins, so nobody else can use it later', async () => {
  const { code: anaCode } = await repositoryAs(ANA).createInvite(ANA, null);
  const beto = repositoryAs(BETO);
  const { code: betoCode } = await beto.createInvite(BETO, null);

  await beto.join(BETO, anaCode);

  await expect(repositoryAs(EVA).join(EVA, betoCode)).rejects.toMatchObject({
    reason: 'not-found',
  });
});

it('shares the name with the partner only', async () => {
  const ana = repositoryAs(ANA);
  const { code } = await ana.createInvite(ANA, null);
  await repositoryAs(BETO).join(BETO, code);
  const { id } = await linkedCouple(ana, ANA);
  await ana.saveName(id, ANA, 'Ana');

  const name = await new Promise((resolve) => {
    const stop = repositoryAs(BETO).onNameChange(id, ANA, (value) => {
      resolve(value);
      setTimeout(() => stop());
    });
  });
  expect(name).toBe('Ana');
  await expect(repositoryAs(EVA).saveName(id, EVA, 'Eva')).rejects.toMatchObject({
    code: 'permission-denied',
  });
});
