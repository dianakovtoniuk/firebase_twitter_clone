export const words = (value: string) => value.normalize('NFC').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

export const MAX_PREFIX = 15;

// Firestore has no full-text search, so every word prefix is stored for array-contains queries
export function keywords(...texts: string[]) {
  const result = new Set<string>();
  for (const word of words(texts.join(' '))) {
    for (let length = 2; length <= Math.min(word.length, MAX_PREFIX); length++) {
      result.add(word.slice(0, length));
    }
  }
  return [...result];
}
