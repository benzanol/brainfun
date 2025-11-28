export function range(n1: number, n2?: number, by: number = 1): number[] {
  const length = (n2 === undefined) ? n1 : n2 - n1;
  const start = (n2 === undefined) ? 0 : n1;

  return Array.from({ length }, (_, idx) => start + (idx * by));
}


export function moveArrayItem<T>(array: T[], idx: number, to: number): T[] {
  if (idx >= array.length) throw new Error("Move Array Item: From index out of range");
  if (to >= array.length) throw new Error("Move Array Item: To index out of range");
  if (idx === to) return array;

  const elem = array[idx];
  array.splice(idx, 1);
  array.splice(to, 0, elem);

  return array;
}


export function localStorageOr<T>(key: string, defaultValue: T): T {
  const stored = localStorage.getItem(key);

  if (stored) {
    return JSON.parse(stored) as T;
  } else {
    return defaultValue;
  }
}
