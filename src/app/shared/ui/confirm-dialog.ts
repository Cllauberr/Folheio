import { afterNextRender, Component, ElementRef, input, output, viewChild } from '@angular/core';

/** Diálogo modal que abre ao ser renderizado. O pai o remove ao receber `closed`. */
@Component({
  selector: 'app-confirm-dialog',
  template: `
    <dialog
      #dialog
      class="border-0 rounded shadow p-4"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-body"
      (cancel)="onCancel($event)"
      (close)="closed.emit()"
    >
      <h2 id="confirm-dialog-title" class="h5">{{ heading() }}</h2>
      <div id="confirm-dialog-body"><ng-content /></div>
      <div class="d-flex justify-content-end gap-2 mt-4">
        <button
          type="button"
          class="btn btn-outline-secondary"
          [disabled]="busy()"
          (click)="dialog.close()"
        >
          Cancelar
        </button>
        <button type="button" class="btn btn-danger" [disabled]="busy()" (click)="confirmed.emit()">
          {{ confirmLabel() }}
        </button>
      </div>
    </dialog>
  `,
  styles: `
    dialog {
      max-width: 30rem;
    }

    dialog::backdrop {
      background: rgb(0 0 0 / 50%);
    }
  `,
})
export class ConfirmDialog {
  readonly heading = input.required<string>();
  readonly confirmLabel = input('Confirmar');
  readonly busy = input(false);
  readonly confirmed = output();
  readonly closed = output();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  protected onCancel(event: Event): void {
    if (this.busy()) event.preventDefault();
  }
}
