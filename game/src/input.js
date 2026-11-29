const ACTION_KEYS = new Set([
  'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG',
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyK', 'KeyL', 'Enter', 'Space', 'KeyR',
]);

export class KeyboardInput {
  constructor(canvas) {
    this.down = new Set();
    this.pressed = new Set();
    this.clicked = false;
    this.onDown = (event) => {
      if (ACTION_KEYS.has(event.code)) event.preventDefault();
      if (!event.repeat && !this.down.has(event.code)) this.pressed.add(event.code);
      this.down.add(event.code);
    };
    this.onUp = (event) => this.down.delete(event.code);
    this.onBlur = () => this.down.clear();
    this.onClick = () => { this.clicked = true; };
    window.addEventListener('keydown', this.onDown, { passive: false });
    window.addEventListener('keyup', this.onUp);
    window.addEventListener('blur', this.onBlur);
    canvas.addEventListener('click', this.onClick);
  }

  isDown(code) { return this.down.has(code); }
  wasPressed(code) { return this.pressed.has(code); }

  finishFrame() {
    this.pressed.clear();
    this.clicked = false;
  }

  destroy() {
    window.removeEventListener('keydown', this.onDown);
    window.removeEventListener('keyup', this.onUp);
    window.removeEventListener('blur', this.onBlur);
  }
}

export function readPlayerInput(keys, playerIndex) {
  if (playerIndex === 0) {
    return {
      left: keys.isDown('KeyA'), right: keys.isDown('KeyD'), jump: keys.wasPressed('KeyW'),
      block: keys.isDown('KeyS'), light: keys.wasPressed('KeyF'), heavy: keys.wasPressed('KeyG'),
    };
  }
  return {
    left: keys.isDown('ArrowLeft'), right: keys.isDown('ArrowRight'), jump: keys.wasPressed('ArrowUp'),
    block: keys.isDown('ArrowDown'), light: keys.wasPressed('KeyK'), heavy: keys.wasPressed('KeyL'),
  };
}
