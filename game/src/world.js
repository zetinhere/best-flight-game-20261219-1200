// Deterministic archipelago: islands, lighthouse, rings, runway, clouds, birds.
import { MISSIONS } from "./config.js";
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
export function buildWorld(missionIdx = 0) {
  const m = MISSIONS[missionIdx], r = rng(1234 + missionIdx * 777);
  const islands = [];
  const names = ["Gullhaven", "Ember Cay", "Saltspire", "Widow Rock", "Tern Atoll", "Kelp Hollow", "Brine Peak", "Moth Island"];
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2, d = 500 + r() * 4200;
    islands.push({ x: Math.cos(a) * d, z: Math.sin(a) * d - 1200, rad: 180 + r() * 520,
      h: 40 + r() * 210, hue: r(), name: names[i % names.length], trees: 6 + (r() * 14 | 0), seed: r() * 99 });
  }
  islands.push({ x: 0, z: -260, rad: 620, h: 55, hue: .2, name: "Gullhaven", trees: 22, seed: 3 });
  islands.push({ x: -900, z: -2600, rad: 480, h: 260, hue: .7, name: "Widow Rock", trees: 8, seed: 9 });
  islands.push({ x: 1100, z: -1900, rad: 520, h: 150, hue: .45, name: "Ember Cay", trees: 18, seed: 5 });
  const rings = [];
  for (let i = 0; i < m.rings; i++) {
    const t = i / Math.max(1, m.rings - 1);
    rings.push({ x: Math.sin(t * 4.2 + missionIdx) * 750, y: 150 + Math.sin(t * 5.1) * 85 + t * 40,
      z: -900 - i * 620, r: 36, done: false, id: i + 1 });
  }
  const clouds = Array.from({ length: 70 }, () => ({ x: (r() - .5) * 9000, y: 320 + r() * 420, z: -r() * 7000 + 800, s: 90 + r() * 260, a: .25 + r() * .5 }));
  const birds = Array.from({ length: 18 }, (_, i) => ({ x: (r() - .5) * 2400, y: 180 + r() * 160, z: -600 - r() * 3000, ph: i * 1.7 }));
  return { mission: m, islands, rings, clouds, birds,
    lighthouse: { x: -900, z: -2600, h: 300 }, town: { x: 260, z: -420 } };
}
export function terrainHeight(world, x, z) {
  let h = 0;
  for (const is of world.islands) {
    const d = Math.hypot(x - is.x, z - is.z);
    if (d < is.rad) h = Math.max(h, is.h * Math.pow(1 - d / is.rad, 1.4));
  }
  if (Math.abs(x) < 90 && z > -560 && z < 320) h = Math.min(h, 6); // runway flat
  return h;
}
