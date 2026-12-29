import { Component, computed, input, output } from '@angular/core';
import { getApiErrorMessage } from '@core/api/api-error';

@Component({
  selector: 'app-error-alert',
  template: `
    <div class="alert alert-danger d-flex align-items-center justify-content-between" role="alert">
      {{ message() }}
      <button type="button" class="btn btn-outline-danger btn-sm" (click)="retry.emit()">
        Tentar novamente
      </button>
    </div>
  `,
})
export class ErrorAlert {
  readonly error = input.required<unknown>();
  readonly retry = output();

  protected readonly message = computed(() => getApiErrorMessage(this.error()));
}
