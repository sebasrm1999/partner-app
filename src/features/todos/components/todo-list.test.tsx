import { act, fireEvent, render, screen, userEvent } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { createInMemoryTodoRepository } from '../data/in-memory-todo-repository';
import type { TodoRepository } from '../data/todo-repository';
import { TodoRepositoryProvider } from '../data/todo-repository-context';
import { TodoList } from './todo-list';

const COUPLE = 'couple-1';
const ana = { id: 'ana', name: 'Ana' };
const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};
const onOpen = jest.fn();
const beto = { id: 'beto', name: 'Beto' };

// Only the date is fake: the rest of the timers must work for real.
beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 29, 10), advanceTimers: true });
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const renderList = (
  repository: TodoRepository,
  partner: { id: string; name: string | null } | null = beto,
) =>
  render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <TodoRepositoryProvider repository={repository}>
        <TodoList coupleId={COUPLE} me={ana} onOpen={onOpen} partner={partner} />
      </TodoRepositoryProvider>
    </SafeAreaProvider>,
  );

const user = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
const press = (role: string, name: string | RegExp) =>
  user().press(screen.getByRole(role as 'button', { name }));

async function createRepository() {
  const repository = createInMemoryTodoRepository();
  await repository.add(COUPLE, {
    title: 'Pagar la luz',
    assignees: ['ana'],
    dueDate: '2026-12-29',
    dueTime: null,
  });
  await repository.add(COUPLE, {
    title: 'Renovar el seguro',
    assignees: ['beto'],
    dueDate: '2026-12-30',
    dueTime: null,
  });
  return repository;
}

