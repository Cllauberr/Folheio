import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { APP_NAME } from '@core/app-name';
import { Auth } from '@core/auth/auth';
import { LINKS } from '@core/routing/app-paths';

@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './shell.html',
})
export class Shell {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  protected readonly appName = APP_NAME;
  protected readonly links = LINKS;
  protected readonly userLogin = this.auth.userLogin;

  protected logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl(LINKS.login);
  }
}
