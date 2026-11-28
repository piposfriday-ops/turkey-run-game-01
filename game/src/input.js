// Keyboard + mouse input. Edge-triggered "pressed" so one key tap = one jump.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.pressedSet = new Set();
    this.clickQueue = [];
    this.canvas = canvas;

    window.addEventListener("keydown", (e) => {
      if (
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(
          e.code
        )
      ) {
        e.preventDefault();
      }
      if (!e.repeat) this.pressedSet.add(e.code);
      this.keys.add(e.code);
    });
    window.addEventListener("keyup", (e) => this.keys.delete(e.code));
    window.addEventListener("blur", () => {
      this.keys.clear();
      this.pressedSet.clear();
    });

    canvas.addEventListener("pointerdown", (e) => {
      const r = canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * canvas.width;
      const y = ((e.clientY - r.top) / r.height) * canvas.height;
      this.clickQueue.push({ x, y });
    });
  }

  down(code) {
    return this.keys.has(code);
  }

  // True once per physical key press; consumes the press.
  pressed(code) {
    if (this.pressedSet.has(code)) {
      this.pressedSet.delete(code);
      return true;
    }
    return false;
  }

  anyPressed(codes) {
    for (const c of codes) if (this.pressed(c)) return true;
    return false;
  }

  // Next unconsumed click in canvas coordinates, or null.
  click() {
    return this.clickQueue.shift() || null;
  }

  // Movement helpers used by the turkey.
  get moveX() {
    const l = this.down("ArrowLeft") || this.down("KeyA");
    const r = this.down("ArrowRight") || this.down("KeyD");
    return (r ? 1 : 0) - (l ? 1 : 0);
  }

  get jumpPressed() {
    return this.anyPressed(["ArrowUp", "KeyW", "Space"]);
  }

  get hideHeld() {
    return this.down("ArrowDown") || this.down("KeyS");
  }

  endFrame() {
    this.pressedSet.clear();
  }
}
