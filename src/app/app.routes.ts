import { Routes } from '@angular/router';
import { authGuard, guestGuard } from '@core/auth/auth-guards';
import { Shell } from '@core/layout/shell';
import { SEGMENTS } from '@core/routing/app-paths';

export const routes: Routes = [
  {
    path: SEGMENTS.login,
    title: 'Entrar',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: SEGMENTS.categories },
      {
        path: SEGMENTS.categories,
        loadChildren: () =>
          import('./features/categories/categories.routes').then((m) => m.categoriesRoutes),
      },
      {
        path: SEGMENTS.books,
        loadChildren: () => import('./features/books/books.routes').then((m) => m.booksRoutes),
      },
      {
        path: '**',
        title: 'Página não encontrada',
        loadComponent: () => import('@core/layout/not-found').then((m) => m.NotFound),
      },
    ],
  },
];
