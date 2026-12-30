import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { delay, of, switchMap, throwError } from 'rxjs';
import { API_BASE_URL } from '@core/api/api-base-url';
import { Credentials, LoginResponse } from '@core/auth/session';
import { CATEGORY_NAME_MAX_LENGTH, CategoryInput } from '../features/categories/category';
import { MOCK_USER } from './mock-data';
import { MockStore } from './mock-store';

const MOCK_TOKEN = 'Bearer mock-token';
const SESSION_SECONDS = 1800;
/** Deixa visíveis os estados de carregamento. */
const LATENCY_MS = 200;

interface MockResponse {
  status: number;
  body?: unknown;
}

const NOT_FOUND: MockResponse = { status: 404, body: { detail: 'Registro não encontrado.' } };
const METHOD_NOT_ALLOWED: MockResponse = { status: 405 };

/** Responde às chamadas da API com dados locais, sem acessar a rede. */
export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  const baseUrl = `${inject(API_BASE_URL)}/`;
  if (!req.url.startsWith(baseUrl)) return next(req);

  const store = inject(MockStore);
  const path = req.url.slice(baseUrl.length).split('/');

  return of(null).pipe(
    delay(LATENCY_MS),
    switchMap(() => {
      const { status, body = null } = respond(req, path, store);
      return status < 400
        ? of(new HttpResponse({ status, body, url: req.url }))
        : throwError(() => new HttpErrorResponse({ status, error: body, url: req.url }));
    }),
  );
};

function respond(req: HttpRequest<unknown>, path: string[], store: MockStore): MockResponse {
  const [resource, ...params] = path;
  if (resource === 'authentication') return login(req.body as Credentials);
  if (req.headers.get('Authorization') !== MOCK_TOKEN) return { status: 401 };
  if (resource === 'category') return category(req, params, store);
  if (resource === 'product') return product(req, params, store);
  return NOT_FOUND;
}

function login(credentials: Credentials): MockResponse {
  if (credentials.login !== MOCK_USER.login || credentials.password !== MOCK_USER.password) {
    return { status: 401, body: { error: true, message: 'Login ou senha inválidos.' } };
  }
  const body: LoginResponse = {
    result: {
      token: MOCK_TOKEN,
      expiresIn: SESSION_SECONDS,
      user: { id: MOCK_USER.id, login: MOCK_USER.login },
    },
  };
  return { status: 200, body };
}

function category(req: HttpRequest<unknown>, [param]: string[], store: MockStore): MockResponse {
  if (param === undefined) {
    if (req.method === 'GET') return ok(store.categories());
    if (req.method !== 'POST') return METHOD_NOT_ALLOWED;
    const input = req.body as CategoryInput;
    return invalidCategory(input) ?? { status: 201, body: store.createCategory(input) };
  }

  const id = Number(param);
  const found = store.category(id);
  if (!found) return NOT_FOUND;

  switch (req.method) {
    case 'GET':
      return ok(found);
    case 'PUT': {
      const input = req.body as CategoryInput;
      return invalidCategory(input) ?? ok(store.updateCategory(id, input));
    }
    case 'DELETE':
      store.deleteCategory(id);
      return { status: 204 };
    default:
      return METHOD_NOT_ALLOWED;
  }
}

function product(
  req: HttpRequest<unknown>,
  [param, genre]: string[],
  store: MockStore,
): MockResponse {
  if (req.method !== 'GET') return METHOD_NOT_ALLOWED;
  if (param === undefined) return ok(store.books());
  if (param === 'by-type') return ok(store.books(genre));

  const found = store.book(Number(param));
  return found ? ok(found) : NOT_FOUND;
}

function invalidCategory({ name }: CategoryInput): MockResponse | undefined {
  return name.trim() && name.length <= CATEGORY_NAME_MAX_LENGTH
    ? undefined
    : { status: 400, body: { errors: { Name: ['Nome de categoria inválido.'] } } };
}

function ok(body: unknown): MockResponse {
  return { status: 200, body };
}
