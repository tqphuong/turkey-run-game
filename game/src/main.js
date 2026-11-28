// main.js — Turkey Run: the game loop and the state machine (title, play, caught, escaped),
// collisions, scoring, hiding, and the farmer's pressure. Rendering lives in render.js.

import { VIEW_W, VIEW_H, GROUND_Y, ESCAPE_DISTANCE, RUN_SPEED_START, RUN_SPEED_MAX, STAGES } from './config.js';
import { mulberry32 } from './random.js';
import { Input } from './input.js';
import { Sound } from './audio.js';
import { World, OBSTACLE_KINDS } from './world.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { drawScene } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = new Input(canvas);
const sound = new Sound();
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);

let best = 0;
try { best = Number(localStorage.getItem('turkey-run-best') || 0); } catch { /* private mode */ }

function newState() {
  const rng = mulberry32(seed * 1000 + 17);
  return {
    mode: 'title',
    rng,
    world: new World(rng),
    turkey: new Turkey(),
    farmer: new Farmer(),
    cameraX: 0,
    distanceM: 0,
    score: 0,
    hearts: 3,
    time: 0,
    stageIdx: 0,
    stage: STAGES[0],
    stageBannerT: 0,
    particles: [],
    flashes: [],
    farmerGap: 0.4,
    danger: 0,
    frozen: false,
    dustT: 0,
    best,
  };
}

let s = newState();

function startRun() {
  const keepBest = s.best;
  s = newState();
  s.best = keepBest;
  s.mode = 'play';
  sound.unlock();
  sound.gobble();
}

function endRun(mode) {
  s.mode = mode;
  if (mode === 'caught') sound.caught(); else { s.score += 500; sound.escaped(); }
  if (s.score > s.best) {
    s.best = s.score;
    try { localStorage.setItem('turkey-run-best', String(s.best)); } catch { /* ignore */ }
  }
}

function spawnParticles(kind, x, y, n) {
  const colors = {
    dust: ['#c9a06a', '#b3854a', '#e0bd85'],
    feather: ['#f3e2c7', '#d97b3f', '#b8542e'],
    spark: ['#ffd23c', '#fff3c4', '#f2a93c'],
    leaf: ['#d97b3f', '#c2541f', '#e3b34e'],
  }[kind];
  for (let i = 0; i < n; i++) {
    s.particles.push({
      x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 12,
      vx: (Math.random() - 0.5) * (kind === 'dust' ? 60 : 190),
      vy: -Math.random() * (kind === 'dust' ? 40 : 170),
      life: 0, maxLife: 0.5 + Math.random() * 0.6,
      size: 2 + Math.random() * (kind === 'feather' ? 5 : 3.4),
      color: colors[Math.floor(Math.random() * colors.length)],
      grav: kind === 'leaf' || kind === 'feather' ? 130 : 60,
    });
  }
}

function flash(text, x, y, color = '#fff7e6') {
  s.flashes.push({ text, x, y, t: 0, color });
}

function obstacleBox(thing, screenX) {
  const spec = OBSTACLE_KINDS[thing.kind];
  if (thing.kind === 'knife') {
    return { left: screenX - 56, right: screenX + 56, top: spec.topY, bottom: spec.topY + spec.h };
  }
  return { left: screenX - spec.w / 2 + 7, right: screenX + spec.w / 2 - 7, top: GROUND_Y - spec.h, bottom: GROUND_Y };
}

