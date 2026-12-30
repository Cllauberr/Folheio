import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { form, FormField, FormRoot, maxLength, validate } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { getApiErrorMessage } from '@core/api/api-error';
import { LINKS } from '@core/routing/app-paths';
import { parseId } from '@core/routing/parse-id';
import { ErrorAlert } from '@shared/ui/error-alert';
import { FieldErrors } from '@shared/ui/field-errors';
import { Loading } from '@shared/ui/loading';
import { CATEGORY_NAME_MAX_LENGTH, CategoryInput } from '../category';
import { CategoryApi } from '../category-api';

@Component({
  selector: 'app-category-form',
  imports: [ErrorAlert, FieldErrors, FormField, FormRoot, Loading, RouterLink],
  templateUrl: './category-form.html',
})
export class CategoryForm {
  private readonly api = inject(CategoryApi);
  private readonly router = inject(Router);

  readonly id = input<number | undefined, string | undefined>(undefined, { transform: parseId });

  protected readonly links = LINKS;
  protected readonly heading = computed(() =>
    this.id() === undefined ? 'Nova categoria' : 'Editar categoria',
  );
  protected readonly category = this.api.getResource(this.id);
  protected readonly errorMessage = signal('');

  protected readonly categoryForm = form(
    linkedSignal<CategoryInput>(() => ({
      name: this.category.hasValue() ? this.category.value().name : '',
    })),
    (path) => {
      validate(path.name, ({ value }) =>
        value().trim() ? undefined : { kind: 'required', message: 'Informe o nome da categoria.' },
      );
      maxLength(path.name, CATEGORY_NAME_MAX_LENGTH, {
        message: `O nome deve ter até ${CATEGORY_NAME_MAX_LENGTH} caracteres.`,
      });
    },
    { submission: { action: () => this.save() } },
  );

  private async save(): Promise<void> {
    const id = this.id();
    const category = { name: this.categoryForm().value().name.trim() };
    this.errorMessage.set('');
    try {
      await firstValueFrom(
        id === undefined ? this.api.create(category) : this.api.update(id, category),
      );
      await this.router.navigateByUrl(LINKS.categories);
    } catch (error) {
      this.errorMessage.set(getApiErrorMessage(error));
    }
  }
}
