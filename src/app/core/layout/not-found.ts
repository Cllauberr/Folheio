import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LINKS } from '@core/routing/app-paths';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <h1 class="h3">Página não encontrada</h1>
    <p>O endereço acessado não existe.</p>
    <a class="btn btn-primary" [routerLink]="links.home">Voltar ao início</a>
  `,
})
export class NotFound {
  protected readonly links = LINKS;
}
