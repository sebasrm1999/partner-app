// Public API of the couple feature. Other code imports only from '@/features/couple'.
export { CoupleCard } from './components/couple-card';
export { InvitePartner } from './components/invite-partner';
export { JoinCoupleForm } from './components/join-couple-form';
export type { CoupleRepository } from './data/couple-repository';
export { CoupleRepositoryProvider } from './data/couple-repository-context';
export { createFirestoreCoupleRepository } from './data/firestore-couple-repository';
export type { Couple, CoupleState } from './domain/couple';
export { CoupleProvider, useCouple } from './hooks/couple-provider';
export { usePartner } from './hooks/use-partner';
