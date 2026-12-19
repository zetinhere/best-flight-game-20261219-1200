// The courier plane itself: cream-and-teal mailplane, parcel crate, lit nav lights.
import { clamp } from "./config.js";
export function drawAircraft(ctx, state, W, H, time) {
  const p = state.plane, cx = W / 2, cy = H * .7 + Math.sin(time * 7) * 1.6, u = H / 920;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(p.roll * .82); ctx.scale(u, u);
  // soft shadow blob on the sea far below (reads altitude at a glance)
  ctx.restore(); ctx.save();
  ctx.fillStyle = "rgba(8,25,55,.28)"; ctx.beginPath();
  ctx.ellipse(cx + 26, H * .9, clamp(150 - p.y * .12, 42, 150), 15, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(p.roll * .82); ctx.scale(u, u);
  // main wing (behind fuselage), amber tips
  const wing = ctx.createLinearGradient(-330, 0, 330, 0);
  wing.addColorStop(0, "#0f7d78"); wing.addColorStop(.5, "#19b8a6"); wing.addColorStop(1, "#0f7d78");
  ctx.fillStyle = wing; ctx.beginPath();
  ctx.moveTo(-338, 26); ctx.quadraticCurveTo(-180, -16, -46, -6); ctx.lineTo(46, -6);
  ctx.quadraticCurveTo(180, -16, 338, 26); ctx.quadraticCurveTo(180, 34, 40, 26); ctx.lineTo(-40, 26);
  ctx.quadraticCurveTo(-180, 34, -338, 26); ctx.fill();
  ctx.fillStyle = "#ffb020"; ctx.fillRect(-338, 18, 44, 13); ctx.fillRect(294, 18, 44, 13);
  ctx.fillStyle = "rgba(255,243,214,.9)"; ctx.font = "900 19px system-ui"; ctx.textAlign = "center";
  ctx.fillText("A U R O R A   P O S T", -188, 20); ctx.fillText("✉ 36", 196, 20);
  // tailplane + fin
  ctx.fillStyle = "#0f7d78"; ctx.beginPath(); ctx.moveTo(-118, 96); ctx.lineTo(118, 96); ctx.lineTo(88, 116); ctx.lineTo(-88, 116); ctx.fill();
  ctx.fillStyle = "#ffb020"; ctx.beginPath(); ctx.moveTo(-9, 118); ctx.quadraticCurveTo(-6, 52, 22, 30);
  ctx.quadraticCurveTo(30, 76, 18, 118); ctx.fill();
  ctx.fillStyle = "#7a2d12"; ctx.font = "900 22px system-ui"; ctx.fillText("✉", 8, 84);
  // fuselage
  const body = ctx.createLinearGradient(-52, 0, 52, 0);
  body.addColorStop(0, "#d9c9a8"); body.addColorStop(.42, "#fff3d6");
  body.addColorStop(.72, "#f0dcae"); body.addColorStop(1, "#b49b72");
  ctx.fillStyle = body; ctx.beginPath();
  ctx.moveTo(0, -118); ctx.quadraticCurveTo(44, -92, 48, -18); ctx.quadraticCurveTo(46, 62, 24, 116);
  ctx.quadraticCurveTo(0, 130, -24, 116); ctx.quadraticCurveTo(-46, 62, -48, -18);
  ctx.quadraticCurveTo(-44, -92, 0, -118); ctx.fill();
  ctx.strokeStyle = "rgba(120,85,40,.45)"; ctx.lineWidth = 2; ctx.stroke();
  // teal cheatline + parcel crate strapped behind the cockpit
  ctx.fillStyle = "#128a7e"; ctx.fillRect(-47, 8, 94, 13);
  ctx.fillStyle = "#b5772e"; ctx.fillRect(-27, 34, 54, 40); ctx.strokeStyle = "#7a4a16"; ctx.strokeRect(-27, 34, 54, 40);
  ctx.beginPath(); ctx.moveTo(-27, 54); ctx.lineTo(27, 54); ctx.moveTo(0, 34); ctx.lineTo(0, 74); ctx.stroke();
  ctx.fillStyle = "#fff3d6"; ctx.font = "900 13px system-ui"; ctx.fillText("MAIL", 0, 50);
  // canopy with pilot silhouette + glint
  const can = ctx.createLinearGradient(-30, -84, 30, -20);
  can.addColorStop(0, "#bfefff"); can.addColorStop(.5, "#3a7bd5"); can.addColorStop(1, "#173a6e");
  ctx.fillStyle = can; ctx.beginPath(); ctx.ellipse(0, -52, 30, 40, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#24304d"; ctx.beginPath(); ctx.arc(0, -58, 13, 0, 7); ctx.fill();
  ctx.fillStyle = "#8a5a2b"; ctx.fillRect(-14, -72, 28, 8); // leather cap
  ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.beginPath(); ctx.ellipse(-13, -68, 7, 17, -.5, 0, 7); ctx.fill();
  // nose + spinning prop disc
  ctx.fillStyle = "#8a3324"; ctx.beginPath(); ctx.ellipse(0, -112, 25, 17, 0, 0, 7); ctx.fill();
  ctx.fillStyle = `rgba(40,30,25,${.16 + p.throttle * .22})`;
  ctx.beginPath(); ctx.ellipse(0, -122, 96, 15, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(255,240,200,.5)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, -122, 96, 15, 0, 0, 7); ctx.stroke();
  const pa = time * (14 + p.throttle * 46);
  ctx.strokeStyle = "rgba(60,40,25,.85)"; ctx.lineWidth = 7; ctx.beginPath();
  ctx.moveTo(Math.cos(pa) * 92, -122 + Math.sin(pa) * 13); ctx.lineTo(-Math.cos(pa) * 92, -122 - Math.sin(pa) * 13); ctx.stroke();
  // exhaust puffs + nav lights
  for (let i = 0; i < 4; i++) { ctx.fillStyle = `rgba(255,255,255,${.16 - i * .03})`;
    ctx.beginPath(); ctx.arc(30 + i * 9, 96 + i * 13, 6 + i * 4, 0, 7); ctx.fill(); }
  const blink = Math.sin(time * 6) > 0;
  ctx.fillStyle = "#ff4455"; ctx.beginPath(); ctx.arc(-336, 24, 6, 0, 7); ctx.fill();
  ctx.fillStyle = "#2bff88"; ctx.beginPath(); ctx.arc(336, 24, 6, 0, 7); ctx.fill();
  if (blink) { ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(0, 122, 5, 0, 7); ctx.fill(); }
  ctx.restore();
}
