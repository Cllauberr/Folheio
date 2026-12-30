import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LINKS } from '@core/routing/app-paths';
import { search } from '@shared/search/search';
import { ErrorAlert } from '@shared/ui/error-alert';
import { Loading } from '@shared/ui/loading';
import { BOOK_GENRES, BookGenre, parseBookGenre } from '../book';
import { BookApi } from '../book-api';

@Component({
  selector: 'app-book-list',
  imports: [ErrorAlert, Loading, RouterLink],
  templateUrl: './book-list.html',
})
export class BookList {
  private readonly router = inject(Router);

  readonly genre = input<BookGenre | undefined, string | undefined>(undefined, {
    transform: parseBookGenre,
  });
  readonly q = input<string>();

  protected readonly links = LINKS;
  protected readonly genres = BOOK_GENRES;
  protected readonly books = inject(BookApi).listResource(this.genre);
  protected readonly results = computed(() =>
    this.books.hasValue()
      ? search(
          this.books.value(),
          this.q() ?? '',
          ({ id, name, unitOfBook, category }) => `${id} ${name} ${unitOfBook} ${category.name}`,
        )
      : [],
  );

  protected async filterByGenre(genre: string): Promise<void> {
    await this.router.navigate([LINKS.books], {
      queryParams: { genre: genre || null },
      queryParamsHandling: 'merge',
    });
  }

  protected async search(term: string): Promise<void> {
    await this.router.navigate([LINKS.books], {
      queryParams: { q: term || null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
