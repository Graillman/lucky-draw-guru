/**
 * Cryptographically secure random number generator using Web Crypto API.
 * Returns a value in [0, 1) similar to Math.random() but cryptographically secure.
 */
export function cryptoRandom(): number {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return array[0] / (0xFFFFFFFF + 1);
}

/**
 * Cryptographically secure random integer in [0, max).
 */
export function cryptoRandomInt(max: number): number {
  return Math.floor(cryptoRandom() * max);
}

/**
 * `count` cryptographically secure integers in [0, max), generated in batches.
 * Uses rejection sampling, so every value is exactly equally likely (a plain
 * `% max` would favour the low values by a tiny margin).
 */
export function cryptoRandomInts(count: number, max: number): number[] {
  const out: number[] = new Array(count).fill(0);
  if (max <= 1 || count <= 0) return out;
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(Math.min(16384, Math.max(64, count)));
  let n = 0;
  while (n < count) {
    crypto.getRandomValues(buf);
    for (let i = 0; i < buf.length && n < count; i++) {
      if (buf[i] < limit) out[n++] = buf[i] % max;
    }
  }
  return out;
}

/** Unbiased in-place Fisher–Yates shuffle driven by the Web Crypto API. */
export function cryptoShuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = cryptoRandomInts(1, i + 1)[0];
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