function overlaps(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function updatePlay(dt) {
  const speed = RUN_SPEED_START + (RUN_SPEED_MAX - RUN_SPEED_START) * Math.min(1, s.distanceM / ESCAPE_DISTANCE);
  s.cameraX += speed * dt;
  s.distanceM += (speed * dt) / 10;
  s.score += speed * dt * 0.055;
  s.world.update(s.distanceM, s.cameraX);

  const newStage = s.world.stageAt(s.distanceM);
  if (newStage !== s.stageIdx) {
    s.stageIdx = newStage;
    s.stage = STAGES[newStage];
    s.stageBannerT = 2.4;
    flash(s.stage.name, 640, 210, '#ffe1a8');
  }
  if (s.stageBannerT > 0) s.stageBannerT -= dt;

  // hiding: hold H or Shift while beside a hay bale or a barrel
  const t = s.turkey;
  const nearCover = s.world.things.some((th) => OBSTACLE_KINDS[th.kind]?.hide && Math.abs(th.x - s.cameraX - t.x) < 74);
  const wantHide = (input.isHeld('KeyH') || input.isHeld('ShiftLeft') || input.isHeld('ShiftRight')) && t.onGround;
  const wasHiding = t.hiding;
  t.hiding = wantHide && nearCover;
  if (t.hiding && !wasHiding) flash('HIDDEN', t.x, t.top - 26, '#dff0c8');
  if (!t.hiding && wasHiding && s.farmer.state === 'search') { /* spotted on leaving cover */ }

  const ev = t.update(dt, input, speed);
  if (ev === 'jumped') { sound.jump(); spawnParticles('dust', t.x - 14, GROUND_Y, 5); }
  if (ev === 'landed') { sound.land(); spawnParticles('dust', t.x, GROUND_Y, 6); }

  // the farmer
  const stumbleBoost = t.stumbleT > 0 ? 150 : 0;
  const basePace = speed * (0.985 + 0.035 * Math.min(1, s.distanceM / ESCAPE_DISTANCE));
  const prevState = s.farmer.state;
  s.farmer.update(dt, { turkeyX: t.x, turkeyHidden: t.hiding, runSpeed: speed, stumbleBoost, basePace });
  if (s.farmer.state === 'lunge' && prevState === 'search') { sound.spotted(); flash('SPOTTED!', t.x + 30, t.top - 40, '#ffdf3c'); }
  s.danger = s.farmer.danger(t.x);
  s.farmerGap = Math.max(0, Math.min(0.45, (t.x - s.farmer.x) / 9000));
  if (s.farmer.x >= t.x - 66 && s.farmer.state !== 'search') { endRun('caught'); return; }

  // things: pickups and collisions
  const tBox = t.box();
  for (const thing of s.world.things) {
    const screenX = thing.x - s.cameraX;
    if (screenX < -160 || screenX > VIEW_W + 160) continue;
    if (thing.kind === 'corn' || thing.kind === 'pie') {
      const box = { left: screenX - 20, right: screenX + 20, top: GROUND_Y - 92, bottom: GROUND_Y - 16 };
      if (!thing.taken && overlaps(tBox, box)) {
        thing.taken = true;
        if (thing.kind === 'corn') { s.score += 25; flash('+25', screenX, GROUND_Y - 120, '#ffe1a8'); sound.corn(); }
        else { s.score += 100; flash('+100 PIE!', screenX, GROUND_Y - 120, '#ffd23c'); sound.pie(); spawnParticles('spark', screenX, GROUND_Y - 60, 10); }
      }
      continue;
    }
    if (thing.hitDone || t.stumbleT > 0 || t.hiding) continue;
    if (overlaps(tBox, obstacleBox(thing, screenX))) {
      thing.hitDone = true;
      s.hearts -= 1;
      t.stumbleT = 1.05;
      flash('OUCH!', t.x + 16, t.top - 30, '#ff9a8a');
      spawnParticles('feather', t.x, t.y - 50, 9);
      sound.stumble();
      if (s.hearts <= 0) { endRun('caught'); return; }
    }
  }

  // ambience: running dust and falling leaves
  s.dustT -= dt;
  if (t.onGround && !t.hiding && s.dustT <= 0) { s.dustT = 0.11; spawnParticles('dust', t.x - 26, GROUND_Y - 2, 1); }
  if (Math.random() < dt * 0.7) spawnParticles('leaf', Math.random() * VIEW_W, -10, 1);

  if (s.distanceM >= ESCAPE_DISTANCE) { endRun('escaped'); return; }
  sound.music(dt, true);
}

function updateFx(dt) {
  for (const p of s.particles) {
    p.life += dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.grav || 60) * dt;
  }
  s.particles = s.particles.filter((p) => p.life < p.maxLife && p.y < VIEW_H + 20);
  for (const f of s.flashes) f.t += dt;
  s.flashes = s.flashes.filter((f) => f.t < 0.95);
}

let last = performance.now();
let shotFrames = 0;
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if (!s.frozen) {
    s.time += dt;
    if (s.mode === 'title') {
      // attract mode: the world drifts past and the turkey trots in place
      s.cameraX += 130 * dt;
      s.world.update(20, s.cameraX);
      s.turkey.runPhase += dt * 9;
    } else if (s.mode === 'play') {
      s.time += 0; // play time already counted above
      updatePlay(dt);
    }
    updateFx(dt);
    // menu input
    if (s.mode === 'title' && (input.wasPressed('Space') || input.click)) startRun();
    else if ((s.mode === 'caught' || s.mode === 'escaped') && (input.wasPressed('KeyR') || input.wasPressed('Space') || input.click)) startRun();
    input.flush();
  } else {
    s.time += dt; // frozen scenes still flicker their flames and swing their knives
    if (++shotFrames === 4) window.__shotReady = true;
  }
  drawScene(ctx, s);
  requestAnimationFrame(frame);
}

if (params.get('shot')) stageShot(s, params.get('shot'));
window.__turkeyRun = { get state() { return s; } }; // a handle for the maker's own playtests
requestAnimationFrame(frame);
