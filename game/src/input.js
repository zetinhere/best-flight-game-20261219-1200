// Keyboard + mouse: arrows/WASD fly, Shift/Ctrl throttle, mouse steers when held.
export function makeInput(canvas, onAction) {
  const keys = new Set(); let mouse = null;
  addEventListener("keydown", e => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
    keys.add(e.key.toLowerCase()); onAction(e.key.toLowerCase());
  });
  addEventListener("keyup", e => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener("pointerdown", e => { mouse = { x: e.clientX, y: e.clientY }; onAction("pointer"); });
  addEventListener("pointermove", e => { if (mouse) mouse = { x: e.clientX, y: e.clientY }; });
  addEventListener("pointerup", () => mouse = null);
  return {
    read() {
      let pitch = 0, roll = 0, throttle = 0;
      if (keys.has("arrowup") || keys.has("w")) pitch += 1;
      if (keys.has("arrowdown") || keys.has("s")) pitch -= 1;
      if (keys.has("arrowleft") || keys.has("a")) roll -= 1;
      if (keys.has("arrowright") || keys.has("d")) roll += 1;
      if (keys.has("shift") || keys.has("e")) throttle += 1;
      if (keys.has("control") || keys.has("q")) throttle -= 1;
      if (mouse) { roll += Math.max(-1, Math.min(1, (mouse.x / innerWidth - .5) * 2.4));
        pitch += Math.max(-1, Math.min(1, (.5 - mouse.y / innerHeight) * 2.2)); }
      return { pitch: Math.max(-1, Math.min(1, pitch)), roll: Math.max(-1, Math.min(1, roll)), throttle };
    }
  };
}
