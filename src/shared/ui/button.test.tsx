import { render, screen, userEvent } from '@testing-library/react-native';

import { Button } from './button';

describe('Button', () => {
  it('calls onPress when pressed', async () => {
    const onPress = jest.fn();
    await render(<Button title="Entrar" onPress={onPress} />);
    await userEvent.setup().press(screen.getByRole('button', { name: 'Entrar' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('ignores presses while disabled', async () => {
    const onPress = jest.fn();
    await render(<Button disabled title="Entrar" onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Entrar' });
    await userEvent.setup().press(button);
    expect(button).toBeDisabled();
    expect(onPress).not.toHaveBeenCalled();
  });

  it('is busy and ignores presses while loading, so nothing is sent twice', async () => {
    const onPress = jest.fn();
    await render(<Button loading title="Entrar" onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Entrar' });
    await userEvent.setup().press(button);
    expect(button).toBeBusy();
    expect(onPress).not.toHaveBeenCalled();
  });
});
