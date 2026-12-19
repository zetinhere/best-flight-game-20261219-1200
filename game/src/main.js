// Aurora Post game loop: states, objectives, particles, deterministic shot poses.
import { buildWorld } from "./world.js";
import { newPlane, stepFlight, checkRing, scoreSortie } from "./flight.js";
import { makeCamera, drawSky, drawSeaAndLand, drawRunway, drawRing, drawStructures } from "./render.js";
import { drawAircraft } from "./aircraft.js";
import { drawHud } from "./hud.js";
import { drawTitle, drawDebrief, drawPaused } from "./screens.js";
import { makeInput } from "./input.js";
import { SoundBank } from "./audio.js";

const canvas = document.getElementById("game"), ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search), shot = params.get("shot");
const sound = new SoundBank();
let state;
function reset(missionIdx = 0, mode = "title") {
  state = { missionIdx, world: buildWorld(missionIdx), plane: newPlane(), mode,
    ringsHit: 0, score: 0, timeLeft: buildWorld(missionIdx).mission.time, time: 0,
    message: "", messageT: 0, stallWarn: false, particles: [], shake: 0 };
  state.timeLeft = state.world.mission.time;
  if (shot) poseForShot(shot);
}
function poseForShot(name) {
  const p = state.plane; state.mode = "fly";
  if (name === "cover") { Object.assign(p, { x: -55, y: 172, z: -500, heading: Math.PI + .13, pitch: .05, roll: -.3, speed: 82, throttle: .78, fuel: 86, airborne: true });
    state.ringsHit = 0; state.message = "RING 1 AHEAD — THREAD IT!"; }
  if (name === "rings") { Object.assign(p, { x: 545, y: 202, z: -1760, heading: Math.PI - .14, pitch: .02, roll: .3, speed: 74, throttle: .66, fuel: 71, airborne: true });
    state.ringsHit = 2; state.world.rings[0].done = state.world.rings[1].done = true; state.message = "RING 2 THREADED! +150"; }
  if (name === "landing") { Object.assign(p, { x: 105, y: 92, z: 720, heading: Math.PI + .15, pitch: -.07, roll: .06, speed: 58, throttle: .3, fuel: 44, airborne: true });
    state.ringsHit = state.world.mission.rings; state.world.rings.forEach(r => r.done = true);
    state.message = "FINAL APPROACH — RUNWAY 36"; }
  if (name === "title") { state.mode = "title";
    Object.assign(p, { x: -300, y: 240, z: -500, heading: Math.PI + .3, roll: -.2, speed: 70, throttle: .7, airborne: true }); }
  state.score = 1150; state.timeLeft = 96;
}
function say(msg) { state.message = msg; state.messageT = 2.6; }
function onAction(key) {
  sound.ensure();
  if (key === "p" && state.mode === "fly") state.mode = "pause";
  else if (key === "p" && state.mode === "pause") state.mode = "fly";
  else if (key === "r") reset(state.missionIdx, "fly");
  else if (["1", "2", "3"].includes(key)) reset(Number(key) - 1, "title");
  else if ((key === "enter" || key === " " || key === "pointer") && state.mode === "title") { state.mode = "fly"; say("FULL THROTTLE — SHIFT!"); }
  else if ((key === "enter" || key === "pointer") && state.mode === "end") {
    const ok = state.plane.landed && state.ringsHit === state.world.mission.rings;
    reset(ok && state.missionIdx < 2 ? state.missionIdx + 1 : state.missionIdx, "fly"); }
}
const input = makeInput(canvas, onAction);
function burst(x, y, color) { for (let i = 0; i < 26; i++) state.particles.push({
  x, y, vx: (Math.random() - .5) * 260, vy: (Math.random() - .5) * 260, life: .8, color }); }
function update(dt) {
  state.time += dt;
  if (state.messageT > 0) { state.messageT -= dt; if (state.messageT <= 0 && !shot) state.message = ""; }
  if (state.mode !== "fly") return;
  state.timeLeft -= dt;
  const events = stepFlight(state.plane, shot ? { pitch: 0, roll: 0, throttle: 0 } : input.read(), state.world, dt, state.time);
  state.stallWarn = events.includes("stall");
  if (state.stallWarn && Math.random() < dt * 3) sound.stall();
  if (events.includes("takeoff")) say("AIRBORNE — CLIMB TO RING 1");
  if (events.includes("crash")) { state.shake = 1; sound.thud(false); finish(); }
  if (events.includes("landed")) { sound.thud(true); finish(); }
  if (events.includes("touchdown-rough")) say("ROUGH TOUCHDOWN — HULL -8");
  const next = state.world.rings.find(r => !r.done);
  if (next && checkRing(state.plane, next)) {
    state.ringsHit++; sound.ring(); burst(canvas.width / 2, canvas.height * .42, "#ffb020");
    say(state.ringsHit === state.world.mission.rings ? "ALL RINGS — LAND ON RUNWAY 36!" : `RING ${next.id} THREADED! +150`);
  }
  if (state.timeLeft <= 0 && state.mode === "fly") { say("OUT OF TIME"); finish(); }
  if (state.plane.fuel <= 0 && !state.plane.airborne && state.plane.speed < 4) finish();
  state.score = scoreSortie(state);
  sound.setEngine(state.plane.throttle, state.plane.speed);
  for (const pt of state.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; }
  state.particles = state.particles.filter(pt => pt.life > 0);
}
function finish() { state.mode = "end"; state.score = scoreSortie(state); }
function draw() {
  const W = canvas.width, H = canvas.height;
  const cam = makeCamera(state, W, H);
  if (state.shake > 0) { cam.cx += (Math.random() - .5) * 18 * state.shake; state.shake *= .9; }
  drawSky(ctx, cam, state.time);
  drawSeaAndLand(ctx, state, cam, state.time);
  drawStructures(ctx, state, cam, state.time);
  drawRunway(ctx, state, cam, state.time);
  const next = state.world.rings.find(r => !r.done);
  [...state.world.rings].reverse().forEach(r => drawRing(ctx, r, cam, r === next, state.time));
  drawAircraft(ctx, state, W, H, state.time);
  for (const pt of state.particles) { ctx.globalAlpha = Math.max(0, pt.life); ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 4, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  if (state.mode !== "title") drawHud(ctx, state, W, H);
  if (state.mode === "title") drawTitle(ctx, W, H, state.world.mission);
  if (state.mode === "pause") drawPaused(ctx, W, H);
  if (state.mode === "end") drawDebrief(ctx, W, H, state);
}
function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
addEventListener("resize", resize); resize();
reset(0, shot === "title" ? "title" : "title");
let last = performance.now();
function frame(now) { const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!shot) update(dt); else { state.time += dt; }
  draw(); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
window.__aurora = { get state() { return state; }, reset, update };
