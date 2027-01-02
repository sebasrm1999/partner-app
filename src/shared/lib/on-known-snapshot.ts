import { onSnapshot, type Query, type QuerySnapshot } from 'firebase/firestore';

/**
 * Listens to a query without confusing "there is nothing" with "we don't know yet":
 * an empty cache only counts once the server has answered.
 */
export function onKnownSnapshot(
  query: Query,
  onChange: (snapshot: QuerySnapshot) => void,
  onUnavailable: () => void,
): () => void {
  let isConfirmed = false;
  return onSnapshot(
    query,
    { includeMetadataChanges: true },
    (snapshot) => {
      isConfirmed ||= !snapshot.metadata.fromCache;
      if (isConfirmed || !snapshot.empty) {
        onChange(snapshot);
      } else {
        onUnavailable();
      }
    },
    onUnavailable,
  );
}
