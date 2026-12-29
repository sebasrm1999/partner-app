import { describeExpiry, formatInviteCode, inviteCodeFrom, parseInviteCode } from './invite';

describe('inviteCodeFrom', () => {
  it('turns 8 random bytes into the 8 characters the rules accept', () => {
    const everyByte = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 0; i < 256; i += 8) {
      expect(inviteCodeFrom(everyByte.slice(i, i + 8))).toMatch(/^[A-HJ-NP-Z2-9]{8}$/);
    }
  });

  it('gives every character the same chance', () => {
    const everyByte = Array.from({ length: 256 }, (_, i) => i);
    const counts = new Map<string, number>();
    for (const character of inviteCodeFrom(everyByte)) {
      counts.set(character, (counts.get(character) ?? 0) + 1);
    }
    expect(counts.size).toBe(32);
    expect([...counts.values()].every((count) => count === 8)).toBe(true);
  });
});

describe('parseInviteCode', () => {
  it.each(['K7MW4QRP', 'k7mw 4qrp', ' K7MW-4QRP '])('understands %p', (typed) => {
    expect(parseInviteCode(typed)).toBe('K7MW4QRP');
  });

  it.each(['', 'K7MW', 'K7MW4QRPX', 'K7MW4QR0'])('rejects %p', (typed) => {
    expect(parseInviteCode(typed)).toBeNull();
  });
});

it('shows the code in two groups, easier to read aloud', () => {
  expect(formatInviteCode('K7MW4QRP')).toBe('K7MW 4QRP');
});

describe('describeExpiry', () => {
  const now = new Date(2026, 11, 29, 10, 0);

  it('says today when it expires on the same day', () => {
    expect(describeExpiry(new Date(2026, 11, 29, 23, 5), now)).toBe('Vence hoy a las 23:05');
  });

  it('says tomorrow otherwise, because no invite lasts longer', () => {
    expect(describeExpiry(new Date(2026, 11, 30, 9, 0), now)).toBe('Vence mañana a las 09:00');
  });
});
