import { Component } from '@angular/core';

@Component({
  selector: 'app-loading',
  template: `
    <div class="d-flex align-items-center gap-2 py-3" role="status">
      <span class="spinner-border spinner-border-sm" aria-hidden="true"></span>
      Carregando...
    </div>
  `,
})
export class Loading {}
