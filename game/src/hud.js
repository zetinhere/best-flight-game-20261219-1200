// HUD: compass, speed/altitude tapes, round lit gauges, minimap, objective arrow.
import { clamp, headingDeg } from "./config.js";
function panel(ctx, x, y, w, h, r = 14) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = "rgba(10,18,44,.72)"; ctx.fill();
  ctx.strokeStyle = "rgba(255,220,150,.55)"; ctx.lineWidth = 1.6; ctx.stroke();
}
function gauge(ctx, x, y, r, frac, label, value, color) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = "#101c3d"; ctx.fill();
  ctx.strokeStyle = "#ffdc96"; ctx.lineWidth = 2.4; ctx.stroke();
  for (let i = 0; i <= 10; i++) { const a = Math.PI * .75 + i / 10 * Math.PI * 1.5;
    ctx.strokeStyle = i % 5 ? "rgba(255,255,255,.5)" : "#fff"; ctx.lineWidth = i % 5 ? 1.4 : 2.6;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7));
    ctx.lineTo(x + Math.cos(a) * (r - 13), y + Math.sin(a) * (r - 13)); ctx.stroke(); }
  const a = Math.PI * .75 + clamp(frac, 0, 1) * Math.PI * 1.5;
  ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(a) * (r - 12), y + Math.sin(a) * (r - 12)); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fillStyle = "#ffdc96"; ctx.fill();
  ctx.fillStyle = "#fff3d6"; ctx.textAlign = "center"; ctx.font = "900 19px system-ui";
  ctx.fillText(value, x, y + r * .46); ctx.font = "700 9px system-ui"; ctx.fillStyle = "#ffd98a";
  ctx.fillText(label, x, y + r * .46 + 12);
}
export function drawHud(ctx, state, W, H) {
  const p = state.plane, m = state.world.mission, hdg = (headingDeg(p.heading) + 180) % 360;
  // top mission bar
  panel(ctx, 16, 14, 430, 64);
  ctx.textAlign = "left"; ctx.fillStyle = "#ffd98a"; ctx.font = "900 15px system-ui";
  ctx.fillText(`✉ SORTIE ${m.id} · ${m.name.toUpperCase()}`, 32, 40);
  ctx.fillStyle = "#fff3d6"; ctx.font = "700 16px system-ui";
  ctx.fillText(`Rings ${state.ringsHit}/${m.rings}   ⏱ ${Math.max(0, Math.ceil(state.timeLeft))}s   Score ${state.score}`, 32, 64);
  panel(ctx, W - 286, 14, 270, 64);
  ctx.fillStyle = "#ffd98a"; ctx.font = "900 14px system-ui"; ctx.fillText("CARGO", W - 270, 38);
  ctx.fillStyle = "#fff"; ctx.font = "700 15px system-ui"; ctx.fillText(m.cargo, W - 270, 62);
  // compass strip
  panel(ctx, W / 2 - 190, 14, 380, 52);
  ctx.textAlign = "center";
  for (let d = -60; d <= 60; d += 10) { const deg = ((Math.round((hdg + d) / 10) * 10) % 360 + 360) % 360, x = W / 2 + d * 2.9;
    const label = deg === 0 ? "N" : deg === 90 ? "E" : deg === 180 ? "S" : deg === 270 ? "W" : String(deg / 10).padStart(2, "0");
    ctx.fillStyle = deg % 90 === 0 ? "#ffb020" : "rgba(255,255,255,.75)";
    ctx.font = deg % 90 === 0 ? "900 19px system-ui" : "700 13px system-ui"; ctx.fillText(label, x, 46); }
  ctx.fillStyle = "#ff5566"; ctx.beginPath(); ctx.moveTo(W / 2 - 8, 18); ctx.lineTo(W / 2 + 8, 18); ctx.lineTo(W / 2, 30); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "900 15px system-ui"; ctx.fillText(`HDG ${String(hdg).padStart(3, "0")}°`, W / 2, 62);
  // big readable tapes: SPD left, ALT right
  for (const [x, label, val, unit, frac, col] of [
    [18, "SPD", Math.round(p.speed * 1.94), "kt", p.speed / 118, "#19e3c2"],
    [W - 118, "ALT", Math.round(p.y * 3.28), "ft", p.y / 620, "#ffb020"]]) {
    panel(ctx, x, H * .3, 100, 196);
    ctx.fillStyle = "#ffd98a"; ctx.font = "900 14px system-ui"; ctx.textAlign = "center"; ctx.fillText(label, x + 50, H * .3 + 28);
    ctx.fillStyle = "#fff"; ctx.font = "900 34px system-ui"; ctx.fillText(val, x + 50, H * .3 + 66);
    ctx.font = "700 13px system-ui"; ctx.fillStyle = "#cfe6ff"; ctx.fillText(unit, x + 50, H * .3 + 86);
    ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.fillRect(x + 38, H * .3 + 100, 24, 78);
    ctx.fillStyle = col; const bh = clamp(frac, 0, 1) * 78; ctx.fillRect(x + 38, H * .3 + 100 + 78 - bh, 24, bh);
  }
  // bottom instrument panel with lit gauges
  panel(ctx, W / 2 - 330, H - 132, 660, 118, 18);
  gauge(ctx, W / 2 - 238, H - 74, 47, p.speed / 118, "AIRSPEED KT", Math.round(p.speed * 1.94), "#19e3c2");
  gauge(ctx, W / 2 - 118, H - 74, 47, p.y / 620, "ALTITUDE FT", Math.round(p.y * 3.28), "#ffb020");
  gauge(ctx, W / 2 + 2, H - 74, 47, p.fuel / 100, "FUEL %", Math.round(p.fuel), p.fuel < 22 ? "#ff5566" : "#7CFC9A");
  gauge(ctx, W / 2 + 122, H - 74, 47, p.hull / 100, "HULL %", Math.round(p.hull), "#ff9a5c");
  // throttle + vertical speed
  ctx.textAlign = "left"; ctx.fillStyle = "#ffd98a"; ctx.font = "900 13px system-ui";
  ctx.fillText("THROTTLE", W / 2 + 196, H - 104);
  ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.fillRect(W / 2 + 196, H - 96, 108, 16);
  ctx.fillStyle = "#ffb020"; ctx.fillRect(W / 2 + 196, H - 96, 108 * p.throttle, 16);
  ctx.fillStyle = "#fff"; ctx.font = "800 15px system-ui";
  ctx.fillText(`${Math.round(p.throttle * 100)}%`, W / 2 + 196, H - 60);
  ctx.fillStyle = p.vy < -7 ? "#ff8896" : "#bffcf0";
  ctx.fillText(`V/S ${p.vy >= 0 ? "+" : ""}${Math.round(p.vy * 197)} fpm`, W / 2 + 196, H - 36);
  drawMinimap(ctx, state, W, H);
  if (state.message) { ctx.textAlign = "center"; ctx.font = "900 30px system-ui";
    ctx.fillStyle = "rgba(10,18,44,.65)"; const w = ctx.measureText(state.message).width + 44;
    ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, 84, w, 48, 14); ctx.fill();
    ctx.fillStyle = "#fff3d6"; ctx.fillText(state.message, W / 2, 118); }
  if (state.stallWarn) { ctx.textAlign = "center"; ctx.fillStyle = "#ff4455"; ctx.font = "900 34px system-ui";
    ctx.fillText("⚠ STALL — NOSE DOWN, ADD POWER", W / 2, 160); }
}
function drawMinimap(ctx, state, W, H) {
  const x = W - 176, y = H - 292, s = 150;
  panel(ctx, x, y, s + 12, s + 34);
  ctx.fillStyle = "#ffd98a"; ctx.font = "900 12px system-ui"; ctx.textAlign = "left"; ctx.fillText("CHART", x + 10, y + 20);
  const mx = v => x + 6 + s / 2 + v / 5200 * s, mz = v => y + 28 + s / 2 + (v + 1600) / 5200 * s;
  ctx.fillStyle = "#123a6e"; ctx.fillRect(x + 6, y + 28, s, s - 6);
  for (const is of state.world.islands) { ctx.fillStyle = "#57b06a"; ctx.beginPath();
    ctx.arc(mx(is.x), mz(is.z), clamp(is.rad / 5200 * s, 2, 13), 0, 7); ctx.fill(); }
  ctx.fillStyle = "#fff"; ctx.fillRect(mx(0) - 2, mz(-120) - 8, 4, 16);
  for (const r of state.world.rings) { ctx.strokeStyle = r.done ? "#19e3c2" : "#ffb020"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(mx(r.x), mz(r.z), 5, 0, 7); ctx.stroke(); }
  const p = state.plane; ctx.save(); ctx.translate(mx(p.x), mz(p.z)); ctx.rotate(-p.heading + Math.PI);
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(5, 6); ctx.lineTo(-5, 6); ctx.fill(); ctx.restore();
}
