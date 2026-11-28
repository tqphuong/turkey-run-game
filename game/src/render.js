// render.js — everything drawn: the autumn farm and the kitchen, the turkey, the farmer, the HUD and the screens.
// All art is canvas shapes in a warm autumn palette; big readable silhouettes, so a screenshot reads at a glance.

import { VIEW_W, VIEW_H, GROUND_Y, ESCAPE_DISTANCE, INK } from './config.js';
import { OBSTACLE_KINDS } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function label(ctx, text, x, y, size, color = '#fff7e6', align = 'center') {
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.lineWidth = Math.max(3, size / 7);
  ctx.strokeStyle = 'rgba(51,32,13,0.85)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

// ---------- background ----------

function drawBackground(ctx, s) {
  const stage = s.stage;
  const cam = s.cameraX;
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  if (s.stageIdx === 2) drawKitchenWall(ctx, cam);
  else drawFarmSky(ctx, cam, s.time);

  // ground
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stage.dirt;
  for (let x = -((cam * 1) % 90); x < VIEW_W; x += 90) {
    ctx.fillRect(x + 14, GROUND_Y + 34, 42, 7);
    ctx.fillRect(x + 40, GROUND_Y + 82, 58, 8);
  }
  ctx.fillStyle = 'rgba(255,240,200,0.5)';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 5);
}

function drawFarmSky(ctx, cam, time) {
  // low warm sun and drifting clouds
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(1085, 118, 52, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(1085, 118, 40, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,250,230,0.85)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 340 - cam * 0.15) % (VIEW_W + 260) + VIEW_W + 260) % (VIEW_W + 260) - 130;
    const cy = 66 + (i % 3) * 44 + Math.sin(time * 0.3 + i) * 4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 20, 0, 0, 7);
    ctx.ellipse(cx + 38, cy + 5, 44, 15, 0, 0, 7);
    ctx.fill();
  }
  // far hills and a barn, slow parallax
  ctx.fillStyle = '#d97b3f';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 64) ctx.lineTo(x, GROUND_Y - 120 - Math.sin((x + cam * 0.3) * 0.004) * 46);
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.fill();
  const barnX = ((900 - cam * 0.45) % 1900 + 1900) % 1900 - 320;
  ctx.fillStyle = '#a83c2a';
  ctx.fillRect(barnX, GROUND_Y - 218, 190, 128);
  ctx.beginPath();
  ctx.moveTo(barnX - 14, GROUND_Y - 218); ctx.lineTo(barnX + 95, GROUND_Y - 292); ctx.lineTo(barnX + 204, GROUND_Y - 218); ctx.fill();
  ctx.fillStyle = '#7e2a1c';
  ctx.fillRect(barnX + 66, GROUND_Y - 168, 58, 78);
  ctx.strokeStyle = '#f3e2c7'; ctx.lineWidth = 5;
  ctx.strokeRect(barnX + 66, GROUND_Y - 168, 58, 78);
  ctx.beginPath(); ctx.moveTo(barnX + 66, GROUND_Y - 168); ctx.lineTo(barnX + 124, GROUND_Y - 90); ctx.moveTo(barnX + 124, GROUND_Y - 168); ctx.lineTo(barnX + 66, GROUND_Y - 90); ctx.stroke();
  // a fence line running the whole yard
  ctx.strokeStyle = 'rgba(110,66,30,0.8)';
  ctx.lineWidth = 7;
  const off = -((cam * 0.8) % 120);
  for (let x = off; x < VIEW_W; x += 120) {
    ctx.beginPath(); ctx.moveTo(x, GROUND_Y - 64); ctx.lineTo(x, GROUND_Y - 4); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, GROUND_Y - 46); ctx.lineTo(VIEW_W, GROUND_Y - 46); ctx.stroke();
}

