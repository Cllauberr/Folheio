import { Routes } from '@angular/router';
import { numericIdMatch } from '@core/routing/numeric-id-match';

const loadForm = () => import('./category-form/category-form').then((m) => m.CategoryForm);

export const categoriesRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Categorias',
    loadComponent: () => import('./category-list/category-list').then((m) => m.CategoryList),
  },
  { path: 'new', title: 'Nova categoria', loadComponent: loadForm },
  {
    path: ':id/edit',
    title: 'Editar categoria',
    canMatch: [numericIdMatch],
    loadComponent: loadForm,
  },
];
