// SERVER ROOM, room 1 — pixelcore, STATIC scene (no movement yet).
// Layout and objects follow the game's room 1 (index.html: MAP, TABLES, FLOOR_SPOTS, player start, professor).
// Everything is painted from primitives (shape × form × material); lighting comes from the engine.
//
// Coordinates are px of the room as the game draws it at 1:1 (the room is 576 × 384 = 18 × 12 tiles of 32 px).

import {
  createApp, withUrlEnv, mergeEnv, bakeScene, parseGrid, layerStack, Z, OCC_CAST,
  rampFrom, buildPalette, registerPalette, hexToLinear,
  shapeRect, shapeEllipse, shapeOp, shapeEdge, formFlat, formRound, formBevel,
  patternOf, paintSurface, bakeOcclusion, keyLight,
} from '../../../.agents/skills/pixelcore/assets/engine/pixelcore.js';

// ---- the room (mirrors index.html) ------------------------------------------------------------------------------
const TILE = 32, COLS = 18, ROWS = 12, W = COLS * TILE, H = ROWS * TILE;
const CELL = 8;                                                    // the engine's collision / surface cell
// tile map: 1 = wall, 2 = server rack (the game's MAP)
const MAP = Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => {
  if (r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1) return 1;
  if (r >= 1 && r <= 4 && (c === 1 || c === 2)) return 2;
  return 0;
}));
const TABLES = [{ x: 250, y: 48 }, { x: 250, y: 140 }, { x: 250, y: 230 }];   // 160 × 64 each
const FLOOR_SPOTS = [{ x: 130, y: 180 }, { x: 170, y: 220 }, { x: 200, y: 100 }, { x: 180, y: 260 }, { x: 210, y: 190 }, { x: 150, y: 60 }];
const PLAYER = { x: 140, y: 150 }, PROF = { x: 96, y: 248 };
const RACK = { x: 32, y: 32, w: 64, h: 128 };                      // the game draws the rack at (32, 32), 64 × 128

// ---- palette: ramps dark → light, built from the game's colours ----------------------------------------------------
const STONE = rampFrom([0x0a0c11, 0x2b313c, 0x5f6878, 0xa9b3c2, 0xe6ebf2], 20);     // blue-grey: floor, walls, racks
const STEEL = rampFrom([0x1f2937, 0x4b5563, 0x9ca3af, 0xe5e7eb], 6);                // cases, desks, metal
const WARM = rampFrom([0x8a5530, 0xe0a060, 0xffd9a6, 0xfff6e8], 5);                 // the room's warm light
const SKIN = rampFrom([0x7c4a2d, 0xd9a07a, 0xfcd2a8, 0xfff1e0], 5);
const HAIR = rampFrom([0x1a1209, 0x3b2417, 0x6b4a2b], 4);
const VEST = rampFrom([0x7c4a03, 0xca8a04, 0xfacc15, 0xfef9c3], 5);                // the player's yellow jacket
const COAT = rampFrom([0x4b5563, 0x9ca3af, 0xe5e7eb, 0xffffff], 5);                // the professor's white coat
const DENIM = rampFrom([0x0b1220, 0x1e3a5f, 0x334155], 4);
const LED_G = rampFrom([0x0b2e1a, 0x1f7a3a, 0x4ade80, 0xdcfce7], 4);
const LED_R = rampFrom([0x2a0a0a, 0x8a1c1c, 0xf87171, 0xfee2e2], 4);
const SCREEN = rampFrom([0x0b1d33, 0x1d4ed8, 0x38bdf8, 0xe0f2fe], 4);
registerPalette('serverroom', buildPalette({ ramps: [STONE, STEEL, WARM, SKIN, HAIR, VEST, COAT, DENIM, LED_G, LED_R, SCREEN] }));

// ---- the layer stack: no backdrop, the room is the whole frame (one background plane keeps the stack valid) ------
const STACK = layerStack({ planes: [{ name: 'back', z: 0.8 }], haze: { color: [0.12, 0.135, 0.17], near: [0.06, 0.07, 0.095], to: 0.62 } });

// ---- the grid the bake reads: solid = walls, racks and the desks (cells of CELL px) -------------------------------
const SOLID = (x, y) => {                                           // x, y in room px
  const r = Math.floor(y / TILE), c = Math.floor(x / TILE);
  if (MAP[r] && MAP[r][c]) return true;
  return TABLES.some((t) => x >= t.x && x < t.x + 160 && y >= t.y && y < t.y + 64);
};
const GRID = parseGrid(Array.from({ length: H / CELL }, (_, cy) => Array.from({ length: W / CELL }, (_, cx) =>
  SOLID(cx * CELL + CELL / 2, cy * CELL + CELL / 2) ? '#' : '.').join('')));

// ---- helpers: a material from a ramp, a pattern, a seed --------------------------------------------------------
/** @param {number[]} ramp @param {number} body @param {string} kind @param {number[]} cell @param {number} seed @param {Record<string, any>} [more] */
const mat = (ramp, body, kind, cell, seed, more) => ({ ramp, body, pattern: patternOf(kind, { cell, seed }), wear: 0.3, seed, ...more });

