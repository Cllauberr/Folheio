import { HttpErrorResponse } from '@angular/common/http';
import { getApiErrorMessage } from './api-error';

describe('getApiErrorMessage', () => {
  const message = (status: number, error: unknown) =>
    getApiErrorMessage(new HttpErrorResponse({ status, error }));

  it.each([
    ['texto', 'Nome inválido', 'Nome inválido'],
    ['lista', ['Erro A.', 'Erro B.'], 'Erro A. Erro B.'],
    ['message', { error: true, message: 'Login ou senha inválidos.' }, 'Login ou senha inválidos.'],
    ['ProblemDetails', { title: 'x', detail: 'Não existe.' }, 'Não existe.'],
    ['erros de validação', { errors: { Name: ['Nome longo.'] } }, 'Nome longo.'],
  ])('lê o formato %s', (_format, body, expected) => {
    expect(message(400, body)).toBe(expected);
  });

  it('não expõe detalhes de falhas do servidor', () => {
    expect(message(500, 'stack trace')).not.toContain('stack trace');
  });

  it('informa falha de conexão e usa uma mensagem padrão para erros desconhecidos', () => {
    expect(message(0, null)).toContain('conectar');
    expect(getApiErrorMessage(new Error('interno'))).not.toContain('interno');
  });
});
