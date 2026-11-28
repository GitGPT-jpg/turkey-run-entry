// Keyboard and mouse: jump, slide, pause, restart, mute. The game reads the
// same state whether the player uses keys or the mouse, and the autopilot
// drives it by setting the same fields.
export function createInput() {
  return {
    jumpPressed: false, // edge: true for one frame when jump is pressed
    clickPressed: false, // edge: true for one frame when the mouse clicks
    downHeld: false, // level: held while sliding
    jumpHeld: false,
    pausePressed: false, // edge
    restartPressed: false, // edge
    mutePressed: false, // edge
    anyPressed: false, // edge: any key or click, to start from the title
  };
}

// Wire the real keyboard and mouse to the input state. Returns a function
// that detaches the listeners.
export function attachInput(input, element) {
  const down = (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key === ' ' || key === 'ArrowUp' || key === 'w' || key === 'W') {
      input.jumpPressed = true;
      input.jumpHeld = true;
      input.anyPressed = true;
      event.preventDefault();
    } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
      input.downHeld = true;
      input.anyPressed = true;
      event.preventDefault();
    } else if (key === 'p' || key === 'P' || key === 'Escape') {
      input.pausePressed = true;
      input.anyPressed = true;
    } else if (key === 'r' || key === 'R' || key === 'Enter') {
      input.restartPressed = true;
      input.anyPressed = true;
    } else if (key === 'm' || key === 'M') {
      input.mutePressed = true;
    }
  };
  const up = (event) => {
    const key = event.key;
    if (key === ' ' || key === 'ArrowUp' || key === 'w' || key === 'W') input.jumpHeld = false;
    if (key === 'ArrowDown' || key === 's' || key === 'S') input.downHeld = false;
  };
  const mouseDown = (event) => {
    event.preventDefault();
    input.clickPressed = true;
    input.anyPressed = true;
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  element.addEventListener('mousedown', mouseDown);
  element.addEventListener('touchstart', mouseDown, { passive: false });
  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
    element.removeEventListener('mousedown', mouseDown);
    element.removeEventListener('touchstart', mouseDown);
  };
}

// Clear the edge-triggered flags at the end of each frame so a press only
// fires once.
export function clearEdges(input) {
  input.jumpPressed = false;
  input.clickPressed = false;
  input.pausePressed = false;
  input.restartPressed = false;
  input.mutePressed = false;
  input.anyPressed = false;
}
