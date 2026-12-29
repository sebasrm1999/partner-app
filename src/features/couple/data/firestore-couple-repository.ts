import { FirebaseError } from 'firebase/app';
import {
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  type DocumentData,
  type Firestore,
  getDocFromServer,
  onSnapshot,
  query,
  type QueryDocumentSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';

import { type Couple, JoinError } from '../domain/couple';
import { INVITE_CODE_LENGTH, INVITE_HOURS, inviteCodeFrom } from '../domain/invite';
import type { CoupleRepository } from './couple-repository';

const HOUR = 60 * 60 * 1000;

function toCouple(snapshot: QueryDocumentSnapshot<DocumentData>): Couple {
  const { members, createdAt } = snapshot.data({ serverTimestamps: 'estimate' });
  return { id: snapshot.id, members, createdAt: createdAt.toDate() };
}

const codeOf = (error: unknown) => (error instanceof FirebaseError ? error.code : '');

function toJoinError(error: unknown, expiresAt?: Date): JoinError {
  if (error instanceof JoinError) {
    return error;
  }
  switch (codeOf(error)) {
    case 'unavailable':
      return new JoinError('network');
    case 'permission-denied':
      // The rules don't say why, but only these two reasons are left.
      return new JoinError(expiresAt && expiresAt.getTime() <= Date.now() ? 'expired' : 'used');
    default:
      return new JoinError('unknown');
  }
}

// Writes use transactions because they fail without connection. A normal write would
// wait for it, and the user would be looking at a spinner.
export function createFirestoreCoupleRepository(
  getDb: () => Firestore,
  randomBytes: (count: number) => Uint8Array,
): CoupleRepository {
  // The rules don't allow listing invites, so remember which ones are ours.
  const ownCodes = new Set<string>();

  const cancelOwnInvites = async () => {
    const codes = [...ownCodes];
    ownCodes.clear();
    await Promise.allSettled(codes.map((code) => deleteDoc(doc(getDb(), 'invites', code))));
  };

  return {
    onCouplesChange(userId, onChange, onUnavailable) {
      const mine = query(
        collection(getDb(), 'couples'),
        where('members', 'array-contains', userId),
      );
      let isConfirmed = false;

      return onSnapshot(
        mine,
        { includeMetadataChanges: true },
        (snapshot) => {
          isConfirmed ||= !snapshot.metadata.fromCache;
          if (isConfirmed || !snapshot.empty) {
            onChange(snapshot.docs.map(toCouple));
          } else {
            // Nothing in the cache and no answer from the server: we don't know yet.
            onUnavailable();
          }
        },
        onUnavailable,
      );
    },
    async createInvite(userId, coupleId) {
      const db = getDb();
      const coupleRef = coupleId ? doc(db, 'couples', coupleId) : doc(collection(db, 'couples'));
      const code = inviteCodeFrom(randomBytes(INVITE_CODE_LENGTH));
      const expiresAt = new Date(Date.now() + INVITE_HOURS * HOUR);

      await runTransaction(db, async (transaction) => {
        if (!coupleId) {
          transaction.set(coupleRef, { members: [userId], createdAt: serverTimestamp() });
        }
        transaction.set(doc(db, 'invites', code), {
          coupleId: coupleRef.id,
          createdBy: userId,
          expiresAt: Timestamp.fromDate(expiresAt),
        });
      });
      ownCodes.add(code);
      return { code, expiresAt };
    },
    async join(userId, code) {
      const db = getDb();
      let expiresAt: Date | undefined;
      try {
        const invite = (await getDocFromServer(doc(db, 'invites', code))).data();
        if (!invite) {
          throw new JoinError('not-found');
        }
        if (invite.createdBy === userId) {
          throw new JoinError('own-code');
        }
        expiresAt = invite.expiresAt.toDate();
        await runTransaction(db, async (transaction) => {
          transaction.update(doc(db, 'couples', invite.coupleId), {
            members: arrayUnion(userId),
            inviteCode: code,
          });
        });
      } catch (error) {
        throw toJoinError(error, expiresAt);
      }
      await cancelOwnInvites();
    },
    async saveName(coupleId, userId, name) {
      await setDoc(
        doc(getDb(), 'couples', coupleId, 'profiles', userId),
        { name },
        { merge: true },
      );
    },
    onNameChange(coupleId, userId, onChange) {
      return onSnapshot(
        doc(getDb(), 'couples', coupleId, 'profiles', userId),
        (snapshot) => onChange(snapshot.data()?.name ?? null),
        () => onChange(null),
      );
    },
  };
}
