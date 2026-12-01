// Starfall Salvage — keyboard and mouse input. The game reads this one
// object each frame; nothing else touches the DOM events directly.
export function createInput(canvas) {
  const keys = new Set();
  const input = {
    left: false,
    right: false,
    up: false,
    down: false,
    dashQueued: false,   // set on Space keydown, consumed by the update
    mouseX: null,        // mouse steer target, null until the mouse moves
    mouseY: null,
    mouseActive: false,  // true while the pointer is over the canvas
    clicked: false,      // set on click, consumed by the state machine
    anyKey: false,       // any key pressed this frame (for title / game over)
  };

  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
  };

  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    keys.add(event.code);
    const dir = KEYMAP[event.code];
    if (dir) input[dir] = true;
    if (event.code === 'Space') input.dashQueued = true;
    input.anyKey = true;
    // Single-press actions are read straight off the event by the game.
    input.lastCode = event.code;
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
    const dir = KEYMAP[event.code];
    if (dir) input[dir] = keys.has(dir === 'left' ? 'ArrowLeft' : dir === 'right' ? 'ArrowRight' : dir === 'up' ? 'ArrowUp' : 'ArrowDown')
      || keys.has(dir === 'left' ? 'KeyA' : dir === 'right' ? 'KeyD' : dir === 'up' ? 'KeyW' : 'KeyS');
  });

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * 1280;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * 720;
    input.mouseActive = true;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * 1280;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * 720;
    input.mouseActive = true;
    input.clicked = true;
  });
  canvas.addEventListener('pointerleave', () => {
    input.mouseActive = false;
  });

  // The game calls this once per frame after reading the transient flags.
  input.endFrame = () => {
    input.dashQueued = false;
    input.clicked = false;
    input.anyKey = false;
    input.lastCode = null;
  };
  return input;
}
