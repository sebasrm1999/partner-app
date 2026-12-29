import { render, screen } from '@testing-library/react-native';

import { AppText } from './app-text';

describe('AppText', () => {
  it('announces titles and headings as headers', async () => {
    await render(
      <>
        <AppText variant="title">Pendientes</AppText>
        <AppText variant="heading">Hoy</AppText>
        <AppText>Pagar la luz</AppText>
      </>,
    );
    expect(screen.getAllByRole('header')).toHaveLength(2);
    expect(screen.getByRole('header', { name: 'Pendientes' })).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: 'Pagar la luz' })).toBeNull();
  });
});
