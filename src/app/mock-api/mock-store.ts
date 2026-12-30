import { Service } from '@angular/core';
import { Book } from '../features/books/book';
import { Category, CategoryInput } from '../features/categories/category';
import { INITIAL_DATA, MockData, StoredBook } from './mock-data';

const STORAGE_KEY = 'book-catalog.mock-data';

/** Dados da API simulada, mantidos no navegador. */
@Service()
export class MockStore {
  private data = restoreData();

  categories(): Category[] {
    return this.data.categories;
  }

  category(id: number): Category | undefined {
    return this.data.categories.find((category) => category.id === id);
  }

  createCategory({ name }: CategoryInput): Category {
    const id = Math.max(0, ...this.data.categories.map((category) => category.id)) + 1;
    const created = { id, name };
    this.save({ ...this.data, categories: [...this.data.categories, created] });
    return created;
  }

  updateCategory(id: number, { name }: CategoryInput): Category {
    const updated = { id, name };
    this.save({
      ...this.data,
      categories: this.data.categories.map((category) => (category.id === id ? updated : category)),
    });
    return updated;
  }

  /** Como na API, também exclui os livros da categoria. */
  deleteCategory(id: number): void {
    this.save({
      categories: this.data.categories.filter((category) => category.id !== id),
      books: this.data.books.filter((book) => book.categoryId !== id),
    });
  }

  books(genre?: string): Book[] {
    return this.data.books
      .filter((book) => !genre || book.unitOfBook.toLowerCase() === genre.toLowerCase())
      .map((book) => this.toBook(book));
  }

  book(id: number): Book | undefined {
    const book = this.data.books.find((item) => item.id === id);
    return book && this.toBook(book);
  }

  private toBook({ categoryId, ...book }: StoredBook): Book {
    return { ...book, category: { id: categoryId, name: this.category(categoryId)?.name ?? '' } };
  }

  private save(data: MockData): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    this.data = data;
  }
}

function restoreData(): MockData {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as MockData | null;
    return Array.isArray(stored?.categories) && Array.isArray(stored.books) ? stored : INITIAL_DATA;
  } catch {
    return INITIAL_DATA;
  }
}
