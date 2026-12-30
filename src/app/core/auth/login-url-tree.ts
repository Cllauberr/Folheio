import { Router, UrlTree } from '@angular/router';
import { LINKS } from '@core/routing/app-paths';

/** `returnUrl` precisa ter o mesmo nome do input de `Login`, que o recebe pela rota. */
export const loginUrlTree = (router: Router, returnUrl: string): UrlTree =>
  router.createUrlTree([LINKS.login], { queryParams: { returnUrl } });
