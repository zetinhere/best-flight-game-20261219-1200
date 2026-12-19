// Renderer: dawn sky, projected archipelago, chase-view aircraft, lit instruments.
import { clamp, lerp, headingDeg } from "./config.js";
export function makeCamera(state, W, H) {
  const p = state.plane, f = { x: Math.sin(p.heading), z: Math.cos(p.heading) };
  return { W, H, cx: W / 2, horizon: H * .46 + p.pitch * H * .34, focal: H * 1.05,
    x: p.x - f.x * 58, y: p.y + 17, z: p.z - f.z * 58, h: p.heading, roll: p.roll };
}
export function project(cam, x, y, z) {
  const dx = x - cam.x, dz = z - cam.z;
  const depth = dx * Math.sin(cam.h) + dz * Math.cos(cam.h);
  const right = -dx * Math.cos(cam.h) + dz * Math.sin(cam.h);
  if (depth < 8) return null;
  const s = cam.focal / depth;
  let sx = cam.cx + right * s, sy = cam.horizon - (y - cam.y) * s;
  const rx = sx - cam.cx, ry = sy - cam.horizon, c = Math.cos(-cam.roll * .55), sn = Math.sin(-cam.roll * .55);
  return { x: cam.cx + rx * c - ry * sn, y: cam.horizon + rx * sn + ry * c, s, depth };
}
function poly(ctx, pts, fill) { if (pts.length < 3) return; ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
export function drawSky(ctx, cam, time) {
  const { W, H } = cam, g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#141f5c"); g.addColorStop(.34, "#5b3a8e"); g.addColorStop(.52, "#e86a92");
  g.addColorStop(.62, "#ff9a5c"); g.addColorStop(.68, "#ffd98a"); g.addColorStop(.7, "#2e7fb8"); g.addColorStop(1, "#0d2c5e");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // stars up top, sun low ahead-left, aurora ribbons (the post flies at dawn)
  ctx.fillStyle = "rgba(255,255,255,.8)";
  for (let i = 0; i < 90; i++) { const x = (i * 173.3) % W, y = (i * 97.7) % (H * .3); ctx.globalAlpha = .25 + (i % 5) / 7; ctx.fillRect(x, y, 2, 2); }
  ctx.globalAlpha = 1;
  for (let b = 0; b < 3; b++) { ctx.beginPath();
    for (let x = 0; x <= W; x += 24) { const y = H * (.07 + b * .045) + Math.sin(x / 190 + time * .3 + b * 2) * 22; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.strokeStyle = `rgba(${b ? 120 : 40},255,${b ? 200 : 170},${.16 - b * .04})`; ctx.lineWidth = 16 - b * 4; ctx.stroke(); }
  const sunX = W * .68, sunY = cam.horizon - H * .06;
  const sg = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, H * .34);
  sg.addColorStop(0, "rgba(255,240,190,.95)"); sg.addColorStop(.12, "rgba(255,190,110,.75)"); sg.addColorStop(1, "rgba(255,150,90,0)");
  ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
  ctx.beginPath(); ctx.arc(sunX, sunY, H * .045, 0, 7); ctx.fillStyle = "#fff0c0"; ctx.fill();
}
export function drawSeaAndLand(ctx, state, cam, time) {
  const { W, H } = cam;
  ctx.fillStyle = "#17497f"; ctx.fillRect(0, cam.horizon, W, H - cam.horizon);
  const sg = ctx.createLinearGradient(0, cam.horizon, 0, H);
  sg.addColorStop(0, "rgba(255,170,100,.55)"); sg.addColorStop(.35, "rgba(70,150,200,.25)"); sg.addColorStop(1, "rgba(6,30,70,.65)");
  ctx.fillStyle = sg; ctx.fillRect(0, cam.horizon, W, H - cam.horizon);
  ctx.strokeStyle = "rgba(255,220,160,.35)"; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) { const y = cam.horizon + 8 + i * i * .55, w = 30 + i * 9;
    const x = W * .68 + Math.sin(time * 2 + i * 2.4) * (8 + i); ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.stroke(); }
  const sorted = [...state.world.islands].sort((a, b) =>
    Math.hypot(b.x - cam.x, b.z - cam.z) - Math.hypot(a.x - cam.x, a.z - cam.z));
  for (const is of sorted) {
    const c = project(cam, is.x, 0, is.z); if (!c || c.depth > 6500) continue;
    for (const [scale, col] of [[1, "#e8cf8e"], [.82, "#57b06a"], [.55, "#2f7d4f"], [.3, "#7a6488"]]) {
      const pts = [];
      for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2;
        const rr = is.rad * scale * (1 + .18 * Math.sin(a * 3 + is.seed));
        const pt = project(cam, is.x + Math.cos(a) * rr, is.h * (1 - scale) * .85, is.z + Math.sin(a) * rr);
        if (pt) pts.push(pt); }
      if (pts.length > 5) poly(ctx, pts, col);
    }
    if (c.depth < 2600) for (let i = 0; i < is.trees; i++) {
      const a = i * 2.39 + is.seed, rr = is.rad * (.25 + (i % 5) * .1);
      const t = project(cam, is.x + Math.cos(a) * rr, is.h * .45, is.z + Math.sin(a) * rr);
      if (t) { const s = clamp(t.s * 16, 2, 26); ctx.fillStyle = "#14532d";
        ctx.beginPath(); ctx.moveTo(t.x, t.y - s); ctx.lineTo(t.x - s * .42, t.y); ctx.lineTo(t.x + s * .42, t.y); ctx.fill(); } }
  }
}
export function drawRunway(ctx, state, cam, time) {
  const corners = [[-23, -520], [23, -520], [23, 280], [-23, 280]].map(([x, z]) => project(cam, x, 7, z));
  if (corners.some(c => !c)) return;
  poly(ctx, corners, "#2b2f3a");
  const inner = [[-19, -520], [19, -520], [19, 280], [-19, 280]].map(([x, z]) => project(cam, x, 7.4, z));
  poly(ctx, inner, "#3a4050");
  ctx.fillStyle = "#fff3d6";
  for (let z = -480; z < 260; z += 62) { const a = project(cam, -2.2, 7.8, z), b = project(cam, 2.2, 7.8, z + 30);
    if (a && b) ctx.fillRect(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.max(2, Math.abs(b.x - a.x)), Math.max(2, Math.abs(b.y - a.y))); }
  for (let z = -520; z <= 280; z += 80) for (const x of [-27, 27]) {
    const l = project(cam, x, 9, z); if (!l) continue;
    ctx.beginPath(); ctx.arc(l.x, l.y, clamp(l.s * 2.4, 1.5, 7), 0, 7);
    ctx.fillStyle = Math.sin(time * 4 + z) > 0 ? "#ffe27a" : "#ffb020"; ctx.fill(); }
  const th = project(cam, 0, 8, -500);
  if (th && th.depth < 2200) { ctx.fillStyle = "#fff"; ctx.font = `900 ${clamp(th.s * 26, 10, 54)}px system-ui`;
    ctx.textAlign = "center"; ctx.fillText("36", th.x, th.y); }
}
export function drawRing(ctx, ring, cam, active, time) {
  const c = project(cam, ring.x, ring.y, ring.z); if (!c) return;
  const r = ring.r * c.s; if (r < 3) return;
  ctx.save(); ctx.translate(c.x, c.y);
  ctx.shadowColor = active ? "#ffb020" : "#19e3c2"; ctx.shadowBlur = active ? 26 : 10;
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * .92, 0, 0, 7);
  ctx.strokeStyle = ring.done ? "rgba(25,227,194,.35)" : active ? "#ffb020" : "rgba(255,220,150,.75)";
  ctx.lineWidth = clamp(r * .09, 2, 13); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, r * .86, r * .79, 0, 0, 7);
  ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = clamp(r * .028, 1, 4); ctx.stroke();
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + time * (active ? 1.4 : .4);
    ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r * .92, clamp(r * .055, 1.5, 7), 0, 7);
    ctx.fillStyle = active ? "#fff0c0" : "#bffcf0"; ctx.fill(); }
  ctx.restore();
  if (active && r > 14) { ctx.fillStyle = "#fff3d6"; ctx.font = "900 17px system-ui"; ctx.textAlign = "center";
    ctx.fillText(`RING ${ring.id} · ${Math.round(c.depth)}m`, c.x, c.y - r - 12); }
}
export function drawStructures(ctx, state, cam, time) {
  const lh = state.world.lighthouse, b = project(cam, lh.x, 190, lh.z), t = project(cam, lh.x, lh.h, lh.z);
  if (b && t) { const w = clamp(b.s * 26, 3, 40);
    ctx.fillStyle = "#f4ead8"; ctx.fillRect(b.x - w / 2, t.y, w, b.y - t.y);
    ctx.fillStyle = "#d64550"; for (let i = 0; i < 3; i++) ctx.fillRect(b.x - w / 2, t.y + (b.y - t.y) * (i / 3 + .12), w, (b.y - t.y) * .13);
    const beam = ctx.createLinearGradient(t.x, t.y, t.x + 320, t.y + 40);
    beam.addColorStop(0, "rgba(255,240,180,.75)"); beam.addColorStop(1, "rgba(255,240,180,0)");
    ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x + Math.cos(time * .5) * 340, t.y + 26 + Math.sin(time * .5) * 60); ctx.lineTo(t.x, t.y + 18); ctx.fill();
    ctx.beginPath(); ctx.arc(t.x, t.y, clamp(w * .45, 3, 16), 0, 7); ctx.fillStyle = "#ffe98a"; ctx.fill(); }
  for (let i = 0; i < 16; i++) { const x = 190 + (i % 4) * 62, z = -520 + Math.floor(i / 4) * 74;
    const p = project(cam, x, 14, z); if (!p || p.depth > 3200) continue;
    const w = clamp(p.s * 34, 3, 52), h = w * .72;
    ctx.fillStyle = ["#f7e3bd", "#f2b8a0", "#bfe3d8", "#f7d774"][i % 4]; ctx.fillRect(p.x - w / 2, p.y - h, w, h);
    ctx.fillStyle = "#a83e4e"; ctx.beginPath(); ctx.moveTo(p.x - w * .58, p.y - h); ctx.lineTo(p.x, p.y - h * 1.45); ctx.lineTo(p.x + w * .58, p.y - h); ctx.fill();
    ctx.fillStyle = "#ffe98a"; ctx.fillRect(p.x - w * .22, p.y - h * .62, w * .16, h * .22); ctx.fillRect(p.x + w * .08, p.y - h * .62, w * .16, h * .22); }
  for (const cl of state.world.clouds) { const p = project(cam, cl.x, cl.y, cl.z); if (!p || p.depth > 7000) continue;
    const w = cl.s * p.s; if (w < 8) continue; ctx.fillStyle = `rgba(255,225,220,${cl.a * .55})`;
    for (const [ox, oy, rr] of [[0, 0, .5], [-.42, .08, .36], [.42, .07, .4], [.12, -.16, .34]]) {
      ctx.beginPath(); ctx.ellipse(p.x + ox * w, p.y + oy * w, rr * w, rr * w * .36, 0, 0, 7); ctx.fill(); } }
  ctx.strokeStyle = "rgba(30,30,60,.8)"; ctx.lineWidth = 2;
  for (const bd of state.world.birds) { const p = project(cam, bd.x + Math.sin(time + bd.ph) * 60, bd.y + Math.sin(time * 2 + bd.ph) * 8, bd.z);
    if (!p || p.depth > 2400) continue; const s = clamp(p.s * 7, 2, 13), flap = Math.sin(time * 9 + bd.ph) * s * .6;
    ctx.beginPath(); ctx.moveTo(p.x - s, p.y - flap); ctx.quadraticCurveTo(p.x, p.y + 2, p.x + s, p.y - flap); ctx.stroke(); }
}
