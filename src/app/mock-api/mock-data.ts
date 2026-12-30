import { Book } from '../features/books/book';
import { Category } from '../features/categories/category';

export type StoredBook = Omit<Book, 'category'> & { categoryId: number };

export interface MockData {
  categories: Category[];
  books: StoredBook[];
}

/** Credenciais de demonstração. Só existem na API simulada. */
export const MOCK_USER = { id: 1, login: 'demo', password: 'demo' } as const;

export const INITIAL_DATA: MockData = {
  categories: [
    { id: 1, name: 'Clássicos' },
    { id: 2, name: 'Literatura nacional' },
    { id: 3, name: 'Best-sellers' },
  ],
  books: [
    book(1, 'O Senhor dos Anéis', 4, 'Fantasia', 1),
    book(2, 'O Hobbit', 6, 'Fantasia', 1),
    book(3, 'Orgulho e Preconceito', 5, 'Romance', 1),
    book(4, 'Dom Casmurro', 8, 'Romance', 2),
    book(5, 'Iracema', 3, 'Romance', 2),
    book(6, 'Harry Potter e a Pedra Filosofal', 10, 'Fantasia', 3),
    book(7, 'O Código Da Vinci', 7, 'Suspense', 3),
    book(8, 'Garota Exemplar', 2, 'Suspense', 3),
  ],
};

function book(
  id: number,
  name: string,
  quantityInPackage: number,
  unitOfBook: string,
  categoryId: number,
): StoredBook {
  return { id, name, quantityInPackage, unitOfBook, categoryId };
}
