// AURORA POST — sky courier of the Shattered Coast. Tuning + mission table.
export const WORLD = {
  seaLevel: 0, ceiling: 620, stallSpeed: 34, maxSpeed: 118,
  ringRadius: 34, runway: { x: 0, z: 0, heading: 0, length: 520, width: 46 },
};
export const MISSIONS = [
  { id: 1, name: "Dawn Letters", cargo: "12 letters for Ember Cay", rings: 5, time: 150, wind: 2, reward: 300,
    brief: "Thread every amber ring, then land on Runway 36 at Gullhaven." },
  { id: 2, name: "Medicine Run", cargo: "Fever medicine for Saltspire", rings: 7, time: 165, wind: 6, reward: 550,
    brief: "Gusts over the strait. Keep speed up, bank gently, land soft." },
  { id: 3, name: "The Last Lighthouse", cargo: "A lamp lens for Widow Rock", rings: 9, time: 180, wind: 10, reward: 900,
    brief: "Storm edge, low rings, thin fuel margin. Fly like you mean it." },
];
export const PALETTE = {
  skyTop: "#1b2a6b", skyMid: "#7a4a9e", skyLow: "#ff9a5c", sun: "#ffd98a",
  seaDeep: "#123a6e", seaLight: "#2e7fb8", sand: "#f2d492", grass: "#3f9e5f",
  rock: "#6b5a7a", amber: "#ffb020", teal: "#19e3c2", cream: "#fff3d6",
};
export function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function wrapAngle(a) { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; }
export function headingDeg(rad) { return ((Math.round(rad * 180 / Math.PI) % 360) + 360) % 360; }
