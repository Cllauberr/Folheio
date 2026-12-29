import { HttpClient, HttpContext } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { map, Observable, tap } from 'rxjs';
import { API_BASE_URL } from '@core/api/api-base-url';
import { SKIP_AUTH } from './skip-auth';
import { Credentials, isSession, LoginResponse, Session } from './session';

const STORAGE_KEY = 'book-catalog.session';

@Service()
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);
  private readonly session = signal(restoreSession());

  readonly userLogin = computed(() => this.session()?.login);

  login(credentials: Credentials): Observable<void> {
    return this.http
      .post<LoginResponse>(`${this.baseUrl}/authentication/login`, credentials, {
        context: new HttpContext().set(SKIP_AUTH, true),
      })
      .pipe(
        tap(({ result }) =>
          this.startSession({
            authorization: result.token,
            login: result.user.login,
            expiresAt: Date.now() + result.expiresIn * 1000,
          }),
        ),
        map(() => undefined),
      );
  }

  logout(): void {
    sessionStorage.removeItem(STORAGE_KEY);
    this.session.set(null);
  }

  isAuthenticated(): boolean {
    return this.authorization() !== null;
  }

  authorization(): string | null {
    const session = this.session();
    return session && session.expiresAt > Date.now() ? session.authorization : null;
  }

  private startSession(session: Session): void {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    this.session.set(session);
  }
}

function restoreSession(): Session | null {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null');
    return isSession(stored) ? stored : null;
  } catch {
    return null;
  }
}
