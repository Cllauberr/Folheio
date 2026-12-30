import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { form, FormField, FormRoot, validate } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { getApiErrorMessage, isNotFound } from '@core/api/api-error';
import { LINKS } from '@core/routing/app-paths';
import { parseId } from '@core/routing/parse-id';
import { ConfirmDialog } from '@shared/ui/confirm-dialog';
import { ErrorAlert } from '@shared/ui/error-alert';
import { FieldErrors } from '@shared/ui/field-errors';
import { Loading } from '@shared/ui/loading';
import { Category } from '../category';
import { CategoryApi } from '../category-api';

interface CategorySearch {
  by: 'name' | 'id';
  term: string;
}

@Component({
  selector: 'app-category-list',
  imports: [ConfirmDialog, ErrorAlert, FieldErrors, FormField, FormRoot, Loading, RouterLink],
  templateUrl: './category-list.html',
})
export class CategoryList {
  private readonly api = inject(CategoryApi);
  private readonly router = inject(Router);

  readonly name = input<string>();
  readonly id = input<number | undefined, string | undefined>(undefined, { transform: parseId });

  protected readonly links = LINKS;
  protected readonly categories = this.api.listResource(() => ({
    id: this.id(),
    name: this.name(),
  }));
  protected readonly notFound = computed(() => isNotFound(this.categories.error()));
  protected readonly hasFilter = computed(() => !!this.name() || this.id() !== undefined);

  protected readonly searchForm = form(
    linkedSignal<CategorySearch>(() => {
      const id = this.id();
      return id === undefined
        ? { by: 'name', term: this.name() ?? '' }
        : { by: 'id', term: String(id) };
    }),
    (path) => {
      validate(path.term, ({ value, valueOf }) =>
        valueOf(path.by) === 'id' && value().trim() && parseId(value()) === undefined
          ? { kind: 'id', message: 'Informe um ID numérico válido.' }
          : undefined,
      );
    },
    { submission: { action: () => this.search() } },
  );

  protected readonly categoryToDelete = signal<Category | undefined>(undefined);
  protected readonly deleting = signal(false);
  protected readonly deleteError = signal('');
  protected readonly statusMessage = signal('');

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

  private async search(): Promise<void> {
    const { by, term } = this.searchForm().value();
    const value = term.trim();
    this.statusMessage.set('');
    await this.router.navigate([LINKS.categories], {
      queryParams: value ? { [by]: value } : {},
    });
  }
}
