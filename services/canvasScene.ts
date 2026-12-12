/** What a code-drawn homepage card needs to run: start, stop, and paint any one moment. */
export type CanvasScene = { setRunning: (on: boolean) => void; draw: (seconds: number) => void; destroy: () => void };

/** Match the canvas bitmap to its CSS size; true when it changed (a resize also clears it). */
export const fitCanvas = (canvas: HTMLCanvasElement): boolean => {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
  const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
  if (canvas.width === width && canvas.height === height) return false;
  canvas.width = width;
  canvas.height = height;
  return true;
};

/** Runs `draw(seconds)` at about 30 fps. The clock only advances while running, so a pause holds the frame. */
export const createSceneLoop = (draw: (seconds: number) => void): CanvasScene => {
  let frame = 0;
  let clock = 0;
  let last = 0;
  const loop = (now: number) => {
    frame = window.requestAnimationFrame(loop);
    if (now - last < 30) return;
    clock += Math.min(0.1, (now - last) / 1000);
    last = now;
    draw(clock);
  };
  const stop = () => {
    window.cancelAnimationFrame(frame);
    frame = 0;
  };
  return {
    draw,
    setRunning: (on) => {
      if (on === Boolean(frame)) return;
      if (!on) { stop(); return; }
      last = performance.now();
      frame = window.requestAnimationFrame(loop);
    },
    destroy: stop,
  };
};

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
export const smooth = (value: number) => { const t = clamp01(value); return t * t * (3 - 2 * t); };
