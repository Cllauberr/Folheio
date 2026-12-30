import { Component, inject, input, signal } from '@angular/core';
import { form, FormField, FormRoot, maxLength, required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { getApiErrorMessage } from '@core/api/api-error';
import { APP_NAME } from '@core/app-name';
import { Auth } from '@core/auth/auth';
import { Credentials } from '@core/auth/session';
import { LINKS } from '@core/routing/app-paths';
import { FieldErrors } from '@shared/ui/field-errors';

@Component({
  selector: 'app-login',
  imports: [FieldErrors, FormField, FormRoot],
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  readonly returnUrl = input<string>();

  protected readonly appName = APP_NAME;
  protected readonly errorMessage = signal('');
  protected readonly loginForm = form(
    signal<Credentials>({ login: '', password: '' }),
    (path) => {
      required(path.login, { message: 'Informe o login.' });
      maxLength(path.login, 20, { message: 'O login deve ter até 20 caracteres.' });
      required(path.password, { message: 'Informe a senha.' });
      maxLength(path.password, 100, { message: 'A senha deve ter até 100 caracteres.' });
    },
    { submission: { action: () => this.signIn() } },
  );

  private async signIn(): Promise<void> {
    this.errorMessage.set('');
    try {
      await firstValueFrom(this.auth.login(this.loginForm().value()));
      await this.router.navigateByUrl(this.returnUrl() ?? LINKS.home);
    } catch (error) {
      this.errorMessage.set(getApiErrorMessage(error));
    }
  }
}
