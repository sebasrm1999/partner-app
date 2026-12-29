import { render, screen, userEvent } from '@testing-library/react-native';

import { AppText } from './app-text';
import { Card } from './card';

describe('Card', () => {
  it('only shows its content when it has no action', async () => {
    await render(
      <Card>
        <AppText>Presupuesto</AppText>
      </Card>,
    );
    expect(screen.getByText('Presupuesto')).toBeOnTheScreen();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('works as a button when it has an action', async () => {
    const onPress = jest.fn();
    await render(
      <Card accessibilityLabel="Compras" onPress={onPress}>
        <AppText>5 por comprar</AppText>
      </Card>,
    );
    await userEvent.setup().press(screen.getByRole('button', { name: 'Compras' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
