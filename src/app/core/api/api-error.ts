import { HttpErrorResponse } from '@angular/common/http';

const FALLBACK_MESSAGE = 'Não foi possível concluir a operação. Tente novamente.';

export function isNotFound(error: unknown): boolean {
  return findHttpError(error)?.status === 404;
}

export function getApiErrorMessage(error: unknown): string {
  const httpError = findHttpError(error);
  if (!httpError) return FALLBACK_MESSAGE;
  if (httpError.status === 0) return 'Não foi possível conectar ao servidor.';
  if (httpError.status >= 500) return 'O servidor está indisponível. Tente novamente mais tarde.';

  return readMessage(httpError.error) ?? FALLBACK_MESSAGE;
}

/** Resources podem encapsular o erro original em `cause`. */
function findHttpError(error: unknown): HttpErrorResponse | undefined {
  if (error instanceof HttpErrorResponse) return error;
  return error instanceof Error && error.cause instanceof HttpErrorResponse
    ? error.cause
    : undefined;
}

function readMessage(body: unknown): string | undefined {
  if (typeof body === 'string') return body.trim() || undefined;
  if (Array.isArray(body)) {
    return body.filter((item) => typeof item === 'string').join(' ') || undefined;
  }
  if (typeof body !== 'object' || body === null) return undefined;

  if ('message' in body) return readMessage(body.message);
  if ('detail' in body) return readMessage(body.detail);
  if ('errors' in body && typeof body.errors === 'object' && body.errors !== null) {
    return readMessage(Object.values(body.errors).flat());
  }
  return undefined;
}
