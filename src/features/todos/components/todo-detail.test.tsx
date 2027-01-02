import { act, fireEvent, render, screen, userEvent } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { areNotificationsBlocked } from '@/shared/device/notifications';

import { createInMemoryTodoRepository } from '../data/in-memory-todo-repository';
import type { TodoRepository } from '../data/todo-repository';
import { TodoRepositoryProvider } from '../data/todo-repository-context';
import type { Todo } from '../domain/todo';
import { TodoDetail } from './todo-detail';

const COUPLE = 'couple-1';
const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 29, 10), advanceTimers: true });
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const user = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
const press = (role: string, name: string | RegExp) =>
  user().press(screen.getByRole(role as 'button', { name }));

/** What is stored now. */
function saved(repository: TodoRepository): Todo {
  const onChange = jest.fn();
  repository.onTodosChange(COUPLE, onChange, jest.fn())();
  return onChange.mock.lastCall[0][0];
}

async function open(change: Partial<TodoRepository> = {}) {
  const repository = createInMemoryTodoRepository();
  await repository.add(COUPLE, {
    title: 'Cenar',
    assignees: ['ana'],
    dueDate: '2026-12-29',
    dueTime: '19:00',
  });
  repository.addTag(COUPLE, 'Casa');
  const onClose = jest.fn();
  await render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <TodoRepositoryProvider repository={{ ...repository, ...change }}>
        <TodoDetail
          back={null}
          coupleId={COUPLE}
          me={{ id: 'ana', name: 'Ana' }}
          onClose={onClose}
          onManageTags={jest.fn()}
          partner={{ id: 'beto', name: 'Beto' }}
          todoId={saved(repository).id}
        />
      </TodoRepositoryProvider>
    </SafeAreaProvider>,
  );
  return { repository, onClose };
}

describe('TodoDetail', () => {
  it('saves what was edited and closes', async () => {
    const { repository, onClose } = await open();
    await user().clear(screen.getByLabelText('Título'));
    await user().type(screen.getByLabelText('Título'), ' Cenar fuera ');
    await user().type(screen.getByLabelText('Descripción'), 'Reservar mesa');
    await press('radio', 'Los dos');
    await press('radio', 'Alta');
    expect(saved(repository).title).toBe('Cenar');

    await press('button', 'Guardar');
    expect(saved(repository)).toMatchObject({
      title: 'Cenar fuera',
      description: 'Reservar mesa',
      assignees: ['ana', 'beto'],
      priority: 'high',
      dueTime: '19:00',
    });
    expect(onClose).toHaveBeenCalled();
  });

  it('asks for a title', async () => {
    const { onClose } = await open();
    await user().clear(screen.getByLabelText('Título'));
    await press('button', 'Guardar');
    expect(screen.getByText('Escribe un título')).toBeOnTheScreen();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('can move it to any day', async () => {
    const { repository } = await open();
    await press('button', 'Fecha, Hoy');
    await fireEvent(screen.getByTestId('date-picker'), 'valueChange', {}, new Date(2027, 1, 14));
    expect(screen.getByRole('button', { name: 'Fecha, 14 de febrero de 2027' })).toBeOnTheScreen();
    await press('button', 'Guardar');
    expect(saved(repository).dueDate).toBe('2027-02-14');
  });

  it('removes the time together with the date', async () => {
    const { repository } = await open();
    await press('button', 'Quitar fecha');
    expect(screen.queryByRole('button', { name: /^Hora/ })).toBeNull();
    await press('button', 'Guardar');
    expect(saved(repository)).toMatchObject({ dueDate: null, dueTime: null });
  });

  it('repeats it every so often', async () => {
    const { repository } = await open();
    await press('button', 'Repetir, agregar');
    expect(screen.getByText(/para el martes 5 de enero de 2027/)).toBeOnTheScreen();
    await press('button', 'Más');
    await press('radio', 'meses');
    expect(screen.getByText('Cada 2 meses')).toBeOnTheScreen();
    await press('button', 'Guardar');
    expect(saved(repository).repeat).toEqual({ every: 2, unit: 'month', from: '2026-12-29' });
  });

  it('stops repeating without a date', async () => {
    const { repository } = await open();
    await press('button', 'Repetir, agregar');
    await press('button', 'Quitar fecha');
    await press('button', 'Guardar');
    expect(saved(repository).repeat).toBeNull();
  });

  it('notifies at its time, or only if it is marked as a reminder', async () => {
    const { repository } = await open();
    expect(screen.getByText('Te avisamos a las 19:00')).toBeOnTheScreen();
    expect(screen.queryByRole('switch')).toBeNull();

    await press('button', 'Quitar hora');
    await press('button', 'Fecha, Hoy');
    await fireEvent(screen.getByTestId('date-picker'), 'valueChange', {}, new Date(2026, 11, 30));
    expect(screen.getByText('Sin aviso')).toBeOnTheScreen();
    await fireEvent(screen.getByRole('switch', { name: 'Recordatorio' }), 'valueChange', true);
    expect(screen.getByText('Te avisamos a las 9:00 de ese día')).toBeOnTheScreen();
    await press('button', 'Guardar');
    expect(saved(repository)).toMatchObject({ remind: true, dueTime: null });
  });

  it('tells when the phone does not let the app notify', async () => {
    jest.mocked(areNotificationsBlocked).mockResolvedValueOnce(true);
    await open();
    expect(await screen.findByRole('button', { name: 'Activar avisos en Ajustes' })).toBeVisible();
  });

  it('picks tags that exist and creates new ones, already picked', async () => {
    const { repository } = await open();
    await press('checkbox', 'Casa');
    await user().type(screen.getByLabelText('Nueva etiqueta'), 'Fiesta');
    await press('button', 'Crear etiqueta');
    expect(screen.getByRole('checkbox', { name: 'Casa', checked: true })).toBeOnTheScreen();
    expect(screen.getByRole('checkbox', { name: 'Fiesta', checked: true })).toBeOnTheScreen();

    await press('button', 'Guardar');
    expect(saved(repository).tagIds).toHaveLength(2);
  });

  it('does not repeat a tag', async () => {
    await open();
    await user().type(screen.getByLabelText('Nueva etiqueta'), 'casa');
    await press('button', 'Crear etiqueta');
    expect(screen.getByText('Ya existe esa etiqueta')).toBeOnTheScreen();
  });

  it('asks before deleting', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const { repository, onClose } = await open();
    await press('button', 'Eliminar pendiente');
    expect(saved(repository)).toBeDefined();

    const confirm = alert.mock.calls[0][2]?.find(({ style }) => style === 'destructive');
    await act(async () => confirm?.onPress?.());
    expect(saved(repository)).toBeUndefined();
    expect(onClose).toHaveBeenCalled();
  });

  it('tells when the partner deletes it meanwhile', async () => {
    const { repository } = await open();
    await act(() => repository.remove(COUPLE, saved(repository).id));
    expect(screen.getByText('Este pendiente ya no existe')).toBeOnTheScreen();
  });

  it('tells when it could not be saved, even if the screen is already closed', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await open({ update: () => Promise.reject(new Error('denied')) });
    await press('radio', 'Alta');
    await press('button', 'Guardar');
    expect(alert).toHaveBeenCalledWith('No se pudo guardar', expect.any(String));
  });
});
