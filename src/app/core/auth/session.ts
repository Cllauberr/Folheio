export interface Credentials {
  login: string;
  password: string;
}

export interface LoginResponse {
  result: {
    /** Já vem da API com o prefixo `Bearer`. */
    token: string;
    expiresIn: number;
    user: { id: number; login: string };
  };
}

export interface Session {
  /** Valor completo do cabeçalho Authorization. */
  authorization: string;
  login: string;
  expiresAt: number;
}

export function isSession(value: unknown): value is Session {
  if (typeof value !== 'object' || value === null) return false;
  const { authorization, login, expiresAt } = value as Partial<Session>;
  return (
    typeof authorization === 'string' && typeof login === 'string' && typeof expiresAt === 'number'
  );
}
