/** Segmentos usados na definição das rotas. */
export const SEGMENTS = {
  login: 'login',
  books: 'books',
  categories: 'categories',
  new: 'new',
  edit: 'edit',
} as const;

const BOOKS = `/${SEGMENTS.books}` as const;
const CATEGORIES = `/${SEGMENTS.categories}` as const;

/** Endereços absolutos usados em links e navegações. */
export const LINKS = {
  home: '/',
  login: `/${SEGMENTS.login}`,
  books: BOOKS,
  book: (id: number) => `${BOOKS}/${id}`,
  categories: CATEGORIES,
  categoryNew: `${CATEGORIES}/${SEGMENTS.new}`,
  categoryEdit: (id: number) => `${CATEGORIES}/${id}/${SEGMENTS.edit}`,
} as const;
