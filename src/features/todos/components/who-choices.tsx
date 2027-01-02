import { Choices } from '@/shared/ui/choices';

import type { Person } from '../domain/person';

const BOTH = 'both';

export const assigneesOf = (who: string, people: Person[]) =>
  who === BOTH ? people.map(({ id }) => id) : [who];

export const whoOf = (assignees: string[]) => (assignees.length > 1 ? BOTH : assignees[0]);

type Props = {
  me: Person;
  partner: Person;
  value: string;
  onChange: (who: string) => void;
  variant?: 'segments' | 'chips';
};

/** Me, my partner or both. */
export function WhoChoices({ me, partner, ...choices }: Readonly<Props>) {
  return (
    <Choices
      label="¿Para quién?"
      options={[
        { value: me.id, label: 'Para mí' },
        { value: partner.id, label: `Para ${partner.name}` },
        { value: BOTH, label: 'Los dos' },
      ]}
      {...choices}
    />
  );
}
