import { render, screen, userEvent } from '@testing-library/react-native';

import { TextField } from './text-field';

describe('TextField', () => {
  it('is found by its label and reports what is typed', async () => {
    const onChangeText = jest.fn();
    await render(<TextField label="Correo" onChangeText={onChangeText} />);
    await userEvent.setup().type(screen.getByLabelText('Correo'), 'ana');
    expect(onChangeText).toHaveBeenLastCalledWith('ana');
  });

  it('shows the hint until there is an error to explain', async () => {
    const { rerender } = await render(<TextField hint="Mínimo 8 caracteres" label="Contraseña" />);
    expect(screen.getByText('Mínimo 8 caracteres')).toBeOnTheScreen();

    await rerender(
      <TextField error="Le faltan 2 caracteres" hint="Mínimo 8 caracteres" label="Contraseña" />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Le faltan 2 caracteres');
    expect(screen.queryByText('Mínimo 8 caracteres')).toBeNull();
  });

  it('hides a password until the user asks to see it', async () => {
    await render(<TextField password label="Contraseña" />);
    const user = userEvent.setup();
    expect(screen.getByLabelText('Contraseña')).toHaveProp('secureTextEntry', true);

    await user.press(screen.getByRole('button', { name: 'Mostrar contraseña' }));
    expect(screen.getByLabelText('Contraseña')).toHaveProp('secureTextEntry', false);

    await user.press(screen.getByRole('button', { name: 'Ocultar contraseña' }));
    expect(screen.getByLabelText('Contraseña')).toHaveProp('secureTextEntry', true);
  });
});
