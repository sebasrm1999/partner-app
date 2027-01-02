import { validateEmail, validateSignUp } from './sign-up';

const valid = { name: 'Ana', email: 'ana@example.com', password: 'secret-8' };

describe('validateSignUp', () => {
  it('has no errors when everything is filled in', () => {
    expect(validateSignUp(valid)).toEqual({});
  });

  it('asks for a name', () => {
    expect(validateSignUp({ ...valid, name: '  ' })).toEqual({ name: 'Escribe tu nombre' });
  });

  it('rejects passwords shorter than 8 characters', () => {
    expect(validateSignUp({ ...valid, password: '1234567' })).toEqual({
      password: 'Usa al menos 8 caracteres',
    });
  });

  it('rejects a password made only of spaces, because signing in would reject it too', () => {
    expect(validateSignUp({ ...valid, password: ' '.repeat(10) })).toEqual({
      password: 'Usa letras, números o símbolos, no solo espacios',
    });
  });

  it('reports every problem at once', () => {
    expect(Object.keys(validateSignUp({ name: '', email: '', password: '' }))).toEqual([
      'name',
      'email',
      'password',
    ]);
  });
});

describe('validateEmail', () => {
  it.each(['ana@example.com', ' ana@example.com ', 'a.b+c@mail.example.mx'])(
    'accepts %p',
    (email) => {
      expect(validateEmail(email)).toBeNull();
    },
  );

  it.each([
    '',
    'ana',
    'ana@',
    'ana@correo',
    '@example.com',
    'a na@example.com',
    'a..b@example.com',
    'ana@example.c',
    'ana@-example.com',
  ])('rejects %p', (email) => {
    expect(validateEmail(email)).toBe('Escribe un correo válido');
  });
});