/**
 * A block seen from above: its top face, and its south face as a strip under it (the depth the game shows).
 * @param {any} P layer @param {number} x @param {number} y @param {number} w @param {number} h @param {number} depth
 * @param {any} top material of the top @param {any} side material of the south face
 */
function block(P, x, y, w, h, depth, top, side) {
  const s = shapeRect(x, y + h, w, depth);
  paintSurface(P, s, formFlat({ origin: [x, y + h] }), side, { z: Z.PROP });
  const t = shapeRect(x, y, w, h);
  paintSurface(P, t, formBevel(t, { width: 1 }), top, { z: Z.PROP });
}

/** @param {any} P */
function paintRoom(P, seed) {
  // FLOOR: every free tile with its own 32 px seams and one of three variants, as the game does
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const x = c * TILE, y = r * TILE;
    if (MAP[r][c] === 1) continue;
    const fv = (r * 7 + c * 13) % 3;
    P.brush({ z: Z.SURFACE, occ: 0 });
    paintSurface(P, shapeRect(x, y, TILE, TILE), formFlat({ origin: [x, y] }),
      mat(STONE, 5 + fv, 'courses', [TILE, TILE / 2], seed + fv), { z: Z.SURFACE });
  }
  // WALLS: the border, lit tops and a dark face on the inside edge (occluding: they throw shadow on the floor)
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (MAP[r][c] !== 1) continue;
    const x = c * TILE, y = r * TILE;
    paintSurface(P, shapeRect(x, y, TILE, TILE), formBevel(shapeRect(x, y, TILE, TILE), { width: 2 }),
      mat(STONE, 3, 'boards', [TILE, TILE / 3], seed + 9, { occ: OCC_CAST }), { z: Z.WALL });
  }
}

/** Server rack: a tall case, its front with louvres, 5 status LEDs (lit: the game's current task count = 3). */
function paintRack(P, seed) {
  const { x, y, w, h } = RACK;
  // the case: a bevelled front on the wall line, the top strip above it
  const front = shapeRect(x, y, w, h);
  paintSurface(P, front, formBevel(front, { width: 2 }), mat(STEEL, 5, 'boards', [w, 9], seed + 3, { occ: OCC_CAST }), { z: Z.PROP });
  for (let i = 0; i < 5; i++) {                                    // five units: slotted louvres, a red/green lamp each
    const uy = y + 8 + i * 23;
    P.brush({ z: Z.PROP + 0.01, occ: OCC_CAST });
    P.rect(x + 6, uy, w - 24, 14, STEEL[1]);                       // the unit's face, darker
    for (let k = 0; k < 4; k++) P.rect(x + 9, uy + 3 + k * 2, w - 30, 1, STEEL[0]);
    const on = i < 3, lit = on ? LED_G[2] : LED_R[1];
    P.brush({ z: Z.PROP + 0.02, occ: 0, emis: on ? 110 : 0 });     // emissive px: the bloom makes them glow
    P.rect(x + w - 14, uy + 4, 3, 3, lit);
    P.rect(x + w - 14, uy + 9, 3, 3, LED_R[on ? 0 : 2]);
  }
  P.brush({ z: Z.PROP, occ: 0, emis: 0 });
}

/** A desk with its four slots: a steel top, a dark front strip, and the four slot marks the game draws. */
function paintDesk(P, t, seed) {
  block(P, t.x, t.y, 160, 64, 10, mat(STEEL, 4, 'boards', [40, 6], seed + 1, { occ: OCC_CAST }), mat(STEEL, 1, 'none', [8, 8], seed + 2, { occ: OCC_CAST }));
  for (let i = 0; i < 4; i++) P.rect(t.x + 12 + i * 36, t.y + 12, 24, 24, STEEL[2]);   // slot marks (empty at the start)
}

/** Floor items as the game places them at the start: small blocks in the item palette. */
function paintFloorItems(P, seed) {
  const kinds = [SCREEN, LED_G, STEEL, WARM, DENIM, VEST];
  FLOOR_SPOTS.forEach((s, i) => {
    const ramp = kinds[i % kinds.length], x = s.x - 10, y = s.y - 10;
    paintSurface(P, shapeEllipse(s.x, s.y + 8, 10, 4), formFlat(), { ramp: STONE, body: 0, occ: 0 }, { z: Z.PROP });
    block(P, x, y, 20, 14, 4, mat(ramp, 3, 'none', [8, 8], seed + i), mat(ramp, 1, 'none', [8, 8], seed + 20 + i));
  });
}

