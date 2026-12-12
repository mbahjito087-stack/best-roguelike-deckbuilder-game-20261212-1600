// Seeded randomness for LANTERN BELOW.
// A run is fully described by its seed string, so ?seed= replays the same
// tower: same map, same shuffles, same rewards. We hash the seed text with
// FNV-1a, then drive a mulberry32 generator from that 32-bit state.

export function hashSeed(text) {
  let h = 0x811c9dc5;
  const s = String(text ?? 'lantern');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export class Rng {
  constructor(seedText) {
    this.state = hashSeed(seedText) || 0x9e3779b9;
  }
  // Next float in [0, 1).
  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(lo, hi) { // inclusive both ends
    return lo + Math.floor(this.next() * (hi - lo + 1));
  }
  chance(p) { return this.next() < p; }
  pick(list) { return list[Math.floor(this.next() * list.length)]; }
  shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  // Draw n distinct items, weighted by item.weight (default 1).
  sampleWeighted(list, n) {
    const pool = list.slice();
    const out = [];
    while (out.length < n && pool.length) {
      let total = 0;
      for (const it of pool) total += it.weight ?? 1;
      let roll = this.next() * total;
      let idx = 0;
      while (idx < pool.length - 1 && roll > (pool[idx].weight ?? 1)) {
        roll -= pool[idx].weight ?? 1;
        idx++;
      }
      out.push(pool.splice(idx, 1)[0]);
    }
    return out;
  }
}
