/**
 * The homepage Conway card, drawn by code: the eight trigrams in their Earlier Heaven places
 * are laid out as live cells, then Conway's rules (B3/S23) take over while the camera pulls
 * back. Nothing is scripted after the seed — every later shape is what the rules make of it.
 *
 * A frame is a function of time alone (same t, same picture), so the scene can be paused,
 * resumed and tested. The board is larger than the view, so gliders leave instead of crashing
 * into an edge that the visitor can see.
 */

export const LIFE_COLS = 144;
export const LIFE_ROWS = 82;

/** Bits run bottom line to top line, 1 = yang (unbroken), as on /conways-game-of-life. */
const TRIGRAM_LAYOUT: ReadonlyArray<ReadonlyArray<string | null>> = [
  ['110', '111', '011'],
  ['101', null, '010'],
  ['100', '000', '001'],
];

const BAR = 9;
const BAR_GAP = 3;
const LINE_STEP = 3;
const PITCH_X = 13;
const PITCH_Y = 11;

export const createTrigramBoard = (): Uint8Array => {
  const board = new Uint8Array(LIFE_COLS * LIFE_ROWS);
  const left = (LIFE_COLS - (2 * PITCH_X + BAR)) >> 1;
  const top = (LIFE_ROWS - (2 * PITCH_Y + 2 * LINE_STEP + 1)) >> 1;
  TRIGRAM_LAYOUT.forEach((row, j) => row.forEach((bits, i) => {
    if (!bits) return;
    for (let line = 0; line < 3; line += 1) {
      const yang = bits[2 - line] === '1';
      for (let x = 0; x < BAR; x += 1) {
        const inGap = x >= (BAR - BAR_GAP) / 2 && x < (BAR + BAR_GAP) / 2;
        if (!yang && inGap) continue;
        board[(top + j * PITCH_Y + line * LINE_STEP) * LIFE_COLS + left + i * PITCH_X + x] = 1;
      }
    }
  }));
  return board;
};

export const stepLife = (board: Uint8Array): Uint8Array => {
  const next = new Uint8Array(board.length);
  for (let y = 1; y < LIFE_ROWS - 1; y += 1) {
    for (let x = 1; x < LIFE_COLS - 1; x += 1) {
      const i = y * LIFE_COLS + x;
      const n = board[i - 1] + board[i + 1] + board[i - LIFE_COLS] + board[i + LIFE_COLS]
        + board[i - LIFE_COLS - 1] + board[i - LIFE_COLS + 1] + board[i + LIFE_COLS - 1] + board[i + LIFE_COLS + 1];
      next[i] = n === 3 || (n === 2 && board[i]) ? 1 : 0;
    }
  }
  return next;
};

// seconds
const DRAW_IN = 1.6;
const HOLD = 1.2;
const GENERATION = 0.1;
const GENERATIONS = 240;
const FADE_OUT = 1.4;
export const LIFE_SCENE_SECONDS = DRAW_IN + HOLD + GENERATIONS * GENERATION + FADE_OUT;

const TRAIL = 14; // generations a dead cell keeps glowing
const VIEW_ROWS_NEAR = 37;
const VIEW_ROWS_FAR = 56;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { const t = clamp01(v); return t * t * (3 - 2 * t); };

type Rgb = readonly [number, number, number];
const BACKGROUND = '#070b14';
const NEWBORN: Rgb = [255, 214, 138];
const GOLD: Rgb = [226, 158, 62];
const SETTLED: Rgb = [54, 164, 190];
const TRAIL_WARM: Rgb = [122, 62, 108];
const TRAIL_COLD: Rgb = [34, 48, 118];
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c: Rgb, alpha: number) => `rgb(${c[0] | 0} ${c[1] | 0} ${c[2] | 0} / ${alpha.toFixed(2)})`;

// Cells are drawn in batches of one colour, so a frame sets fillStyle ~30 times, not ~1500.
const AGES = 16;
const LIVE_STYLES = Array.from({ length: AGES }, (_, age) =>
  css(age < 3 ? mix(NEWBORN, GOLD, age / 3) : mix(GOLD, SETTLED, clamp01((age - 3) / 12)), 1));
const TRAIL_STYLES = Array.from({ length: TRAIL }, (_, gone) =>
  css(mix(TRAIL_WARM, TRAIL_COLD, clamp01(gone / 5)), 0.55 * (1 - gone / TRAIL) ** 1.4));

export type LifeScene = { setRunning: (on: boolean) => void; draw: (seconds: number) => void; destroy: () => void };

