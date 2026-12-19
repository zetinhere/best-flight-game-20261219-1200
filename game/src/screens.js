// Title, briefing, pause and debrief overlays drawn over the live dawn scene.
export function drawTitle(ctx, W, H, mission) {
  ctx.fillStyle = "rgba(8,14,40,.42)"; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffb020"; ctx.font = "900 26px system-ui";
  ctx.fillText("✉  THE SHATTERED COAST MAIL SERVICE  ✉", W / 2, H * .16);
  ctx.fillStyle = "#fff3d6"; ctx.font = "900 96px Georgia, serif";
  ctx.shadowColor = "rgba(255,150,60,.8)"; ctx.shadowBlur = 34;
  ctx.fillText("AURORA POST", W / 2, H * .29); ctx.shadowBlur = 0;
  ctx.fillStyle = "#bffcf0"; ctx.font = "italic 700 27px Georgia, serif";
  ctx.fillText("Fly the dawn mail. Thread the rings. Bring her home to Runway 36.", W / 2, H * .355);
  ctx.fillStyle = "rgba(10,18,44,.78)"; ctx.beginPath(); ctx.roundRect(W / 2 - 380, H * .42, 760, 190, 20); ctx.fill();
  ctx.strokeStyle = "#ffdc96"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#ffd98a"; ctx.font = "900 24px system-ui";
  ctx.fillText(`SORTIE ${mission.id} — ${mission.name.toUpperCase()}`, W / 2, H * .42 + 44);
  ctx.fillStyle = "#fff"; ctx.font = "700 21px system-ui";
  ctx.fillText(mission.brief, W / 2, H * .42 + 82);
  ctx.fillStyle = "#cfe6ff"; ctx.font = "600 19px system-ui";
  ctx.fillText("SHIFT throttle · W/S pitch · A/D bank · hold mouse to steer · P pause", W / 2, H * .42 + 122);
  ctx.fillText("Watch fuel, hull and the stall horn. Soft landings pay double.", W / 2, H * .42 + 152);
  ctx.fillStyle = "#ffb020"; ctx.font = "900 30px system-ui";
  ctx.fillText("▶  PRESS ENTER OR CLICK TO FLY", W / 2, H * .42 + 238);
}
export function drawDebrief(ctx, W, H, state) {
  const p = state.plane, ok = p.landed && state.ringsHit === state.world.mission.rings;
  ctx.fillStyle = "rgba(8,14,40,.55)"; ctx.fillRect(0, 0, W, H); ctx.textAlign = "center";
  ctx.fillStyle = ok ? "#7CFC9A" : "#ffb020"; ctx.font = "900 64px Georgia, serif";
  ctx.fillText(p.crashed ? "DOWN IN THE STRAIT" : ok ? "MAIL DELIVERED!" : "HOME, MOSTLY", W / 2, H * .3);
  ctx.fillStyle = "#fff3d6"; ctx.font = "800 28px system-ui";
  ctx.fillText(p.landingGrade ? `Landing: ${p.landingGrade}` : p.crashed ? "The gulls will fish out the letters." : "Sortie over.", W / 2, H * .385);
  ctx.font = "700 24px system-ui"; ctx.fillStyle = "#fff";
  ctx.fillText(`Rings ${state.ringsHit}/${state.world.mission.rings} · Fuel ${Math.round(p.fuel)}% · Hull ${Math.round(p.hull)}% · Time left ${Math.max(0, Math.ceil(state.timeLeft))}s`, W / 2, H * .46);
  ctx.fillStyle = "#ffd98a"; ctx.font = "900 42px system-ui"; ctx.fillText(`SCORE ${state.score}`, W / 2, H * .545);
  ctx.fillStyle = "#bffcf0"; ctx.font = "800 23px system-ui";
  ctx.fillText(state.missionIdx < 2 && ok ? "ENTER — next sortie      R — fly this one again" : "ENTER / R — fly again      1·2·3 — pick a sortie", W / 2, H * .63);
}
export function drawPaused(ctx, W, H) {
  ctx.fillStyle = "rgba(8,14,40,.55)"; ctx.fillRect(0, 0, W, H); ctx.textAlign = "center";
  ctx.fillStyle = "#fff3d6"; ctx.font = "900 58px Georgia, serif"; ctx.fillText("HOLDING PATTERN", W / 2, H * .44);
  ctx.fillStyle = "#bffcf0"; ctx.font = "800 24px system-ui"; ctx.fillText("P — resume · R — restart sortie", W / 2, H * .52);
}
