/**
 * Keyboard input controller supporting WASD (and Arrow keys as a convenient alias).
 * Clears held keys on window blur / tab hide to prevent stuck movement.
 */
export function createInput() {
  const pressed = new Set();
  const virtual = { x: 0, z: 0 };

  const PREVENT_SCROLL = new Set([
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'Space',
  ]);

  const onKeyDown = (event) => {
    if (PREVENT_SCROLL.has(event.code)) {
      event.preventDefault();
    }
    pressed.add(event.code);
  };

  const onKeyUp = (event) => {
    pressed.delete(event.code);
  };

  const clear = () => {
    pressed.clear();
  };

  const onVisibilityChange = () => {
    if (document.hidden) clear();
  };

  window.addEventListener('keydown', onKeyDown, { passive: false });
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', clear);
  document.addEventListener('visibilitychange', onVisibilityChange);

  return {
    /**
     * Returns a normalized 2D movement vector on the XZ plane:
     * x: left (-1) / right (+1)
     * z: forward (-1) / back (+1)
     */
    getMoveVector() {
      let x = 0;
      let z = 0;

      if (pressed.has('KeyA') || pressed.has('ArrowLeft')) x -= 1;
      if (pressed.has('KeyD') || pressed.has('ArrowRight')) x += 1;
      if (pressed.has('KeyW') || pressed.has('ArrowUp')) z -= 1;
      if (pressed.has('KeyS') || pressed.has('ArrowDown')) z += 1;

      if (Math.abs(virtual.x) > 0.05 || Math.abs(virtual.z) > 0.05) {
        x = virtual.x;
        z = virtual.z;
      }

      const length = Math.hypot(x, z);
      if (length > 1) {
        x /= length;
        z /= length;
      }

      return { x, z, isMoving: length > 0 };
    },

    setVirtualMove(vx, vz) {
      virtual.x = vx;
      virtual.z = vz;
    },

    dispose() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clear);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    },
  };
}
