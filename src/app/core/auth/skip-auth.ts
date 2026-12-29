import { HttpContextToken } from '@angular/common/http';

/** Marca requisições públicas, que não enviam token nem encerram a sessão em caso de 401. */
export const SKIP_AUTH = new HttpContextToken<boolean>(() => false);
