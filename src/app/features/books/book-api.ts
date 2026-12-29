import { httpResource } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { API_BASE_URL } from '@core/api/api-base-url';
import { Book, BookGenre } from './book';

@Service()
export class BookApi {
  // Na API, livros são "product".
  private readonly url = `${inject(API_BASE_URL)}/product`;

  listResource(genre: () => BookGenre | undefined) {
    return httpResource<Book[]>(() => {
      const value = genre();
      return value ? `${this.url}/by-type/${value}` : this.url;
    });
  }

  getResource(id: () => number) {
    return httpResource<Book>(() => `${this.url}/${id()}`);
  }
}
