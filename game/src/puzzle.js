// Puzzle construction by construction: lay curios on a slot grid (about three
// quarters filled), copy picture A to picture B exactly, then apply each lie to
// a different slot and store the answer key with the scene. The key can never
// disagree with the pictures because the pictures are built from the key.
// Everything is driven by a seeded RNG, so every puzzle is replayable.

import { CABINETS, CURIO_KINDS, TIERS } from './themes.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function randomCurio(rng, palette) {
  return {
    kind: CURIO_KINDS[Math.floor(rng() * CURIO_KINDS.length)],
    color: Math.floor(rng() * palette.length),
    scale: 0.92 + rng() * 0.16,
    tilt: (rng() - 0.5) * 0.12,
    flip: false, // which side the small detail (dot, stripe, eye) sits on
    dx: 0, dy: 0, // nudge offset, in slot units
  };
}

// Build one puzzle. cabinetIndex 0..5, tierIndex 0..5, seed any integer.
export function buildPuzzle(cabinetIndex, tierIndex, seed) {
  const cabinet = CABINETS[cabinetIndex];
  const tier = TIERS[tierIndex];
  const rng = mulberry32(seed);
  const slots = tier.cols * tier.rows;
  const filledCount = Math.round(slots * 0.75);
  const order = shuffled(rng, Array.from({ length: slots }, (_, i) => i));
  const filled = order.slice(0, filledCount);
  const empty = order.slice(filledCount);

  const pictureA = new Array(slots).fill(null);
  for (const slot of filled) pictureA[slot] = randomCurio(rng, cabinet.palette);
  const pictureB = pictureA.map((c) => (c ? { ...c } : null));

  // Choose lie kinds: cycle the tier's allowed kinds in shuffled order so a
  // puzzle shows variety instead of three recolors in a row.
  const kindCycle = shuffled(rng, tier.kinds);
  const lieKinds = Array.from({ length: tier.lies }, (_, i) => kindCycle[i % kindCycle.length]);

  const filledPool = shuffled(rng, filled);
  const emptyPool = shuffled(rng, empty);
  const lies = [];
  for (const kind of lieKinds) {
    if (kind === 'appeared') {
      const slot = emptyPool.pop();
      if (slot === undefined) continue;
      pictureB[slot] = randomCurio(rng, cabinet.palette);
      lies.push({ slot, kind });
      continue;
    }
    const slot = filledPool.pop();
    if (slot === undefined) continue;
    const before = pictureA[slot];
    const after = pictureB[slot];
    if (kind === 'recolored') {
      // At least three palette steps away, so the change is unmistakable.
      const steps = 3 + Math.floor(rng() * 3); // 3, 4 or 5 of 8
      after.color = (before.color + steps) % cabinet.palette.length;
    } else if (kind === 'resized') {
      after.scale = before.scale * (rng() < 0.5 ? 1.3 : 0.72);
    } else if (kind === 'vanished') {
      pictureB[slot] = null;
    } else if (kind === 'nudged') {
      // About a sixth of a slot, always toward the inside of the cabinet.
      const col = slot % tier.cols;
      const row = Math.floor(slot / tier.cols);
      after.dx = (col < tier.cols / 2 ? 1 : -1) / 6;
      after.dy = (row < tier.rows / 2 ? 1 : -1) / 12;
    } else if (kind === 'detail-flipped') {
      after.flip = !before.flip;
    }
    lies.push({ slot, kind });
  }

  return {
    cabinetIndex, tierIndex, seed,
    cols: tier.cols, rows: tier.rows, seconds: tier.seconds,
    pictureA, pictureB, lies,
  };
}

// Campaign puzzle n (0..35): six cabinets, six tiers each, fixed seeds.
export function campaignPuzzle(n) {
  const cabinetIndex = Math.floor(n / 6);
  const tierIndex = n % 6;
  return buildPuzzle(cabinetIndex, tierIndex, 0x5eed0000 + n * 7919);
}

// Endless puzzle from any seed: cabinet and tier derived from the seed itself.
export function endlessPuzzle(seed) {
  const rng = mulberry32(seed ^ 0xa5a5a5a5);
  const cabinetIndex = Math.floor(rng() * CABINETS.length);
  const tierIndex = 2 + Math.floor(rng() * 4); // tiers 2..5, the full lie set
  return buildPuzzle(cabinetIndex, tierIndex, seed);
}

// Honest combinatorial content count, computed from the tables above.
export function contentCounts() {
  return {
    cabinets: CABINETS.length,
    campaignPuzzles: CABINETS.length * TIERS.length,
    curioKinds: CURIO_KINDS.length,
    lieKinds: 6,
    // Distinct (cabinet, curio, colour, lie) combinations a single slot can show.
    slotCombinations: CABINETS.length * CURIO_KINDS.length * 8 * 6,
  };
}
