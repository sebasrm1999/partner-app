export type Person = { id: string; name: string };

/** Null until they join. The name can arrive a bit later. */
export type Partner = { id: string; name: string | null } | null;

/** Me first, and my partner if linked. */
export const peopleOf = (me: Person, partner: Partner): Person[] =>
  partner ? [me, { id: partner.id, name: partner.name ?? 'tu pareja' }] : [me];
