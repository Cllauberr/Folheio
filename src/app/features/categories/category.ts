export interface Category {
  id: number;
  name: string;
}

export type CategoryInput = Omit<Category, 'id'>;

export const CATEGORY_NAME_MAX_LENGTH = 20;
