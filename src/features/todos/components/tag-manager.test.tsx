import { act, render, screen, userEvent } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { createInMemoryTodoRepository } from '../data/in-memory-todo-repository';
import { TodoRepositoryProvider } from '../data/todo-repository-context';
import { TagManager } from './tag-manager';

const COUPLE = 'couple-1';

afterEach(() => jest.restoreAllMocks());

const press = (name: string) => userEvent.setup().press(screen.getByRole('button', { name }));

async function open(names: string[]) {
  const repository = createInMemoryTodoRepository();
  names.forEach((name) => repository.addTag(COUPLE, name));
  await render(
    <TodoRepositoryProvider repository={repository}>
      <TagManager coupleId={COUPLE} />
    </TodoRepositoryProvider>,
  );
}

describe('TagManager', () => {
  it('explains what tags are for when there are none, and creates the first one', async () => {
    await open([]);
    expect(screen.getByText(/^Todavía no hay etiquetas/)).toBeOnTheScreen();
    await userEvent.setup().type(screen.getByLabelText('Nueva etiqueta'), ' Casa ');
    await press('Crear etiqueta');
    expect(screen.getByText('Casa')).toBeOnTheScreen();
    expect(screen.getByLabelText('Nueva etiqueta')).toHaveDisplayValue('');
  });

  it('renames one', async () => {
    await open(['Casa', 'Coche']);
    await press('Editar Casa');
    await userEvent.setup().clear(screen.getByLabelText('Nombre'));
    await userEvent.setup().type(screen.getByLabelText('Nombre'), 'coche');
    await press('Guardar');
    expect(screen.getByText('Ya existe esa etiqueta')).toBeOnTheScreen();

    await userEvent.setup().clear(screen.getByLabelText('Nombre'));
    await userEvent.setup().type(screen.getByLabelText('Nombre'), 'Hogar');
    await press('Guardar');
    expect(screen.getByText('Hogar')).toBeOnTheScreen();
    expect(screen.queryByText('Casa')).toBeNull();
  });

  it('asks before deleting', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await open(['Casa']);
    await press('Eliminar Casa');
    expect(screen.getByText('Casa')).toBeOnTheScreen();

    const confirm = alert.mock.calls[0][2]?.find(({ style }) => style === 'destructive');
    await act(async () => confirm?.onPress?.());
    expect(screen.queryByText('Casa')).toBeNull();
  });
});
