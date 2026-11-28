// farmer.js — the farmer who wants his Thanksgiving dinner back.
// He chases at a pace that grows with the run, surges when the turkey stumbles, and when the turkey
// hides he drops to a searching walk and scans the farmyard; if he sees the turkey again he lunges.

export const FARMER_STATES = { CHASE: 'chase', SEARCH: 'search', LUNGE: 'lunge' };

export class Farmer {
  constructor() {
    this.x = -140; // screen x; he runs in from the left
    this.state = FARMER_STATES.CHASE;
    this.searchT = 0; // how long he has been searching
    this.lookDir = 1; // which way he scans while searching
    this.runPhase = 0;
    this.alertT = 0; // the "!" moment after spotting the turkey
  }

  /** How close he is to grabbing the turkey: 0 far away, 1 caught. */
  danger(turkeyX) {
    return Math.max(0, Math.min(1, 1 - (turkeyX - this.x) / 560));
  }

  update(dt, view) {
    // view: {turkeyX, turkeyHidden, runSpeed, stumbleBoost, basePace}
    this.runPhase += dt * 11;
    if (this.alertT > 0) this.alertT -= dt;

    if (view.turkeyHidden && this.state === FARMER_STATES.CHASE) {
      this.state = FARMER_STATES.SEARCH;
      this.searchT = 0;
    }
    if (!view.turkeyHidden && this.state === FARMER_STATES.SEARCH) {
      this.state = FARMER_STATES.LUNGE;
      this.alertT = 0.55;
    }

    let pace;
    if (this.state === FARMER_STATES.SEARCH) {
      // a searching walk, slower than the run: hiding genuinely buys distance
      pace = view.runSpeed * 0.52;
      this.searchT += dt;
      this.lookDir = Math.sin(this.searchT * 1.7) > 0 ? 1 : -1;
      if (this.searchT > 6) { this.state = FARMER_STATES.CHASE; } // he gives up searching and runs on
    } else if (this.state === FARMER_STATES.LUNGE) {
      pace = view.runSpeed * 1.22 + 60;
      if (this.alertT <= 0) this.state = FARMER_STATES.CHASE;
    } else {
      // chase: his pace is the run's base pace, plus a surge while the turkey stumbles
      pace = view.basePace + view.stumbleBoost;
    }
    // at the start he sprints in from off-screen until he is in sight behind the turkey
    if (this.x < 40) pace = Math.max(pace, view.runSpeed * 1.3 + 40);
    // he moves with the world: his screen x changes by his pace minus the scroll speed
    this.x += (pace - view.runSpeed) * dt;
    // never let him fall off the world or run through the turkey
    this.x = Math.max(-260, Math.min(this.x, view.turkeyX - 64));
    return this.state;
  }
}
