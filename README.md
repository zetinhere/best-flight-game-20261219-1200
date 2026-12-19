# Aurora Post — Sky Courier of the Shattered Coast

[![make.fun](https://img.shields.io/badge/make.fun-best--flight--game-ffb020)](https://make.fun/c/best-flight-game-20261219-1200)
[![license](https://img.shields.io/badge/license-MIT-19b8a6)](LICENSE)
[![play](https://img.shields.io/badge/play-offline%20in%20browser-7a4a9e)](game/index.html)

Dawn over a shattered archipelago. You fly the mail: thread glowing amber rings
between islands, mind fuel, hull, gusts and the stall horn, then bring the
cream-and-teal mailplane home to Runway 36 at Gullhaven.

## Fly it

Open `game/index.html` in desktop Chrome (no network, no build step), or
`node serve.ts` and visit http://localhost:8080.

- **SHIFT / E** throttle up, **CTRL / Q** throttle down
- **W/S** or **↑/↓** pitch · **A/D** or **←/→** bank
- Hold the **mouse** to steer · **P** pause · **R** restart · **1·2·3** pick a sortie

## The sorties

1. **Dawn Letters** — 12 letters for Ember Cay, 5 rings, gentle air.
2. **Medicine Run** — fever medicine for Saltspire, 7 rings, strait gusts.
3. **The Last Lighthouse** — a lamp lens for Widow Rock, 9 rings, storm edge.

Scoring rewards rings, leftover fuel and hull, time in hand, and a greased
landing. Rough touchdowns cost hull; arriving sideways costs the aeroplane.

## Layout

`game/src/` splits the work by job: `flight.js` (model), `world.js`
(archipelago), `render.js` (sky/sea/terrain/rings), `aircraft.js` (the
mailplane), `hud.js` (instruments), `screens.js`, `input.js`, `audio.js`
(procedural WebAudio — no assets), `main.js` (loop). `main.ts` hands the game
in with the vendored make.fun dossier library. MIT licensed.
