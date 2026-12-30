import { Component, inject, input, signal } from '@angular/core';
import { form, FormField, FormRoot, validate } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { LINKS } from '@core/routing/app-paths';
import { parseId } from '@core/routing/parse-id';
import { ErrorAlert } from '@shared/ui/error-alert';
import { FieldErrors } from '@shared/ui/field-errors';
import { Loading } from '@shared/ui/loading';
import { BOOK_GENRES, BookGenre, parseBookGenre } from '../book';
import { BookApi } from '../book-api';

@Component({
  selector: 'app-book-list',
  imports: [ErrorAlert, FieldErrors, FormField, FormRoot, Loading, RouterLink],
  templateUrl: './book-list.html',
})
export class BookList {
  private readonly router = inject(Router);

  readonly genre = input<BookGenre | undefined, string | undefined>(undefined, {
    transform: parseBookGenre,
  });

  protected readonly links = LINKS;
  protected readonly genres = BOOK_GENRES;
  protected readonly books = inject(BookApi).listResource(this.genre);

  protected readonly idForm = form(
    signal({ id: '' }),
    (path) => {
      validate(path.id, ({ value }) =>
        parseId(value()) === undefined
          ? { kind: 'id', message: 'Informe um ID numérico válido.' }
          : undefined,
      );
    },
    { submission: { action: () => this.openById() } },
  );

  protected async filterByGenre(genre: string): Promise<void> {
    await this.router.navigate([LINKS.books], { queryParams: genre ? { genre } : {} });
  }

  private async openById(): Promise<void> {
    const id = parseId(this.idForm.id().value());
    if (id !== undefined) await this.router.navigateByUrl(LINKS.book(id));
  }
}
