import { readFileSync } from 'node:fs';

import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, type Firestore, setDoc, setLogLevel, Timestamp } from 'firebase/firestore';

export const ANA = 'ana';
export const BETO = 'beto';
export const EVA = 'eva';
export const COUPLE = 'couple-1';
export const CODE = 'ABCD2345';

const HOUR = 60 * 60 * 1000;

export const hoursFromNow = (hours: number) => Timestamp.fromMillis(Date.now() + hours * HOUR);

export function createTestEnv(): Promise<RulesTestEnvironment> {
  // Rejected requests are expected here, so hide the SDK's warnings about them.
  setLogLevel('silent');
  return initializeTestEnvironment({
    // "demo-" projects never reach a real Firebase project.
    projectId: 'demo-partner-app',
    firestore: { rules: readFileSync('firebase/firestore.rules', 'utf8') },
  });
}

export function dbAs(env: RulesTestEnvironment, uid: string): Firestore {
  return env.authenticatedContext(uid).firestore() as unknown as Firestore;
}

export function dbSignedOut(env: RulesTestEnvironment): Firestore {
  return env.unauthenticatedContext().firestore() as unknown as Firestore;
}

/** Writes documents without applying the rules, to prepare a test. */
export async function seed(env: RulesTestEnvironment, docs: Record<string, object>) {
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore() as unknown as Firestore;
    await Promise.all(Object.entries(docs).map(([path, data]) => setDoc(doc(db, path), data)));
  });
}

export const seedLinkedCouple = (env: RulesTestEnvironment) =>
  seed(env, { [`couples/${COUPLE}`]: { members: [ANA, BETO], createdAt: hoursFromNow(-1) } });

/** Real-time updates arrive on their own. Jest's timeout stops it if they never do. */
export async function waitUntil(condition: () => unknown) {
  while (!condition()) {
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}
