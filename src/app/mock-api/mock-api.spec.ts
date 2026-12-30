import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom, Observable } from 'rxjs';
import { Auth } from '@core/auth/auth';
import { SEGMENTS } from '@core/routing/app-paths';
import { apiInterceptors } from '../api-interceptors.mock';
import { Book } from '../features/books/book';
import { Category } from '../features/categories/category';

describe('API simulada', () => {
  let http: HttpClient;

  const signIn = (password = 'demo') =>
    firstValueFrom(TestBed.inject(Auth).login({ login: 'demo', password }));
  const get = <T>(url: string) => firstValueFrom(http.get<T>(url));
  const statusOf = (request: Observable<unknown>) =>
    firstValueFrom(request).then(
      () => 'sucesso',
      (error: { status: number }) => error.status,
    );
  const start = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: SEGMENTS.login, children: [] }]),
        provideHttpClient(withInterceptors(apiInterceptors)),
      ],
    });
    http = TestBed.inject(HttpClient);
  };

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    start();
  });

  it('mantém a autenticação: recusa senha errada e acesso sem login', async () => {
    await expect(signIn('errada')).rejects.toMatchObject({ status: 401 });
    expect(TestBed.inject(Auth).isAuthenticated()).toBe(false);
    expect(await statusOf(http.get('/api/category'))).toBe(401);

    await signIn();
    expect(await statusOf(http.get('/api/category'))).toBe('sucesso');
  });

  it('consulta livros por gênero e por ID', async () => {
    await signIn();
    const books = await get<Book[]>('/api/product/by-type/suspense');
    expect(books.map((book) => book.unitOfBook)).toEqual(['Suspense', 'Suspense']);
    expect(await get<Book>('/api/product/4')).toMatchObject({
      name: 'Dom Casmurro',
      category: { id: 2, name: 'Literatura nacional' },
    });
    expect(await statusOf(http.get('/api/product/999'))).toBe(404);
  });

  it('cadastra e edita categorias, preservando os dados ao recarregar', async () => {
    await signIn();
    const created = await firstValueFrom(http.post<Category>('/api/category', { name: 'A/B' }));
    await firstValueFrom(http.put(`/api/category/${created.id}`, { name: 'C/D' }));
    start();
    expect(await get(`/api/category/${created.id}`)).toEqual({ id: created.id, name: 'C/D' });
    expect(await statusOf(http.post('/api/category', { name: ' ' }))).toBe(400);
  });

  it('exclui a categoria junto com os livros dela', async () => {
    await signIn();
    await firstValueFrom(http.delete('/api/category/3'));
    expect(await statusOf(http.get('/api/category/3'))).toBe(404);
    expect(await get('/api/product/by-type/suspense')).toEqual([]);
  });
});
