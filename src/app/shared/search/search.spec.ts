import { search } from './search';

describe('search', () => {
  const titles = [
    '10 O Código Da Vinci Suspense',
    '1 O Senhor dos Anéis Fantasia',
    '2 Orgulho e Preconceito Romance',
  ];
  const find = (query: string) => search(titles, query, (title) => title);

  it.each([
    ['prefixo', 'orgu', titles[2]],
    ['trecho no meio da palavra', 'conceit', titles[2]],
    ['sem acento nem maiúsculas', 'CODIGO', titles[0]],
    ['palavras fora de ordem', 'fantasia senhor', titles[1]],
    ['letra faltando', 'orgulo', titles[2]],
    ['letras invertidas', 'senhro', titles[1]],
  ])('encontra por %s', (_case, query, expected) => {
    expect(find(query)).toEqual([expected]);
  });

  it('exige todas as palavras da busca', () => {
    expect(find('senhor romance')).toEqual([]);
  });

  it('mostra primeiro a correspondência mais exata', () => {
    expect(find('1')).toEqual([titles[1], titles[0]]);
  });

  it('não tolera erros em termos curtos nem em números', () => {
    expect(search(['1001 Ana'], '1002', String)).toEqual([]);
    expect(search(['1001 Ana'], 'eva', String)).toEqual([]);
  });

  it('devolve todos os itens, na ordem original, quando a busca está vazia', () => {
    expect(find('  ')).toEqual(titles);
  });
});
