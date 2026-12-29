import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Auth } from './auth';
import { authGuard, guestGuard } from './auth-guards';
import { authInterceptor } from './auth-interceptor';

@Component({ template: '' })
class Page {}

describe('Autenticação', () => {
  let http: HttpTestingController;

  function login(expiresIn = 1800): void {
    TestBed.inject(Auth).login({ login: 'ana', password: 'segredo' }).subscribe();
    http.expectOne('/api/authentication/login').flush({
      error: false,
      result: { token: 'Bearer abc', expiresIn, user: { id: 1, login: 'ana' } },
    });
  }

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'login', component: Page, canActivate: [guestGuard] },
          { path: 'books', component: Page, canActivate: [authGuard] },
          { path: '', component: Page },
        ]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('envia o token da API sem duplicar o prefixo Bearer', () => {
    login();
    TestBed.inject(HttpClient).get('/api/category').subscribe();
    const { request } = http.expectOne('/api/category');
    expect(request.headers.get('Authorization')).toBe('Bearer abc');
  });

  it('não envia o token a outros endereços', () => {
    login();
    TestBed.inject(HttpClient).get('https://exemplo.com/api/x').subscribe();
    const { request } = http.expectOne('https://exemplo.com/api/x');
    expect(request.headers.has('Authorization')).toBe(false);
  });

  it('considera a sessão encerrada quando o token expira', () => {
    login(0);
    expect(TestBed.inject(Auth).isAuthenticated()).toBe(false);
  });

  it('ignora uma sessão armazenada corrompida', () => {
    sessionStorage.setItem('book-catalog.session', '{invalido');
    expect(TestBed.inject(Auth).isAuthenticated()).toBe(false);
  });

  it('redireciona visitantes ao login, guardando a página de origem', async () => {
    await RouterTestingHarness.create('/books');
    expect(TestBed.inject(Router).url).toBe('/login?returnUrl=%2Fbooks');
  });

  it('encerra a sessão e volta ao login quando a API responde 401', async () => {
    login();
    await RouterTestingHarness.create('/books');
    TestBed.inject(HttpClient)
      .get('/api/category')
      .subscribe({ error: () => undefined });
    http.expectOne('/api/category').flush(null, { status: 401, statusText: 'Unauthorized' });

    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/login?returnUrl=%2Fbooks'));
    expect(sessionStorage.length).toBe(0);
  });
});
