/** `expiresAt`: the security rules allow 24 hours at most. */
export type Invite = { code: string; expiresAt: Date };

export const INVITE_CODE_LENGTH = 8;

// 23 and not 24, so a phone clock that runs a bit ahead is not rejected by the rules.
export const INVITE_HOURS = 23;

// Without 0, O, 1 and I, which look alike. 32 characters: every byte maps evenly.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Needs secure random bytes: whoever guesses a code could join the couple. */
export function inviteCodeFrom(randomBytes: Iterable<number>): string {
  return Array.from(randomBytes, (byte) => ALPHABET[byte % ALPHABET.length]).join('');
}

/** The code the user meant, or null if it can't be one. */
export function parseInviteCode(typed: string): string | null {
  const code = typed.toUpperCase().replace(/[\s-]/g, '');
  const isValid =
    code.length === INVITE_CODE_LENGTH && [...code].every((c) => ALPHABET.includes(c));
  return isValid ? code : null;
}

export function formatInviteCode(code: string): string {
  const half = INVITE_CODE_LENGTH / 2;
  return `${code.slice(0, half)} ${code.slice(half)}`;
}

const twoDigits = (value: number) => String(value).padStart(2, '0');

export function describeExpiry(expiresAt: Date, now: Date): string {
  const day = expiresAt.toDateString() === now.toDateString() ? 'hoy' : 'mañana';
  return `Vence ${day} a las ${twoDigits(expiresAt.getHours())}:${twoDigits(expiresAt.getMinutes())}`;
}
