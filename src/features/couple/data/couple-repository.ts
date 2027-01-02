import type { Couple } from '../domain/couple';
import type { Invite } from '../domain/invite';

/** What the couple feature needs from storage. Tests use the in-memory version. */
export interface CoupleRepository {
  /**
   * Reports the couples of the user, and again on every change. Calls `onUnavailable`
   * when it can't find out. Returns how to stop listening.
   */
  onCouplesChange(
    userId: string,
    onChange: (couples: Couple[]) => void,
    onUnavailable: () => void,
  ): () => void;
  /** Creates a code, and also the couple if there is none yet (`coupleId` null). */
  createInvite(userId: string, coupleId: string | null): Promise<Invite>;
  /**
   * Also cancels the codes this user made since opening the app, so nobody else can
   * join a couple they left behind. Rejects with a JoinError.
   */
  join(userId: string, code: string): Promise<void>;
  /** How the partner will see this user. */
  saveName(coupleId: string, userId: string, name: string): Promise<void>;
  /** Reports the name of a member, or null while they have not saved it. */
  onNameChange(
    coupleId: string,
    userId: string,
    onChange: (name: string | null) => void,
  ): () => void;
}
