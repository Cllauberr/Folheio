const MAX_INT32 = 2_147_483_647;

export function parseId(value: string | undefined): number | undefined {
  const text = value?.trim() ?? '';
  const id = Number(text);
  return /^\d+$/.test(text) && id > 0 && id <= MAX_INT32 ? id : undefined;
}
