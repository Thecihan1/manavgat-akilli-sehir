export function normalize(value: string) {
  return value.toLocaleLowerCase('tr-TR').replaceAll('ı', 'i').normalize('NFD').replace(/\p{Mark}/gu, '')
}
