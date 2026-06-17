export function tileValue(rank: number): number {
  return 2 ** (rank + 1);
}

export function comboBonus(scoreDelta: number, mergeCount: number): number {
  if (mergeCount < 2) {
    return 0;
  }

  return Math.floor(scoreDelta * 0.1);
}
