import { type Couple, isLinked, JoinError } from '../domain/couple';
import { INVITE_HOURS, inviteCodeFrom } from '../domain/invite';
import type { CoupleRepository } from './couple-repository';

const HOUR = 60 * 60 * 1000;

/** Fake repository for tests. Every user of the same instance shares the data. */
export function createInMemoryCoupleRepository(): CoupleRepository {
  const couples = new Map<string, Couple>();
  const invites = new Map<string, { coupleId: string; createdBy: string }>();
  const names = new Map<string, string>();
  const listeners = new Set<() => void>();

  const notifyAll = () => listeners.forEach((notify) => notify());
  const listen = (notify: () => void) => {
    listeners.add(notify);
    notify();
    return () => listeners.delete(notify);
  };
  const save = (couple: Couple) => {
    couples.set(couple.id, couple);
    notifyAll();
  };

  return {
    onCouplesChange(userId, onChange) {
      return listen(() =>
        onChange([...couples.values()].filter((couple) => couple.members.includes(userId))),
      );
    },
    async createInvite(userId, coupleId) {
      const id = coupleId ?? `couple-${couples.size + 1}`;
      const code = inviteCodeFrom([0, 0, 0, 0, 0, 0, 0, invites.size]);
      invites.set(code, { coupleId: id, createdBy: userId });
      if (!coupleId) {
        save({ id, members: [userId], createdAt: new Date() });
      }
      return { code, expiresAt: new Date(Date.now() + INVITE_HOURS * HOUR) };
    },
    async join(userId, code) {
      const invite = invites.get(code);
      const couple = invite && couples.get(invite.coupleId);
      if (!couple) {
        throw new JoinError('not-found');
      }
      if (invite.createdBy === userId) {
        throw new JoinError('own-code');
      }
      if (isLinked(couple)) {
        throw new JoinError('used');
      }
      invites.forEach(({ createdBy }, ownCode) => {
        if (createdBy === userId) {
          invites.delete(ownCode);
        }
      });
      save({ ...couple, members: [...couple.members, userId] });
    },
    async saveName(coupleId, userId, name) {
      names.set(`${coupleId}/${userId}`, name);
      notifyAll();
    },
    onNameChange(coupleId, userId, onChange) {
      return listen(() => onChange(names.get(`${coupleId}/${userId}`) ?? null));
    },
  };
}
