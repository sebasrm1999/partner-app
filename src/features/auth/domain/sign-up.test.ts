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

  it.each(['', 'ana', 'ana@', 'ana@correo', '@example.com', 'a na@example.com'])(
    'rejects %p',
    (email) => {
      expect(validateEmail(email)).toBe('Escribe un correo válido');
    },
  );
});
