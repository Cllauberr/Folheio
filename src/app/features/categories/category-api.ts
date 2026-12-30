import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '@core/api/api-base-url';
import { Category, CategoryInput } from './category';

@Service()
export class CategoryApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/category`;

  listResource() {
    return httpResource<Category[]>(() => this.url);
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
