// turkey.js — the player: a turkey that runs, jumps, ducks and hides, with squash and stretch.

import { GROUND_Y, GRAVITY, JUMP_VELOCITY, TURKEY_X } from './config.js';

export class Turkey {
  constructor() {
    this.x = TURKEY_X; // fixed screen x
    this.y = GROUND_Y; // feet on the ground
    this.vy = 0;
    this.ducking = false;
    this.hiding = false;
    this.onGround = true;
    this.runPhase = 0; // leg animation
    this.stumbleT = 0; // seconds of stumble left (invulnerable, wobbling)
    this.squash = 0; // -1..1 squash and stretch amount
  }

  get width() { return this.ducking || this.hiding ? 84 : 76; }
  get height() { return this.ducking ? 52 : this.hiding ? 62 : 92; }
  get top() { return this.y - this.height; }

  update(dt, input, speed) {
    this.runPhase += dt * (0.045 * speed + 4);
    if (this.stumbleT > 0) this.stumbleT -= dt;
    this.squash *= Math.pow(0.0001, dt); // relax back to 0

    const wantDuck = input.isHeld('ArrowDown') || input.isHeld('KeyS');
    this.ducking = wantDuck && this.onGround && !this.hiding;

    if ((input.wasPressed('Space') || input.wasPressed('ArrowUp') || input.wasPressed('KeyW')) && this.onGround && !this.hiding) {
      this.vy = JUMP_VELOCITY;
      this.onGround = false;
      this.ducking = false;
      this.squash = -0.35; // stretch up
      return 'jumped';
    }
    if (!this.onGround) {
      // fast fall when duck is held mid-air, so ducking under a knife feels snappy
      this.vy += GRAVITY * dt * (wantDuck ? 1.9 : 1);
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
        this.squash = 0.3; // squash on landing
        return 'landed';
      }
    }
    return null;
  }

  /** The turkey's collision box in screen space. */
  box() {
    return { left: this.x - this.width / 2 + 8, right: this.x + this.width / 2 - 6, top: this.top, bottom: this.y - 4 };
  }
}
