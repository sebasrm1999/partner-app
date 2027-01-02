export type Couple = {
  id: string;
  /** One user id while waiting for the partner, two once linked. */
  members: string[];
  createdAt: Date;
};

export type CoupleState =
  | { status: 'loading' }
  /** Could not find out, usually without connection. Not the same as having no couple. */
  | { status: 'unavailable' }
  | { status: 'none' }
  | { status: 'waiting'; couple: Couple }
  | { status: 'linked'; couple: Couple };

export const isLinked = (couple: Couple) => couple.members.length === 2;

/**
 * The couple to show. A user can have more than one: both start their own to get
 * a code, and then one joins the other. A linked couple wins, and then the oldest,
 * so both phones always choose the same one.
 */
export function pickCouple(couples: Couple[]): Couple | null {
  const [first] = [...couples].sort(
    (a, b) =>
      Number(isLinked(b)) - Number(isLinked(a)) || a.createdAt.getTime() - b.createdAt.getTime(),
  );
  return first ?? null;
}

export type JoinErrorReason = 'not-found' | 'expired' | 'own-code' | 'used' | 'network' | 'unknown';

/** Why the user could not join, without exposing Firebase codes to the rest of the app. */
export class JoinError extends Error {
  constructor(readonly reason: JoinErrorReason) {
    super(`Could not join: ${reason}`);
    this.name = 'JoinError';
  }
}