export const createLifeScene = (canvas: HTMLCanvasElement): LifeScene | null => {
  const ctx = canvas.getContext('2d', { alpha: false });
  const bloom = document.createElement('canvas');
  const bloomCtx = bloom.getContext('2d');
  if (!ctx || !bloomCtx) return null;

  const seed = createTrigramBoard();
  let board = seed;
  let generation = 0;
  let age = new Uint8Array(seed.length); // generations alive (capped)
  let gone = new Uint8Array(seed.length).fill(TRAIL); // generations since death (capped)

  const rewind = () => {
    board = seed;
    generation = 0;
    // The seed is drawn in settled gold, not as if it had just been born.
    age = new Uint8Array(seed.length).fill(3);
    gone = new Uint8Array(seed.length).fill(TRAIL);
  };
  rewind();

  const advanceTo = (target: number) => {
    if (target < generation) rewind();
    while (generation < target) {
      const next = stepLife(board);
      for (let i = 0; i < next.length; i += 1) {
        if (next[i]) {
          age[i] = board[i] ? Math.min(AGES - 1, age[i] + 1) : 0;
          gone[i] = TRAIL;
        } else {
          gone[i] = board[i] ? 0 : Math.min(TRAIL, gone[i] + 1);
        }
      }
      board = next;
      generation += 1;
    }
  };

  const resize = () => {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width === width && canvas.height === height) return;
    canvas.width = width;
    canvas.height = height;
    bloom.width = Math.max(1, Math.round(width / 8));
    bloom.height = Math.max(1, Math.round(height / 8));
  };

  const draw = (seconds: number) => {
    resize();
    const t = ((seconds % LIFE_SCENE_SECONDS) + LIFE_SCENE_SECONDS) % LIFE_SCENE_SECONDS;
    const lifeTime = t - DRAW_IN - HOLD;
    advanceTo(Math.min(GENERATIONS, Math.max(0, Math.floor(lifeTime / GENERATION))));

    const { width, height } = canvas;
    const pull = smooth(lifeTime / 9);
    const rows = VIEW_ROWS_NEAR + (VIEW_ROWS_FAR - VIEW_ROWS_NEAR) * pull;
    const size = height / rows;
    const originX = width / 2 - (LIFE_COLS / 2) * size;
    const originY = height / 2 - (LIFE_ROWS / 2) * size;
    const firstCol = Math.max(0, Math.floor(-originX / size));
    const lastCol = Math.min(LIFE_COLS - 1, Math.ceil((width - originX) / size));
    const firstRow = Math.max(0, Math.floor(-originY / size));
    const lastRow = Math.min(LIFE_ROWS - 1, Math.ceil((height - originY) / size));
    const drawingIn = t < DRAW_IN;

    const live: number[][] = Array.from({ length: AGES }, () => []);
    const trails: number[][] = Array.from({ length: TRAIL }, () => []);
    for (let y = firstRow; y <= lastRow; y += 1) {
      for (let x = firstCol; x <= lastCol; x += 1) {
        const i = y * LIFE_COLS + x;
        if (board[i]) live[age[i]].push(i);
        else if (gone[i] < TRAIL) trails[gone[i]].push(i);
      }
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = BACKGROUND;
    ctx.fillRect(0, 0, width, height);

    const cell = (i: number, scale: number) => {
      const side = size * scale;
      const inset = (size - side) / 2;
      ctx.rect(originX + (i % LIFE_COLS) * size + inset, originY + Math.floor(i / LIFE_COLS) * size + inset, side, side);
    };

    ctx.globalAlpha = clamp01((LIFE_SCENE_SECONDS - t) / FADE_OUT);
    trails.forEach((cells, index) => {
      if (!cells.length) return;
      ctx.fillStyle = TRAIL_STYLES[index];
      ctx.beginPath();
      cells.forEach((i) => cell(i, 0.8));
      ctx.fill();
    });
    live.forEach((cells, index) => {
      if (!cells.length) return;
      ctx.fillStyle = LIVE_STYLES[index];
      ctx.beginPath();
      cells.forEach((i) => {
        if (!drawingIn) { cell(i, 0.84); return; }
        // the trigrams appear line by line from the centre outwards
        const dx = (i % LIFE_COLS) - LIFE_COLS / 2;
        const dy = Math.floor(i / LIFE_COLS) - LIFE_ROWS / 2;
        const grown = smooth((t - (Math.hypot(dx, dy * 1.4) / 26) * 1.1) / 0.4);
        if (grown > 0) cell(i, 0.84 * grown);
      });
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Bloom: the frame shrunk to an eighth and added back, which needs no ctx.filter (Safari).
    bloomCtx.drawImage(canvas, 0, 0, bloom.width, bloom.height);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.45;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bloom, 0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  };

  let frame = 0;
  let clock = 0;
  let last = 0;
  const loop = (now: number) => {
    frame = window.requestAnimationFrame(loop);
    if (now - last < 30) return; // ~30 fps is plenty for ten generations a second
    clock += Math.min(0.1, (now - last) / 1000);
    last = now;
    draw(clock);
  };

  return {
    draw,
    setRunning: (on) => {
      if (on === Boolean(frame)) return;
      if (on) {
        last = performance.now();
        frame = window.requestAnimationFrame(loop);
      } else {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    destroy: () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
    },
  };
};
