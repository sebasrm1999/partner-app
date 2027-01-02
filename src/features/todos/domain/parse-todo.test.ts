import { parseTodo } from './parse-todo';

// A Saturday.
const TODAY = '2027-01-02';

const parse = (text: string) => {
  const found = parseTodo(text, TODAY);
  return (
    found && [
      found.title,
      found.dueDate,
      found.dueTime,
      found.repeat && `${found.repeat.every} ${found.repeat.unit}`,
    ]
  );
};

describe('dates', () => {
  it.each([
    ['Pagar renta el 27 de enero', 'Pagar renta', '2027-01-27'],
    ['Pagar renta el miércoles 27 de enero', 'Pagar renta', '2027-01-27'],
    ['Pagar renta 27 de Enero del 2028', 'Pagar renta', '2028-01-27'],
    ['Regalo para el 1 de enero', 'Regalo', '2028-01-01'],
    ['Comprar pan hoy', 'Comprar pan', '2027-01-02'],
    ['Comprar pan para mañana', 'Comprar pan', '2027-01-03'],
    ['Comprar pan pasado mañana', 'Comprar pan', '2027-01-04'],
    ['Cine el lunes', 'Cine', '2027-01-04'],
    ['Cine el próximo sábado', 'Cine', '2027-01-09'],
    ['Cine el viernes que viene', 'Cine', '2027-01-08'],
    ['Llamar en 3 días', 'Llamar', '2027-01-05'],
    ['Llamar dentro de dos semanas', 'Llamar', '2027-01-16'],
    ['Pagar renta el 15', 'Pagar renta', '2027-01-15'],
    ['Pagar renta el 1', 'Pagar renta', '2027-02-01'],
    ['Cita el 5/2', 'Cita', '2027-02-05'],
  ])('%p', (text, title, date) => {
    expect(parse(text)).toEqual([title, date, null, null]);
  });

  it('can go first', () => {
    expect(parse('Mañana pagar la luz')).toEqual(['Pagar la luz', '2027-01-03', null, null]);
  });
});

describe('times', () => {
  it.each([
    ['Cenar a las 19:30', 'Cenar', '19:30'],
    ['Cenar a las 7 pm', 'Cenar', '19:00'],
    ['Cenar 7:15pm', 'Cenar', '19:15'],
    ['Yoga a las 7 de la mañana', 'Yoga', '07:00'],
    ['Cenar a las 8 de la noche', 'Cenar', '20:00'],
    ['Comer a la 1 de la tarde', 'Comer', '13:00'],
    ['Comer al mediodía', 'Comer', '12:00'],
  ])('%p', (text, title, time) => {
    expect(parse(text)).toEqual([title, null, time, null]);
  });
});

describe('repetitions', () => {
  it.each([
    ['Regar cada 2 semanas', 'Regar', null, '2 week'],
    ['Regar cada dos semanas', 'Regar', null, '2 week'],
    ['Regar cada día', 'Regar', null, '1 day'],
    ['Regar todos los días', 'Regar', null, '1 day'],
    ['Verificar cada año', 'Verificar', null, '1 year'],
    ['Yoga cada lunes', 'Yoga', '2027-01-04', '1 week'],
    ['Yoga todos los sábados', 'Yoga', '2027-01-02', '1 week'],
    ['Pagar renta el 27 de cada mes', 'Pagar renta', '2027-01-27', '1 month'],
  ])('%p', (text, title, date, repeat) => {
    expect(parse(text)).toEqual([title, date, null, repeat]);
  });
});

it('understands everything together, in any order', () => {
  const expected = ['Regar las plantas', '2027-01-27', '19:00', '2 week'];
  expect(parse('Regar las plantas el 27 de enero a las 7pm cada 2 semanas')).toEqual(expected);
  expect(parse('Regar las plantas cada 2 semanas desde el 27 de enero, a las 19:00')).toEqual(
    expected,
  );
});

it.each([
  'Comprar 2 litros de leche',
  'Comprar 1/2 kilo de jamón',
  'Pagar el 10 por ciento',
  'Reparar el lunar',
  'Cita el 31 de febrero',
  'Salir a las 27',
  'Llamar esta mañana',
  'Regar cada 0 días',
  // Nothing would be left as the title.
  'mañana',
])('finds nothing in %p', (text) => {
  expect(parseTodo(text, TODAY)).toBeNull();
});
