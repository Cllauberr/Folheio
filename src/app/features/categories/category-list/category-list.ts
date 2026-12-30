import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { getApiErrorMessage } from '@core/api/api-error';
import { LINKS } from '@core/routing/app-paths';
import { search } from '@shared/search/search';
import { ConfirmDialog } from '@shared/ui/confirm-dialog';
import { ErrorAlert } from '@shared/ui/error-alert';
import { Loading } from '@shared/ui/loading';
import { Category } from '../category';
import { CategoryApi } from '../category-api';

@Component({
  selector: 'app-category-list',
  imports: [ConfirmDialog, ErrorAlert, Loading, RouterLink],
  templateUrl: './category-list.html',
})
export class CategoryList {
  private readonly api = inject(CategoryApi);
  private readonly router = inject(Router);

  readonly q = input<string>();

  protected readonly links = LINKS;
  protected readonly categories = this.api.listResource();
  protected readonly results = computed(() =>
    this.categories.hasValue()
      ? search(this.categories.value(), this.q() ?? '', ({ id, name }) => `${id} ${name}`)
      : [],
  );

  protected readonly categoryToDelete = signal<Category | undefined>(undefined);
  protected readonly deleting = signal(false);
  protected readonly deleteError = signal('');
  protected readonly statusMessage = signal('');

  protected async search(term: string): Promise<void> {
    this.statusMessage.set('');
    await this.router.navigate([LINKS.categories], {
      queryParams: { q: term || null },
      replaceUrl: true,
    });
  }

  protected askToDelete(category: Category): void {
    this.deleteError.set('');
    this.statusMessage.set('');
    this.categoryToDelete.set(category);
  }

  protected async delete({ id, name }: Category): Promise<void> {
    this.deleting.set(true);
    this.deleteError.set('');
    try {
      await firstValueFrom(this.api.delete(id));
      this.categoryToDelete.set(undefined);
      this.statusMessage.set(`Categoria "${name}" excluída.`);
      this.categories.reload();
    } catch (error) {
      this.deleteError.set(getApiErrorMessage(error));
    } finally {
      this.deleting.set(false);
    }
  }
}
