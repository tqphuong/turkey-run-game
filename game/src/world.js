// world.js — the scrolling world: stages, obstacle and pickup spawning, and what each thing does to the turkey.
// Obstacles: fence (jump it), hay bale (jump it, or hide behind it), pumpkin (jump it),
// oven (jump it; its flame bursts on a timer), carving knife (hangs at head height: duck under it),
// and the barrel (a hiding place). Pickups: corn and pumpkin pie.

import { GROUND_Y, STAGES } from './config.js';
import { randRange, pick } from './random.js';

export const OBSTACLE_KINDS = {
  fence: { w: 74, h: 62, action: 'jump' },
  hay: { w: 96, h: 74, action: 'jump', hide: true },
  pumpkin: { w: 58, h: 46, action: 'jump' },
  oven: { w: 104, h: 96, action: 'jump', flame: true },
  knife: { w: 120, h: 30, action: 'duck', topY: GROUND_Y - 118 }, // its blade hangs above the ground
  barrel: { w: 62, h: 84, action: 'hide', hide: true },
};

export class World {
  constructor(rng) {
    this.rng = rng;
    this.things = []; // obstacles and pickups, each {kind, x, ...} with x in world pixels
    this.nextSpawnX = 1500; // world x where the next thing appears
    this.stageIdx = 0;
  }

  stageAt(distanceM) {
    let idx = 0;
    for (let i = 0; i < STAGES.length; i++) if (distanceM >= STAGES[i].from) idx = i;
    return idx;
  }

  /** Kinds that belong to a stage: the kitchen swaps fences and hay for ovens and knives. */
  kindsFor(stageIdx) {
    if (stageIdx === 0) return ['fence', 'hay', 'pumpkin', 'fence', 'hay'];
    if (stageIdx === 1) return ['fence', 'hay', 'pumpkin', 'barrel', 'knife', 'fence'];
    return ['oven', 'knife', 'oven', 'pumpkin', 'barrel', 'knife'];
  }

  /** Keep the road ahead filled; distanceM and speed drive how dense it gets. */
  update(distanceM, cameraX) {
    this.stageIdx = this.stageAt(distanceM);
    const horizon = cameraX + 1500;
    while (this.nextSpawnX < horizon) {
      const roll = this.rng();
      if (roll < 0.16) {
        // a pickup line: corn, with a rare pie
        const pie = this.rng() < 0.14;
        this.things.push({ kind: pie ? 'pie' : 'corn', x: this.nextSpawnX, bob: this.rng() * 6.28, taken: false });
        this.nextSpawnX += randRange(this.rng, 130, 210);
      } else {
        const kind = pick(this.rng, this.kindsFor(this.stageIdx));
        this.things.push({ kind, x: this.nextSpawnX, phase: this.rng() * 6.28, hitDone: false });
        // gaps shrink as the run goes on, but always leave room to land
        const tightness = Math.min(1, distanceM / ESCAPE_TIGHTNESS_M);
        this.nextSpawnX += randRange(this.rng, 560 - 190 * tightness, 860 - 240 * tightness);
      }
    }
    // drop what has scrolled far behind
    this.things = this.things.filter((t) => t.x > cameraX - 400 && !t.taken);
  }
}

const ESCAPE_TIGHTNESS_M = 1100;
