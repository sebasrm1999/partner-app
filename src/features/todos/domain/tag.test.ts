import { validateTagName } from './tag';

const tags = [
  { id: '1', name: 'Casa' },
  { id: '2', name: 'Médico' },
];

describe('validateTagName', () => {
  it('accepts a new name', () => {
    expect(validateTagName(' Coche ', tags)).toBeNull();
  });

  it.each(['', '   '])('rejects a blank name (%p)', (name) => {
    expect(validateTagName(name, tags)).toBe('Escribe un nombre');
  });

  it.each(['Casa', ' casa', 'MEDICO'])('rejects %p, which already exists', (name) => {
    expect(validateTagName(name, tags)).toBe('Ya existe esa etiqueta');
  });

  it('lets a tag keep its own name, for example to change the capital letters', () => {
    expect(validateTagName('CASA', tags, '1')).toBeNull();
    expect(validateTagName('casa', tags, '2')).toBe('Ya existe esa etiqueta');
  });
});
