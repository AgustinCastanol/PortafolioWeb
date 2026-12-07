/** Pairs each item with the next one, wrapping the last back to the first. */
export const withNext = <T>(items: readonly T[]): Array<{ item: T; next: T }> =>
  items.map((item, i) => ({ item, next: items[(i + 1) % items.length] as T }));
