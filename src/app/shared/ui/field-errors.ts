import { Component, computed, input } from '@angular/core';
import { Field } from '@angular/forms/signals';

@Component({
  selector: 'app-field-errors',
  host: { class: 'd-block text-danger small mt-1', 'aria-live': 'polite' },
  template: `
    @for (error of errors(); track $index) {
      <div>{{ error.message }}</div>
    }
  `,
})
export class FieldErrors {
  readonly field = input.required<Field<unknown>>();

  protected readonly errors = computed(() => {
    const state = this.field()();
    return state.touched() ? state.errors() : [];
  });
}
