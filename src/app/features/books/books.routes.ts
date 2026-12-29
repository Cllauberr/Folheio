import { Routes } from '@angular/router';
import { numericIdMatch } from '@core/routing/numeric-id-match';

export const booksRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Livros',
    loadComponent: () => import('./book-list/book-list').then((m) => m.BookList),
  },
  {
    path: ':id',
    title: 'Detalhes do livro',
    canMatch: [numericIdMatch],
    loadComponent: () => import('./book-detail/book-detail').then((m) => m.BookDetail),
  },
];
