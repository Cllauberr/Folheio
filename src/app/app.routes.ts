import { Routes } from '@angular/router';
import { authGuard, guestGuard } from '@core/auth/auth-guards';
import { Shell } from '@core/layout/shell';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Entrar',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      {
        path: '**',
        title: 'Página não encontrada',
        loadComponent: () => import('@core/layout/not-found').then((m) => m.NotFound),
      },
    ],
  },
];
