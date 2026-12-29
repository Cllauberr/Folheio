import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Login } from './login';

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let http: HttpTestingController;
  let page: HTMLElement;

  const submit = () => {
    page.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
  };
  const type = (selector: string, value: string) => {
    const field = page.querySelector<HTMLInputElement>(selector)!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
  };

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Login);
    page = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('exige login e senha antes de chamar a API', async () => {
    submit();
    expect(page.textContent).toContain('Informe o login.');
    expect(page.textContent).toContain('Informe a senha.');
  });

  it('mostra o erro devolvido pela API', async () => {
    type('#login', 'ana');
    type('#password', 'errada');
    submit();
    http
      .expectOne('/api/authentication/login')
      .flush(
        { error: true, message: 'Login ou senha inválidos.' },
        { status: 401, statusText: 'Unauthorized' },
      );
    await vi.waitFor(() =>
      expect(page.querySelector('[role=alert]')?.textContent).toBe('Login ou senha inválidos.'),
    );
  });

  it('volta à página que exigiu o login', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture.componentRef.setInput('returnUrl', '/books/100');
    type('#login', 'ana');
    type('#password', 'segredo');
    submit();
    const req = http.expectOne('/api/authentication/login');
    expect(req.request.body).toEqual({ login: 'ana', password: 'segredo' });
    req.flush({ result: { token: 'Bearer abc', expiresIn: 1800, user: { id: 1, login: 'ana' } } });
    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith('/books/100'));
  });
});
