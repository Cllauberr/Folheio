const EXACT = 4;
const PREFIX = 3;
const SUBSTRING = 2;
const FUZZY = 1;
const NO_MATCH = 0;

/**
 * Filtra e ordena por relevância. Todas as palavras da busca precisam aparecer no texto do item,
 * em qualquer ordem, inteiras, em parte ou com pequenos erros de digitação.
 */
export function search<T>(items: readonly T[], query: string, textOf: (item: T) => string): T[] {
  const terms = toWords(query);
  if (!terms.length) return [...items];

  return items
    .map((item) => ({ item, score: scoreText(terms, toWords(textOf(item))) }))
    .filter(({ score }) => score > NO_MATCH)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}

function toWords(text: string): string[] {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

function scoreText(terms: string[], words: string[]): number {
  const scores = terms.map((term) => Math.max(NO_MATCH, ...words.map((w) => scoreWord(term, w))));
  return scores.includes(NO_MATCH) ? NO_MATCH : scores.reduce((total, score) => total + score);
}

function scoreWord(term: string, word: string): number {
  if (word === term) return EXACT;
  if (word.startsWith(term)) return PREFIX;
  if (word.includes(term)) return SUBSTRING;
  return isTypo(term, word) ? FUZZY : NO_MATCH;
}

/** Termos curtos ou com números ficam de fora: um caractere trocado já muda o que se procura. */
function isTypo(term: string, word: string): boolean {
  if (term.length < 4 || /\p{N}/u.test(term)) return false;
  const tolerance = term.length < 8 ? 1 : 2;
  return Math.abs(term.length - word.length) <= tolerance && editDistance(term, word) <= tolerance;
}

/** Distância de Levenshtein que conta a troca de duas letras vizinhas como um único erro. */
function editDistance(a: string, b: string): number {
  let beforePrevious: number[] = [];
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);

  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        current[j] = Math.min(current[j], beforePrevious[j - 2] + 1);
      }
    }
    beforePrevious = previous;
    previous = current;
  }
  return previous[b.length];
}
