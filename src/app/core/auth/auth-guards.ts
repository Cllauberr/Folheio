import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { LINKS } from '@core/routing/app-paths';
import { Auth } from './auth';
import { loginUrlTree } from './login-url-tree';

export const authGuard: CanActivateFn = (_route, state) =>
  inject(Auth).isAuthenticated() || loginUrlTree(inject(Router), state.url);

export const guestGuard: CanActivateFn = () =>
  !inject(Auth).isAuthenticated() || inject(Router).createUrlTree([LINKS.home]);
