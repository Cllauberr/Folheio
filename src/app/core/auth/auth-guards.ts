import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { LINKS } from '@core/routing/app-paths';
import { Auth } from './auth';

export const authGuard: CanActivateFn = (_route, state) =>
  inject(Auth).isAuthenticated() ||
  inject(Router).createUrlTree([LINKS.login], { queryParams: { returnUrl: state.url } });

export const guestGuard: CanActivateFn = () =>
  !inject(Auth).isAuthenticated() || inject(Router).createUrlTree([LINKS.home]);
