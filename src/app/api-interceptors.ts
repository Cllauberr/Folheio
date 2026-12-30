import { HttpInterceptorFn } from '@angular/common/http';
import { authInterceptor } from '@core/auth/auth-interceptor';

/** Na configuração `mock` do angular.json, este arquivo dá lugar a `api-interceptors.mock.ts`. */
export const apiInterceptors: HttpInterceptorFn[] = [authInterceptor];
