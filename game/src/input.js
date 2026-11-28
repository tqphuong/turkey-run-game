// input.js — keyboard and mouse state: held keys, one-frame presses, and clicks the menus use.

export class Input {
  constructor(canvas) {
    this.held = new Set();
    this.pressed = new Set(); // keys that went down since the last frame was read
    this.click = null; // {x, y} of the last click, in canvas coordinates
    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.held.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.held.delete(e.code));
    canvas.addEventListener('pointerdown', (e) => {
      const r = canvas.getBoundingClientRect();
      this.click = { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
      this.pressed.add('Pointer');
    });
  }

  /** Was this key pressed since the last frame? Reading consumes the press. */
  wasPressed(code) {
    return this.pressed.has(code);
  }

  isHeld(code) {
    return this.held.has(code);
  }

  /** End of frame: forget presses and the click. */
  flush() {
    this.pressed.clear();
    this.click = null;
  }
}
