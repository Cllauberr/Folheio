import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API_BASE_URL } from '@core/api/api-base-url';
import { LINKS } from '@core/routing/app-paths';
import { Auth } from './auth';
import { loginUrlTree } from './login-url-tree';
import { SKIP_AUTH } from './skip-auth';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // O token só pode ser enviado à nossa API, nunca a outros endereços.
  if (req.context.get(SKIP_AUTH) || !req.url.startsWith(`${inject(API_BASE_URL)}/`)) {
    return next(req);
  }

  const auth = inject(Auth);
  const router = inject(Router);
  const authorization = auth.authorization();
  const request = authorization ? req.clone({ setHeaders: { Authorization: authorization } }) : req;

  return next(request).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        auth.logout();
        if (!router.url.startsWith(LINKS.login)) {
          void router.navigateByUrl(loginUrlTree(router, router.url));
        }
      }
      return throwError(() => error);
    }),
  );
};
