// Seeded RNG and value noise, so the run and the screenshot autopilot are
// deterministic: the same seed always grows the same farm.

// Mulberry32: small, fast, good enough for a game.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick one of a list with the seeded RNG.
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

// A number in [min, max) from the seeded RNG.
export function range(rng, min, max) {
  return min + rng() * (max - min);
}

// Smooth 1D value noise for the hills: hash the lattice points, lerp between
// them, and the ground line rolls gently instead of jumping.
export function makeNoise(seed) {
  const hash = (i) => {
    let h = (i * 374761393 + seed * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  return function noise(x) {
    const i = Math.floor(x);
    const f = x - i;
    const a = hash(i);
    const b = hash(i + 1);
    const u = f * f * (3 - 2 * f);
    return a + (b - a) * u;
  };
}