function drawKitchenWall(ctx, cam) {
  // pale tiles, a window on the sunset, pans hanging from a rail
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  const t = 84;
  for (let x = -((cam * 0.4) % t); x < VIEW_W; x += t) ctx.fillRect(x, 0, 3, GROUND_Y - 120);
  for (let y = 0; y < GROUND_Y - 120; y += t) ctx.fillRect(0, y, VIEW_W, 3);
  const wx = ((700 - cam * 0.4) % 2100 + 2100) % 2100 - 300;
  ctx.fillStyle = '#f7a54b';
  ctx.fillRect(wx, 70, 210, 190);
  ctx.strokeStyle = '#6f6350'; ctx.lineWidth = 12; ctx.strokeRect(wx, 70, 210, 190);
  ctx.beginPath(); ctx.moveTo(wx + 105, 70); ctx.lineTo(wx + 105, 260); ctx.moveTo(wx, 165); ctx.lineTo(wx + 210, 165); ctx.stroke();
  ctx.fillStyle = '#5d5040';
  ctx.fillRect(0, 44, VIEW_W, 10);
  for (let i = 0; i < 6; i++) {
    const px = ((i * 260 - cam * 0.6) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
    ctx.fillStyle = '#4c4234';
    ctx.fillRect(px + 26, 54, 6, 26);
    ctx.beginPath(); ctx.ellipse(px + 29, 116, 30, 34, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.ellipse(px + 20, 104, 10, 14, -0.4, 0, 7); ctx.fill();
  }
  // the counter the turkey runs along
  ctx.fillStyle = '#8d7c62';
  ctx.fillRect(0, GROUND_Y - 118, VIEW_W, 14);
}

// ---------- things in the world ----------

export function drawThing(ctx, thing, screenX, time) {
  const base = GROUND_Y;
  ctx.save();
  ctx.translate(screenX, 0);
  switch (thing.kind) {
    case 'fence': {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(-32, base - 62, 13, 62); ctx.fillRect(20, base - 62, 13, 62);
      ctx.fillStyle = '#a06a34';
      ctx.fillRect(-37, base - 56, 74, 13); ctx.fillRect(-37, base - 30, 74, 13);
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.fillRect(-37, base - 43, 74, 4);
      break;
    }
    case 'hay': drawHayBale(ctx, 0, base); break;
    case 'barrel': drawBarrel(ctx, 0, base); break;
    case 'pumpkin': {
      ctx.fillStyle = '#e07b24';
      ctx.beginPath(); ctx.ellipse(0, base - 23, 30, 23, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#b85c14'; ctx.lineWidth = 3;
      for (const dx of [-16, 0, 16]) { ctx.beginPath(); ctx.ellipse(dx * 0.7, base - 23, Math.abs(dx) + 6, 22, 0, 0, 7); ctx.stroke(); }
      ctx.fillStyle = '#5d7a2c';
      ctx.fillRect(-4, base - 52, 8, 10);
      break;
    }
    case 'oven': {
      const cycle = (time + thing.phase) % 2.6;
      const flaming = cycle > 1.9;
      ctx.fillStyle = '#5b6066';
      rr(ctx, -52, base - 96, 104, 96, 8); ctx.fill();
      ctx.fillStyle = '#767c83';
      rr(ctx, -52, base - 96, 104, 20, 8); ctx.fill();
      ctx.fillStyle = flaming ? '#ff9a3c' : '#2e2a26';
      rr(ctx, -34, base - 66, 68, 48, 6); ctx.fill();
      if (flaming) {
        for (let i = -1; i <= 1; i++) {
          ctx.fillStyle = i === 0 ? '#ffd23c' : '#ff7b2e';
          ctx.beginPath();
          ctx.moveTo(i * 20 - 9, base - 20);
          ctx.quadraticCurveTo(i * 20, base - 58 - Math.sin(time * 31 + i) * 6, i * 20 + 9, base - 20);
          ctx.fill();
        }
      }
      ctx.fillStyle = '#3c4045';
      ctx.fillRect(-8, base - 128, 16, 34);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(-6, base - 142, 9, 13, 0, 0, 7); ctx.fill();
      break;
    }
    case 'knife': {
      const spec = OBSTACLE_KINDS.knife;
      const swing = Math.sin(time * 2.2 + thing.phase) * 0.09;
      ctx.strokeStyle = 'rgba(60,44,30,0.7)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, spec.topY - 66); ctx.stroke();
      ctx.save();
      ctx.translate(0, spec.topY - 40);
      ctx.rotate(swing - 0.5);
      // a big carving knife, blade down-forward
      ctx.fillStyle = '#8a5a2b';
      rr(ctx, -64, -11, 52, 22, 9); ctx.fill();
      ctx.fillStyle = '#d9dee3';
      ctx.beginPath();
      ctx.moveTo(-12, -13); ctx.lineTo(74, -6); ctx.quadraticCurveTo(88, 10, 58, 16); ctx.lineTo(-12, 13); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(58, -3); ctx.lineTo(40, 4); ctx.lineTo(-4, 2); ctx.closePath(); ctx.fill();
      ctx.restore();
      break;
    }
    case 'corn': {
      const bobY = Math.sin(time * 3 + thing.bob) * 5;
      ctx.translate(0, base - 58 + bobY);
      ctx.fillStyle = '#f2b93c';
      rr(ctx, -11, -24, 22, 48, 10); ctx.fill();
      ctx.fillStyle = '#d99a1e';
      for (let r = -18; r <= 18; r += 9) for (let c = -6; c <= 6; c += 6) { ctx.beginPath(); ctx.arc(c, r, 2.1, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#6f9a3a';
      ctx.beginPath(); ctx.moveTo(-11, 10); ctx.quadraticCurveTo(-26, 26, -14, 30); ctx.quadraticCurveTo(-6, 18, -4, 6); ctx.fill();
      ctx.beginPath(); ctx.moveTo(11, 10); ctx.quadraticCurveTo(26, 26, 14, 30); ctx.quadraticCurveTo(6, 18, 4, 6); ctx.fill();
      break;
    }
    case 'pie': {
      const bobY = Math.sin(time * 3 + thing.bob) * 5;
      ctx.translate(0, base - 44 + bobY);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-8, -34); ctx.quadraticCurveTo(-14, -48, -4, -54); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -34); ctx.quadraticCurveTo(2, -48, 12, -54); ctx.stroke();
      ctx.fillStyle = '#9aa0a6';
      ctx.beginPath(); ctx.ellipse(0, 8, 30, 9, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#d99a4e';
      ctx.beginPath(); ctx.ellipse(0, 2, 27, 11, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#b87a30'; ctx.lineWidth = 4;
      for (const a of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(-22 * Math.cos(a), 2 - 8 * Math.sin(a) - 4); ctx.lineTo(22 * Math.cos(a), 2 + 8 * Math.sin(a) - 4); ctx.stroke(); }
      break;
    }
  }
  ctx.restore();
}

function drawHayBale(ctx, cx, base) {
  ctx.fillStyle = '#e3b34e';
  rr(ctx, cx - 48, base - 74, 96, 74, 16); ctx.fill();
  ctx.strokeStyle = '#c1912f'; ctx.lineWidth = 4;
  rr(ctx, cx - 48, base - 74, 96, 74, 16); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, base - 37, 20, 0.4, 5.6); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, base - 37, 9, 0.4, 5.6); ctx.stroke();
  ctx.strokeStyle = '#a87c24';
  ctx.beginPath(); ctx.moveTo(cx - 20, base - 74); ctx.lineTo(cx - 20, base); ctx.moveTo(cx + 20, base - 74); ctx.lineTo(cx + 20, base); ctx.stroke();
}

function drawBarrel(ctx, cx, base) {
  ctx.fillStyle = '#9a6636';
  rr(ctx, cx - 31, base - 84, 62, 84, 10); ctx.fill();
  ctx.strokeStyle = '#77501f'; ctx.lineWidth = 3;
  for (const dx of [-16, 0, 16]) { ctx.beginPath(); ctx.moveTo(cx + dx, base - 82); ctx.lineTo(cx + dx, base - 2); ctx.stroke(); }
  ctx.fillStyle = '#4c4234';
  ctx.fillRect(cx - 32, base - 66, 64, 8);
  ctx.fillRect(cx - 32, base - 24, 64, 8);
}

// ---------- characters ----------

export function drawTurkey(ctx, t, time) {
  const squashX = 1 + t.squash * 0.45;
  const squashY = 1 - t.squash * 0.45;
  ctx.save();
  ctx.translate(t.x, t.y);
  const run = t.onGround && !t.hiding ? Math.sin(t.runPhase) : 0;
  // legs
  ctx.strokeStyle = '#e08a2e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  if (t.onGround && !t.hiding) {
    ctx.beginPath(); ctx.moveTo(-8, -34); ctx.lineTo(-8 + run * 17, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, -34); ctx.lineTo(12 - run * 17, 0); ctx.stroke();
  } else if (!t.onGround) {
    ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(-16, -8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, -30); ctx.lineTo(20, -10); ctx.stroke();
  }
  ctx.scale(squashX, squashY);
  const bodyY = t.ducking ? -34 : -52;
  // tail fan: five feathers behind
  const featherCols = ['#b8542e', '#d97b3f', '#8a5a2b', '#c96a33', '#a8542a'];
  for (let i = 0; i < 5; i++) {
    const a = -0.9 + i * 0.42 + (t.hiding ? 0.12 : 0);
    ctx.save();
    ctx.translate(-26, bodyY + 6);
    ctx.rotate(a);
    ctx.fillStyle = featherCols[i];
    ctx.beginPath(); ctx.ellipse(-24, 0, 27, 10, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f3e2c7';
    ctx.beginPath(); ctx.ellipse(-42, 0, 6, 6, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  // body
  ctx.fillStyle = '#7c4a26';
  ctx.beginPath(); ctx.ellipse(0, bodyY, t.ducking ? 46 : 40, t.ducking ? 24 : 31, t.ducking ? 0 : -0.12, 0, 7); ctx.fill();
  ctx.fillStyle = '#96622f';
  ctx.beginPath(); ctx.ellipse(4, bodyY - 6, 30, 21, -0.12, 0, 7); ctx.fill();
  // wing
  ctx.fillStyle = '#5f3a1c';
  ctx.beginPath(); ctx.ellipse(-2, bodyY + 2, 21, 13, 0.5 + run * 0.14, 0, 7); ctx.fill();
  // neck and head
  const headX = t.ducking ? 44 : 36;
  const headY = t.ducking ? bodyY - 8 : bodyY - 30;
  ctx.strokeStyle = '#7c4a26'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(22, bodyY - 8); ctx.quadraticCurveTo(headX - 4, bodyY - 18, headX, headY + 6); ctx.stroke();
  ctx.fillStyle = '#8a5a30';
  ctx.beginPath(); ctx.arc(headX, headY, 14, 0, 7); ctx.fill();
  // beak and wattle
  ctx.fillStyle = '#f2a93c';
  ctx.beginPath(); ctx.moveTo(headX + 10, headY - 3); ctx.lineTo(headX + 27, headY + 2); ctx.lineTo(headX + 10, headY + 6); ctx.fill();
  ctx.fillStyle = '#d23c2a';
  ctx.beginPath(); ctx.ellipse(headX + 11, headY + 11, 5, 9, 0.2, 0, 7); ctx.fill();
  // eye: wide with panic when the farmer is close
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(headX + 4, headY - 4, 6, 0, 7); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(headX + 6, headY - 4, 3, 0, 7); ctx.fill();
  ctx.restore();

  // a hay bale drawn over a hiding turkey: only tail, head and one eye show
  if (t.hiding) {
    ctx.save();
    ctx.translate(t.x - 2, 0);
    drawHayBale(ctx, 0, GROUND_Y);
    ctx.restore();
  }
}

export function drawFarmer(ctx, f, time) {
  if (f.x < -240) return;
  ctx.save();
  ctx.translate(f.x, GROUND_Y);
  const speed = f.state === 'search' ? 0.45 : 1;
  const run = Math.sin(f.runPhase * speed) * (f.state === 'search' ? 0.5 : 1);
  // legs with boots
  ctx.strokeStyle = '#3c5a8a'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -64); ctx.lineTo(-6 + run * 22, -26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -64); ctx.lineTo(8 - run * 22, -26); ctx.stroke();
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(-6 + run * 22, -26); ctx.lineTo(-4 + run * 22, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8 - run * 22, -26); ctx.lineTo(10 - run * 22, -2); ctx.stroke();
  // overalls and shirt
  ctx.fillStyle = '#3c5a8a';
  rr(ctx, -21, -118, 42, 58, 7); ctx.fill();
  ctx.fillStyle = '#c23b2a';
  rr(ctx, -23, -152, 46, 42, 8); ctx.fill();
  ctx.fillStyle = '#3c5a8a';
  ctx.fillRect(-5, -152, 10, 44);
  // arms: one pumps, the front one holds the carving fork out
  ctx.strokeStyle = '#c23b2a'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(-16, -140); ctx.lineTo(-30, -108 + run * 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, -140); ctx.lineTo(40, -118); ctx.stroke();
  ctx.strokeStyle = '#8a8f96'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(40, -118); ctx.lineTo(66, -124); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(66, -124); ctx.lineTo(82, -132); ctx.moveTo(66, -124); ctx.lineTo(82, -116); ctx.stroke();
  // head and straw hat
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath(); ctx.arc(2, -170, 17, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath(); ctx.ellipse(2, -184, 30, 8, 0, 0, 7); ctx.fill();
  rr(ctx, -11, -202, 26, 16, 5); ctx.fill();
  // face: determined, or scanning while he searches
  ctx.fillStyle = INK;
  const look = f.state === 'search' ? f.lookDir * 3 : 3;
  ctx.beginPath(); ctx.arc(6 + look, -172, 2.6, 0, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(0, -180); ctx.lineTo(11, -178); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -158); ctx.lineTo(13, -159); ctx.stroke();
  ctx.restore();

  // the alert mark when he spots the turkey again
  if (f.alertT > 0) {
    label(ctx, '!', f.x + 16, GROUND_Y - 238, 44, '#ffdf3c');
  } else if (f.state === 'search') {
    label(ctx, '?', f.x + 14, GROUND_Y - 234 + Math.sin(time * 3) * 4, 34, '#fff7e6');
  }
}

// ---------- HUD and screens ----------

function drawHeart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-16, -4, -10, -18, 0, -8);
  ctx.bezierCurveTo(10, -18, 16, -4, 0, 10);
  ctx.fillStyle = filled ? '#d23c2a' : 'rgba(60,30,10,0.35)';
  ctx.fill();
  ctx.restore();
}

export function drawHUD(ctx, s) {
  // hearts
  for (let i = 0; i < 3; i++) drawHeart(ctx, 44 + i * 42, 44, i < s.hearts);
  // score
  label(ctx, `SCORE ${s.score}`, VIEW_W - 26, 52, 30, '#fff7e6', 'right');
  label(ctx, `${Math.floor(s.distanceM)} m`, VIEW_W - 26, 88, 22, '#ffe1a8', 'right');
  // the road to freedom: a progress bar with the turkey and the farmer on it
  const bx = 300, bw = 680, by = 30;
  ctx.fillStyle = 'rgba(51,32,13,0.55)';
  rr(ctx, bx - 10, by - 8, bw + 20, 40, 12); ctx.fill();
  ctx.fillStyle = '#f3e2c7';
  rr(ctx, bx, by, bw, 10, 5); ctx.fill();
  ctx.fillStyle = '#7fb069';
  const tProg = Math.min(1, s.distanceM / ESCAPE_DISTANCE);
  rr(ctx, bx, by, bw * tProg, 10, 5); ctx.fill();
  ctx.fillStyle = '#c23b2a';
  ctx.beginPath(); ctx.arc(bx + bw * Math.max(0, tProg - s.farmerGap), by + 5, 7, 0, 7); ctx.fill();
  ctx.fillStyle = '#7c4a26';
  ctx.beginPath(); ctx.arc(bx + bw * tProg, by + 5, 9, 0, 7); ctx.fill();
  label(ctx, 'FREEDOM →', bx + bw + 4, by + 30, 17, '#dff0c8', 'left');
  // danger: a red pulse at the screen edge when the farmer is close
  if (s.danger > 0.45 && s.mode === 'play') {
    const a = (s.danger - 0.45) * (0.5 + 0.22 * Math.sin(s.time * 9));
    const grad = ctx.createLinearGradient(0, 0, 190, 0);
    grad.addColorStop(0, `rgba(210,40,30,${a})`);
    grad.addColorStop(1, 'rgba(210,40,30,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 190, VIEW_H);
  }
  if (s.stageBannerT > 0) {
    ctx.globalAlpha = Math.min(1, s.stageBannerT);
    label(ctx, s.stage.name, VIEW_W / 2, 120, 40, '#fff3d0');
    ctx.globalAlpha = 1;
  }
  if (s.mode === 'play' && s.distanceM < 60) {
    label(ctx, 'SPACE jump · ↓ duck under knives · H hide behind hay bales and barrels', VIEW_W / 2, VIEW_H - 22, 21, '#fff7e6');
  }
}

export function drawFlashes(ctx, flashes) {
  for (const f of flashes) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 0.9);
    label(ctx, f.text, f.x, f.y - f.t * 46, 25, f.color);
  }
  ctx.globalAlpha = 1;
}

export function drawParticles(ctx, parts) {
  for (const p of parts) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function panel(ctx, title, titleColor, lines, hint) {
  ctx.fillStyle = 'rgba(43,22,6,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(255,247,230,0.96)';
  rr(ctx, VIEW_W / 2 - 330, 128, 660, 430, 22); ctx.fill();
  ctx.strokeStyle = '#a8542a'; ctx.lineWidth = 5;
  rr(ctx, VIEW_W / 2 - 330, 128, 660, 430, 22); ctx.stroke();
  label(ctx, title, VIEW_W / 2, 232, 64, titleColor);
  ctx.fillStyle = INK;
  ctx.font = '24px Georgia, serif';
  ctx.textAlign = 'center';
  lines.forEach((ln, i) => ctx.fillText(ln, VIEW_W / 2, 300 + i * 38));
  label(ctx, hint, VIEW_W / 2, 512, 25, '#a8542a');
}

export function drawTitleScreen(ctx, s) {
  panel(ctx, 'TURKEY RUN', '#c2541f',
    ['The Great Thanksgiving Escape', '', 'The farmer is coming with his carving fork,', 'and you are the main course. Run!', '', 'SPACE jump · ↓ duck · H hide behind hay to lose him'],
    s.time % 1.4 < 0.9 ? '— click or press SPACE to run —' : '');
}

export function drawEndScreen(ctx, s) {
  if (s.mode === 'caught') {
    panel(ctx, 'CAUGHT!', '#b03024',
      ['The farmer got his Thanksgiving dinner…', '', `You ran ${Math.floor(s.distanceM)} m of ${ESCAPE_DISTANCE} m`, `Score ${s.score} · Best ${s.best}`],
      '— click or press R to run again —');
  } else {
    panel(ctx, 'YOU ESCAPED!', '#4d7c2a',
      ['Free range forever — no table for this turkey!', '', `You ran the whole ${ESCAPE_DISTANCE} m`, `Score ${s.score} · Best ${s.best}`],
      '— click or press R to run again —');
  }
}

/** The whole frame. s is the game state from main.js. */
export function drawScene(ctx, s) {
  drawBackground(ctx, s);
  for (const thing of s.world.things) {
    const screenX = thing.x - s.cameraX;
    if (screenX > -180 && screenX < VIEW_W + 180) drawThing(ctx, thing, screenX, s.time);
  }
  drawFarmer(ctx, s.farmer, s.time);
  drawTurkey(ctx, s.turkey, s.time);
  drawParticles(ctx, s.particles);
  if (s.mode === 'play') drawHUD(ctx, s);
  drawFlashes(ctx, s.flashes);
  if (s.mode === 'title') drawTitleScreen(ctx, s);
  if (s.mode === 'caught' || s.mode === 'escaped') drawEndScreen(ctx, s);
}
