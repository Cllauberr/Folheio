import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { categoriesRoutes } from './categories.routes';

describe('Categorias', () => {
  let http: HttpTestingController;
  let harness: RouterTestingHarness;

  const page = () => harness.routeNativeElement!;
  const button = (text: string) =>
    [...page().querySelectorAll('button')].find((b) => b.textContent.trim() === text)!;
  const type = (selector: string, value: string) => {
    const field = page().querySelector<HTMLInputElement>(selector)!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
  };
  const submit = () => {
    page()
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    harness.detectChanges();
  };
  const flush = async (method: string, url: string, body: object | null, status = 200) => {
    const req = await vi.waitFor(() => http.expectOne({ url, method }));
    req.flush(body, { status, statusText: 'x' });
    return req.request;
  };
  const respond = async (url: string, body: object, status = 200) => {
    await flush('GET', url, body, status);
    await harness.fixture.whenStable();
  };

  beforeEach(async () => {
    // O jsdom não implementa a abertura modal de <dialog>.
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
      this.open = true;
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [{ path: 'categories', children: categoriesRoutes }],
          withComponentInputBinding(),
        ),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => http.verify());

  it('lista as categorias', async () => {
    await harness.navigateByUrl('/categories');
    await respond('/api/category', [{ id: 100, name: 'Livros' }]);
    expect(page().querySelector('tbody')?.textContent).toContain('Livros');
  });

  it('busca por nome, codificando a URL', async () => {
    await harness.navigateByUrl('/categories?name=a%2Fb');
    await respond('/api/category/search/a%2Fb', []);
    expect(page().textContent).toContain('Nenhuma categoria encontrada.');
  });

  it('busca por ID e trata 404 como lista vazia', async () => {
    await harness.navigateByUrl('/categories?id=100');
    await respond('/api/category/100', { id: 100, name: 'Livros' });
    expect(page().querySelectorAll('tbody tr')).toHaveLength(1);

    await harness.navigateByUrl('/categories?id=9');
    await respond('/api/category/9', { detail: 'x' }, 404);
    expect(page().textContent).toContain('Nenhuma categoria encontrada.');
  });

  it('exclui somente após a confirmação e recarrega a lista', async () => {
    await harness.navigateByUrl('/categories');
    await respond('/api/category', [{ id: 7, name: 'Antiga' }]);
    button('Excluir').click();
    await harness.fixture.whenStable();
    expect(page().textContent).toContain('Todos os livros dessa categoria');

    page().querySelector<HTMLButtonElement>('dialog .btn-danger')!.click();
    await flush('DELETE', '/api/category/7', null, 204);
    await respond('/api/category', []);
    expect(page().textContent).toContain('Categoria "Antiga" excluída.');
    expect(page().querySelector('dialog')).toBeNull();
  });

  it('valida e cadastra uma categoria', async () => {
    await harness.navigateByUrl('/categories/new');
    type('#name', '   ');
    submit();
    expect(page().textContent).toContain('Informe o nome da categoria.');

    type('#name', ' Terror ');
    submit();
    const request = await flush('POST', '/api/category', { id: 1, name: 'Terror' }, 201);
    expect(request.body).toEqual({ name: 'Terror' });
    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/categories'));
    await respond('/api/category', []);
  });

  it('carrega e atualiza uma categoria', async () => {
    await harness.navigateByUrl('/categories/100/edit');
    await respond('/api/category/100', { id: 100, name: 'Livros' });
    expect(page().querySelector<HTMLInputElement>('#name')!.value).toBe('Livros');

    type('#name', 'Ficção');
    submit();
    const request = await flush('PUT', '/api/category/100', { id: 100, name: 'Ficção' });
    expect(request.body).toEqual({ name: 'Ficção' });
    await respond('/api/category', []);
  });
});
