import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';

import {
  ANA,
  BETO,
  CODE,
  COUPLE,
  createTestEnv,
  dbAs,
  dbSignedOut,
  EVA,
  hoursFromNow,
  seed,
  seedLinkedCouple,
} from './test-env';

const couplePath = `couples/${COUPLE}`;
const invitePath = `invites/${CODE}`;

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await createTestEnv();
});
beforeEach(() => env.clearFirestore());
afterAll(() => env.cleanup());

const invite = (overrides: object = {}) => ({
  coupleId: COUPLE,
  createdBy: ANA,
  expiresAt: hoursFromNow(23),
  ...overrides,
});

const seedPendingCouple = (inviteOverrides: object = {}) =>
  seed(env, {
    [couplePath]: { members: [ANA], createdAt: hoursFromNow(-1) },
    [invitePath]: invite(inviteOverrides),
  });

const join = (uid: string, inviteCode = CODE) =>
  updateDoc(doc(dbAs(env, uid), couplePath), { members: arrayUnion(uid), inviteCode });

describe('creating a couple', () => {
  const create = (uid: string, data: object) => setDoc(doc(dbAs(env, uid), couplePath), data);

  it('lets a user create a couple with only themselves', async () => {
    await assertSucceeds(create(ANA, { members: [ANA], createdAt: serverTimestamp() }));
  });

  it('lets a user create the couple and its invite together', async () => {
    const db = dbAs(env, ANA);
    const batch = writeBatch(db);
    batch.set(doc(db, couplePath), { members: [ANA], createdAt: serverTimestamp() });
    batch.set(doc(db, invitePath), invite());
    await assertSucceeds(batch.commit());
  });

  it('rejects adding someone else without their consent', async () => {
    await assertFails(create(ANA, { members: [ANA, BETO], createdAt: serverTimestamp() }));
    await assertFails(create(ANA, { members: [BETO], createdAt: serverTimestamp() }));
  });

  it('rejects unknown fields', async () => {
    await assertFails(create(ANA, { members: [ANA], createdAt: serverTimestamp(), admin: true }));
  });

  it('rejects a made-up creation date', async () => {
    await assertFails(create(ANA, { members: [ANA], createdAt: hoursFromNow(-48) }));
  });

  it('rejects signed-out users', async () => {
    const ref = doc(dbSignedOut(env), couplePath);
    await assertFails(setDoc(ref, { members: [ANA], createdAt: serverTimestamp() }));
  });
});

describe('invites', () => {
  const createInvite = (uid: string, data: object, code = CODE) =>
    setDoc(doc(dbAs(env, uid), 'invites', code), data);

  beforeEach(() => seed(env, { [couplePath]: { members: [ANA], createdAt: hoursFromNow(-1) } }));

  it('lets the only member invite', async () => {
    await assertSucceeds(createInvite(ANA, invite()));
  });

  it('rejects inviting to a couple you do not belong to', async () => {
    await assertFails(createInvite(EVA, invite({ createdBy: EVA })));
    await assertFails(createInvite(EVA, invite()));
  });

  it('rejects inviting to a couple that is already complete', async () => {
    await seedLinkedCouple(env);
    await assertFails(createInvite(ANA, invite()));
  });

  it('rejects codes that are easy to guess', async () => {
    await assertFails(createInvite(ANA, invite(), '1234'));
  });

  it('rejects signing an invite as someone else', async () => {
    await assertFails(createInvite(ANA, invite({ createdBy: BETO })));
  });

  it('rejects invites that are already expired', async () => {
    await assertFails(createInvite(ANA, invite({ expiresAt: hoursFromNow(-1) })));
  });

  it('rejects invites that last more than 24 hours', async () => {
    await assertFails(createInvite(ANA, invite({ expiresAt: hoursFromNow(48) })));
  });

  it('lets a signed-in user read an invite by its code, but never list them', async () => {
    await seed(env, { [invitePath]: invite() });
    await assertSucceeds(getDoc(doc(dbAs(env, BETO), invitePath)));
    await assertFails(getDocs(collection(dbAs(env, BETO), 'invites')));
    await assertFails(getDoc(doc(dbSignedOut(env), invitePath)));
  });

  it('lets only its creator delete it, and nobody change it', async () => {
    await seed(env, { [invitePath]: invite() });
    await assertFails(updateDoc(doc(dbAs(env, ANA), invitePath), { expiresAt: hoursFromNow(24) }));
    await assertFails(deleteDoc(doc(dbAs(env, EVA), invitePath)));
    await assertSucceeds(deleteDoc(doc(dbAs(env, ANA), invitePath)));
  });
});

describe('joining a couple', () => {
  it('lets the partner join with a valid code', async () => {
    await seedPendingCouple();
    await assertSucceeds(join(BETO));
  });

  it('rejects a code that does not exist', async () => {
    await seedPendingCouple();
    await assertFails(join(BETO, 'ZZZZ9999'));
  });

  it('rejects an expired code', async () => {
    await seedPendingCouple({ expiresAt: hoursFromNow(-1) });
    await assertFails(join(BETO));
  });

  it('rejects a code from another couple', async () => {
    await seedPendingCouple({ coupleId: 'couple-2' });
    await assertFails(join(BETO));
  });

  it('rejects a third person', async () => {
    await seedPendingCouple();
    await seedLinkedCouple(env);
    await assertFails(join(EVA));
  });

  it('rejects replacing the member who was already there', async () => {
    await seedPendingCouple();
    const ref = doc(dbAs(env, EVA), couplePath);
    await assertFails(updateDoc(ref, { members: [EVA], inviteCode: CODE }));
    await assertFails(updateDoc(ref, { members: [BETO, EVA], inviteCode: CODE }));
  });

  it('rejects changing other fields while joining', async () => {
    await seedPendingCouple();
    const ref = doc(dbAs(env, BETO), couplePath);
    await assertFails(
      updateDoc(ref, {
        members: arrayUnion(BETO),
        inviteCode: CODE,
        createdAt: serverTimestamp(),
      }),
    );
  });
});

describe('reading a couple', () => {
  beforeEach(() => seedLinkedCouple(env));

  it('lets each member read it and find it by their id', async () => {
    await assertSucceeds(getDoc(doc(dbAs(env, BETO), couplePath)));
    const mine = query(
      collection(dbAs(env, ANA), 'couples'),
      where('members', 'array-contains', ANA),
    );
    await assertSucceeds(getDocs(mine));
  });

  it('rejects everyone else', async () => {
    await assertFails(getDoc(doc(dbAs(env, EVA), couplePath)));
    await assertFails(getDoc(doc(dbSignedOut(env), couplePath)));
    await assertFails(getDocs(collection(dbAs(env, EVA), 'couples')));
  });

  it('rejects a member removing their partner or deleting the couple', async () => {
    await assertFails(updateDoc(doc(dbAs(env, ANA), couplePath), { members: [ANA] }));
    await assertFails(deleteDoc(doc(dbAs(env, ANA), couplePath)));
  });
});
