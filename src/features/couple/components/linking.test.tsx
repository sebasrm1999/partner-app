import { QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, userEvent, waitFor } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { Share } from 'react-native';

import { createTestQueryClient } from '@/shared/test-utils/create-test-query-client';

import type { CoupleRepository } from '../data/couple-repository';
import { CoupleRepositoryProvider } from '../data/couple-repository-context';
import { createInMemoryCoupleRepository } from '../data/in-memory-couple-repository';
import { formatInviteCode } from '../domain/invite';
import { CoupleProvider, useCouple } from '../hooks/couple-provider';
import { CoupleCard } from './couple-card';
import { InvitePartner } from './invite-partner';
import { JoinCoupleForm } from './join-couple-form';

/** Like the app: nothing is shown until we know if there is a couple. */
function WhenLoaded({ children }: Readonly<{ children: ReactElement }>) {
  return useCouple().status === 'loading' ? null : children;
}

const renderFor = (userId: string, repository: CoupleRepository, ui: ReactElement) =>
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <CoupleRepositoryProvider repository={repository}>
        <CoupleProvider user={{ id: userId, name: userId }}>
          <WhenLoaded>{ui}</WhenLoaded>
        </CoupleProvider>
      </CoupleRepositoryProvider>
    </QueryClientProvider>,
  );

describe('InvitePartner', () => {
  it('shows a code that works and shares it', async () => {
    const share = jest
      .spyOn(Share, 'share')
      .mockResolvedValue({ action: 'sharedAction', activityType: undefined });
    const repository = createInMemoryCoupleRepository();
    await renderFor('ana', repository, <InvitePartner />);

    const code = await screen.findByText(/^[A-Z2-9]{4} [A-Z2-9]{4}$/);
    const shown = String(code.props.children);
    expect(screen.getByText(/^Vence (hoy|mañana) a las \d{2}:\d{2}$/)).toBeOnTheScreen();

    await userEvent.setup().press(screen.getByRole('button', { name: 'Compartir código' }));
    expect(share).toHaveBeenCalledWith({ message: expect.stringContaining(shown) });
    await expect(repository.join('beto', shown.replace(' ', ''))).resolves.toBeUndefined();
  });

  it('lets the user try again when the code could not be created', async () => {
    const working = createInMemoryCoupleRepository();
    const createInvite = jest
      .fn(working.createInvite)
      .mockRejectedValueOnce(new Error('no connection'));
    await renderFor('ana', { ...working, createInvite }, <InvitePartner />);

    await userEvent.setup().press(await screen.findByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByText(/^[A-Z2-9]{4} [A-Z2-9]{4}$/)).toBeOnTheScreen();
  });
});

describe('JoinCoupleForm', () => {
  async function type(repository: CoupleRepository, userId: string, code: string) {
    await renderFor(userId, repository, <JoinCoupleForm />);
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Código de invitación'), code);
    await user.press(screen.getByRole('button', { name: 'Vincularnos' }));
  }

  it('links both, however the code is typed', async () => {
    const repository = createInMemoryCoupleRepository();
    const { code } = await repository.createInvite('ana', null);
    const onCouples = jest.fn();
    repository.onCouplesChange('ana', onCouples, jest.fn());

    await type(repository, 'beto', formatInviteCode(code).toLowerCase());

    await waitFor(() =>
      expect(onCouples).toHaveBeenLastCalledWith([
        expect.objectContaining({ members: ['ana', 'beto'] }),
      ]),
    );
  });

  it('asks for the whole code before looking for it', async () => {
    const join = jest.fn();
    await type({ ...createInMemoryCoupleRepository(), join }, 'beto', 'K7MW');
    expect(screen.getByRole('alert')).toHaveTextContent('El código tiene 8 letras y números');
    expect(join).not.toHaveBeenCalled();
  });

  it('explains when nobody has that code', async () => {
    await type(createInMemoryCoupleRepository(), 'beto', 'K7MW4QRP');
    expect(
      await screen.findByText('No encontramos ese código. Revísalo con tu pareja'),
    ).toBeOnTheScreen();
  });

  it('explains when the user typed their own code', async () => {
    const repository = createInMemoryCoupleRepository();
    const { code } = await repository.createInvite('ana', null);
    await type(repository, 'ana', code);
    expect(await screen.findByText('Ese es tu código. Escribe el de tu pareja')).toBeOnTheScreen();
  });

  it('explains when someone else already used it', async () => {
    const repository = createInMemoryCoupleRepository();
    const { code } = await repository.createInvite('ana', null);
    await repository.join('beto', code);
    await type(repository, 'eva', code);
    expect(await screen.findByText(/^Ese código ya no sirve/)).toBeOnTheScreen();
  });
});

describe('CoupleCard', () => {
  async function linkedRepository() {
    const repository = createInMemoryCoupleRepository();
    const { code } = await repository.createInvite('ana', null);
    await repository.join('beto', code);
    return repository;
  }

  it('offers to invite while the partner has not joined', async () => {
    const repository = createInMemoryCoupleRepository();
    await repository.createInvite('ana', null);
    const onInvite = jest.fn();
    await renderFor('ana', repository, <CoupleCard onInvite={onInvite} />);
    await userEvent.setup().press(screen.getByRole('button', { name: 'Invita a tu pareja' }));
    expect(onInvite).toHaveBeenCalledTimes(1);
  });

  it('shows the name of the partner once linked, even if it arrives later', async () => {
    const repository = await linkedRepository();
    await renderFor('ana', repository, <CoupleCard onInvite={jest.fn()} />);
    expect(screen.getByText('Tú y tu pareja')).toBeOnTheScreen();

    await act(() => repository.saveName('couple-1', 'beto', 'Beto'));
    expect(screen.getByText('Tú y Beto')).toBeOnTheScreen();
  });

  it('shares the own name with the partner', async () => {
    const repository = await linkedRepository();
    await renderFor('ana', repository, <CoupleCard onInvite={jest.fn()} />);

    const onName = jest.fn();
    repository.onNameChange('couple-1', 'ana', onName);
    expect(onName).toHaveBeenLastCalledWith('ana');
  });

  it('lets the user try again without connection', async () => {
    const offline: CoupleRepository = {
      ...createInMemoryCoupleRepository(),
      onCouplesChange: (_userId, _onChange, onUnavailable) => {
        onUnavailable();
        return () => {};
      },
    };
    await renderFor('ana', offline, <CoupleCard onInvite={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeOnTheScreen();
  });
});
