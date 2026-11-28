// shots.js — staged scenes for the maker's screenshots: ?shot=start|play|kitchen|end&seed=1
// Each shot arranges a real, representative moment of the game and freezes the physics,
// so the picture is the game's own render, composed. Ordinary play never reads this file's scenes.

import { GROUND_Y, TURKEY_X } from './config.js';

function placeThings(state, list) {
  state.world.things = list.map(([kind, aheadPx]) => ({
    kind, x: state.cameraX + aheadPx, phase: 1.3, bob: 1.1, hitDone: false, taken: false,
  }));
}

export function stageShot(state, shot) {
  state.frozen = true;
  if (shot === 'start') {
    state.mode = 'title';
    state.cameraX = 600;
    state.world.update(30, state.cameraX);
    state.farmer.x = -200;
  } else if (shot === 'play') {
    state.mode = 'play';
    state.distanceM = 268;
    state.cameraX = 2680;
    state.score = 385;
    state.hearts = 3;
    placeThings(state, [['corn', 560], ['corn', 660], ['fence', 830], ['hay', 1150], ['pumpkin', 200]]);
    state.farmer.x = 120;
    state.turkey.y = GROUND_Y - 96; // mid-jump over the pumpkin behind
    state.turkey.onGround = false;
  } else if (shot === 'kitchen') {
    state.mode = 'play';
    state.distanceM = 964;
    state.cameraX = 9640;
    state.score = 1210;
    state.hearts = 2;
    state.stageIdx = 2;
    placeThings(state, [['oven', 700], ['knife', 1010], ['pie', 540], ['barrel', 180]]);
    state.farmer.x = 205; // close behind: danger
    state.turkey.ducking = true;
  } else if (shot === 'end') {
    state.mode = 'caught';
    state.distanceM = 733;
    state.cameraX = 7330;
    state.score = 940;
    state.best = 1180;
    state.hearts = 0;
    placeThings(state, [['fence', 700], ['hay', 1020], ['corn', 480]]);
    state.farmer.x = TURKEY_X - 120;
  }
  state.stageIdx = state.world.stageAt(state.distanceM);
}
