import { HttpInterceptorFn } from '@angular/common/http';
import { authInterceptor } from '@core/auth/auth-interceptor';
import { mockApiInterceptor } from './mock-api/mock-api-interceptor';

/** A API simulada vem por último para receber as requisições já autenticadas. */
export const apiInterceptors: HttpInterceptorFn[] = [authInterceptor, mockApiInterceptor];