/** The player (yellow jacket, dark hair, jeans): a top-down figure from round forms, with a contact shadow. */
function paintPlayer(P, seed) {
  const { x, y } = PLAYER;
  paintSurface(P, shapeEllipse(x + 12, y + 22, 10, 4), formFlat(), { ramp: STONE, body: 0, occ: 0 }, { z: Z.ACTOR });
  paintSurface(P, shapeRect(x + 4, y + 16, 16, 8), formRound({ of: 'cylinder', box: [x + 4, y + 16, 16, 8] }), mat(DENIM, 2, 'none', [8, 8], seed + 5), { z: Z.ACTOR });
  paintSurface(P, shapeRect(x + 2, y + 6, 20, 14), formRound({ of: 'cylinder', box: [x + 2, y + 6, 20, 14] }), mat(VEST, 2, 'courses', [20, 6], seed + 6, { occ: OCC_CAST }), { z: Z.ACTOR });
  paintSurface(P, shapeEllipse(x + 12, y + 8, 9, 8), formRound({ of: 'sphere', box: [x + 3, y, 18, 16] }), mat(HAIR, 2, 'none', [8, 8], seed + 7, { occ: OCC_CAST }), { z: Z.ACTOR });
  paintSurface(P, shapeEllipse(x + 12, y + 12, 6, 5), formRound({ of: 'sphere', box: [x + 6, y + 6, 12, 10] }), mat(SKIN, 2, 'none', [8, 8], seed + 8, { occ: OCC_CAST }), { z: Z.ACTOR });
}

/** The professor (white coat, grey hair, glasses), at his desk corner. */
function paintProfessor(P, seed) {
  const { x, y } = PROF;
  paintSurface(P, shapeEllipse(x + 12, y + 22, 10, 4), formFlat(), { ramp: STONE, body: 0, occ: 0 }, { z: Z.ACTOR });
  paintSurface(P, shapeRect(x + 2, y + 6, 20, 14), formRound({ of: 'cylinder', box: [x + 2, y + 6, 20, 14] }), mat(COAT, 3, 'none', [8, 8], seed + 10, { occ: OCC_CAST }), { z: Z.ACTOR });
  paintSurface(P, shapeEllipse(x + 12, y + 8, 9, 8), formRound({ of: 'sphere', box: [x + 3, y, 18, 16] }), mat(COAT, 2, 'none', [8, 8], seed + 11, { occ: OCC_CAST }), { z: Z.ACTOR });
  paintSurface(P, shapeEllipse(x + 12, y + 12, 6, 5), formRound({ of: 'sphere', box: [x + 6, y + 6, 12, 10] }), mat(SKIN, 2, 'none', [8, 8], seed + 12, { occ: OCC_CAST }), { z: Z.ACTOR });
}

/** @param {number} seed */
function bakeRoom(seed) {
  return bakeScene({
    seed, view: [W, H], grid: GRID, layers: STACK.layers,
    stages: [{
      name: 'surface', paint(ctx) {
        const P = ctx.layers.surface;
        paintRoom(P, seed);
        for (const t of TABLES) paintDesk(P, t, seed);
        paintRack(P, seed);
        paintFloorItems(P, seed);
        paintPlayer(P, seed);
        paintProfessor(P, seed);
        bakeOcclusion(P);
      },
    }],
  });
}

// ---- light: the room's key from above, warm fill from the racks, bloom on the LEDs ---------------------------------
const KEY = keyLight({ azimuth: 120, elevation: 62 });
const ENV = withUrlEnv(STACK.apply(mergeEnv({
  palette: 'serverroom',
  sky: { top: [0.02, 0.025, 0.04], bottom: [0.08, 0.09, 0.12] },
  ambient: { near: [0.15, 0.16, 0.19], far: [0.28, 0.31, 0.36] },
  sun: { color: [0.74, 0.84, 1.0], intensity: 0.9, cast: { floor: 0.2, floorFar: 0.4 } },
  gi: { sky: [0.09, 0.11, 0.15], skyBelow: 0.15, emissiveGain: 2 },
  areas: [],
  bloom: { threshold: 0.9, intensity: 1.2, radius: 8, halo: 0, quant: 0.05, glow: { gain: 1.2, radius: 7, window: 9 } },
  lights: { wobble: 0, dither: 0.02 },
  grade: { dither: 0.04, ditherFar: 0 },
  toe: [0.02, 0.022, 0.03, 5], actorLight: [0.13, 0.14, 0.17],
  litClamp: 0.65, emissiveGain: 0.5,
}, KEY)));

// ---- the app: one scene, no camera, no movement ---------------------------------------------------------------------
/** @param {any} app */
function roomScene(app) {
  const baked = bakeRoom(app.seed);
  return {
    enter() {
      app.renderer?.setEnvironment(ENV);
      app.renderer?.preloadPalette('serverroom');
      app.setLayers(baked);
    },
    inspect() { return { room: 1, tiles: [COLS, ROWS], racks: 1, tables: TABLES.length, floorItems: FLOOR_SPOTS.length }; },
  };
}

const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('view'));
const app = await createApp({
  canvas, width: W, height: H, seed: 1,
  scenes: { room1: roomScene },
  initial: 'room1',
  rendererOptions: { depth: STACK.depth },
  audio: { manifest: {}, storageKey: 'serverroom.audio' },
});
app.start();
canvas.focus();
