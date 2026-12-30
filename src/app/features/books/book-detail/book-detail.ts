import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { RouterLink } from '@angular/router';
import { isNotFound } from '@core/api/api-error';
import { LINKS } from '@core/routing/app-paths';
import { ErrorAlert } from '@shared/ui/error-alert';
import { Loading } from '@shared/ui/loading';
import { BookApi } from '../book-api';

@Component({
  selector: 'app-book-detail',
  imports: [ErrorAlert, Loading, RouterLink],
  templateUrl: './book-detail.html',
})
export class BookDetail {
  readonly id = input.required({ transform: numberAttribute });

  protected readonly links = LINKS;
  protected readonly book = inject(BookApi).getResource(this.id);
  protected readonly notFound = computed(() => isNotFound(this.book.error()));
}
