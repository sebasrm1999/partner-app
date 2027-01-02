/** Shared by the couple. Todos keep its id, so a new name shows everywhere. */
export type Tag = { id: string; name: string };

/** The security rules reject longer ones. */
export const MAX_TAG_LENGTH = 30;

/** Per todo. The security rules reject more. */
export const MAX_TAGS = 10;

/** "Medico" and " médico" are the same tag. */
const normalize = (name: string) =>
  name
    .trim()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** What is wrong with the name, or null. `ownId`: the tag being renamed. */
export function validateTagName(name: string, tags: Tag[], ownId?: string): string | null {
  const wanted = normalize(name);
  if (!wanted) {
    return 'Escribe un nombre';
  }
  const isTaken = tags.some((tag) => tag.id !== ownId && normalize(tag.name) === wanted);
  return isTaken ? 'Ya existe esa etiqueta' : null;
}

export const sortTags = (tags: Tag[]): Tag[] =>
  [...tags].sort((a, b) => a.name.localeCompare(b.name, 'es'));
