import { parseId } from './parse-id';

describe('parseId', () => {
  it('aceita inteiros positivos de 32 bits', () => {
    expect(parseId(' 100 ')).toBe(100);
    expect(parseId('2147483647')).toBe(2147483647);
  });

  it.each([undefined, '', '0', '-1', '1.5', '1e3', 'abc', '2147483648'])('rejeita %s', (value) => {
    expect(parseId(value)).toBeUndefined();
  });
});
