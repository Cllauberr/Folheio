import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '@core/api/api-base-url';
import { Category, CategoryInput } from './category';

export interface CategoryFilter {
  id?: number;
  name?: string;
}

@Service()
export class CategoryApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/category`;

  listResource(filter: () => CategoryFilter) {
    return httpResource<Category[]>(
      () => {
        const { id, name } = filter();
        if (id !== undefined) return `${this.url}/${id}`;
        return name ? `${this.url}/search/${encodeURIComponent(name)}` : this.url;
      },
      // A busca por ID devolve um único objeto; as demais, uma lista.
      { parse: (body) => (Array.isArray(body) ? body : [body]) as Category[] },
    );
  }

  getResource(id: () => number | undefined) {
    return httpResource<Category>(() => {
      const value = id();
      return value === undefined ? undefined : `${this.url}/${value}`;
    });
  }

  create(category: CategoryInput): Observable<Category> {
    return this.http.post<Category>(this.url, category);
  }

  update(id: number, category: CategoryInput): Observable<Category> {
    return this.http.put<Category>(`${this.url}/${id}`, category);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
