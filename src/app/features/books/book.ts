export interface Book {
  id: number;
  name: string;
  quantityInPackage: number;
  unitOfBook: string;
  category: { id: number; name: string };
}

export const BOOK_GENRES = [
  { value: 'fantasia', label: 'Fantasia' },
  { value: 'romance', label: 'Romance' },
  { value: 'suspense', label: 'Suspense' },
] as const;

export type BookGenre = (typeof BOOK_GENRES)[number]['value'];

export function parseBookGenre(value: string | undefined): BookGenre | undefined {
  return BOOK_GENRES.find((genre) => genre.value === value)?.value;
}