describe('TodoList', () => {
  it('invites to add the first one when there is nothing', async () => {
    await renderList(createInMemoryTodoRepository());
    expect(screen.getByText('Todo en orden')).toBeOnTheScreen();
  });

  it('shows who has to do what, and when', async () => {
    await renderList(await createRepository());
    expect(screen.getByRole('header', { name: 'Hoy' })).toBeOnTheScreen();
    expect(
      screen.getByRole('checkbox', {
        name: 'Pagar la luz, Vence hoy, Prioridad media, Ana',
        checked: false,
      }),
    ).toBeOnTheScreen();
    expect(
      screen.getByRole('checkbox', { name: 'Renovar el seguro, Mañana, Prioridad media, Beto' }),
    ).toBeOnTheScreen();
  });

  it('checks and unchecks', async () => {
    await renderList(await createRepository());
    await press('checkbox', /^Pagar la luz/);
    expect(
      screen.getByRole('checkbox', { name: /^Pagar la luz/, checked: true }),
    ).toBeOnTheScreen();
    await press('checkbox', /^Pagar la luz/);
    expect(
      screen.getByRole('checkbox', { name: /^Pagar la luz/, checked: false }),
    ).toBeOnTheScreen();
  });

  it('filters by person', async () => {
    await renderList(await createRepository());
    await press('radio', 'Míos');
    expect(screen.queryByText('Renovar el seguro')).toBeNull();
    await press('radio', 'De Beto');
    expect(screen.queryByText('Pagar la luz')).toBeNull();
    expect(screen.getByText('Renovar el seguro')).toBeOnTheScreen();
  });

  it('adds one for today and for me by default', async () => {
    await renderList(createInMemoryTodoRepository());
    await user().type(screen.getByLabelText('Agregar un pendiente'), '  Regar las plantas ');
    await press('button', 'Agregar');
    expect(
      screen.getByRole('checkbox', { name: 'Regar las plantas, Vence hoy, Prioridad media, Ana' }),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText('Agregar un pendiente')).toHaveDisplayValue('');
  });

  it('adds one for both on another day', async () => {
    await renderList(createInMemoryTodoRepository());
    await user().type(screen.getByLabelText('Agregar un pendiente'), 'Limpiar');
    await press('radio', 'Los dos');
    await press('radio', 'Sábado');
    await press('button', 'Agregar');
    expect(
      screen.getByRole('checkbox', { name: 'Limpiar, Sábado, Prioridad media, Ana y Beto' }),
    ).toBeOnTheScreen();
  });

  it('does not add a blank one', async () => {
    const repository = createInMemoryTodoRepository();
    const add = jest.spyOn(repository, 'add');
    await renderList(repository);
    await user().type(screen.getByLabelText('Agregar un pendiente'), '   ');
    await press('button', 'Agregar');
    expect(add).not.toHaveBeenCalled();
  });

  it('shows what the partner adds, without reloading', async () => {
    const repository = await createRepository();
    await renderList(repository);
    await act(async () => {
      await repository.add(COUPLE, {
        title: 'Comprar hielo',
        assignees: ['beto'],
        dueDate: null,
        dueTime: null,
      });
    });
    expect(screen.getByText('Comprar hielo')).toBeOnTheScreen();
  });

  it('only checks from the checkbox, not from the rest of the row', async () => {
    await renderList(await createRepository());
    await user().press(screen.getByText('Pagar la luz'));
    expect(
      screen.getByRole('checkbox', { name: /^Pagar la luz/, checked: false }),
    ).toBeOnTheScreen();
  });

  it('asks before deleting when a row is swiped to the left', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await renderList(await createRepository());
    await fireEvent(screen.getByText('Pagar la luz'), 'swipeableWillOpen', 'left');
    expect(screen.getByText('Pagar la luz')).toBeOnTheScreen();

    const confirm = alert.mock.calls[0][2]?.find(({ style }) => style === 'destructive');
    await act(async () => confirm?.onPress?.());
    expect(screen.queryByText('Pagar la luz')).toBeNull();
  });

  it('can also be deleted with a screen reader, which cannot swipe', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await renderList(await createRepository());
    await fireEvent(
      screen.getByRole('checkbox', { name: /^Pagar la luz/ }),
      'accessibilityAction',
      {
        nativeEvent: { actionName: 'delete' },
      },
    );
    expect(alert).toHaveBeenCalledWith(expect.any(String), 'Pagar la luz', expect.any(Array));
  });

  it('adds one with a time', async () => {
    await renderList(createInMemoryTodoRepository());
    await user().type(screen.getByLabelText('Agregar un pendiente'), 'Cenar');
    await press('button', 'Agregar hora');
    await fireEvent(
      screen.getByTestId('time-picker'),
      'valueChange',
      {},
      new Date(2026, 11, 29, 19, 5),
    );
    await press('button', 'Agregar');
    expect(
      screen.getByRole('checkbox', { name: 'Cenar, Vence hoy · 19:05, Prioridad media, Ana' }),
    ).toBeOnTheScreen();
  });

  it('can remove the time, and does not ask for it without a date', async () => {
    const repository = createInMemoryTodoRepository();
    const add = jest.spyOn(repository, 'add');
    await renderList(repository);
    await user().type(screen.getByLabelText('Agregar un pendiente'), 'Cenar');
    await press('button', 'Agregar hora');
    await fireEvent(
      screen.getByTestId('time-picker'),
      'valueChange',
      {},
      new Date(2026, 11, 29, 19, 5),
    );
    await press('button', 'Quitar hora');
    expect(screen.getByRole('button', { name: 'Agregar hora' })).toBeOnTheScreen();

    await press('button', 'Agregar hora');
    await fireEvent(
      screen.getByTestId('time-picker'),
      'valueChange',
      {},
      new Date(2026, 11, 29, 19, 5),
    );
    await press('radio', 'Sin fecha');
    expect(screen.queryByRole('button', { name: /hora/i })).toBeNull();
    await press('button', 'Agregar');
    expect(add).toHaveBeenCalledWith(COUPLE, {
      title: 'Cenar',
      assignees: ['ana'],
      dueDate: null,
      dueTime: null,
    });
  });

  it('has nobody to choose while the partner has not joined', async () => {
    await renderList(await createRepository(), null);
    await user().type(screen.getByLabelText('Agregar un pendiente'), 'Limpiar');
    expect(screen.queryByRole('radio', { name: 'Míos' })).toBeNull();
    expect(screen.queryByRole('radio', { name: 'Los dos' })).toBeNull();
  });

  it('tells when a change could not be saved', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const repository = await createRepository();
    await renderList({ ...repository, setDone: () => Promise.reject(new Error('denied')) });
    await press('checkbox', /^Pagar la luz/);
    expect(alert).toHaveBeenCalledWith('No se pudo guardar', expect.any(String));
  });

  it('shows the tags and the high priority, and opens the detail', async () => {
    const repository = createInMemoryTodoRepository();
    const { id: tagId } = repository.addTag(COUPLE, 'Casa');
    await repository.add(COUPLE, {
      title: 'Limpiar',
      assignees: ['ana'],
      dueDate: '2026-12-29',
      dueTime: null,
    });
    await repository.update(COUPLE, 'mem-2', { priority: 'high', tagIds: [tagId, 'deleted'] });
    await renderList(repository);
    expect(
      screen.getByRole('checkbox', { name: 'Limpiar, Vence hoy · Casa, Prioridad alta, Ana' }),
    ).toBeOnTheScreen();

    await press('button', 'Abrir Limpiar');
    expect(onOpen).toHaveBeenCalledWith('mem-2');
  });

  describe('sorting and filtering', () => {
    const openOptions = async () => {
      const repository = await createRepository();
      const { id } = repository.addTag(COUPLE, 'Casa');
      await repository.update(COUPLE, 'mem-2', { priority: 'high', tagIds: [id] });
      await renderList(repository);
      await press('button', 'Ordenar y filtrar');
      return { repository, tagId: id };
    };

    it('sorts by priority', async () => {
      await openOptions();
      await press('radio', 'Prioridad');
      expect(screen.getByRole('header', { name: 'Prioridad alta' })).toBeOnTheScreen();
      expect(screen.queryByRole('header', { name: 'Hoy' })).toBeNull();
    });

    it('filters, tells how many are active when closed, and clears them', async () => {
      await openOptions();
      await press('radio', 'Alta');
      await press('radio', 'Casa');
      expect(screen.queryByText('Pagar la luz')).toBeNull();
      expect(screen.getByText('Renovar el seguro')).toBeOnTheScreen();

      await press('button', 'Ordenar y filtrar, 2 activos');
      expect(screen.queryByRole('radio', { name: 'Alta' })).toBeNull();
      await press('button', 'Ordenar y filtrar, 2 activos');
      await press('button', 'Restablecer');
      expect(screen.getByText('Pagar la luz')).toBeOnTheScreen();
    });

    it('stops filtering by a tag that was deleted', async () => {
      const { repository, tagId } = await openOptions();
      await press('radio', 'Casa');
      expect(screen.queryByText('Pagar la luz')).toBeNull();
      await act(() => repository.removeTag(COUPLE, tagId));
      expect(screen.getByText('Pagar la luz')).toBeOnTheScreen();
    });
  });

  it('does not confuse a failure with having nothing to do', async () => {
    await renderList({
      ...createInMemoryTodoRepository(),
      onTodosChange: (_coupleId, _onChange, onUnavailable) => {
        onUnavailable();
        return () => {};
      },
    });
    expect(screen.getByText(/^No hay conexión/)).toBeOnTheScreen();
    expect(screen.queryByText('Todo en orden')).toBeNull();
  });
});
