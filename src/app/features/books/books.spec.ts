import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { booksRoutes } from './books.routes';

const book = {
  id: 100,
  name: 'Senhor dos aneis',
  quantityInPackage: 4,
  unitOfBook: 'Romance',
  category: { id: 100, name: 'Livros' },
};

describe('Livros', () => {
  let http: HttpTestingController;
  let harness: RouterTestingHarness;

  const respond = async (url: string, body: object, status = 200) => {
    const req = await vi.waitFor(() => http.expectOne(url));
    req.flush(body, { status, statusText: 'x' });
    await harness.fixture.whenStable();
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'books', children: booksRoutes }], withComponentInputBinding()),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => http.verify());

  it('lista os livros', async () => {
    await harness.navigateByUrl('/books');
    await respond('/api/product', [book]);
    expect(harness.routeNativeElement!.querySelector('tbody')?.textContent).toContain(book.name);
  });

  it('filtra pelo gênero da URL e ignora gêneros desconhecidos', async () => {
    await harness.navigateByUrl('/books?genre=romance');
    await respond('/api/product/by-type/romance', [book]);
    await harness.navigateByUrl('/books?genre=invalido');
    await respond('/api/product', []);
    expect(harness.routeNativeElement!.textContent).toContain('Nenhum livro encontrado.');
  });

  it('combina a busca com o gênero e mantém ambos na URL', async () => {
    await harness.navigateByUrl('/books?genre=romance');
    await respond('/api/product/by-type/romance', [
      book,
      { ...book, id: 101, name: 'Dom Casmurro' },
    ]);

    const page = harness.routeNativeElement!;
    const field = page.querySelector<HTMLInputElement>('input[type=search]')!;
    field.value = 'casmuro';
    field.dispatchEvent(new Event('input'));
    await vi.waitFor(() =>
      expect(TestBed.inject(Router).url).toBe('/books?genre=romance&q=casmuro'),
    );
    await harness.fixture.whenStable();
    expect(page.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(page.querySelector('tbody')?.textContent).toContain('Dom Casmurro');
  });

  it('mostra os detalhes e informa quando o livro não existe', async () => {
    await harness.navigateByUrl('/books/100');
    await respond('/api/product/100', book);
    expect(harness.routeNativeElement!.textContent).toContain('Romance');

    await harness.navigateByUrl('/books/9');
    await respond('/api/product/9', { detail: 'x' }, 404);
    expect(harness.routeNativeElement!.textContent).toContain('Nenhum livro existe com o ID 9.');
  });

  it('não aceita um ID inválido na rota', async () => {
    await expect(harness.navigateByUrl('/books/abc')).rejects.toThrow();
  });
});
