// Mouse and keyboard, normalised into one small state the game reads.

export function makeInput(canvas, toLogical) {
  const input = {
    mouseX: 640, mouseY: 360, mouseDown: false, mousePressed: false, mouseReleased: false,
    keys: new Set(), pressed: new Set(),
    lean: 0, // -1 A/left, 1 D/right
  };
  const pos = (e) => {
    const rect = canvas.getBoundingClientRect();
    const p = toLogical((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
    input.mouseX = p.x; input.mouseY = p.y;
  };
  canvas.addEventListener('mousemove', pos);
  canvas.addEventListener('mousedown', (e) => { pos(e); input.mouseDown = true; input.mousePressed = true; });
  window.addEventListener('mouseup', () => {
    if (input.mouseDown) input.mouseReleased = true;
    input.mouseDown = false;
  });
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (!input.keys.has(k)) input.pressed.add(k);
    input.keys.add(k);
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => input.keys.delete(e.key.toLowerCase()));
  input.endFrame = () => {
    input.mousePressed = false;
    input.mouseReleased = false;
    input.pressed.clear();
    input.lean = (input.keys.has('a') || input.keys.has('arrowleft')) ? -1
      : (input.keys.has('d') || input.keys.has('arrowright')) ? 1 : 0;
  };
  input.reeling = () => input.mouseDown || input.keys.has(' ');
  return input;
}
