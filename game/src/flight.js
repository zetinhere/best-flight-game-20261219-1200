// Flight model: throttle, pitch, banked turns, stall, fuel, damage, landing grade.
import { clamp, wrapAngle, WORLD } from "./config.js";
import { terrainHeight } from "./world.js";
export function newPlane() {
  return { x: 0, y: 8, z: 240, heading: Math.PI, pitch: 0, roll: 0, speed: 0,
    throttle: 0, vy: 0, fuel: 100, hull: 100, airborne: false, crashed: false, landed: false, gear: true };
}
export function stepFlight(p, input, world, dt, time) {
  if (p.crashed || p.landed) { p.speed = Math.max(0, p.speed - 30 * dt); return []; }
  const events = [];
  p.throttle = clamp(p.throttle + input.throttle * dt * .55, 0, 1);
  if (p.fuel <= 0) p.throttle = 0;
  p.fuel = Math.max(0, p.fuel - p.throttle * dt * (100 / 210));
  const wind = world.mission.wind * Math.sin(time * .35) + world.mission.wind * .4 * Math.sin(time * 1.7);
  const targetRoll = input.roll * .95;
  p.roll += (targetRoll - p.roll) * Math.min(1, dt * 3.2);
  p.pitch = clamp(p.pitch + input.pitch * dt * .75, -.55, .6);
  if (!input.pitch) p.pitch += (0 - p.pitch) * dt * .8;
  const thrust = p.throttle * 35, drag = p.speed * .3 + Math.abs(p.roll) * 6 + (p.airborne ? 0 : 2);
  p.speed = clamp(p.speed + (thrust - drag - Math.sin(p.pitch) * 26) * dt, 0, WORLD.maxSpeed);
  const stall = p.airborne && p.speed < WORLD.stallSpeed;
  if (stall) { p.pitch = clamp(p.pitch - dt * .5, -.6, .6); events.push("stall"); }
  if (p.airborne) p.heading = wrapAngle(p.heading + Math.sin(p.roll) * dt * (52 / Math.max(38, p.speed)) * 1.55);
  else p.heading = wrapAngle(p.heading + input.roll * dt * .25 * (p.speed / 40));
  const lift = p.airborne ? Math.sin(p.pitch) * p.speed * .82 : 0;
  p.vy = p.airborne ? lift - (stall ? 13 : 2.4 + Math.max(0, 64 - p.speed) * .16) : 0;
  const vx = Math.sin(p.heading) * p.speed + wind * .35, vz = Math.cos(p.heading) * p.speed;
  p.x += vx * dt; p.z += vz * dt; p.y += p.vy * dt;
  p.y = Math.min(p.y, WORLD.ceiling);
  const ground = terrainHeight(world, p.x, p.z) + 7;
  if (!p.airborne && p.speed > 46 && p.pitch > .08) { p.airborne = true; p.y = ground + 3; p.vy = 6; events.push("takeoff"); }
  if (p.airborne && p.y <= ground && p.vy <= 1) {
    p.y = ground;
    const onRunway = Math.abs(p.x) < 34 && p.z > -540 && p.z < 300;
    const sink = -p.vy, bank = Math.abs(p.roll);
    if (onRunway && sink < 9 && bank < .38 && p.speed < 78) {
      p.landed = true; p.landingGrade = sink < 3.5 && bank < .15 ? "GREASED IT" : sink < 6 ? "FIRM BUT FAIR" : "BOUNCED HOME";
      events.push("landed");
    } else if (sink > 16 || bank > .7 || (!onRunway && terrainHeight(world, p.x, p.z) > 18)) {
      p.crashed = true; p.hull = Math.max(0, p.hull - 65); events.push("crash");
    } else { p.airborne = false; p.hull = Math.max(0, p.hull - 8); events.push("touchdown-rough"); }
  }
  if (!p.airborne) p.y = ground;
  return events;
}
export function checkRing(p, ring) {
  if (ring.done) return false;
  const d = Math.hypot(p.x - ring.x, p.y - ring.y, p.z - ring.z);
  if (d < ring.r + 14) { ring.done = true; return true; }
  return false;
}
export function scoreSortie(state) {
  const m = state.world.mission;
  let s = state.ringsHit * 150 + Math.round(state.plane.fuel) * 2 + Math.round(state.plane.hull) * 2;
  if (state.plane.landed) s += m.reward + Math.max(0, Math.round(state.timeLeft)) * 3;
  if (state.plane.landingGrade === "GREASED IT") s += 200;
  return s;
}
