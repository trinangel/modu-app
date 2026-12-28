/**
 * Shared helpers for Day 4 segmented 3–4 item micro-sessions,
 * non-repeating Korean micro-praise / retry bubbles, and set cheers.
 */

/**
 * Splits items into balanced sets targeting 3–4 items per set whenever
 * `items.length >= 6` (and cleanly handles smaller lengths without leaving
 * 1-item orphans).
 *
 * Examples (targetSize = 4):
 *   3 -> [3], 4 -> [4], 5 -> [3, 2], 6 -> [3, 3], 7 -> [4, 3],
 *   8 -> [4, 4], 9 -> [3, 3, 3], 10 -> [4, 3, 3], 11 -> [4, 4, 3], 12 -> [4, 4, 4]
 */
export function chunkIntoMicroSets<T>(items: T[], targetSize = 4): T[][] {
  if (items.length === 0) return [];
  if (items.length <= targetSize) return [items];

  const setCount = Math.ceil(items.length / targetSize);
  const base = Math.floor(items.length / setCount);
  const extra = items.length % setCount;

  const sets: T[][] = [];
  let cursor = 0;
  for (let i = 0; i < setCount; i++) {
    const size = base + (i < extra ? 1 : 0);
    sets.push(items.slice(cursor, cursor + size));
    cursor += size;
  }
  return sets;
}

export const MICRO_PRAISE_POOL = [
  "멋져!",
  "최고야!",
  "완벽해!",
  "잘했어!",
  "굿 잡!",
  "좋아!",
  "대단해!",
] as const;

export const MICRO_RETRY_POOL = [
  "한 번 더!",
  "괜찮아!",
  "천천히 해봐!",
  "다시 볼까?",
  "할 수 있어!",
] as const;

export const SET_CHEER_POOL: readonly ((setNumber: number) => string)[] = [
  (n) => `${n}세트 완료! 정말 잘했어요!`,
  () => "완벽해요! 다음 세트로 가볼까요?",
  (n) => `${n}세트 클리어! 멋지게 해냈어요!`,
  () => "별을 다 모았어요! 최고예요!",
];

export function pickNonRepeating(
  pool: readonly string[],
  last: string | null
): string {
  if (pool.length === 0) return "";
  if (pool.length === 1) return pool[0];
  const candidates = pool.filter((item) => item !== last);
  const list = candidates.length > 0 ? candidates : pool;
  return list[Math.floor(Math.random() * list.length)];
}

export function pickSetCheer(setNumber: number, last: string | null): string {
  const rendered = SET_CHEER_POOL.map((fn) => fn(setNumber));
  return pickNonRepeating(rendered, last);
}
