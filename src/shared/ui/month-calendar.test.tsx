import { render, screen, userEvent } from '@testing-library/react-native';

import { MonthCalendar } from './month-calendar';

async function open() {
  const handlers = { onSelect: jest.fn(), onChangeMonth: jest.fn() };
  await render(
    <MonthCalendar
      countOf={(date) => (date === '2027-01-06' ? 2 : 0)}
      month="2027-01"
      selected="2027-01-02"
      today="2027-01-02"
      {...handlers}
    />,
  );
  return handlers;
}
const press = (name: string) => userEvent.setup().press(screen.getByRole('button', { name }));

it('shows whole weeks from Monday, and how much each day has', async () => {
  await open();
  expect(screen.getByText('Enero 2027')).toBeOnTheScreen();
  expect(screen.getAllByRole('button', { name: / de / })).toHaveLength(35);
  expect(screen.getByRole('button', { name: 'Lunes 28 de diciembre' })).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Miércoles 6 de enero, 2' })).toBeOnTheScreen();
  expect(
    screen.getByRole('button', { name: 'Sábado 2 de enero', selected: true }),
  ).toBeOnTheScreen();
});

it('picks a day and moves between months', async () => {
  const { onSelect, onChangeMonth } = await open();
  await press('Viernes 15 de enero');
  expect(onSelect).toHaveBeenLastCalledWith('2027-01-15');
  await press('Mes anterior');
  expect(onChangeMonth).toHaveBeenLastCalledWith('2026-12');
  await press('Mes siguiente');
  expect(onChangeMonth).toHaveBeenLastCalledWith('2027-02');
  await press('Hoy');
  expect(onSelect).toHaveBeenLastCalledWith('2027-01-02');
});
