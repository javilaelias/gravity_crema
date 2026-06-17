export function randomFromKey(key: string): number {
  let hash = 2166136261;

  for (let index = 0; index < key.length; index += 1) {
    hash ^= key.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  hash += hash << 13;
  hash ^= hash >>> 7;
  hash += hash << 3;
  hash ^= hash >>> 17;
  hash += hash << 5;

  return (hash >>> 0) / 4294967296;
}

export function weightedPick<T extends { weight: number }>(
  options: T[],
  roll: number,
): T {
  const total = options.reduce((sum, option) => sum + option.weight, 0);
  let cursor = roll * total;

  for (const option of options) {
    cursor -= option.weight;
    if (cursor <= 0) {
      return option;
    }
  }

  return options[options.length - 1];
}
